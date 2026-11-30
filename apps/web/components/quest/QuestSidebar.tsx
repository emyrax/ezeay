"use client";

import { useState } from "react";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import QuestGlyph3D from "./QuestGlyph3D";
import { useThemeColors } from "../../hooks/useTheme";
import { iconTile3D } from "./questVisuals";
import { QUEST_LAYOUT } from "./questData";

interface QuestSidebarProps {
  compact?: boolean;
  onOpenDrawer?: () => void;
}

const RAIL_ITEMS: { icon: NavIconName; label: string }[] = [
  { icon: "compass", label: "Overview" },
  { icon: "book", label: "Courses" },
  { icon: "target", label: "Goals" },
  { icon: "send", label: "Chat" },
  { icon: "certificate", label: "Certificates" },
  { icon: "users", label: "Community" },
  { icon: "trophy", label: "Rewards" },
  { icon: "bell", label: "Notifications" },
  { icon: "settings", label: "Settings" },
  { icon: "logout", label: "Logout" },
];

const SUB_NAV = [
  "My Overview",
  "Mock Interview",
  "AI Chat",
  "Achievements",
  "Notifications",
  "Challenges",
  "Favorites",
];

function IconRail({ compact, onOpenDrawer }: QuestSidebarProps) {
  const theme = useThemeColors();
  return (
    <div
      style={{
        width: QUEST_LAYOUT.railWidth,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        padding: "16px 0",
        background: theme.surfaceAlt,
        borderRight: `1px solid ${theme.border}`,
      }}
    >
      <div style={{ ...iconTile3D(theme.accent, theme.primary, 38, 12), marginBottom: 14 }}>
        <QuestGlyph3D name="spark" size={22} />
      </div>

      {compact ? (
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onOpenDrawer}
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            color: theme.textSecondary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <NavIcon name="more" size={18} color={theme.textSecondary} />
        </button>
      ) : null}

      {RAIL_ITEMS.map((item, index) => {
        const active = index === 0;
        return (
          <button
            key={item.label}
            type="button"
            title={item.label}
            aria-label={item.label}
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              border: `1px solid ${active ? `${theme.primary}66` : "transparent"}`,
              background: active
                ? `linear-gradient(180deg, ${theme.primary}26, ${theme.primary}0F)`
                : "transparent",
              color: active ? theme.primary : theme.textMuted,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: active
                ? `0 6px 14px -8px ${theme.primary}aa, inset 0 1px 0 rgba(255,255,255,0.12)`
                : "none",
            }}
          >
            <NavIcon
              name={item.icon}
              size={18}
              color={active ? theme.primary : theme.textMuted}
            />
          </button>
        );
      })}
    </div>
  );
}

function PromoCard() {
  const theme = useThemeColors();
  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 16,
        border: `1px solid ${theme.border}`,
        background: theme.surfaceAlt,
        backgroundImage: `radial-gradient(130% 110% at 0% 0%, ${theme.primary}24 0%, transparent 60%)`,
        padding: 16,
        marginTop: 16,
        boxShadow: `0 16px 34px -22px ${theme.shadow}88, inset 0 1px 0 rgba(255,255,255,0.07)`,
      }}
    >
      <div style={{ ...iconTile3D(theme.accent, theme.primary, 44, 14), marginBottom: 12 }}>
        <QuestGlyph3D name="rocket" size={24} />
      </div>
      <div style={{ fontSize: 14, fontWeight: 800, color: theme.text }}>
        Get Premium Now!
      </div>
      <div
        style={{
          fontSize: 11,
          color: theme.textMuted,
          marginTop: 4,
          lineHeight: 1.5,
        }}
      >
        Reach our special feature by subscribe our plan.
      </div>
      <button
        type="button"
        style={{
          marginTop: 12,
          width: "100%",
          padding: "9px 12px",
          borderRadius: 10,
          border: "none",
          background: `linear-gradient(180deg, ${theme.accent}, ${theme.primary})`,
          color: "#FFFFFF",
          fontSize: 12,
          fontWeight: 700,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          boxShadow: `0 8px 18px ${theme.primary}44, inset 0 1px 0 rgba(255,255,255,0.3)`,
        }}
      >
        Upgrade Now
        <NavIcon name="arrow-up-right" size={13} color="#FFFFFF" />
      </button>
      <button
        type="button"
        style={{
          marginTop: 8,
          width: "100%",
          padding: "6px 12px",
          borderRadius: 10,
          border: "none",
          background: "transparent",
          color: theme.textSecondary,
          fontSize: 11,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        Learn More
      </button>
    </div>
  );
}

export default function QuestSidebar({
  compact = false,
  onOpenDrawer,
}: QuestSidebarProps) {
  const theme = useThemeColors();
  const [activeSub, setActiveSub] = useState(0);

  return (
    <aside
      style={{
        display: "flex",
        width: compact ? QUEST_LAYOUT.railWidth : QUEST_LAYOUT.sidebarWidth,
        flexShrink: 0,
        borderRadius: 20,
        overflow: "hidden",
        border: `1px solid ${theme.border}`,
        background: theme.surface,
        minHeight: "calc(100vh - 48px)",
      }}
    >
      <IconRail compact={compact} onOpenDrawer={onOpenDrawer} />

      {!compact ? (
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            padding: "16px 14px",
            minWidth: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <NavIcon name="chevron-left" size={15} color={theme.textMuted} />
              <span style={{ fontSize: 16, fontWeight: 800, color: theme.text }}>
                Dashboard
              </span>
            </div>
            <NavIcon name="more" size={16} color={theme.textMuted} />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 12px",
              borderRadius: 12,
              background: `linear-gradient(180deg, ${theme.accent}, ${theme.primary})`,
              color: "#FFFFFF",
              fontSize: 13,
              fontWeight: 700,
              marginBottom: 14,
              boxShadow: `0 10px 22px ${theme.primary}44, inset 0 1px 0 rgba(255,255,255,0.32)`,
            }}
          >
            <NavIcon name="compass" size={15} color="#FFFFFF" />
            <span style={{ flex: 1 }}>Overview</span>
            <NavIcon name="chevron-down" size={14} color="#FFFFFF" />
          </div>

          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              gap: 2,
              paddingLeft: 14,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 5,
                top: 8,
                bottom: 8,
                width: 1.5,
                background: theme.border,
              }}
            />
            {SUB_NAV.map((item, index) => {
              const active = activeSub === index;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setActiveSub(index)}
                  style={{
                    position: "relative",
                    textAlign: "left",
                    border: `1px solid ${active ? `${theme.primary}33` : "transparent"}`,
                    background: active
                      ? `linear-gradient(180deg, ${theme.primary}18, ${theme.primary}08)`
                      : "transparent",
                    color: active ? theme.text : theme.textSecondary,
                    borderRadius: 10,
                    padding: "10px 12px",
                    fontSize: 12.5,
                    fontWeight: active ? 700 : 500,
                    cursor: "pointer",
                    boxShadow: active
                      ? "inset 0 1px 0 rgba(255,255,255,0.08)"
                      : "none",
                  }}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: "auto" }}>
            <PromoCard />
          </div>
        </div>
      ) : null}
    </aside>
  );
}
