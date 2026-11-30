import type { ThemeColors } from "../../constants/themes";

/**
 * Onboarding is an always-dark "night camp" surface, so these tokens are fixed
 * rather than pulled from the runtime light/dark theme.
 */
export const ONBOARDING_COLORS = {
  bg: "#070A10",
  surface: "#0E1524",
  surfaceAlt: "#131D31",
  surfaceRaised: "#182541",
  border: "#233149",
  borderLight: "#1B2740",
  text: "#F4F7FF",
  textSecondary: "#A7B5CC",
  textMuted: "#6F8099",
  primary: "#2F7CFF",
  primarySoft: "rgba(47, 124, 255, 0.16)",
  accent: "#38BDF8",
  success: "#34D399",
  warning: "#FBBF24",
  danger: "#F87171",
  gold: "#FDE68A",
  shadow: "rgba(2, 6, 23, 0.55)",
} as const;

export const onboardingTheme: ThemeColors = {
  bg: ONBOARDING_COLORS.bg,
  surface: ONBOARDING_COLORS.surface,
  surfaceAlt: ONBOARDING_COLORS.surfaceAlt,
  glass: "rgba(14, 21, 36, 0.82)",
  text: ONBOARDING_COLORS.text,
  textSecondary: ONBOARDING_COLORS.textSecondary,
  textMuted: ONBOARDING_COLORS.textMuted,
  primary: ONBOARDING_COLORS.primary,
  primaryLight: ONBOARDING_COLORS.primarySoft,
  accent: ONBOARDING_COLORS.accent,
  success: ONBOARDING_COLORS.success,
  warning: ONBOARDING_COLORS.warning,
  danger: ONBOARDING_COLORS.danger,
  info: ONBOARDING_COLORS.accent,
  border: ONBOARDING_COLORS.border,
  borderLight: ONBOARDING_COLORS.borderLight,
  cardBg: ONBOARDING_COLORS.surface,
  cardBgLight: ONBOARDING_COLORS.surfaceAlt,
  tabBg: ONBOARDING_COLORS.surface,
  tabBorder: ONBOARDING_COLORS.border,
  tabActive: ONBOARDING_COLORS.primary,
  tabInactive: ONBOARDING_COLORS.textMuted,
  gradientStart: "#132B57",
  gradientMid: "#0B1730",
  gradientEnd: ONBOARDING_COLORS.bg,
  shadow: ONBOARDING_COLORS.shadow,
};
