"use client";

import { useEffect, useRef, useState } from "react";
import type { AgentMemoryRecord } from "../../types/agent";
import type { CoachPalette } from "@yuinx/core";
import { COACH_INPUT_PLACEHOLDER } from "@yuinx/core";
import NavIcon from "../app/NavIcon";

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

function getRecognitionConstructor() {
  if (typeof window === "undefined") return null;
  const speechWindow = window as SpeechWindow;
  return (
    speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null
  );
}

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
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const baseTextRef = useRef("");
  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);

  useEffect(() => {
    setSpeechSupported(Boolean(getRecognitionConstructor()));
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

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

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    const Recognition = getRecognitionConstructor();
    if (!Recognition) return;

    const recognition = new Recognition();
    recognition.lang =
      typeof navigator !== "undefined" ? navigator.language : "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    baseTextRef.current = value ? `${value.trim()} ` : "";

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const transcript = result[0]?.transcript ?? "";
        if (result.isFinal) finalText += transcript;
        else interimText += transcript;
      }
      if (finalText) {
        baseTextRef.current = `${baseTextRef.current}${finalText} `.replace(
          /\s+/g,
          " ",
        );
      }
      onChange(`${baseTextRef.current}${interimText}`.trimStart());
    };
    recognition.onend = () => {
      recognitionRef.current = null;
      setListening(false);
    };
    recognition.onerror = () => {
      recognitionRef.current = null;
      setListening(false);
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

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
          aria-label={listening ? "Stop voice input" : "Use voice input"}
          title={
            speechSupported
              ? listening
                ? "Stop voice input"
                : "Use voice input"
              : "Voice input is not supported in this browser"
          }
          disabled={!speechSupported || sending}
          onClick={toggleListening}
          style={{
            width: 38,
            height: 38,
            borderRadius: 19,
            border: "none",
            background: listening ? palette.accentSoft : "transparent",
            color: listening ? palette.accent : palette.textMuted,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: speechSupported ? "pointer" : "default",
            flexShrink: 0,
            opacity: speechSupported ? 1 : 0.45,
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
    </div>
  );
}
