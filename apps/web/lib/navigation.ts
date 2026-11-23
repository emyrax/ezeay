export type TabIconKey = "compass" | "quests" | "explore" | "profile";

export interface TabItem {
  name: string;
  title: string;
  icon: TabIconKey;
  href: string;
  accessibilityLabel: string;
}

export const HOME_HREF = "/app";
export const TUTOR_HREF = "/app/tutor";

export const TAB_ITEMS: TabItem[] = [
  {
    name: "camp",
    title: "CAMP",
    icon: "compass",
    href: HOME_HREF,
    accessibilityLabel: "Navigate to Camp",
  },
  {
    name: "quests",
    title: "QUESTS",
    icon: "quests",
    href: "/app/quests",
    accessibilityLabel: "Navigate to Quests",
  },
  {
    name: "explore",
    title: "EXPLORE",
    icon: "explore",
    href: "/app/explore",
    accessibilityLabel: "Navigate to Explore",
  },
  {
    name: "profile",
    title: "PROFILE",
    icon: "profile",
    href: "/app/profile",
    accessibilityLabel: "Navigate to Profile",
  },
];

/**
 * Routes whose screen renders without the floating bottom tab bar. The AI
 * Tutor chat takes over the full viewport, matching the mobile coach route.
 */
export function isTabBarHidden(pathname: string): boolean {
  return pathname === TUTOR_HREF || pathname.startsWith(`${TUTOR_HREF}/`);
}

export function isTabActive(pathname: string, href: string): boolean {
  if (href === HOME_HREF) return pathname === HOME_HREF;
  return pathname === href || pathname.startsWith(`${href}/`);
}
