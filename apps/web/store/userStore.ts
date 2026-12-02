import { create } from "zustand";
import { webApi, type ApiUserProfile } from "../lib/api";
import { getLevelProgress } from "../services/LevelService";

interface UserState {
  profile: ApiUserProfile | null;
  xpVersion: number;
  setProfile: (profile: ApiUserProfile | null) => void;
  clearProfile: () => void;
  addRewards: (xp: number, coins: number, token: string) => Promise<boolean>;
  refreshProfile: (uid: string, token: string) => Promise<void>;
}

export const useUserStore = create<UserState>((set, get) => ({
  profile: null,
  xpVersion: 0,
  setProfile: (profile) => set({ profile }),
  clearProfile: () => set({ profile: null, xpVersion: 0 }),

  addRewards: async (xp, coins, token) => {
    const profile = get().profile;
    if (!profile) return false;

    const newXp = profile.xp + xp;
    const newCoins = profile.coins + coins;
    const levelResult = getLevelProgress(newXp, profile.gamingLevel);

    const updated: ApiUserProfile = {
      ...profile,
      xp: newXp,
      coins: newCoins,
      gamingLevel: levelResult.newLevel,
      rank: levelResult.newRank,
      nextLevelXp: levelResult.xpForNext,
    };

    set({ profile: updated, xpVersion: get().xpVersion + 1 });

    try {
      await webApi.updateProfile(
        profile.uid,
        {
          xp: newXp,
          coins: newCoins,
          gamingLevel: levelResult.newLevel,
          rank: levelResult.newRank,
          nextLevelXp: levelResult.xpForNext,
        },
        token,
      );
      return true;
    } catch (err) {
      console.warn(
        "[UserStore] addRewards failed:",
        err instanceof Error ? err.message : String(err),
      );
      set({ profile });
      return false;
    }
  },

  refreshProfile: async (uid, token) => {
    try {
      const profile = await webApi.getUser(uid, token);
      set({ profile, xpVersion: get().xpVersion + 1 });
    } catch (err) {
      console.warn(
        "[UserStore] refreshProfile failed:",
        err instanceof Error ? err.message : String(err),
      );
    }
  },
}));
