"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import {
  CampLogo3D,
  CampSidebarIcon3D,
  type CampSidebarIconName,
} from "./CampIcons3D";
import { useSpinStore } from "../../store/spinStore";

const SIDEBAR_STORAGE_KEY = "yuinx_camp_sidebar_expanded";

export interface CampNavEntry {
  id: string;
  label: string;
  icon: CampSidebarIconName;
  href?: string;
  sectionTitle?: string;
}

const PRIMARY_ITEMS: CampNavEntry[] = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard", sectionTitle: "Profile" },
  { id: "courses", label: "Courses", icon: "courses", href: "/app/quests" },
  { id: "challenges", label: "Challenges", icon: "challenges", href: "/app/explore" },
  { id: "messages", label: "Messages", icon: "messages", href: "/app/coach" },
  { id: "certificates", label: "Certificates", icon: "certificates", href: "/app/profile" },
  { id: "peers", label: "Peers", icon: "peers", href: "/app/explore" },
  { id: "promotions", label: "Rewards", icon: "promotions" },
  { id: "notifications", label: "Notifications", icon: "notifications" },
];

interface CampSidebarProps {
  activeItem?: string;
  onSelectItem?: (entry: CampNavEntry) => void;
  onOpenNotifications?: () => void;
  unreadNotifications?: number;
}

export default function CampSidebar({
  activeItem = "dashboard",
  onSelectItem,
  onOpenNotifications,
  unreadNotifications = 0,
}: CampSidebarProps) {
  const router = useRouter();
  const { signOut } = useClerk();
  const [isExpanded, setIsExpanded] = useState(false);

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
    if (entry.id === "promotions") {
      useSpinStore.getState().openWheel();
      return;
    }
    if (entry.id === "notifications") {
      onOpenNotifications?.();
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
    await signOut({ redirectUrl: "/login" });
  };

  const renderNavRow = (entry: CampNavEntry, isActive: boolean) => {
    const showBadge =
      entry.id === "notifications" && unreadNotifications > 0 && isExpanded;

    return (
      <button
        key={entry.id}
        type="button"
        onClick={() => handleNavClick(entry)}
        aria-label={entry.label}
        aria-current={isActive ? "page" : undefined}
        className="camp-rail-item"
        style={{
          width: isExpanded ? "100%" : 48,
          height: 46,
          borderRadius: isExpanded ? 14 : 9999,
          border: isActive
            ? "1px solid rgba(94, 234, 212, 0.25)"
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
          <CampSidebarIcon3D name={entry.icon} active={isActive} size={22} />
        </span>

        {isExpanded ? (
          <span
            style={{
              flex: 1,
              textAlign: "left",
              fontSize: 13.5,
              fontWeight: isActive ? 700 : 500,
              color: isActive ? "#FFFFFF" : "rgba(255, 255, 255, 0.78)",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {entry.label}
          </span>
        ) : (
          <span className="camp-rail-tooltip" aria-hidden="true">
            {entry.label}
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
            {unreadNotifications}
          </span>
        ) : null}
      </button>
    );
  };

  return (
    <aside
      aria-label="Camp desktop navigation"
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
        padding: isExpanded ? "18px 14px" : "18px 0",
        transition: "width 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        boxShadow: "0 16px 38px rgba(6, 45, 48, 0.24)",
        zIndex: 30,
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
            <linearGradient id="camp-toggle-grad" x1="6" y1="6" x2="18" y2="18" gradientUnits="userSpaceOnUse">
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

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: isExpanded ? "stretch" : "center",
          minHeight: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: isExpanded ? "flex-start" : "center",
            padding: isExpanded ? "2px 8px 16px" : "2px 0 16px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            marginBottom: 14,
            width: isExpanded ? "100%" : 48,
          }}
        >
          <CampLogo3D variant={isExpanded ? "full" : "icon"} />
        </div>

        <nav
          aria-label="Primary camp links"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: isExpanded ? "stretch" : "center",
            gap: 6,
            width: "100%",
          }}
        >
          {renderNavRow(PRIMARY_ITEMS[0], activeItem === "dashboard")}

          <div
            style={{
              height: 1,
              background: "rgba(255, 255, 255, 0.1)",
              margin: isExpanded ? "6px 6px" : "6px 18px",
              width: isExpanded ? "auto" : 32,
            }}
          />

          {PRIMARY_ITEMS.slice(1).map((item) =>
            renderNavRow(item, activeItem === item.id),
          )}
        </nav>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: isExpanded ? "stretch" : "center",
          gap: 6,
          paddingTop: 12,
          borderTop: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        <button
          type="button"
          onClick={() => router.push("/app/tutor/settings")}
          aria-label="Settings"
          className="camp-rail-item"
          style={{
            width: isExpanded ? "100%" : 48,
            height: 44,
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
          <CampSidebarIcon3D name="settings" size={21} />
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

        <button
          type="button"
          onClick={() => void handleLogout()}
          aria-label="Logout"
          className="camp-rail-item"
          style={{
            width: isExpanded ? "100%" : 48,
            height: 44,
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
          <CampSidebarIcon3D name="logout" size={21} />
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
  );
}
