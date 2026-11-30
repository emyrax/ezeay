"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  COACH_HISTORY_FILTERS,
  COACH_NEW_CHAT_LABEL,
  filterCoachConversations,
  type CoachHistoryFilter,
  type CoachPalette,
} from "@yuinx/core";
import type { TutorConversation } from "../../types/tutor";
import { formatRelativeTime } from "../../lib/threads/format";
import NavIcon from "../app/NavIcon";

export default function CoachHistorySidebar({
  palette,
  conversations,
  activeId,
  query,
  filter,
  onQueryChange,
  onFilterChange,
  onNewChat,
  onOpen,
  onDelete,
  onClose,
  variant,
  loading,
  openingId,
  deletingId,
}: {
  palette: CoachPalette;
  conversations: TutorConversation[];
  activeId: string | null;
  query: string;
  filter: CoachHistoryFilter;
  onQueryChange: (value: string) => void;
  onFilterChange: (value: CoachHistoryFilter) => void;
  onNewChat: () => void;
  onOpen: (id: string) => void;
  onDelete: (id: string) => void;
  onClose?: () => void;
  variant: "rail" | "drawer";
  loading: boolean;
  openingId: string | null;
  deletingId: string | null;
}) {
  const searchRef = useRef<HTMLInputElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const visible = filterCoachConversations(conversations, query, filter);

  return (
    <aside
      style={{
        width: variant === "rail" ? 240 : 304,
        flexShrink: 0,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: palette.surface,
        borderRight:
          variant === "rail" ? `1px solid ${palette.border}` : "none",
        padding: "18px 14px 14px",
        minHeight: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 4px",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            background: `linear-gradient(135deg, ${palette.gradientStart}, ${palette.gradientMid})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#FFFFFF",
            boxShadow: `0 8px 20px ${palette.glow}`,
            flexShrink: 0,
          }}
        >
          <NavIcon name="sparkles" size={19} color="#FFFFFF" />
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: -0.3,
              color: palette.text,
              lineHeight: 1.1,
            }}
          >
            Yui
          </div>
          <div
            style={{
              fontSize: 11,
              color: palette.textMuted,
              letterSpacing: 0.5,
              textTransform: "uppercase",
              marginTop: 2,
            }}
          >
            AI Coach
          </div>
        </div>
        {variant === "drawer" ? (
          <button
            type="button"
            aria-label="Close history"
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              border: "none",
              background: palette.surfaceAlt,
              color: palette.textSecondary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <NavIcon name="close" size={16} />
          </button>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onNewChat}
        style={{
          marginTop: 18,
          width: "100%",
          height: 44,
          borderRadius: 14,
          border: "none",
          background: `linear-gradient(135deg, ${palette.gradientStart}, ${palette.gradientMid})`,
          color: "#FFFFFF",
          fontSize: 14,
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          cursor: "pointer",
          boxShadow: `0 10px 24px ${palette.glow}`,
          flexShrink: 0,
        }}
      >
        <NavIcon name="plus" size={17} color="#FFFFFF" />
        {COACH_NEW_CHAT_LABEL}
      </button>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 2,
          marginTop: 16,
          flexShrink: 0,
        }}
      >
        <Link
          href="/app"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "9px 10px",
            borderRadius: 11,
            color: palette.textSecondary,
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <NavIcon name="book" size={17} />
          Courses
        </Link>
        <button
          type="button"
          onClick={() => {
            const node = document.getElementById("coach-recent-list");
            node?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "9px 10px",
            borderRadius: 11,
            border: "none",
            background: "transparent",
            color: palette.textSecondary,
            fontSize: 13,
            fontWeight: 500,
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <NavIcon name="clock" size={17} />
          Chats
        </button>
        <button
          type="button"
          onClick={() => searchRef.current?.focus()}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "9px 10px",
            borderRadius: 11,
            border: "none",
            background: "transparent",
            color: palette.textSecondary,
            fontSize: 13,
            fontWeight: 500,
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <NavIcon name="search" size={17} />
          Search in chats
        </button>
      </div>

      <div style={{ marginTop: 16, flexShrink: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            height: 38,
            padding: "0 10px",
            borderRadius: 11,
            background: palette.surfaceAlt,
            border: `1px solid ${palette.border}`,
          }}
        >
          <NavIcon name="search" size={15} color={palette.textMuted} />
          <input
            ref={searchRef}
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Search chats"
            style={{
              flex: 1,
              minWidth: 0,
              border: "none",
              outline: "none",
              background: "transparent",
              color: palette.text,
              fontSize: 13,
              fontFamily: "inherit",
            }}
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onQueryChange("")}
              style={{
                border: "none",
                background: "transparent",
                color: palette.textMuted,
                display: "flex",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <NavIcon name="close" size={13} />
            </button>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            gap: 6,
            marginTop: 10,
            overflowX: "auto",
            scrollbarWidth: "none",
          }}
        >
          {COACH_HISTORY_FILTERS.map((option) => {
            const active = filter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onFilterChange(option.value)}
                style={{
                  padding: "5px 10px",
                  borderRadius: 999,
                  border: `1px solid ${
                    active ? palette.accent : palette.border
                  }`,
                  background: active ? palette.accentSoft : "transparent",
                  color: active ? palette.accent : palette.textMuted,
                  fontSize: 11,
                  fontWeight: active ? 700 : 500,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="coach-recent-list"
        style={{
          marginTop: 14,
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 2,
          paddingRight: 2,
        }}
      >
        {loading ? (
          <div
            style={{
              padding: "10px 8px",
              color: palette.textMuted,
              fontSize: 12,
            }}
          >
            Loading chats...
          </div>
        ) : visible.length === 0 ? (
          <div
            style={{
              padding: "12px 8px",
              color: palette.textMuted,
              fontSize: 12,
              lineHeight: 1.5,
            }}
          >
            {query || filter !== "all"
              ? "No chats match that search."
              : "Your chats with Yui will appear here."}
          </div>
        ) : (
          visible.map((conversation) => {
            const active = conversation.id === activeId;
            const hovered = conversation.id === hoveredId;
            return (
              <div
                key={conversation.id}
                onMouseEnter={() => setHoveredId(conversation.id)}
                onMouseLeave={() => setHoveredId(null)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  borderRadius: 10,
                  background: active
                    ? palette.accentSoft
                    : hovered
                      ? palette.surfaceHover
                      : "transparent",
                }}
              >
                <button
                  type="button"
                  onClick={() => onOpen(conversation.id)}
                  disabled={openingId === conversation.id}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    border: "none",
                    background: "transparent",
                    textAlign: "left",
                    padding: "8px 6px 8px 10px",
                    borderRadius: 10,
                    cursor: "pointer",
                    color: active ? palette.accent : palette.textSecondary,
                  }}
                >
                  <div
                    style={{
                      fontSize: 12.5,
                      fontWeight: active ? 600 : 500,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {openingId === conversation.id
                      ? "Opening..."
                      : conversation.title || "Untitled chat"}
                  </div>
                  <div
                    style={{
                      fontSize: 10.5,
                      color: palette.textMuted,
                      marginTop: 2,
                    }}
                  >
                    {formatRelativeTime(conversation.updatedAt)}
                  </div>
                </button>
                <button
                  type="button"
                  aria-label="Delete chat"
                  title="Delete chat"
                  disabled={deletingId === conversation.id}
                  onClick={() => onDelete(conversation.id)}
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    border: "none",
                    background: "transparent",
                    color: palette.textMuted,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    opacity: hovered || active ? 1 : 0,
                    flexShrink: 0,
                    marginRight: 4,
                  }}
                >
                  <NavIcon name="trash" size={14} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
