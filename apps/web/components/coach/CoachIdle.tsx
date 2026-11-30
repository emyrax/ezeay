"use client";

import { useState } from "react";
import {
  COACH_GREETING_LEAD,
  COACH_GREETING_QUESTION,
  COACH_LAYOUT,
  COACH_QUICK_ACTIONS,
  COACH_TOPICS,
  type CoachMascotState,
  type CoachPalette,
  type CoachQuickAction,
  type CoachTopic,
} from "@yuinx/core";
import type { AgentMemoryRecord } from "../../types/agent";
import CoachComposer from "./CoachComposer";
import CoachIcon from "./CoachIcon";
import CoachMascot from "./CoachMascot";
import NavIcon from "../app/NavIcon";

export default function CoachIdle({
  palette,
  mascotState,
  draft,
  onDraftChange,
  onSubmit,
  onQuickAction,
  onTopic,
  sending,
  uploading,
  attachments,
  onAttach,
  onRemoveAttachment,
  onStop,
  error,
  onDismissError,
}: {
  palette: CoachPalette;
  mascotState: CoachMascotState;
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  onQuickAction: (action: CoachQuickAction) => void;
  onTopic: (topic: CoachTopic) => void;
  sending: boolean;
  uploading: boolean;
  attachments: AgentMemoryRecord[];
  onAttach: (file: File) => void;
  onRemoveAttachment: (id: string) => void;
  onStop: () => void;
  error: string | null;
  onDismissError: () => void;
}) {
  const [hoveredTopic, setHoveredTopic] = useState<string | null>(null);

  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        padding: "28px 20px 40px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: COACH_LAYOUT.topicsMaxWidth,
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <CoachMascot state={mascotState} palette={palette} size={210} />

        <h1
          style={{
            margin: "4px 0 0",
            textAlign: "center",
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(30px, 4vw, 44px)",
            fontWeight: 600,
            letterSpacing: -0.8,
            lineHeight: 1.1,
            color: palette.text,
          }}
        >
          {COACH_GREETING_LEAD}
        </h1>
        <p
          style={{
            margin: "8px 0 0",
            textAlign: "center",
            fontFamily: "var(--font-serif)",
            fontSize: "clamp(24px, 3vw, 34px)",
            fontWeight: 400,
            letterSpacing: -0.5,
            lineHeight: 1.2,
            color: palette.textSecondary,
          }}
        >
          {COACH_GREETING_QUESTION}
        </p>

        {error ? (
          <div
            role="alert"
            style={{
              marginTop: 18,
              width: "100%",
              maxWidth: COACH_LAYOUT.composerMaxWidth,
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 12,
              background: palette.dangerBg,
              color: palette.dangerText,
              fontSize: 13,
            }}
          >
            <NavIcon name="alert-circle" size={16} color={palette.dangerText} />
            <span style={{ flex: 1 }}>{error}</span>
            <button
              type="button"
              aria-label="Dismiss error"
              onClick={onDismissError}
              style={{
                border: "none",
                background: "transparent",
                color: palette.dangerText,
                display: "flex",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <NavIcon name="close" size={14} color={palette.dangerText} />
            </button>
          </div>
        ) : null}

        <div
          style={{
            width: "100%",
            maxWidth: COACH_LAYOUT.composerMaxWidth,
            marginTop: 24,
          }}
        >
          <CoachComposer
            value={draft}
            onChange={onDraftChange}
            onSubmit={onSubmit}
            palette={palette}
            sending={sending}
            uploading={uploading}
            attachments={attachments}
            onAttach={onAttach}
            onRemoveAttachment={onRemoveAttachment}
            onStop={onStop}
            autoFocus
          />
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 10,
            marginTop: 16,
          }}
        >
          {COACH_QUICK_ACTIONS.map((action) => (
            <button
              key={action.id}
              type="button"
              onClick={() => onQuickAction(action)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "9px 14px",
                borderRadius: 999,
                border: `1px solid ${palette.border}`,
                background: palette.surface,
                color: palette.textSecondary,
                fontSize: 12.5,
                fontWeight: 500,
                cursor: "pointer",
                boxShadow: `0 4px 14px ${palette.shadow}`,
              }}
            >
              <CoachIcon name={action.icon} size={15} />
              {action.label}
            </button>
          ))}
        </div>

        <div
          style={{
            width: "100%",
            marginTop: 40,
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: 15,
                fontWeight: 700,
                color: palette.text,
                letterSpacing: -0.2,
              }}
            >
              Explore a topic
            </h2>
            <p
              style={{
                margin: "3px 0 0",
                fontSize: 12.5,
                color: palette.textMuted,
              }}
            >
              Pick a starting point. Yui will shape the path with you.
            </p>
          </div>
        </div>

        <div
          style={{
            width: "100%",
            marginTop: 14,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 10,
          }}
        >
          {COACH_TOPICS.map((topic) => {
            const hovered = hoveredTopic === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => onTopic(topic)}
                onMouseEnter={() => setHoveredTopic(topic.id)}
                onMouseLeave={() => setHoveredTopic(null)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "14px 14px",
                  borderRadius: 16,
                  border: `1px solid ${
                    hovered ? palette.borderStrong : palette.border
                  }`,
                  background: hovered ? palette.surfaceHover : palette.surface,
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "background 160ms ease, border-color 160ms ease",
                  boxShadow: hovered
                    ? `0 10px 28px ${palette.shadow}`
                    : "none",
                }}
              >
                <span
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 12,
                    background: topic.tint,
                    color: topic.color,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <CoachIcon name={topic.icon} size={19} color={topic.color} />
                </span>
                <span style={{ minWidth: 0, flex: 1 }}>
                  <span
                    style={{
                      display: "block",
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: palette.text,
                    }}
                  >
                    {topic.title}
                  </span>
                  <span
                    style={{
                      display: "block",
                      marginTop: 2,
                      fontSize: 11.5,
                      lineHeight: 1.4,
                      color: palette.textMuted,
                    }}
                  >
                    {topic.description}
                  </span>
                </span>
                <NavIcon
                  name="chevron-right"
                  size={15}
                  color={hovered ? palette.accent : palette.textMuted}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
