"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import NavIcon from "../app/NavIcon";
import {
  Nav3DIcon,
  Premium3DCapsule,
  type Nav3DIconVariant,
} from "./ThreeDSvgAssets";

export type QuestSubSection =
  | "My Overview"
  | "Mock Interview"
  | "AI Chat"
  | "Achievements"
  | "Notifications"
  | "Challenges"
  | "Favorites";

const SUB_SECTIONS: QuestSubSection[] = [
  "My Overview",
  "Mock Interview",
  "AI Chat",
  "Achievements",
  "Notifications",
  "Challenges",
  "Favorites",
];

interface DesktopDualNavProps {
  activeSubSection: QuestSubSection;
  onSelectSubSection: (section: QuestSubSection) => void;
  onOpenQuestLog: () => void;
  onOpenUpgrade: () => void;
}

export default function DesktopDualNav({
  activeSubSection,
  onSelectSubSection,
  onOpenQuestLog,
  onOpenUpgrade,
}: DesktopDualNavProps) {
  const router = useRouter();
  const { signOut } = useClerk();
  const [isExpanded, setIsExpanded] = useState(false);

  const railItems: {
    id: string;
    label: string;
    variant: Nav3DIconVariant;
    active?: boolean;
    onClick: () => void;
  }[] = [
    {
      id: "home",
      label: "Camp Home",
      variant: "home",
      onClick: () => router.push("/app"),
    },
    {
      id: "quests",
      label: "Quests",
      variant: "quest-target",
      active: true,
      onClick: () => setIsExpanded((prev) => !prev),
    },
    {
      id: "courses",
      label: "Courses",
      variant: "courses",
      onClick: () => {
        onSelectSubSection("My Overview");
        setIsExpanded(true);
      },
    },
    {
      id: "ai-chat",
      label: "AI Coach",
      variant: "ai-chat",
      onClick: () => router.push("/app/coach"),
    },
    {
      id: "community",
      label: "Explore Community",
      variant: "community",
      onClick: () => router.push("/app/explore"),
    },
    {
      id: "achievements",
      label: "Achievements & Profile",
      variant: "achievements",
      onClick: () => router.push("/app/profile"),
    },
    {
      id: "notifications",
      label: "Quest Log",
      variant: "notifications",
      onClick: onOpenQuestLog,
    },
  ];

  const handleSubSectionClick = (section: QuestSubSection) => {
    onSelectSubSection(section);
    if (section === "AI Chat") {
      router.push("/app/coach");
    } else if (section === "Mock Interview") {
      router.push("/app/tutor/quiz");
    } else if (section === "Achievements") {
      router.push("/app/profile");
    } else if (section === "Challenges") {
      router.push("/app/explore");
    } else if (section === "Notifications") {
      onOpenQuestLog();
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

  return (
    <div
      className="quest-desktop-only"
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
        aria-label="Quest primary icon rail"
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
          boxShadow: "4px 0 22px rgba(4, 24, 28, 0.16)",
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
            aria-label="Return to Camp dashboard"
            className="quest-rail-btn"
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              border: "1px solid rgba(78, 227, 193, 0.25)",
              background: "linear-gradient(145deg, #1CA39E22, #0B565B44)",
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
              Yuinx Camp
            </span>
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-label={isExpanded ? "Collapse Quest drawer" : "Expand Quest drawer"}
            aria-expanded={isExpanded}
            className="quest-rail-btn"
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              border: isExpanded
                ? "1.5px solid #4EE3C1"
                : "1px solid rgba(255, 255, 255, 0.14)",
              background: isExpanded
                ? "rgba(28, 163, 158, 0.2)"
                : "rgba(255, 255, 255, 0.05)",
              boxShadow: isExpanded
                ? "0 0 18px rgba(78, 227, 193, 0.35)"
                : "none",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              padding: 0,
            }}
          >
            <Nav3DIcon variant="grid-toggle" size={32} />
            <span className="quest-rail-tooltip" aria-hidden="true">
              {isExpanded ? "Collapse menu" : "Expand menu"}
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
            aria-label="Primary sections"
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
                  width: 44,
                  height: 44,
                  borderRadius: 13,
                  border: item.active
                    ? "1px solid rgba(78, 227, 193, 0.3)"
                    : "1px solid transparent",
                  background: item.active
                    ? "rgba(255, 255, 255, 0.12)"
                    : "transparent",
                  boxShadow: item.active
                    ? "inset 0 1px 0 rgba(255,255,255,0.22), 0 6px 14px rgba(4,24,28,0.28)"
                    : "none",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                <Nav3DIcon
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
            <Nav3DIcon variant="settings" size={20} />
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
            <Nav3DIcon variant="logout" size={20} />
            <span className="quest-rail-tooltip" aria-hidden="true">
              Sign out
            </span>
          </button>
        </div>
      </aside>

      <aside
        aria-label="Quest secondary drawer"
        aria-hidden={!isExpanded}
        style={{
          width: isExpanded ? 220 : 0,
          opacity: isExpanded ? 1 : 0,
          padding: isExpanded ? 16 : 0,
          margin: isExpanded ? "10px 0 10px 6px" : "10px 0",
          background: "#0D343B",
          borderRadius: 20,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflow: "hidden",
          pointerEvents: isExpanded ? "auto" : "none",
          boxShadow: isExpanded ? "0 18px 36px rgba(4, 24, 28, 0.24)" : "none",
          transition:
            "width 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease, padding 300ms cubic-bezier(0.22, 1, 0.36, 1), margin 300ms cubic-bezier(0.22, 1, 0.36, 1)",
          flexShrink: 0,
        }}
      >
        <div style={{ minWidth: 188 }}>
          <button
            type="button"
            onClick={() => setIsExpanded(false)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              border: "none",
              background: "transparent",
              color: "#FFFFFF",
              fontSize: 16,
              fontWeight: 600,
              padding: "4px 2px",
              cursor: "pointer",
              marginBottom: 14,
            }}
          >
            <NavIcon name="chevron-left" size={16} color="#99F6E4" />
            <span>Quest</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectSubSection("My Overview")}
            style={{
              width: "100%",
              border: "none",
              borderRadius: 9999,
              background: "#1B5E63",
              padding: "8px 14px",
              color: "#FFFFFF",
              fontSize: 13,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
              marginBottom: 14,
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2)",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Nav3DIcon variant="quest-target" active size={16} />
              <span>Overview</span>
            </span>
            <NavIcon name="chevron-down" size={14} color="#FFFFFF" />
          </button>

          <nav
            aria-label="Quest sub navigation"
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              gap: 4,
              paddingLeft: 12,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                position: "absolute",
                left: 3,
                top: 8,
                bottom: 8,
                width: 1.5,
                background: "rgba(255, 255, 255, 0.14)",
              }}
            />

            {SUB_SECTIONS.map((section) => {
              const active = activeSubSection === section;
              return (
                <button
                  key={section}
                  type="button"
                  onClick={() => handleSubSectionClick(section)}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    border: "none",
                    borderRadius: 8,
                    padding: "8px 12px",
                    background: active ? "#244C52" : "transparent",
                    color: active ? "#FFFFFF" : "rgba(255, 255, 255, 0.75)",
                    fontSize: 13,
                    fontWeight: active ? 600 : 400,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                  }}
                >
                  {section}
                </button>
              );
            })}
          </nav>
        </div>

        <div
          style={{
            minWidth: 188,
            marginTop: 16,
            borderRadius: 16,
            padding: 14,
            background: "linear-gradient(180deg, #19545A 0%, #10393E 100%)",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            color: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            boxShadow: "0 12px 26px rgba(4, 24, 28, 0.28)",
          }}
        >
          <div style={{ marginBottom: 8 }}>
            <Premium3DCapsule size={42} />
          </div>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: "#FFFFFF" }}>
            Get Premium Now!
          </div>
          <p
            style={{
              margin: "4px 0 12px",
              fontSize: 10.5,
              lineHeight: 1.45,
              color: "rgba(255, 255, 255, 0.75)",
            }}
          >
            Reach our special feature by subscribe our plan.
          </p>
          <button
            type="button"
            onClick={onOpenUpgrade}
            style={{
              width: "100%",
              border: "none",
              borderRadius: 10,
              padding: "9px 12px",
              background: "#1CA39E",
              color: "#FFFFFF",
              fontSize: 12.5,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow:
                "0 8px 18px rgba(28, 163, 158, 0.35), inset 0 1px 0 rgba(255,255,255,0.35)",
            }}
          >
            Upgrade now
          </button>
        </div>
      </aside>
    </div>
  );
}
