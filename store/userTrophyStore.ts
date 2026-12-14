import { create } from "zustand";
import { webApi } from "../lib/api";
import { readJSON, writeJSON } from "../lib/storage";
import type { UserTrophy } from "../types/userTrophy";

const TROPHY_STORAGE_KEY = "yuinx_user_trophies_v1";

interface UserTrophyStore {
  trophies: UserTrophy[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
  fetchTrophies: (
    userId: string,
    getToken: () => Promise<string | null>,
  ) => Promise<void>;
  earnedTrophyIds: () => string[];
  isEarned: (trophyId: string) => boolean;
  check: (
    userId: string,
    getToken: () => Promise<string | null>,
  ) => Promise<void>;
  retry: () => Promise<void>;
  reset: () => void;
}

let lastFetchParams: {
  userId: string;
  getToken: () => Promise<string | null>;
} | null = null;

export const useUserTrophyStore = create<UserTrophyStore>((set, get) => ({
  trophies: [],
  loaded: false,
  loading: false,
  error: null,

  fetchTrophies: async (userId, getToken) => {
    if (get().loading) return;

    lastFetchParams = { userId, getToken };
    set({ loading: true, error: null });

    const stored = readJSON<UserTrophy[]>(TROPHY_STORAGE_KEY);
    if (stored) {
      set({ trophies: stored, loaded: true, loading: false });
    }

    const token = await getToken();
    if (token) {
      try {
        const result = await webApi.getUserTrophies(userId, token);
        writeJSON(TROPHY_STORAGE_KEY, result);
        set({ trophies: result, loaded: true, loading: false, error: null });
        return;
      } catch (err) {
        console.warn(
          "[UserTrophyStore] API fetch failed:",
          err instanceof Error ? err.message : String(err),
        );
      }
    }

    if (!get().loaded) {
      set({ loaded: true, loading: false, trophies: [] });
    }
  },

  earnedTrophyIds: () => get().trophies.map((t) => t.trophyId),

  isEarned: (trophyId) => get().trophies.some((t) => t.trophyId === trophyId),

  check: async (userId, getToken) => {
    const token = await getToken();
    if (!token) return;
    try {
      const result = await webApi.checkUserTrophies(userId, token);
      if (result.awarded && result.awarded.length > 0) {
        const merged = [...get().trophies, ...result.awarded];
        writeJSON(TROPHY_STORAGE_KEY, merged);
        set({ trophies: merged, loaded: true });
      }
    } catch (err) {
      console.warn("[UserTrophyStore] check failed:", err);
    }
  },

  retry: async () => {
    if (lastFetchParams) {
      await get().fetchTrophies(
        lastFetchParams.userId,
        lastFetchParams.getToken,
      );
    }
  },

  reset: () => {
    lastFetchParams = null;
    set({ trophies: [], loaded: false, loading: false, error: null });
  },
}));
