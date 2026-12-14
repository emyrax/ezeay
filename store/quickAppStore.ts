import { create } from "zustand";
import { readJSON, writeJSON } from "../lib/storage";

export interface QuickApp {
  id: string;
  icon: string;
  label: string;
  route?: string;
}

export const ALL_APPS: QuickApp[] = [
  { id: "study", icon: "book", label: "Study" },
  { id: "notes", icon: "notebook", label: "My Notes" },
  { id: "paddi", icon: "sparkles", label: "Agent" },
  { id: "resources", icon: "layers", label: "Resources" },
  {
    id: "courses",
    icon: "book",
    label: "Courses",
    route: "/app/quests",
  },
  { id: "stats", icon: "activity", label: "Stats", route: "/app/explore" },
  { id: "profile", icon: "profile", label: "Profile", route: "/app/profile" },
  { id: "schedule", icon: "calendar", label: "Schedule" },
  { id: "trophies", icon: "trophy", label: "Trophies" },
  { id: "ai-tutor", icon: "tutor", label: "AI Tutor", route: "/app/tutor" },
  { id: "settings", icon: "more", label: "Settings" },
  { id: "community", icon: "users", label: "Community" },
];

const DEFAULT_VISIBLE = ["courses", "notes", "paddi", "schedule"];
const STORAGE_KEY = "yuinx_quick_apps_v1";

interface QuickAppState {
  visibleIds: string[];
  setVisibleIds: (ids: string[]) => void;
  addApp: (id: string) => void;
  removeApp: (id: string) => void;
  moveUp: (id: string) => void;
  moveDown: (id: string) => void;
  resetToDefaults: () => void;
  load: () => void;
}

function persist(ids: string[]): void {
  writeJSON(STORAGE_KEY, ids);
}

export const useQuickAppStore = create<QuickAppState>((set, get) => ({
  visibleIds: DEFAULT_VISIBLE,

  setVisibleIds: (visibleIds) => {
    set({ visibleIds });
    persist(visibleIds);
  },

  addApp: (id) => {
    if (get().visibleIds.includes(id)) return;
    const visibleIds = [...get().visibleIds, id];
    set({ visibleIds });
    persist(visibleIds);
  },

  removeApp: (id) => {
    const visibleIds = get().visibleIds.filter((v) => v !== id);
    set({ visibleIds });
    persist(visibleIds);
  },

  moveUp: (id) => {
    const ids = [...get().visibleIds];
    const idx = ids.indexOf(id);
    if (idx <= 0) return;
    [ids[idx - 1], ids[idx]] = [ids[idx], ids[idx - 1]];
    set({ visibleIds: ids });
    persist(ids);
  },

  moveDown: (id) => {
    const ids = [...get().visibleIds];
    const idx = ids.indexOf(id);
    if (idx === -1 || idx >= ids.length - 1) return;
    [ids[idx], ids[idx + 1]] = [ids[idx + 1], ids[idx]];
    set({ visibleIds: ids });
    persist(ids);
  },

  resetToDefaults: () => {
    set({ visibleIds: DEFAULT_VISIBLE });
    persist(DEFAULT_VISIBLE);
  },

  load: () => {
    const stored = readJSON<string[]>(STORAGE_KEY);
    if (stored && Array.isArray(stored)) {
      set({ visibleIds: stored });
    }
  },
}));

export function getVisibleApps(ids: string[]): QuickApp[] {
  const map = new Map(ALL_APPS.map((a) => [a.id, a]));
  return ids
    .map((id) => map.get(id))
    .filter((app): app is QuickApp => Boolean(app));
}

export const ACTION_ITEM_WIDTH = 68;
const GRADIENT_USABLE_INSET = 8;

export function getMaxVisibleApps(width: number): number {
  const fits = Math.floor((width - GRADIENT_USABLE_INSET) / ACTION_ITEM_WIDTH);
  return Math.max(2, Math.min(fits - 1, ALL_APPS.length));
}
