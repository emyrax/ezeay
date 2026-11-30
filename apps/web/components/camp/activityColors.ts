import type { ThemeColors } from "../../constants/themes";

export const ACTIVITY_LEVEL_COLORS = [
  "#1E5FBF",
  "#2d8dfc",
  "#38BDF8",
  "#7DD3FC",
] as const;

export function activityColor(
  count: number,
  level: number,
  theme: ThemeColors,
): string {
  if (count <= 0 || level <= 0) return theme.surfaceAlt;
  return ACTIVITY_LEVEL_COLORS[Math.min(level, 4) - 1];
}
