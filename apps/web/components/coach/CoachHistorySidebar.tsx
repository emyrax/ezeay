"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  COACH_HISTORY_FILTERS,
  filterCoachConversations,
  type CoachHistoryFilter,
} from "@yuinx/core";
import { groupConversationsByRecency } from "../../lib/coach/workspaceMetrics";
import type { TutorConversation } from "../../types/tutor";
import { CoachAction3DIcon, CoachNav3DIcon } from "./Coach3DVisuals";

export interface CoachHistorySidebarProps {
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
}

export default function CoachHistorySidebar({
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
}: CoachHistorySidebarProps) {
  const searchRef = useRef<HTMLInputElement>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "f") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(
    () => filterCoachConversations(conversations, query, filter),
    [conversations, query, filter],
  );
  const grouped = useMemo(() => groupConversationsByRecency(filtered), [filtered]);

  return (
    <aside
      aria-label="Chat history"
      style={{
        width: variant === "rail" ? 276 : "min(86vw, 310px)",
        height: "100%",
        flexShrink: 0,
        borderRadius: variant === "rail" ? 20 : 0,
        background: "#FFFFFF",
        border: variant === "rail" ? "1px solid #DCE4E2" : "none",
        boxShadow:
          variant === "rail"
            ? "0 10px 30px rgba(8, 42, 48, 0.05)"
            : "20px 0 60px rgba(6, 28, 32, 0.35)",
        padding: "16px 14px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        minHeight: 0,
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <button
          type="button"
          onClick={() => setFilterOpen((prev) => !prev)}
          style={{
            border: "none",
            background: "transparent",
            padding: 0,
            display: "inline-flex",
            alignItems: "center",
            gap: 7,
            fontSize: 13.5,
            fontWeight: 700,
            color: "#102024",
            cursor: "pointer",
          }}
        >
          <CoachAction3DIcon kind="chatBubble" size={17} />
          <span>Chat History</span>
          <CoachNav3DIcon variant="chevron-down" size={14} />
        </button>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button
            type="button"
            onClick={onNewChat}
            aria-label="Start new chat"
            title="New Chat"
            style={{
              border: "none",
              background: "#F0F6F5",
              width: 30,
              height: 30,
              borderRadius: 9,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <CoachAction3DIcon kind="editNote" size={16} />
          </button>

          {variant === "drawer" && onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close chat history"
              style={{
                border: "none",
                background: "#F0F6F5",
                width: 30,
                height: 30,
                borderRadius: 9,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <CoachNav3DIcon variant="close" size={16} />
            </button>
          ) : null}
        </div>
      </div>

      {/* Filter pills when toggled */}
      {filterOpen ? (
        <div style={{ display: "flex", gap: 6 }}>
          {COACH_HISTORY_FILTERS.map((opt) => {
            const active = filter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onFilterChange(opt.value)}
                style={{
                  border: active ? "1px solid #169C8E" : "1px solid #DCE4E2",
                  background: active ? "#E4F6F4" : "#F8FAFA",
                  color: active ? "#0C5752" : "#5C6F73",
                  borderRadius: 9999,
                  padding: "4px 10px",
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Search chats... */}
      <div
        style={{
          height: 36,
          borderRadius: 11,
          border: "1px solid #DCE4E2",
          background: "#F4F7F6",
          padding: "0 8px 0 10px",
          display: "flex",
          alignItems: "center",
          gap: 7,
        }}
      >
        <CoachAction3DIcon kind="search" size={14} />
        <input
          ref={searchRef}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search chats..."
          aria-label="Search chats"
          style={{
            flex: 1,
            minWidth: 0,
            border: "none",
            outline: "none",
            background: "transparent",
            fontSize: 12.5,
            color: "#102024",
          }}
        />
        <span
          style={{
            padding: "2px 6px",
            borderRadius: 6,
            background: "#FFFFFF",
            border: "1px solid #D8E3E1",
            color: "#3E5458",
            fontSize: 10,
            fontWeight: 700,
          }}
        >
          ⌘ F
        </span>
      </div>

      {/* Grouped Sessions */}
      <div
        className="sidebar-scroll"
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          paddingRight: 2,
        }}
      >
        {loading ? (
          <div style={{ fontSize: 12, color: "#6A8084", padding: "12px 4px" }}>
            Loading conversations...
          </div>
        ) : grouped.length === 0 ? (
          <div
            style={{
              padding: "16px 10px",
              borderRadius: 12,
              background: "#F6FAF9",
              border: "1px dashed #CEDCD9",
              fontSize: 12,
              color: "#5C6F73",
              lineHeight: 1.5,
              textAlign: "center",
            }}
          >
            {query.trim()
              ? "No matching chats found."
              : "Your recent AI Coach conversations will appear here."}
          </div>
        ) : (
          grouped.map((group) => (
            <div key={group.label}>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: 0.8,
                  color: "#7C9194",
                  marginBottom: 6,
                  padding: "0 4px",
                }}
              >
                {group.label}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                {group.items.map(({ conversation, timeLabel }) => {
                  const active = conversation.id === activeId;
                  const hovered = hoveredId === conversation.id;
                  const isOpening = openingId === conversation.id;
                  const isDeleting = deletingId === conversation.id;

                  return (
                    <div
                      key={conversation.id}
                      onMouseEnter={() => setHoveredId(conversation.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      style={{
                        borderRadius: 11,
                        padding: "8px 9px",
                        background: active
                          ? "#E6F5F3"
                          : hovered
                            ? "#F4F8F7"
                            : "transparent",
                        border: active
                          ? "1px solid #BCE0DC"
                          : "1px solid transparent",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        opacity: isDeleting ? 0.5 : 1,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onOpen(conversation.id)}
                        disabled={isOpening || isDeleting}
                        style={{
                          flex: 1,
                          minWidth: 0,
                          border: "none",
                          background: "transparent",
                          padding: 0,
                          textAlign: "left",
                          cursor: "pointer",
                        }}
                      >
                        <div
                          style={{
                            fontSize: 12.5,
                            fontWeight: active ? 700 : 600,
                            color: "#102024",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {conversation.title || "Untitled chat"}
                        </div>
                        <div style={{ fontSize: 10.5, color: "#768B8E", marginTop: 2 }}>
                          {isOpening ? "Opening..." : timeLabel}
                        </div>
                      </button>

                      {hovered || active ? (
                        <button
                          type="button"
                          onClick={() => onDelete(conversation.id)}
                          aria-label={`Delete ${conversation.title || "chat"}`}
                          style={{
                            border: "none",
                            background: "transparent",
                            padding: 2,
                            cursor: "pointer",
                            display: "flex",
                            flexShrink: 0,
                          }}
                        >
                          <CoachAction3DIcon kind="trash" size={14} />
                        </button>
                      ) : (
                        <CoachAction3DIcon kind="chatBubble" size={15} />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}
