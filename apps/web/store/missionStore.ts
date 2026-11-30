import { create } from "zustand";
import {
  ALL_MISSION_KEYS,
  MISSION_DEFS,
  MISSION_ORDER,
  computeCycleKey,
  getCycleLabel,
} from "@yuinx/core";
import type { MissionCompletion, MissionDef, MissionKey } from "@yuinx/core";
import { readJSON, writeJSON } from "../lib/storage";
import { useUserStore } from "./userStore";

const STORAGE_KEY = "yuinx_missions_v1";

export {
  ALL_MISSION_KEYS,
  MISSION_DEFS,
  MISSION_ORDER,
  computeCycleKey,
  getCycleLabel,
};
export type { MissionDef, MissionKey };

interface MissionState {
  cycleKey: string | null;
  completions: Partial<Record<MissionKey, MissionCompletion>>;
  cycleBonusClaimed: boolean;
  cycleBonusXp: number;
  pendingReward: MissionDef | null;
}

interface MissionStore extends MissionState {
  load: () => Promise<void>;
  beginCycleIfNeeded: () => boolean;
  isDone: (key: MissionKey) => boolean;
  markCompleted: (
    mission: MissionDef,
    options?: {
      grant?: boolean;
      silent?: boolean;
      getToken?: () => Promise<string | null>;
    },
  ) => Promise<boolean>;
  maybeClaimCycleBonus: (
    getToken: () => Promise<string | null>,
    completedCount: number,
  ) => Promise<void>;
  dismissReward: () => void;
  reset: () => void;
}

function persistState(
  state: Pick<
    MissionState,
    "cycleKey" | "completions" | "cycleBonusClaimed" | "cycleBonusXp"
  >,
): void {
  writeJSON(STORAGE_KEY, state);
}

export const useMissionStore = create<MissionStore>((set, get) => ({
  cycleKey: null,
  completions: {},
  cycleBonusClaimed: false,
  cycleBonusXp: 0,
  pendingReward: null,

  load: async () => {
    const stored = readJSON<MissionState>(STORAGE_KEY);
    if (stored) {
      set({
        cycleKey: stored.cycleKey ?? null,
        completions: stored.completions ?? {},
        cycleBonusClaimed: stored.cycleBonusClaimed ?? false,
        cycleBonusXp: stored.cycleBonusXp ?? 0,
      });
    }
    get().beginCycleIfNeeded();
  },

  beginCycleIfNeeded: () => {
    const currentCycle = computeCycleKey();
    const s = get();
    if (s.cycleKey === currentCycle) return false;

    const hadProgress =
      Object.keys(s.completions ?? {}).length > 0 || s.cycleBonusClaimed;

    const next: MissionState = {
      cycleKey: currentCycle,
      completions: {},
      cycleBonusClaimed: false,
      cycleBonusXp: 0,
      pendingReward: null,
    };
    set(next);
    persistState(next);
    return hadProgress;
  },

  isDone: (key) => {
    const s = get();
    return (
      s.cycleKey === computeCycleKey() &&
      s.completions[key]?.rewarded === true
    );
  },

  markCompleted: async (mission, options) => {
    get().beginCycleIfNeeded();
    const s = get();
    if (s.completions[mission.key]?.rewarded) return false;

    if (options?.grant && (mission.xp > 0 || mission.coins > 0)) {
      const token = options.getToken ? await options.getToken() : null;
      if (token) {
        await useUserStore
          .getState()
          .addRewards(mission.xp, mission.coins, token)
          .catch(() => {});
      }
    }

    const next: MissionState = {
      ...s,
      completions: {
        ...s.completions,
        [mission.key]: { rewarded: true, at: Date.now() },
      },
      pendingReward: options?.silent ? s.pendingReward : mission,
    };
    set(next);
    persistState(next);
    return true;
  },

  maybeClaimCycleBonus: async (getToken, completedCount) => {
    get().beginCycleIfNeeded();
    const s = get();
    if (s.cycleBonusClaimed || completedCount < MISSION_ORDER.length) return;

    const xp = 5 + Math.floor(Math.random() * 6);
    const token = await getToken();
    if (token) {
      await useUserStore
        .getState()
        .addRewards(xp, 0, token)
        .catch(() => {});
    }

    const next = { ...get(), cycleBonusClaimed: true, cycleBonusXp: xp };
    set(next);
    persistState(next);
  },

  dismissReward: () => {
    if (!get().pendingReward) return;
    set({ pendingReward: null });
  },

  reset: () => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    set({
      cycleKey: null,
      completions: {},
      cycleBonusClaimed: false,
      cycleBonusXp: 0,
      pendingReward: null,
    });
  },
}));
