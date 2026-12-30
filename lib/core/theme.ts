export type ThemeMode = "dark" | "light" | "system";
export type ResolvedTheme = "light" | "dark";
/** Mirrors React Native's `ColorSchemeName`, including "unspecified". */
export type SystemScheme = "light" | "dark" | "unspecified" | null | undefined;

/**
 * Resolve the concrete theme name from the stored preference.
 *
 * - "system" follows the OS scheme, defaulting to dark when unknown.
 * - Anything else resolves to itself (only "light" gets light).
 */
export function resolveThemeMode(
  mode: ThemeMode,
  systemScheme: SystemScheme,
): ResolvedTheme {
  if (mode === "system") {
    return systemScheme === "light" ? "light" : "dark";
  }
  return mode === "light" ? "light" : "dark";
}

export interface ThemeColors {
  bg: string;
  surface: string;
  surfaceAlt: string;
  glass: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryLight: string;
  accent: string;
  success: string;
  warning: string;
  danger: string;
  info: string;
  border: string;
  borderLight: string;
  cardBg: string;
  cardBgLight: string;
  tabBg: string;
  tabBorder: string;
  tabActive: string;
  tabInactive: string;
  gradientStart: string;
  gradientMid: string;
  gradientEnd: string;
  shadow: string;
}

/** Dark palette — Mandarin Orange, Forest Green & Crest Yellow theme. */
export const appTheme: ThemeColors = {
  bg: "#071610",
  surface: "#0C2219",
  surfaceAlt: "#123023",
  glass: "rgba(12, 34, 25, 0.85)",
  text: "#ffffff",
  textSecondary: "#cce0d5",
  textMuted: "#93b0a0",
  primary: "#FD580A",
  primaryLight: "rgba(253, 88, 10, 0.16)",
  accent: "#EBFF54",
  success: "#0B6C41",
  warning: "#EBFF54",
  danger: "#EF4444",
  info: "#FD580A",
  border: "#214D39",
  borderLight: "#163829",
  cardBg: "#0C2219",
  cardBgLight: "#123023",
  tabBg: "rgba(7, 22, 16, 0.92)",
  tabBorder: "#214D39",
  tabActive: "#FD580A",
  tabInactive: "#7A9E8B",
  gradientStart: "#EBFF54",
  gradientMid: "#FD580A",
  gradientEnd: "#0B6C41",
  shadow: "#FD580A",
};

/**
 * Light palette — Forest Green & Mandarin Orange light theme.
 *
 * `primary` (#0B6C41) clears 4.5:1 against white so it reads as an
 * accessible accent fill and accent-on-surface text.
 */
export const lightTheme: ThemeColors = {
  bg: "#FAF9F5",
  surface: "#FFFFFF",
  surfaceAlt: "#F1F5EF",
  glass: "rgba(255, 255, 255, 0.85)",
  text: "#0B1912",
  textSecondary: "#3F574B",
  textMuted: "#647A6E",
  primary: "#0B6C41",
  primaryLight: "rgba(11, 108, 65, 0.12)",
  accent: "#FD580A",
  success: "#0B6C41",
  warning: "#FD580A",
  danger: "#DC2626",
  info: "#0B6C41",
  border: "#E0E6DC",
  borderLight: "#ECF0E9",
  cardBg: "#FFFFFF",
  cardBgLight: "#FAF9F5",
  tabBg: "rgba(255, 255, 255, 0.92)",
  tabBorder: "#E0E6DC",
  tabActive: "#0B6C41",
  tabInactive: "#647A6E",
  gradientStart: "#EBFF54",
  gradientMid: "#FD580A",
  gradientEnd: "#0B6C41",
  shadow: "#0B6C41",
};

/** Backwards-compatible alias — `appTheme` is the dark theme. */
export const darkTheme = appTheme;

export function themeFor(resolved: ResolvedTheme): ThemeColors {
  return resolved === "light" ? lightTheme : appTheme;
}
