"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import type { AgentMemoryRecord } from "../../types/agent";
import type { CoachPalette } from "@yuinx/core";
import { COACH_INPUT_PLACEHOLDER } from "@yuinx/core";
import NavIcon from "../app/NavIcon";
import { VoicePromptRecorder } from "../app/VoicePromptRecorder";

export default function CoachComposer({
  value,
  onChange,
  onSubmit,
  palette,
  sending,
  uploading,
  attachments,
  onAttach,
  onRemoveAttachment,
  onStop,
  autoFocus,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  palette: CoachPalette;
  sending: boolean;
  uploading: boolean;
  attachments: AgentMemoryRecord[];
  onAttach: (file: File) => void;
  onRemoveAttachment: (id: string) => void;
  onStop: () => void;
  autoFocus?: boolean;
}) {
  const { getToken } = useAuth();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [voiceOpen, setVoiceOpen] = useState(true);

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(node.scrollHeight, 160)}px`;
  }, [value]);

  useEffect(() => {
    if (autoFocus) {
      window.setTimeout(() => textareaRef.current?.focus(), 0);
    }
  }, [autoFocus]);

  const canSend = value.trim().length > 0 && !uploading;

  return (
    <div style={{ width: "100%" }}>
      {attachments.length > 0 ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 10,
          }}
        >
          {attachments.map((memory) => (
            <span
              key={memory.id}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                maxWidth: 240,
                padding: "6px 8px 6px 10px",
                borderRadius: 999,
                background: palette.surfaceAlt,
                border: `1px solid ${palette.border}`,
                color: palette.textSecondary,
                fontSize: 12,
              }}
            >
              <NavIcon name="paperclip" size={13} />
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {memory.fileName || "Attachment"}
              </span>
              <button
                type="button"
                aria-label={`Remove ${memory.fileName || "attachment"}`}
                onClick={() => onRemoveAttachment(memory.id)}
                style={{
                  border: "none",
                  background: "transparent",
                  color: palette.textMuted,
                  cursor: "pointer",
                  display: "flex",
                  padding: 0,
                }}
              >
                <NavIcon name="close" size={13} />
              </button>
            </span>
          ))}
        </div>
      ) : null}

      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          gap: 8,
          padding: "10px 10px 10px 12px",
          borderRadius: 24,
          border: `1px solid ${palette.border}`,
          background: palette.surface,
          boxShadow: `0 14px 40px ${palette.shadow}`,
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,.pdf,.txt,.md,.doc,.docx,.ppt,.pptx"
          style={{ display: "none" }}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onAttach(file);
            event.target.value = "";
          }}
        />
        <button
          type="button"
          aria-label="Attach a file"
          title={uploading ? "Uploading..." : "Attach a file"}
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            border: `1px solid ${palette.border}`,
            background: palette.surfaceAlt,
            color: palette.textSecondary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: uploading ? "default" : "pointer",
            flexShrink: 0,
            opacity: uploading ? 0.6 : 1,
          }}
        >
          <NavIcon name={uploading ? "clock" : "plus"} size={18} />
        </button>

        <textarea
          ref={textareaRef}
          value={value}
          rows={1}
          placeholder={COACH_INPUT_PLACEHOLDER}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              if (canSend) onSubmit();
            }
          }}
          style={{
            flex: 1,
            minWidth: 0,
            resize: "none",
            border: "none",
            outline: "none",
            background: "transparent",
            color: palette.text,
            fontSize: 15,
            lineHeight: 1.5,
            padding: "9px 2px",
            maxHeight: 160,
            fontFamily: "inherit",
          }}
        />

        <button
          type="button"
          aria-label={voiceOpen ? "Hide voice recorder" : "Use voice input"}
          aria-expanded={voiceOpen}
          title={voiceOpen ? "Hide voice recorder" : "Use voice input"}
          disabled={sending}
          onClick={() => setVoiceOpen((prev) => !prev)}
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            border: "none",
            background: voiceOpen ? palette.accentSoft : "transparent",
            color: voiceOpen ? palette.accent : palette.textMuted,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: sending ? "default" : "pointer",
            flexShrink: 0,
            opacity: sending ? 0.45 : 1,
          }}
        >
          <NavIcon name="mic" size={18} />
        </button>

        <button
          type="button"
          aria-label={sending ? "Stop response" : "Send message"}
          title={sending ? "Stop response" : "Send message"}
          onClick={sending ? onStop : onSubmit}
          disabled={!sending && !canSend}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            border: "none",
            background:
              sending || canSend ? palette.sendBg : palette.surfaceAlt,
            color: sending || canSend ? palette.sendIcon : palette.textMuted,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: sending || canSend ? "pointer" : "default",
            flexShrink: 0,
            boxShadow:
              sending || canSend ? `0 8px 18px ${palette.shadow}` : "none",
          }}
        >
          <NavIcon name={sending ? "minus" : "send"} size={18} />
        </button>
      </div>

      {voiceOpen ? (
        <div
          style={{
            marginTop: 8,
            borderRadius: 16,
            border: `1px solid ${palette.border}`,
            background: palette.surface,
            overflow: "hidden",
          }}
        >
          <VoicePromptRecorder
            variant="docked"
            mode="quest_prompt"
            existingText={value}
            disabled={sending}
            getToken={getToken}
            onApplyText={(next) => {
              onChange(next);
              window.setTimeout(() => textareaRef.current?.focus(), 40);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
