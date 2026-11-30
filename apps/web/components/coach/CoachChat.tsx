"use client";

import { useEffect, useRef } from "react";
import {
  COACH_LAYOUT,
  type CoachMascotState,
  type CoachPalette,
  type CoachStep,
} from "@yuinx/core";
import type { ThemeColors } from "../../constants/themes";
import type { AgentMemoryRecord } from "../../types/agent";
import type { TutorMessage } from "../../types/tutor";
import MarkdownRenderer from "../tutor/MarkdownRenderer";
import NavIcon from "../app/NavIcon";
import CoachComposer from "./CoachComposer";
import CoachMascot from "./CoachMascot";

function StepRow({ step, palette }: { step: CoachStep; palette: CoachPalette }) {
  const icon =
    step.status === "done"
      ? "check-circle"
      : step.status === "error"
        ? "alert-circle"
        : step.status === "awaiting_approval"
          ? "clock"
          : "activity";
  const color =
    step.status === "done"
      ? palette.accent
      : step.status === "error"
        ? palette.dangerText
        : palette.textMuted;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
        fontSize: 12,
        color,
      }}
    >
      <span style={{ display: "flex", marginTop: 1, flexShrink: 0 }}>
        <NavIcon name={icon} size={14} color={color} />
      </span>
      <span style={{ minWidth: 0 }}>
        <span style={{ fontWeight: 600 }}>{step.label}</span>
        {step.detail ? (
          <span style={{ color: palette.textMuted }}> · {step.detail}</span>
        ) : null}
      </span>
    </div>
  );
}

export default function CoachChat({
  palette,
  theme,
  messages,
  steps,
  mascotState,
  draft,
  onDraftChange,
  onSubmit,
  sending,
  uploading,
  attachments,
  onAttach,
  onRemoveAttachment,
  onStop,
  error,
  onDismissError,
  loadingConversation,
}: {
  palette: CoachPalette;
  theme: ThemeColors;
  messages: TutorMessage[];
  steps: CoachStep[];
  mascotState: CoachMascotState;
  draft: string;
  onDraftChange: (value: string) => void;
  onSubmit: () => void;
  sending: boolean;
  uploading: boolean;
  attachments: AgentMemoryRecord[];
  onAttach: (file: File) => void;
  onRemoveAttachment: (id: string) => void;
  onStop: () => void;
  error: string | null;
  onDismissError: () => void;
  loadingConversation: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages, steps, sending]);

  return (
    <div
      style={{
        flex: 1,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          padding: "22px 20px 8px",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: COACH_LAYOUT.contentMaxWidth,
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          {loadingConversation ? (
            <div
              style={{
                margin: "40px auto",
                color: palette.textMuted,
                fontSize: 13,
              }}
            >
              Opening chat...
            </div>
          ) : null}

          {messages.map((message) => {
            const isUser = message.role === "user";
            if (isUser) {
              return (
                <div
                  key={message.id}
                  style={{
                    alignSelf: "flex-end",
                    maxWidth: "82%",
                    padding: "11px 15px",
                    borderRadius: "18px 18px 6px 18px",
                    background: palette.userBubble,
                    color: palette.userText,
                    fontSize: 14,
                    lineHeight: 1.55,
                    whiteSpace: "pre-wrap",
                    overflowWrap: "anywhere",
                  }}
                >
                  {message.content}
                </div>
              );
            }

            return (
              <div
                key={message.id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 12,
                  maxWidth: "92%",
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 11,
                    background: palette.accentSoft,
                    color: palette.accent,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  <NavIcon name="sparkles" size={16} color={palette.accent} />
                </div>
                <div
                  style={{
                    minWidth: 0,
                    padding: "11px 15px",
                    borderRadius: "6px 18px 18px 18px",
                    background: palette.aiBubble,
                    border: `1px solid ${palette.border}`,
                    color: palette.aiText,
                    fontSize: 14,
                    lineHeight: 1.6,
                  }}
                >
                  {message.content ? (
                    <MarkdownRenderer
                      content={message.content}
                      theme={theme}
                      compact
                    />
                  ) : (
                    <span
                      style={{
                        display: "inline-flex",
                        gap: 4,
                        padding: "2px 0",
                      }}
                    >
                      {[0, 1, 2].map((index) => (
                        <span
                          key={index}
                          style={{
                            width: 5,
                            height: 5,
                            borderRadius: 3,
                            background: palette.textMuted,
                            animation: `yuinx-coach-typing 1.2s ${
                              index * 0.15
                            }s infinite ease-in-out`,
                          }}
                        />
                      ))}
                    </span>
                  )}
                </div>
              </div>
            );
          })}

          {sending && steps.length > 0 ? (
            <div
              style={{
                marginLeft: 44,
                padding: "10px 14px",
                borderRadius: 14,
                border: `1px solid ${palette.border}`,
                background: palette.surface,
                display: "flex",
                flexDirection: "column",
                gap: 7,
                maxWidth: 440,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 7,
                  color: palette.textSecondary,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                <CoachMascot
                  state={mascotState}
                  palette={palette}
                  size={22}
                />
                Working on it
              </div>
              {steps.map((step) => (
                <StepRow key={step.id} step={step} palette={palette} />
              ))}
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              style={{
                alignSelf: "center",
                display: "flex",
                alignItems: "center",
                gap: 9,
                maxWidth: 560,
                padding: "9px 12px",
                borderRadius: 12,
                background: palette.dangerBg,
                color: palette.dangerText,
                fontSize: 12.5,
              }}
            >
              <NavIcon
                name="alert-circle"
                size={15}
                color={palette.dangerText}
              />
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
                <NavIcon name="close" size={13} color={palette.dangerText} />
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <div
        style={{
          flexShrink: 0,
          padding: "10px 20px 22px",
          background: `linear-gradient(to top, ${palette.canvas} 78%, transparent)`,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: COACH_LAYOUT.composerMaxWidth,
            margin: "0 auto",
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
      </div>
      <style>{`@keyframes yuinx-coach-typing{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-3px);opacity:1}}`}</style>
    </div>
  );
}
