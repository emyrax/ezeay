"use client";

import NavIcon from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { QUEST_LAYOUT } from "./questData";

export default function QuestTopBar() {
  const theme = useThemeColors();

  return (
    <div
      style={{
        height: QUEST_LAYOUT.topBarHeight,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        padding: "0 18px",
        borderRadius: 16,
        border: `1px solid ${theme.border}`,
        background: theme.surface,
        marginBottom: 18,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 12.5,
          color: theme.textMuted,
          minWidth: 0,
          flexWrap: "wrap",
        }}
      >
        <span>Dashboard</span>
        <span>/</span>
        <span style={{ display: "flex", alignItems: "center", gap: 3 }}>
          Overview
          <NavIcon name="chevron-down" size={13} color={theme.textMuted} />
        </span>
        <span>/</span>
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span
            style={{
              padding: "1px 7px",
              borderRadius: 9999,
              background: theme.primary,
              color: "#FFFFFF",
              fontSize: 10,
              fontWeight: 800,
            }}
          >
            242
          </span>
          <span style={{ fontWeight: 700, color: theme.text }}>My Overview</span>
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "8px 12px",
            borderRadius: 9999,
            border: `1px solid ${theme.border}`,
            background: theme.surfaceAlt,
            minWidth: 200,
          }}
        >
          <NavIcon name="explore" size={14} color={theme.textMuted} />
          <input
            placeholder="Global search"
            style={{
              flex: 1,
              minWidth: 0,
              border: "none",
              outline: "none",
              background: "transparent",
              color: theme.text,
              fontSize: 12,
            }}
          />
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: theme.textMuted,
              border: `1px solid ${theme.border}`,
              borderRadius: 6,
              padding: "1px 5px",
            }}
          >
            ⌘F
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "5px 12px 5px 6px",
            borderRadius: 9999,
            border: `1px solid ${theme.border}`,
            background: theme.surfaceAlt,
          }}
        >
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 13,
              background: `linear-gradient(135deg,${theme.accent},${theme.primary})`,
            }}
          />
          <span style={{ fontSize: 12, fontWeight: 700, color: theme.text }}>
            Hello, Welcome!
          </span>
        </div>
      </div>
    </div>
  );
}
