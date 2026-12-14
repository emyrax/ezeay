"use client";

import { create } from "zustand";
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from "zustand/middleware";
import type { ThemeMode } from "../lib/theme/resolve";

export type { ThemeMode };

interface ThemeState {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  reset: () => void;
}

export const THEME_STORAGE_KEY = "@yuinx_theme_v1";

const memoryStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

function getStorage(): StateStorage {
  if (typeof window === "undefined") return memoryStorage;
  try {
    return window.localStorage;
  } catch {
    return memoryStorage;
  }
}

function isThemeMode(value: unknown): value is ThemeMode {
  return value === "dark" || value === "light" || value === "system";
}

/**
 * Persisted appearance preference. Defaults to "dark" so the app keeps its
 * original look until a user opts into light or follows the system setting.
 */
export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: "dark",
      setMode: (mode) => set({ mode: isThemeMode(mode) ? mode : "dark" }),
      reset: () => set({ mode: "dark" }),
    }),
    {
      name: THEME_STORAGE_KEY,
      storage: createJSONStorage(getStorage),
      skipHydration: true,
    },
  ),
);
