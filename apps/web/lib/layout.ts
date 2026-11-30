export const BREAKPOINTS = {
  tablet: 640,
  laptop: 1024,
  desktop: 1440,
} as const;

export type Breakpoint = "phone" | "tablet" | "laptop" | "desktop";

export const CONTENT_WIDTHS = {
  reading: 760,
  standard: 960,
  wide: 1200,
  full: 0,
} as const;

export type ContentWidth = keyof typeof CONTENT_WIDTHS;

export const GUTTERS: Record<Breakpoint, number> = {
  phone: 16,
  tablet: 24,
  laptop: 32,
  desktop: 32,
};

export const NAV = {
  sidebarWidth: 88,
  sidebarExpandedWidth: 272,
  sidebarItemHeight: 52,
  sidebarIconSize: 24,
  sidebarMinWidth: 1024,
  sidebarTabletMinWidth: 768,
  tabBarHeight: 64,
  tabBarRadius: 20,
  tabBarMaxWidth: 560,
  tabBarSideInset: 16,
  tabBarBottomInset: 24,
  desktopContentInset: 24,
} as const;

export const THREADS = {
  ultraWideMinWidth: 1720,
  threePaneMinWidth: 1280,
  twoPaneMinWidth: 768,
  feedMaxWidth: 640,
  feedMaxWidthCompact: 680,
  feedMaxWidthUltraWide: 660,
  leftRailWidth: 272,
  rightRailWidth: 300,
  rightRailWidthUltraWide: 320,
  columnGap: 20,
  ultraWideGap: 24,
  ultraWideMaxWidth: 1720,
} as const;

export const TOAST_MAX_WIDTH = 420;

export const DIALOG_WIDTHS = {
  compact: 400,
  picker: 520,
  form: 560,
} as const;

export const QUEST_CARD_MIN_WIDTH = 320;

export const EXPLORE = {
  contentMaxWidth: 1200,
  topBarMaxWidth: 960,
  stageMaxWidth: 600,
  stageMaxWidthLaptop: 520,
  panelWidth: 300,
  panelWidthDesktop: 360,
  gap: 20,
  gapDesktop: 28,
  cardRadius: 28,
  cardRadiusDesktop: 30,
  contentInsetCompact: 12,
  contentInset: 16,
  contentInsetWide: 24,
  webTabBarInset: NAV.tabBarHeight + NAV.tabBarBottomInset + 12,
} as const;
