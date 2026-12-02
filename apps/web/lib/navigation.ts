export type TabIconKey = "compass" | "quests" | "explore" | "profile";

export interface TabItem {
  name: string;
  title: string;
  label: string;
  icon: TabIconKey;
  href: string;
  accessibilityLabel: string;
}

export const HOME_HREF = "/app";
export const TUTOR_HREF = "/app/tutor";
export const COACH_HREF = "/app/coach";
export const QUESTS_HREF = "/app/quests";
export const EXPLORE_HREF = "/app/explore";
export const COURSE_HREF = "/app/course";

export function isCampRoute(pathname: string): boolean {
  return pathname === HOME_HREF;
}

export function isExploreRoute(pathname: string): boolean {
  return pathname === EXPLORE_HREF || pathname.startsWith(`${EXPLORE_HREF}/`);
}

/**
 * The Quests dashboard renders its own dual-pane sidebar, so the global app
 * sidebar is suppressed for this route only.
 */
export function isQuestDashboardRoute(pathname: string): boolean {
  return pathname === QUESTS_HREF || pathname.startsWith(`${QUESTS_HREF}/`);
}

export function isCourseRoute(pathname: string): boolean {
  return pathname === COURSE_HREF || pathname.startsWith(`${COURSE_HREF}/`);
}

export const TAB_ITEMS: TabItem[] = [
  {
    name: "camp",
    title: "CAMP",
    label: "Camp",
    icon: "compass",
    href: HOME_HREF,
    accessibilityLabel: "Navigate to Camp",
  },
  {
    name: "quests",
    title: "QUESTS",
    label: "Quests",
    icon: "quests",
    href: "/app/quests",
    accessibilityLabel: "Navigate to Quests",
  },
  {
    name: "explore",
    title: "EXPLORE",
    label: "Explore",
    icon: "explore",
    href: "/app/explore",
    accessibilityLabel: "Navigate to Explore",
  },
  {
    name: "profile",
    title: "PROFILE",
    label: "Profile",
    icon: "profile",
    href: "/app/profile",
    accessibilityLabel: "Navigate to Profile",
  },
];

/**
 * Routes whose screen renders without the floating bottom tab bar. The Coach
 * and AI Tutor surfaces take over the full viewport, matching mobile.
 */
export function isTabBarHidden(pathname: string): boolean {
  return isCoachRoute(pathname) || isTutorRoute(pathname);
}

export function isCoachRoute(pathname: string): boolean {
  return pathname === COACH_HREF || pathname.startsWith(`${COACH_HREF}/`);
}

export function isTutorRoute(pathname: string): boolean {
  return pathname === TUTOR_HREF || pathname.startsWith(`${TUTOR_HREF}/`);
}

export function isTabActive(pathname: string, href: string): boolean {
  if (href === HOME_HREF) return pathname === HOME_HREF;
  return pathname === href || pathname.startsWith(`${href}/`);
}
