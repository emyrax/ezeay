import { create } from "zustand";
import { webApi } from "../lib/api";
import { readJSON, writeJSON } from "../lib/storage";
import { getLevelProgress } from "../services/LevelService";
import { useStatsStore } from "./statsStore";
import { useUserStore } from "./userStore";
import { useUserTrophyStore } from "./userTrophyStore";

const STORAGE_KEY = "yuinx_checkin_v1";

interface CheckInState {
  lastCheckInDate: string | null;
  currentStreak: number;
  longestStreak: number;
  loaded: boolean;
  pending: boolean;
}

interface CheckInResult {
  success: boolean;
  streak: number;
  xpReward: number;
  coinReward: number;
}

interface CheckInStore extends CheckInState {
  load: (uid: string, getToken: () => Promise<string | null>) => Promise<void>;
  checkIn: (
    uid: string,
    getToken: () => Promise<string | null>,
  ) => Promise<CheckInResult>;
  canCheckIn: () => boolean;
  reset: () => void;
}

function persistState(
  state: Pick<
    CheckInState,
    "lastCheckInDate" | "currentStreak" | "longestStreak" | "pending"
  >,
): void {
  writeJSON(STORAGE_KEY, state);
}

export const useCheckInStore = create<CheckInStore>((set, get) => ({
  lastCheckInDate: null,
  currentStreak: 0,
  longestStreak: 0,
  loaded: false,
  pending: false,

  load: async (uid, getToken) => {
    const token = await getToken();

    if (token) {
      try {
        if (get().pending) {
          const replay = await webApi.checkIn(uid, token);
          const today = new Date().toISOString().slice(0, 10);
          const next = {
            lastCheckInDate: today,
            currentStreak: replay.streak,
            longestStreak: replay.longestStreak,
            pending: false,
          };
          set(next);
          persistState(next);
        }

        const profile = await webApi.getUser(uid, token);
        set({
          lastCheckInDate: profile.lastCheckInDate ?? null,
          currentStreak: profile.currentStreak ?? 0,
          longestStreak: profile.longestStreak ?? 0,
          loaded: true,
          pending: false,
        });
        return;
      } catch {
        // fall through to cache
      }
    }

    const stored = readJSON<CheckInState>(STORAGE_KEY);
    if (stored) {
      set({ ...stored, loaded: true });
    } else {
      set({ loaded: true });
    }
  },

  checkIn: async (uid, getToken) => {
    const today = new Date().toISOString().slice(0, 10);
    const s = get();
    if (s.lastCheckInDate === today) {
      return {
        success: false,
        streak: s.currentStreak,
        xpReward: 0,
        coinReward: 0,
      };
    }

    const token = await getToken();
    if (token) {
      try {
        const result = await webApi.checkIn(uid, token);
        if (result.alreadyCheckedIn) {
          set({
            lastCheckInDate: today,
            currentStreak: result.streak,
            longestStreak: result.longestStreak,
            pending: false,
          });
          return {
            success: false,
            streak: result.streak,
            xpReward: 0,
            coinReward: 0,
          };
        }

        set({
          lastCheckInDate: today,
          currentStreak: result.streak,
          longestStreak: result.longestStreak,
          pending: false,
        });
        persistState({
          lastCheckInDate: today,
          currentStreak: result.streak,
          longestStreak: result.longestStreak,
          pending: false,
        });

        const currentProfile = useUserStore.getState().profile;
        if (
          currentProfile &&
          typeof result.xp === "number" &&
          typeof result.coins === "number"
        ) {
          const levelResult = getLevelProgress(
            result.xp,
            currentProfile.gamingLevel,
          );
          useUserStore.getState().setProfile({
            ...currentProfile,
            xp: result.xp,
            coins: result.coins,
            gamingLevel: levelResult.newLevel,
            rank: levelResult.newRank,
            nextLevelXp: levelResult.xpForNext,
          });
          if (levelResult.newLevel !== currentProfile.gamingLevel) {
            webApi
              .updateProfile(
                uid,
                {
                  gamingLevel: levelResult.newLevel,
                  rank: levelResult.newRank,
                  nextLevelXp: levelResult.xpForNext,
                },
                token,
              )
              .catch((err) =>
                console.warn("[CheckInStore] level sync failed:", err),
              );
          }
        }

        useStatsStore.getState().recordActivity(uid, getToken, 1);
        useUserTrophyStore.getState().check(uid, getToken);
        return {
          success: true,
          streak: result.streak,
          xpReward: result.xpReward,
          coinReward: result.coinReward,
        };
      } catch {
        // fall through to offline path
      }
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    const newStreak =
      s.lastCheckInDate === yesterdayStr ? s.currentStreak + 1 : 1;
    const newLongest = Math.max(newStreak, s.longestStreak);
    const xpReward =
      newStreak <= 3 ? 10 : newStreak <= 7 ? 25 : newStreak <= 14 ? 50 : 100;
    const coinReward =
      newStreak <= 3 ? 5 : newStreak <= 7 ? 10 : newStreak <= 14 ? 20 : 50;

    set({
      lastCheckInDate: today,
      currentStreak: newStreak,
      longestStreak: newLongest,
      pending: true,
    });
    persistState({
      lastCheckInDate: today,
      currentStreak: newStreak,
      longestStreak: newLongest,
      pending: true,
    });
    useStatsStore.getState().recordActivity(uid, getToken, 1);

    const currentProfile = useUserStore.getState().profile;
    if (currentProfile) {
      useUserStore.getState().setProfile({
        ...currentProfile,
        xp: (currentProfile.xp || 0) + xpReward,
        coins: (currentProfile.coins || 0) + coinReward,
      });
    }

    return { success: true, streak: newStreak, xpReward, coinReward };
  },

  canCheckIn: () => {
    const today = new Date().toISOString().slice(0, 10);
    return get().lastCheckInDate !== today;
  },

  reset: () =>
    set({
      lastCheckInDate: null,
      currentStreak: 0,
      longestStreak: 0,
      loaded: false,
      pending: false,
    }),
}));
