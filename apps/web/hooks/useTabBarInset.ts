"use client";

import { NAV } from "../lib/layout";
import { useResponsive } from "./useResponsive";

export function useTabBarInset(nativeInset: number): number {
  const { showSidebar } = useResponsive();
  return showSidebar ? NAV.desktopContentInset : nativeInset;
}
