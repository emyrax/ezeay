"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useProfile } from "../../lib/profile";
import { DEMO_COURSE_ID } from "../../lib/demo/demoMode";
import { useUserStore } from "../../store/userStore";
import { useResponsive } from "../../hooks/useResponsive";
import {
  isCoachRoute,
  isTabBarHidden,
} from "../../lib/navigation";
import CampSidebar, { resolveSidebarPageMeta } from "../camp/CampSidebar";
import {
  SidebarSubNavProvider,
  useSidebarSubNav,
} from "../camp/SidebarSubNavContext";
import SpinWheel from "../camp/SpinWheel";
import NavIcon from "./NavIcon";
import TabBar from "./TabBar";
import ThemeToggle from "./ThemeToggle";

const FALLBACK_SECTIONS: Record<string, { label: string; href: string }[]> = {
  tutor: [
    { label: "Tutor Studio", href: "/app/tutor" },
    { label: "Study Plan", href: "/app/tutor/plan" },
    { label: "Practice Quiz", href: "/app/tutor/quiz" },
    { label: "AI Coach", href: "/app/coach" },
    { label: "Tutor Settings", href: "/app/tutor/settings" },
  ],
  settings: [
    { label: "Tutor Settings", href: "/app/tutor/settings" },
    { label: "Profile & Trophies", href: "/app/profile" },
    { label: "Camp Home", href: "/app" },
  ],
};

function SidebarDrawerSlot() {
  const pathname = usePathname();
  const router = useRouter();
  const subNav = useSidebarSubNav();

  if (!subNav || subNav.handlesOwnDrawer) return null;

  const { title, activeId } = resolveSidebarPageMeta(pathname);
  const fallbackLinks =
    pathname.startsWith("/app/tutor/settings")
      ? FALLBACK_SECTIONS.settings
      : pathname.startsWith("/app/tutor")
        ? FALLBACK_SECTIONS.tutor
        : [
            { label: "Camp Home", href: "/app" },
            { label: "Quests", href: "/app/quests" },
            { label: "Courses", href: "/app/quests/courses" },
            { label: "Explore Peers", href: "/app/explore" },
            { label: "AI Coach", href: "/app/coach" },
          ];

  const isLight = subNav.variant === "light";
  const open = subNav.subNavOpen;

  return (
    <aside
      aria-label={`${title} sub-navigation`}
      aria-hidden={!open}
      style={{
        position: "sticky",
        top: 12,
        height: "calc(100vh - 24px)",
        width: open ? 228 : 0,
        opacity: open ? 1 : 0,
        marginLeft: open ? 10 : 0,
        padding: open ? 16 : 0,
        borderRadius: 20,
        background: isLight
          ? "#F4F6F6"
          : "linear-gradient(180deg, #0D343B 0%, #072227 100%)",
        border: open
          ? isLight
            ? "1px solid #DCE4E2"
            : "1px solid rgba(75, 225, 200, 0.2)"
          : "none",
        color: isLight ? "#102024" : "#FFFFFF",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflowY: open ? "auto" : "hidden",
        overflowX: "hidden",
        pointerEvents: open ? "auto" : "none",
        boxShadow: open
          ? isLight
            ? "0 14px 32px rgba(8, 42, 48, 0.1)"
            : "0 18px 36px rgba(4, 24, 28, 0.24)"
          : "none",
        transition:
          "width 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease, padding 280ms cubic-bezier(0.22, 1, 0.36, 1), margin 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        flexShrink: 0,
        zIndex: 34,
      }}
    >
      {subNav.panel ? (
        subNav.panel
      ) : (
        <div style={{ minWidth: 192 }}>
          <button
            type="button"
            onClick={() => subNav.setSubNavOpen(false)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              border: "none",
              background: "transparent",
              color: "#FFFFFF",
              fontSize: 15,
              fontWeight: 700,
              padding: "4px 2px",
              cursor: "pointer",
              marginBottom: 14,
            }}
          >
            <NavIcon name="chevron-left" size={16} color="#99F6E4" />
            <span>{title}</span>
          </button>

          <nav
            aria-label={`${title} shortcuts`}
            style={{ display: "flex", flexDirection: "column", gap: 4 }}
          >
            {fallbackLinks.map((item) => {
              const active = pathname === item.href || activeId === item.href;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => router.push(item.href)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    border: "none",
                    borderRadius: 10,
                    padding: "9px 12px",
                    background: active ? "#1B5E63" : "transparent",
                    color: active ? "#FFFFFF" : "rgba(255, 255, 255, 0.8)",
                    fontSize: 13,
                    fontWeight: active ? 600 : 500,
                    cursor: "pointer",
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </aside>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { showSidebar } = useResponsive();
  const hideTabBar = isTabBarHidden(pathname);
  const hideThemeToggle = isCoachRoute(pathname);
  const { profile, isDemo, exitDemo } = useProfile();
  const setUserProfile = useUserStore((s) => s.setProfile);

  useEffect(() => {
    setUserProfile(profile);
  }, [profile, setUserProfile]);

  return (
    <SidebarSubNavProvider>
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          background: "#F4F6F6",
          color: "#102024",
          fontFamily: "var(--font-app)",
        }}
      >
        {showSidebar ? (
          <div
            className="camp-desktop-only"
            style={{
              padding: "12px 0 12px 12px",
              flexShrink: 0,
              alignItems: "flex-start",
            }}
          >
            <CampSidebar />
            <SidebarDrawerSlot />
          </div>
        ) : null}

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

        {isDemo ? (
          <div
            role="status"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 10,
              padding: "9px 16px",
              margin: showSidebar ? "12px 16px 0" : "8px 12px 0",
              borderRadius: 12,
              background: "linear-gradient(90deg, #0D343B, #115D63)",
              border: "1px solid rgba(75, 225, 200, 0.28)",
              color: "#FFFFFF",
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            <span>
              Guided Demo Mode · Exploring offline sample lessons &amp; quizzes
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {!pathname.includes(`/app/course/${DEMO_COURSE_ID}/chapter/0/lesson/0`) && (
                <button
                  type="button"
                  onClick={() =>
                    router.push(`/app/course/${DEMO_COURSE_ID}/chapter/0/lesson/0`)
                  }
                  style={{
                    border: "none",
                    borderRadius: 8,
                    padding: "5px 10px",
                    background: "#35B5A2",
                    color: "#052E2B",
                    fontSize: 12,
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Open demo lesson →
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  exitDemo();
                  router.push("/");
                }}
                style={{
                  border: "1px solid rgba(255,255,255,0.28)",
                  borderRadius: 8,
                  padding: "5px 10px",
                  background: "transparent",
                  color: "#FFFFFF",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Exit demo
              </button>
            </div>
          </div>
        ) : null}

        {children}
      </div>

      {!showSidebar && !hideTabBar ? <TabBar /> : null}

      <SpinWheel />
      </div>
    </SidebarSubNavProvider>
  );
}
