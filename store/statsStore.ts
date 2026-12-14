import { create } from "zustand";
import { webApi } from "../lib/api";
import { readJSON, writeJSON } from "../lib/storage";
import {
  hasSessionGuard,
  sessionGuardKey,
  shouldRecordTodaySession,
  writeSessionGuard,
} from "../lib/stats/session";
import type { DayActivity } from "../data/stats";

const STATS_KEY = "yuinx_stats_v2";
const LEGACY_STATS_KEY = "yuinx_stats_v1";
const ACTIVITY_DAYS = 365;

let sessionInFlight = false;
let sessionClaimedFor: string | null = null;

interface StatsStore {
  days: DayActivity[];
  loaded: boolean;
  loading: boolean;
  reset: () => void;
  loadDays: (
    uid: string,
    getToken: () => Promise<string | null>,
  ) => Promise<void>;
  recordActivity: (
    uid: string,
    getToken: () => Promise<string | null>,
    count?: number,
  ) => Promise<void>;
  ensureTodaySession: (
    uid: string,
    getToken: () => Promise<string | null>,
  ) => Promise<void>;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function mergeDays(
  existing: DayActivity[],
  incoming: DayActivity[],
): DayActivity[] {
  const map = new Map<string, DayActivity>();
  for (const d of existing) map.set(d.date, { ...d });
  for (const d of incoming) {
    const prior = map.get(d.date);
    map.set(d.date, {
      date: d.date,
      count: Math.max(prior?.count ?? 0, d.count),
    });
  }
  return [...map.values()].sort((a, b) => (a.date < b.date ? -1 : 1));
}

export const useStatsStore = create<StatsStore>((set, get) => ({
  days: [],
  loaded: false,
  loading: false,

  reset: () => {
    sessionClaimedFor = null;
    sessionInFlight = false;
    set({ days: [], loaded: false, loading: false });
  },

  loadDays: async (uid, getToken) => {
    if (get().loaded || get().loading) {
      return;
    }
    set({ loading: true });

    const token = await getToken();
    if (token) {
      try {
        const res = await webApi.getActivity(uid, token, ACTIVITY_DAYS);
        if (res.activity.length > 0) {
          const days = res.activity as DayActivity[];
          writeJSON(STATS_KEY, days);
          set({ days, loaded: true, loading: false });
          return;
        }
      } catch {
        // server unreachable — fall back to cached data below
      }
    }

    const stored =
      readJSON<DayActivity[]>(STATS_KEY) ??
      readJSON<DayActivity[]>(LEGACY_STATS_KEY);
    set({ days: stored ?? [], loaded: true, loading: false });
  },

  recordActivity: async (uid, getToken, count = 1) => {
    const { days } = get();
    const today = getTodayKey();
    const existing = days.find((d) => d.date === today);
    const next: DayActivity[] = existing
      ? days.map((d) =>
          d.date === today ? { ...d, count: d.count + count } : d,
        )
      : [...days, { date: today, count }].sort((a, b) =>
          a.date < b.date ? -1 : 1,
        );
    set({ days: next });
    writeJSON(STATS_KEY, next);

    const token = await getToken();
    if (!token || !uid) return;
    try {
      await webApi.postActivity(
        uid,
        { date: today, activityType: "session", delta: count },
        token,
      );
      const res = await webApi.getActivity(uid, token, ACTIVITY_DAYS);
      if (res.activity.length > 0) {
        const serverDays = res.activity as DayActivity[];
        writeJSON(STATS_KEY, serverDays);
        set({ days: mergeDays(next, serverDays) });
      }
    } catch {
      // offline — optimistic local count stays; reconciles on next loadDays
    }
  },

  ensureTodaySession: async (uid, getToken) => {
    const today = getTodayKey();
    const guard = sessionGuardKey(uid, today);

    if (sessionInFlight || sessionClaimedFor === guard) return;
    if (hasSessionGuard(uid, today)) {
      sessionClaimedFor = guard;
      return;
    }

    const decision = shouldRecordTodaySession({
      uid,
      todayKey: today,
      days: get().days,
      alreadyClaimed: sessionClaimedFor === guard,
      inFlight: sessionInFlight,
    });
    if (decision === "skip") return;

    sessionInFlight = true;
    sessionClaimedFor = guard;
    writeSessionGuard(uid, today);
    try {
      await get().recordActivity(uid, getToken, 1);
    } finally {
      sessionInFlight = false;
    }
  },
}));
