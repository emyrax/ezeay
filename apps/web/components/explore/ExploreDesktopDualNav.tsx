"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import {
  ExploreAction3DIcon,
  ExploreDrawer3DIcon,
  ExploreRail3DIcon,
  Promo3DGiftBoxIllustration,
  type ExploreDrawer3DVariant,
  type ExploreRail3DVariant,
} from "./Explore3DSvgKit";

export type ExploreDrawerSection =
  | "Discover Peers"
  | "Explore Feeds"
  | "Resources"
  | "Saved posts"
  | "Study Groups"
  | "Shared Documents";

const DRAWER_ITEMS: {
  id: ExploreDrawerSection;
  icon: ExploreDrawer3DVariant;
}[] = [
  { id: "Discover Peers", icon: "discover-peers" },
  { id: "Explore Feeds", icon: "explore-feeds" },
  { id: "Resources", icon: "resources" },
  { id: "Saved posts", icon: "saved-posts" },
  { id: "Study Groups", icon: "study-groups" },
  { id: "Shared Documents", icon: "shared-documents" },
];

interface ExploreDesktopDualNavProps {
  activeSection: ExploreDrawerSection;
  onSelectSection: (section: ExploreDrawerSection) => void;
  onOpenPromo: () => void;
}

export default function ExploreDesktopDualNav({
  activeSection,
  onSelectSection,
  onOpenPromo,
}: ExploreDesktopDualNavProps) {
  const router = useRouter();
  const { signOut } = useClerk();
  const [isExpanded, setIsExpanded] = useState(false);

  const railItems: {
    id: string;
    label: string;
    variant: ExploreRail3DVariant;
    active?: boolean;
    onClick: () => void;
  }[] = [
    {
      id: "dashboard",
      label: "Camp Dashboard",
      variant: "dashboard",
      onClick: () => router.push("/app"),
    },
    {
      id: "quests",
      label: "Quests",
      variant: "quests",
      onClick: () => router.push("/app/quests"),
    },
    {
      id: "courses",
      label: "All Courses",
      variant: "courses",
      onClick: () => router.push("/app/quests/courses"),
    },
    {
      id: "chat",
      label: "AI Coach",
      variant: "chat",
      onClick: () => router.push("/app/coach"),
    },
    {
      id: "documents",
      label: "Shared Resources",
      variant: "documents",
      onClick: () => {
        onSelectSection("Resources");
        setIsExpanded(true);
      },
    },
    {
      id: "peers",
      label: "Explore Peers",
      variant: "peers-community",
      active: true,
      onClick: () => setIsExpanded((prev) => !prev),
    },
  ];

  const handleLogout = async () => {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Are you sure you want to sign out?")
    ) {
      return;
    }
    await signOut({ redirectUrl: "/login" });
  };

  return (
    <div
      className="explore-desktop-only"
      style={{
        position: "sticky",
        top: 0,
        height: "100vh",
        flexShrink: 0,
        alignItems: "stretch",
        zIndex: 30,
      }}
    >
      <aside
        aria-label="Explore primary navigation rail"
        style={{
          width: 68,
          background: "#082A30",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "20px 0",
          flexShrink: 0,
          zIndex: 20,
          boxShadow: "4px 0 20px rgba(4, 24, 28, 0.14)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            width: "100%",
          }}
        >
          <button
            type="button"
            onClick={() => router.push("/app")}
            aria-label="Return to Camp Home"
            className="quest-rail-btn"
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              border: "1px solid rgba(72, 216, 184, 0.28)",
              background: "rgba(255, 255, 255, 0.06)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              padding: 0,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/yuinx-logo.webp"
              alt="Yuinx"
              width={36}
              height={36}
              style={{
                width: 34,
                height: 34,
                objectFit: "contain",
                borderRadius: 8,
              }}
            />
            <span className="quest-rail-tooltip" aria-hidden="true">
              Yuinx Home
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-label={isExpanded ? "Collapse Explore drawer" : "Expand Explore drawer"}
            aria-expanded={isExpanded}
            className="quest-rail-btn"
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              border: isExpanded
                ? "1.5px solid #48D8B8"
                : "1px solid rgba(255, 255, 255, 0.14)",
              background: isExpanded
                ? "rgba(72, 216, 184, 0.18)"
                : "rgba(255, 255, 255, 0.05)",
              boxShadow: isExpanded
                ? "0 0 18px rgba(72, 216, 184, 0.34)"
                : "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              padding: 0,
            }}
          >
            <ExploreRail3DIcon variant="grid-toggle" size={32} />
            <span className="quest-rail-tooltip" aria-hidden="true">
              {isExpanded ? "Collapse drawer" : "Expand drawer"}
            </span>
          </button>

          <div
            style={{
              width: 30,
              height: 1,
              background: "rgba(255, 255, 255, 0.12)",
              margin: "2px 0",
            }}
          />

          <nav
            aria-label="Primary app shortcuts"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              width: "100%",
            }}
          >
            {railItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-label={item.label}
                aria-current={item.active ? "page" : undefined}
                className="quest-rail-btn"
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: item.active ? 23 : 13,
                  border: item.active
                    ? "1.5px solid rgba(72, 216, 184, 0.45)"
                    : "1px solid transparent",
                  background: item.active ? "#1B4950" : "transparent",
                  boxShadow: item.active
                    ? "0 0 0 4px rgba(72, 216, 184, 0.12), inset 0 1px 0 rgba(255,255,255,0.22)"
                    : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                <ExploreRail3DIcon
                  variant={item.variant}
                  active={Boolean(item.active)}
                  size={21}
                />
                <span className="quest-rail-tooltip" aria-hidden="true">
                  {item.label}
                </span>
              </button>
            ))}
          </nav>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            paddingTop: 10,
            borderTop: "1px solid rgba(255, 255, 255, 0.1)",
            width: "100%",
          }}
        >
          <button
            type="button"
            onClick={() => router.push("/app/tutor/settings")}
            aria-label="Settings"
            className="quest-rail-btn"
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              border: "none",
              background: "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <ExploreRail3DIcon variant="settings" size={20} />
            <span className="quest-rail-tooltip" aria-hidden="true">
              Settings
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleLogout()}
            aria-label="Sign out"
            className="quest-rail-btn"
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              border: "none",
              background: "transparent",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <ExploreRail3DIcon variant="logout" size={20} />
            <span className="quest-rail-tooltip" aria-hidden="true">
              Sign out
            </span>
          </button>
        </div>
      </aside>

      <aside
        aria-label="Explore peers sub-navigation"
        aria-hidden={!isExpanded}
        style={{
          width: isExpanded ? 225 : 0,
          opacity: isExpanded ? 1 : 0,
          padding: isExpanded ? 16 : 0,
          background: "#F4F6F6",
          borderRight: isExpanded ? "1px solid #DCE4E2" : "none",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
          pointerEvents: isExpanded ? "auto" : "none",
          transition:
            "width 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease, padding 300ms cubic-bezier(0.22, 1, 0.36, 1)",
          flexShrink: 0,
        }}
      >
        <nav
          aria-label="Explore sections"
          style={{
            minWidth: 192,
            display: "flex",
            flexDirection: "column",
            gap: 4,
            marginTop: 8,
          }}
        >
          {DRAWER_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                style={{
                  width: "100%",
                  border: "none",
                  borderRadius: 12,
                  padding: "10px 12px",
                  background: active ? "#DCE4E2" : "transparent",
                  color: active ? "#102024" : "#5C6F73",
                  fontSize: 13.5,
                  fontWeight: active ? 600 : 500,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  cursor: "pointer",
                  textAlign: "left",
                  whiteSpace: "nowrap",
                }}
              >
                <ExploreDrawer3DIcon
                  variant={item.icon}
                  active={active}
                  size={18}
                />
                <span>{item.id}</span>
              </button>
            );
          })}
        </nav>

        <div
          style={{
            minWidth: 192,
            position: "relative",
            overflow: "hidden",
            borderRadius: 18,
            padding: 16,
            background: "linear-gradient(135deg, #0B3C42 0%, #135D63 55%, #23888D 100%)",
            color: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            boxShadow: "0 14px 28px rgba(8, 42, 48, 0.22)",
          }}
        >
          <div style={{ fontSize: 14.5, fontWeight: 700, color: "#FFFFFF" }}>
            Promotional
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 11.5,
              lineHeight: 1.45,
              color: "rgba(255, 255, 255, 0.84)",
            }}
          >
            Discover your peer study haven and share knowledge faster.
          </p>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              margin: "4px 0",
            }}
          >
            <Promo3DGiftBoxIllustration width={116} height={78} />
          </div>

          <button
            type="button"
            onClick={onOpenPromo}
            style={{
              width: "100%",
              border: "none",
              borderRadius: 10,
              padding: "9px 12px",
              background: "#FFFFFF",
              color: "#102024",
              fontSize: 12,
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              cursor: "pointer",
            }}
          >
            <span>Start now</span>
            <ExploreAction3DIcon kind="arrow-up-right" size={13} />
          </button>
        </div>
      </aside>
    </div>
  );
}
