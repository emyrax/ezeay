import { create } from "zustand";
import { readJSON, writeJSON } from "../lib/storage";

const SPIN_STORAGE_KEY = "yuinx_spin_v1";

const DAILY_LIMIT = 3;
const COOLDOWN_MS = 30 * 60 * 1000;

interface SpinState {
  spinsRemaining: number;
  lastSpinAt: number | null;
  lastSpinDate: string | null;
  totalSpins: number;
}

interface SpinStore extends SpinState {
  wheelVisible: boolean;
  canSpin: () => boolean;
  useSpin: () => boolean;
  openWheel: () => void;
  closeWheel: () => void;
  resetDailySpins: () => Promise<void>;
  load: () => Promise<void>;
  reset: () => void;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export const useSpinStore = create<SpinStore>((set, get) => ({
  spinsRemaining: DAILY_LIMIT,
  lastSpinAt: null,
  lastSpinDate: null,
  totalSpins: 0,
  wheelVisible: false,

  openWheel: () => set({ wheelVisible: true }),

  closeWheel: () => set({ wheelVisible: false }),

  canSpin: () => {
    const s = get();
    if (s.spinsRemaining <= 0) return false;
    if (s.lastSpinAt && Date.now() - s.lastSpinAt < COOLDOWN_MS) return false;
    return true;
  },

  useSpin: () => {
    const s = get();
    if (!s.canSpin()) return false;
    const data = {
      spinsRemaining: s.spinsRemaining - 1,
      lastSpinAt: Date.now(),
      lastSpinDate: getTodayKey(),
      totalSpins: s.totalSpins + 1,
    };
    set(data);
    writeJSON(SPIN_STORAGE_KEY, data);
    return true;
  },

  resetDailySpins: async () => {
    const data = readJSON<SpinState>(SPIN_STORAGE_KEY) ?? ({} as SpinState);
    writeJSON(SPIN_STORAGE_KEY, { ...data, spinsRemaining: DAILY_LIMIT });
    set({ spinsRemaining: DAILY_LIMIT });
  },

  load: async () => {
    const parsed = readJSON<SpinState>(SPIN_STORAGE_KEY);
    if (!parsed) return;
    const today = getTodayKey();
    if (parsed.lastSpinDate !== today) {
      set({
        spinsRemaining: DAILY_LIMIT,
        lastSpinAt: null,
        lastSpinDate: today,
      });
    } else {
      set({
        spinsRemaining: parsed.spinsRemaining ?? DAILY_LIMIT,
        lastSpinAt: parsed.lastSpinAt ?? null,
        lastSpinDate: parsed.lastSpinDate ?? today,
        totalSpins: parsed.totalSpins ?? 0,
      });
    }
  },

  reset: () =>
    set({
      spinsRemaining: DAILY_LIMIT,
      lastSpinAt: null,
      lastSpinDate: null,
      totalSpins: 0,
      wheelVisible: false,
    }),
}));
