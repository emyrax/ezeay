import { create } from "zustand";
import { readJSON, writeJSON } from "../lib/storage";
import type { TutorPlan, TutorPlanFormInput } from "../types/tutor";

const STORAGE_KEY = "yuinx_tutor_plan_v1";

interface PersistedPlan {
  plan: TutorPlan | null;
  input: TutorPlanFormInput | null;
  savedKeys: string[];
}

interface TutorPlanStore extends PersistedPlan {
  loaded: boolean;
  load: () => void;
  setPlan: (plan: TutorPlan, input: TutorPlanFormInput) => void;
  markSaved: (keys: string[]) => void;
  reset: () => void;
}

function persist(state: PersistedPlan): void {
  writeJSON(STORAGE_KEY, state);
}

export const useTutorPlanStore = create<TutorPlanStore>((set, get) => ({
  plan: null,
  input: null,
  savedKeys: [],
  loaded: false,

  load: () => {
    if (get().loaded) return;
    const stored = readJSON<PersistedPlan>(STORAGE_KEY);
    set({
      plan: stored?.plan ?? null,
      input: stored?.input ?? null,
      savedKeys: Array.isArray(stored?.savedKeys) ? stored.savedKeys : [],
      loaded: true,
    });
  },

  setPlan: (plan, input) => {
    const savedKeys: string[] = [];
    set({ plan, input, savedKeys });
    persist({ plan, input, savedKeys });
  },

  markSaved: (keys) => {
    const savedKeys = [...new Set([...get().savedKeys, ...keys])];
    set({ savedKeys });
    const { plan, input } = get();
    persist({ plan, input, savedKeys });
  },

  reset: () => {
    set({ plan: null, input: null, savedKeys: [] });
    persist({ plan: null, input: null, savedKeys: [] });
  },
}));
