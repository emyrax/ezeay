"use client";

import { getBreakpoint, getGridColumns, getThreadsLayout } from "../lib/responsive";
import { NAV } from "../lib/layout";
import { useViewport } from "../lib/useViewport";

export function useResponsive() {
  const { width, height } = useViewport();
  const layout = getThreadsLayout(width);

  return {
    width,
    height,
    breakpoint: getBreakpoint(width),
    ...layout,
    isWeb: true,
    isLaptopUp: width >= NAV.sidebarMinWidth,
    isTabletUp: width >= NAV.sidebarTabletMinWidth,
    isWebWide: width >= NAV.sidebarMinWidth,
    isDesktop: width >= NAV.sidebarMinWidth,
    gridColumns: (minCardWidth: number, gap?: number, max?: number) =>
      getGridColumns(width, minCardWidth, gap, max),
  };
}
