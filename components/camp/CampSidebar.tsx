"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import {
  CampLogo3D,
  CampSidebarIcon3D,
  type CampSidebarIconName,
} from "./CampIcons3D";
import { useCheckInStore } from "../../store/checkInStore";
import NavIcon from "../app/NavIcon";
import { useSidebarSubNav } from "./SidebarSubNavContext";

const SIDEBAR_STORAGE_KEY = "yuinx_camp_sidebar_expanded";

export interface CampNavEntry {
  id: string;
  label: string;
  icon: CampSidebarIconName;
  href?: string;
}

const NAV_ITEMS: CampNavEntry[] = [
  { id: "camp", label: "Camp", icon: "dashboard", href: "/app" },
  { id: "quests", label: "Quests", icon: "challenges", href: "/app/quests" },
  {
    id: "challenges",
    label: "Challenges",
    icon: "courses",
    href: "/app/quests/courses",
  },
  { id: "coach", label: "Coach", icon: "messages", href: "/app/coach" },
  {
    id: "certificates",
    label: "Certificates",
    icon: "certificates",
    href: "/app/profile",
  },
  { id: "peers", label: "Peers", icon: "peers", href: "/app/explore" },
  { id: "notifications", label: "Notifications", icon: "notifications" },
];

export function resolveSidebarPageMeta(pathname: string): {
  title: string;
  activeId: string;
} {
  if (pathname === "/app") {
    return { title: "Camp", activeId: "camp" };
  }
  if (pathname.startsWith("/app/quests/courses")) {
    return { title: "Challenges", activeId: "challenges" };
  }
  if (pathname.startsWith("/app/quests")) {
    return { title: "Quests", activeId: "quests" };
  }
  if (pathname.startsWith("/app/explore")) {
    return { title: "Explore", activeId: "peers" };
  }
  if (pathname.startsWith("/app/profile")) {
    return { title: "Profile", activeId: "certificates" };
  }
  if (pathname.startsWith("/app/coach")) {
    return { title: "Coach", activeId: "coach" };
  }
  if (pathname.startsWith("/app/tutor/settings")) {
    return { title: "Settings", activeId: "settings" };
  }
  if (pathname.startsWith("/app/tutor")) {
    return { title: "Tutor", activeId: "coach" };
  }
  if (pathname.startsWith("/app/course")) {
    return { title: "Course", activeId: "quests" };
  }
  return { title: "Camp", activeId: "camp" };
}

interface CampSidebarProps {
  activeItem?: string;
  onSelectItem?: (entry: CampNavEntry) => void;
  onOpenNotifications?: () => void;
  unreadNotifications?: number;
}

export default function CampSidebar({
  activeItem,
  onSelectItem,
  onOpenNotifications,
  unreadNotifications,
}: CampSidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { signOut } = useClerk();
  const lastCheckInDate = useCheckInStore((s) => s.lastCheckInDate);
  const subNav = useSidebarSubNav();

  const [isExpanded, setIsExpanded] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const todayIso = new Date().toISOString().slice(0, 10);
  const defaultUnread = lastCheckInDate === todayIso ? 0 : 1;
  const badgeCount = unreadNotifications ?? defaultUnread;

  const { title: dynamicTitle, activeId } = resolveSidebarPageMeta(pathname);
  const resolvedActive = activeItem ?? activeId;
  const activeEntryIcon: CampSidebarIconName =
    resolvedActive === "settings"
      ? "settings"
      : NAV_ITEMS.find((item) => item.id === resolvedActive)?.icon ?? "dashboard";

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (saved === "true") setIsExpanded(true);
    } catch {
      // ignore storage access issues
    }
  }, []);

  const toggleExpanded = () => {
    setIsExpanded((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore storage access issues
      }
      return next;
    });
  };

  const handleNavClick = (entry: CampNavEntry) => {
    onSelectItem?.(entry);
    if (entry.id === "notifications") {
      if (onOpenNotifications) onOpenNotifications();
      else setNotifOpen(true);
      return;
    }
    if (entry.href) {
      router.push(entry.href);
    }
  };

  const handleLogout = async () => {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Are you sure you want to sign out?")
    ) {
      return;
    }
    await signOut({ redirectUrl: "/" });
  };

  const renderNavRow = (
    entry: CampNavEntry,
    isActive: boolean,
    labelOverride?: string,
  ) => {
    const label = labelOverride ?? entry.label;
    const showBadge =
      entry.id === "notifications" && badgeCount > 0 && isExpanded;

    return (
      <button
        key={entry.id === "dashboard" ? "dynamic-dashboard" : entry.id}
        type="button"
        onClick={() => handleNavClick(entry)}
        aria-label={label}
        aria-current={isActive ? "page" : undefined}
        className="camp-rail-item"
        style={{
          width: isExpanded ? "100%" : 48,
          height: 44,
          borderRadius: isExpanded ? 14 : 9999,
          border: isActive
            ? "1px solid rgba(94, 234, 212, 0.28)"
            : "1px solid transparent",
          background: isActive
            ? "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.22) 0%, rgba(53,181,162,0.16) 62%, rgba(255,255,255,0.06) 100%)"
            : "transparent",
          boxShadow: isActive
            ? "inset 0 1px 4px rgba(255,255,255,0.22), 0 6px 16px rgba(2, 16, 18, 0.35)"
            : "none",
          display: "flex",
          alignItems: "center",
          justifyContent: isExpanded ? "flex-start" : "center",
          gap: 12,
          padding: isExpanded ? "0 12px" : 0,
          color: isActive ? "#FFFFFF" : "#B8D0D2",
          cursor: "pointer",
          flexShrink: 0,
        }}
      >
        <span
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 24,
            height: 24,
            flexShrink: 0,
          }}
        >
          <CampSidebarIcon3D name={entry.icon} active={isActive} size={21} />
        </span>

        {isExpanded ? (
          <span
            style={{
              flex: 1,
              textAlign: "left",
              fontSize: 13.5,
              fontWeight: isActive ? 700 : 500,
              color: isActive ? "#FFFFFF" : "rgba(255, 255, 255, 0.8)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {label}
          </span>
        ) : (
          <span className="camp-rail-tooltip" aria-hidden="true">
            {label}
          </span>
        )}

        {showBadge ? (
          <span
            style={{
              minWidth: 18,
              height: 18,
              padding: "0 5px",
              borderRadius: 9999,
              background: "#EF4444",
              color: "#FFFFFF",
              fontSize: 10,
              fontWeight: 800,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {badgeCount}
          </span>
        ) : null}
      </button>
    );
  };

  const settingsActive = resolvedActive === "settings";

  return (
    <>
      <aside
        aria-label="Primary workspace navigation"
        className="camp-desktop-only"
        style={{
          position: "sticky",
          top: 12,
          height: "calc(100vh - 24px)",
          width: isExpanded ? 240 : 76,
          flexShrink: 0,
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#062D30",
          color: "#FFFFFF",
          borderRadius: 18,
          padding: isExpanded ? "16px 14px" : "16px 0",
          transition: "width 280ms cubic-bezier(0.22, 1, 0.36, 1)",
          boxShadow: "0 16px 38px rgba(6, 45, 48, 0.24)",
          zIndex: 35,
        }}
      >
        <button
          type="button"
          onClick={toggleExpanded}
          aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
          aria-expanded={isExpanded}
          style={{
            position: "absolute",
            right: -13,
            top: 64,
            width: 26,
            height: 26,
            borderRadius: 13,
            border: "1.5px solid rgba(255, 255, 255, 0.25)",
            background: "#062D30",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 4px 12px rgba(2, 16, 18, 0.32)",
            zIndex: 4,
            padding: 0,
          }}
        >
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <defs>
              <linearGradient
                id="camp-toggle-grad"
                x1="6"
                y1="6"
                x2="18"
                y2="18"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0" stopColor="#99F6E4" />
                <stop offset="1" stopColor="#FFFFFF" />
              </linearGradient>
            </defs>
            <path
              d={isExpanded ? "M14.5 6.5 9 12l5.5 5.5" : "M9.5 6.5 15 12l-5.5 5.5"}
              stroke="url(#camp-toggle-grad)"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {/* Top logo + Dynamic Active Page Pill + Scrollable Nav Links */}
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: isExpanded ? "stretch" : "center",
            width: "100%",
          }}
        >
          <button
            type="button"
            onClick={() => router.push("/app")}
            aria-label="Go to Camp Home"
            style={{
              border: "none",
              background: "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: isExpanded ? "flex-start" : "center",
              padding: isExpanded ? "2px 8px 14px" : "2px 0 14px",
              borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
              marginBottom: 12,
              width: isExpanded ? "100%" : 48,
              alignSelf: isExpanded ? "stretch" : "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <CampLogo3D variant={isExpanded ? "full" : "icon"} />
          </button>

          {/* Dynamic active page pill — clicking toggles this screen's sub-navigation */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: isExpanded ? "stretch" : "center",
              flexShrink: 0,
            }}
          >
            <button
              type="button"
              onClick={() => subNav?.toggleSubNav()}
              aria-label={`${dynamicTitle} sub-navigation`}
              aria-expanded={Boolean(subNav?.subNavOpen)}
              title={
                subNav?.subNavOpen
                  ? `Collapse ${dynamicTitle} panel`
                  : `Expand ${dynamicTitle} panel`
              }
              className="camp-rail-item"
              style={{
                width: isExpanded ? "100%" : 48,
                height: 44,
                borderRadius: isExpanded ? 14 : 9999,
                border: subNav?.subNavOpen
                  ? "1px solid rgba(94, 234, 212, 0.6)"
                  : "1px solid rgba(94, 234, 212, 0.28)",
                background:
                  "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.22) 0%, rgba(53,181,162,0.16) 62%, rgba(255,255,255,0.06) 100%)",
                boxShadow: subNav?.subNavOpen
                  ? "0 0 0 3px rgba(94, 234, 212, 0.14), inset 0 1px 4px rgba(255,255,255,0.26)"
                  : "inset 0 1px 4px rgba(255,255,255,0.22), 0 6px 16px rgba(2, 16, 18, 0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: isExpanded ? "space-between" : "center",
                gap: 10,
                padding: isExpanded ? "0 12px" : 0,
                color: "#FFFFFF",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 12,
                  minWidth: 0,
                }}
              >
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 24,
                    height: 24,
                    flexShrink: 0,
                  }}
                >
                  <CampSidebarIcon3D name={activeEntryIcon} active size={21} />
                </span>
                {isExpanded ? (
                  <span
                    style={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: "#FFFFFF",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {dynamicTitle}
                  </span>
                ) : (
                  <span className="camp-rail-tooltip" aria-hidden="true">
                    {dynamicTitle}
                  </span>
                )}
              </span>

              {isExpanded ? (
                <NavIcon
                  name={subNav?.subNavOpen ? "chevron-left" : "chevron-right"}
                  size={14}
                  color="#99F6E4"
                />
              ) : null}
            </button>
          </div>

          <div
            style={{
              height: 1,
              background: "rgba(255, 255, 255, 0.1)",
              margin: isExpanded ? "8px 6px" : "8px 18px",
              width: isExpanded ? "auto" : 32,
              flexShrink: 0,
            }}
          />

          <nav
            aria-label="Primary navigation"
            className="sidebar-scroll"
            style={{
              flex: 1,
              minHeight: 0,
              overflowY: "auto",
              overflowX: "hidden",
              display: "flex",
              flexDirection: "column",
              alignItems: isExpanded ? "stretch" : "center",
              gap: 5,
              width: "100%",
              paddingBottom: 12,
            }}
          >
            {NAV_ITEMS.filter((item) => item.id !== resolvedActive).map((item) =>
              renderNavRow(item, false),
            )}
          </nav>
        </div>

        {/* Sticky Bottom Footer (never overlaps Notifications, omits active Settings) */}
        <div
          style={{
            flexShrink: 0,
            marginTop: 6,
            display: "flex",
            flexDirection: "column",
            alignItems: isExpanded ? "stretch" : "center",
            gap: 4,
            paddingTop: 10,
            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
          }}
        >
          {!settingsActive ? (
            <button
              type="button"
              onClick={() => router.push("/app/tutor/settings")}
              aria-label="Settings"
              className="camp-rail-item"
              style={{
                width: isExpanded ? "100%" : 48,
                height: 42,
                borderRadius: isExpanded ? 14 : 9999,
                border: "1px solid transparent",
                background: "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: isExpanded ? "flex-start" : "center",
                gap: 12,
                padding: isExpanded ? "0 12px" : 0,
                color: "#B8D0D2",
                cursor: "pointer",
              }}
            >
              <CampSidebarIcon3D name="settings" active={false} size={20} />
              {isExpanded ? (
                <span
                  style={{
                    fontSize: 13.5,
                    fontWeight: 500,
                    color: "rgba(255, 255, 255, 0.8)",
                    whiteSpace: "nowrap",
                  }}
                >
                  Settings
                </span>
              ) : (
                <span className="camp-rail-tooltip" aria-hidden="true">
                  Settings
                </span>
              )}
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => void handleLogout()}
            aria-label="Logout"
            className="camp-rail-item"
            style={{
              width: isExpanded ? "100%" : 48,
              height: 42,
              borderRadius: isExpanded ? 14 : 9999,
              border: "none",
              background: "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: isExpanded ? "flex-start" : "center",
              gap: 12,
              padding: isExpanded ? "0 12px" : 0,
              color: "#B8D0D2",
              cursor: "pointer",
            }}
          >
            <CampSidebarIcon3D name="logout" size={20} />
            {isExpanded ? (
              <span
                style={{
                  fontSize: 13.5,
                  fontWeight: 500,
                  color: "rgba(255, 255, 255, 0.8)",
                  whiteSpace: "nowrap",
                }}
              >
                Logout
              </span>
            ) : (
              <span className="camp-rail-tooltip" aria-hidden="true">
                Logout
              </span>
            )}
          </button>
        </div>
      </aside>

      {notifOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Notifications"
          onClick={() => setNotifOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(6, 45, 48, 0.45)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 400,
              borderRadius: 20,
              background: "#FFFFFF",
              border: "1px solid #DDE1DF",
              boxShadow: "0 24px 60px rgba(6, 45, 48, 0.25)",
              padding: 20,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#111827" }}>
                Notifications
              </h3>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                aria-label="Close notifications"
                style={{
                  border: "none",
                  background: "#F3F4F6",
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <NavIcon name="close" size={14} color="#374151" />
              </button>
            </div>
            <div
              style={{
                borderRadius: 14,
                background: "#F4F6F6",
                padding: 14,
                fontSize: 13,
                color: "#374151",
                lineHeight: 1.5,
              }}
            >
              {badgeCount > 0
                ? "Daily streak check-in is ready! Visit Camp to claim your streak and spin."
                : "You are all caught up on today's learning notifications."}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
