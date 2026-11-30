"use client";

import type { CoachPalette } from "@yuinx/core";
import { COACH_LAYOUT } from "@yuinx/core";
import NavIcon from "../app/NavIcon";

export default function CoachTopBar({
  palette,
  title,
  subtitle,
  onMenu,
  showMenu,
  menuOpen = false,
  onNewChat,
}: {
  palette: CoachPalette;
  title: string;
  subtitle?: string;
  onMenu: () => void;
  showMenu: boolean;
  menuOpen?: boolean;
  onNewChat: () => void;
}) {
  return (
    <header
      style={{
        height: COACH_LAYOUT.topBarHeight,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "0 18px",
        borderBottom: `1px solid ${palette.border}`,
        background: palette.canvas,
      }}
    >
      {showMenu ? (
        <button
          type="button"
          aria-label={menuOpen ? "Close chat history" : "Open chat history"}
          title={menuOpen ? "Close chat history" : "Open chat history"}
          aria-expanded={menuOpen}
          onClick={onMenu}
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            border: `1px solid ${palette.border}`,
            background: palette.surface,
            color: palette.textSecondary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <NavIcon name={menuOpen ? "chevron-left" : "menu"} size={18} />
        </button>
      ) : null}

      <div style={{ minWidth: 0, flex: 1 }}>
        <div
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: palette.text,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div
            style={{
              fontSize: 11.5,
              color: palette.textMuted,
              marginTop: 1,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {subtitle}
          </div>
        ) : null}
      </div>

      <button
        type="button"
        aria-label="New chat"
        title="New chat"
        onClick={onNewChat}
        style={{
          height: 34,
          padding: "0 12px",
          borderRadius: 999,
          border: `1px solid ${palette.border}`,
          background: palette.surface,
          color: palette.textSecondary,
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontSize: 12,
          fontWeight: 600,
          cursor: "pointer",
          flexShrink: 0,
        }}
      >
        <NavIcon name="plus" size={14} />
        New chat
      </button>
    </header>
  );
}
