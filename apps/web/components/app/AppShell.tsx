"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useProfile } from "../../lib/profile";
import { useUserStore } from "../../store/userStore";
import { useResponsive } from "../../hooks/useResponsive";
import { useThemeColors } from "../../hooks/useTheme";
import {
  isCampRoute,
  isCoachRoute,
  isCourseRoute,
  isExploreRoute,
  isQuestDashboardRoute,
  isTabBarHidden,
} from "../../lib/navigation";
import AppSidebar from "./AppSidebar";
import SpinWheel from "../camp/SpinWheel";
import TabBar from "./TabBar";
import ThemeToggle from "./ThemeToggle";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const theme = useThemeColors();
  const pathname = usePathname();
  const { showSidebar } = useResponsive();
  const hideTabBar = isTabBarHidden(pathname);
  const hideThemeToggle = isCoachRoute(pathname);
  const renderSidebar =
    showSidebar &&
    !isCampRoute(pathname) &&
    !isCoachRoute(pathname) &&
    !isExploreRoute(pathname) &&
    !isQuestDashboardRoute(pathname) &&
    !isCourseRoute(pathname);
  const { profile } = useProfile();
  const setUserProfile = useUserStore((s) => s.setProfile);

  useEffect(() => {
    setUserProfile(profile);
  }, [profile, setUserProfile]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: theme.bg,
        color: theme.text,
        fontFamily: "var(--font-app)",
      }}
    >
      {renderSidebar ? <AppSidebar /> : null}

      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          position: "relative",
        }}
      >
        {!showSidebar && pathname !== "/app" && !hideThemeToggle ? (
          <div
            style={{
              position: "fixed",
              top: "calc(env(safe-area-inset-top) + 12px)",
              right: 12,
              zIndex: 50,
            }}
          >
            <ThemeToggle compact />
          </div>
        ) : null}

        {children}
      </div>

      {!showSidebar && !hideTabBar ? <TabBar /> : null}

      <SpinWheel />
    </div>
  );
}
