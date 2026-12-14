export const MISSION_ORDER = ["checkin", "bounty", "spin", "share"] as const;
export type MissionKey = (typeof MISSION_ORDER)[number];

export const ALL_MISSION_KEYS: MissionKey[] = [...MISSION_ORDER];

export interface MissionDef {
  key: MissionKey;
  title: string;
  /**
   * Icon name as a string so the data stays platform-neutral. Mobile maps these
   * to `@expo/vector-icons` glyphs, web maps them to its inline `NavIcon` set.
   */
  icon: string;
  description: string;
  xp: number;
  coins: number;
}

export interface MissionCompletion {
  rewarded: boolean;
  at: number;
}

export const MISSION_DEFS: MissionDef[] = [
  {
    key: "checkin",
    title: "Daily check-in",
    icon: "calendar-check",
    description: "Check in to keep your streak alive",
    xp: 10,
    coins: 5,
  },
  {
    key: "bounty",
    title: "Plan your day",
    icon: "target",
    description: "Claim a bounty to set today's focus",
    xp: 20,
    coins: 10,
  },
  {
    key: "spin",
    title: "Take a spin",
    icon: "refresh",
    description: "Spin the wheel for a bonus",
    xp: 5,
    coins: 2,
  },
  {
    key: "share",
    title: "Share knowledge",
    icon: "users",
    description: "Share a course with the community",
    xp: 15,
    coins: 8,
  },
];

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function computeCycleKey(now: Date = new Date()): string {
  const hour = now.getHours();
  const date = new Date(now);
  let suffix = "AM";
  if (hour >= 18) {
    suffix = "PM";
  } else if (hour < 6) {
    date.setDate(date.getDate() - 1);
    suffix = "PM";
  }
  const key = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}`;
  return `${key}:${suffix}`;
}

export function getCycleLabel(cycleKey: string | null): string {
  if (!cycleKey) return "";
  return cycleKey.endsWith(":AM") ? "Morning" : "Evening";
}
