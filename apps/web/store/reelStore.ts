import { create } from "zustand";
import { friendlyError, webApi } from "../lib/api";
import type { ReelChallengeAttempt, ReelDailyProgress } from "../types/reel";

interface ReelStore {
  daily: ReelDailyProgress | null;
  dailyLoading: boolean;
  attempts: Record<string, ReelChallengeAttempt>;
  distributions: Record<string, number[]>;
  loadDaily: (token: string) => Promise<void>;
  submitChallenge: (
    token: string,
    itemKey: string,
    courseId: string,
    chapterIndex: number,
    subtopicIndex: number,
    selectedIndex: number,
  ) => Promise<ReelChallengeAttempt | null>;
  reset: () => void;
}

export const useReelStore = create<ReelStore>((set, get) => ({
  daily: null,
  dailyLoading: false,
  attempts: {},
  distributions: {},

  loadDaily: async (token) => {
    if (get().dailyLoading) return;
    set({ dailyLoading: true });
    try {
      const daily = await webApi.community.daily(token);
      set({ daily, dailyLoading: false });
    } catch (err) {
      console.warn(
        "[ReelStore] loadDaily failed:",
        err instanceof Error ? err.message : String(err),
      );
      set({ dailyLoading: false });
    }
  },

  submitChallenge: async (
    token,
    itemKey,
    courseId,
    chapterIndex,
    subtopicIndex,
    selectedIndex,
  ) => {
    try {
      const response = await webApi.community.challenge(
        courseId,
        { chapterIndex, subtopicIndex, selectedIndex },
        token,
      );
      set((state) => ({
        attempts: { ...state.attempts, [itemKey]: response.attempt },
        distributions: {
          ...state.distributions,
          [itemKey]: response.distribution,
        },
        daily: response.daily,
      }));
      return response.attempt;
    } catch (err) {
      console.error("[ReelStore] submitChallenge failed:", friendlyError(err));
      return null;
    }
  },

  reset: () => set({ daily: null, attempts: {}, distributions: {} }),
}));
