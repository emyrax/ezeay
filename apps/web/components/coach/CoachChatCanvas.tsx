"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  COACH_TOPICS,
  type CoachMascotState,
  type CoachStep,
} from "@yuinx/core";
import type { ThemeColors } from "../../constants/themes";
import type { ApiUserProfile } from "../../lib/api";
import {
  detectDocKind,
  type CoachWorkspaceMode,
  type DailyCreditsSummary,
} from "../../lib/coach/workspaceMetrics";
import type { AgentMemoryRecord } from "../../types/agent";
import type { TutorMessage } from "../../types/tutor";
import MarkdownRenderer from "../tutor/MarkdownRenderer";
import Avatar from "../explore/Avatar";
import {
  CoachAction3DIcon,
  CoachDoc3DIcon,
  CoachMascot3D,
  CoachNav3DIcon,
} from "./Coach3DVisuals";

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
  const w = window as SpeechWindow;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const MODE_LABELS: Record<CoachWorkspaceMode, string> = {
  default: "AI Chat",
  think: "Think Longer",
  research: "Deep Research",
  image: "Create Image",
  compare: "Code Compare",
};

function StepRow({ step }: { step: CoachStep }) {
  const kind =
    step.status === "done"
      ? "check"
      : step.status === "error"
        ? "alert"
        : "sparkle";
  const color =
    step.status === "done"
      ? "#127A71"
      : step.status === "error"
        ? "#B91C1C"
        : "#4A6165";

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
      <CoachAction3DIcon kind={kind} size={15} />
      <span style={{ minWidth: 0 }}>
        <span style={{ fontWeight: 600 }}>{step.label}</span>
        {step.detail ? (
          <span style={{ color: "#647B7E" }}> · {step.detail}</span>
        ) : null}
      </span>
    </div>
  );
}

interface CoachChatCanvasProps {
  profile: ApiUserProfile | null;
  theme: ThemeColors;
  dailyLimits: DailyCreditsSummary;
  isChat: boolean;
  conversationTitle: string | null;
  messages: TutorMessage[];
  steps: CoachStep[];
  mascotState: CoachMascotState;
  draft: string;
  onDraftChange: (value: string) => void;
  activeMode: CoachWorkspaceMode;
  onSelectMode: (mode: CoachWorkspaceMode) => void;
  onSubmit: (overrideText?: string) => void;
  onStop: () => void;
  onNewChat: () => void;
  sending: boolean;
  uploading: boolean;
  loadingConversation: boolean;
  attachments: AgentMemoryRecord[];
  onAttach: (file: File) => void;
  onRemoveAttachment: (id: string) => void;
  error: string | null;
  onDismissError: () => void;
  onToggleTheme: () => void;
  onOpenMobileDrawer: () => void;
  onOpenMobileHistory: () => void;
  onToggleDesktopHistory: () => void;
  focusInputSignal: number;
}

export default function CoachChatCanvas({
  profile,
  theme,
  dailyLimits,
  isChat,
  conversationTitle,
  messages,
  steps,
  mascotState,
  draft,
  onDraftChange,
  activeMode,
  onSelectMode,
  onSubmit,
  onStop,
  onNewChat,
  sending,
  uploading,
  loadingConversation,
  attachments,
  onAttach,
  onRemoveAttachment,
  error,
  onDismissError,
  onToggleTheme,
  onOpenMobileDrawer,
  onOpenMobileHistory,
  onToggleDesktopHistory,
  focusInputSignal,
}: CoachChatCanvasProps) {
  const router = useRouter();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const baseTextRef = useRef("");

  const [listening, setListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [morePillsOpen, setMorePillsOpen] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);

  useEffect(() => {
    setSpeechSupported(Boolean(getRecognitionConstructor()));
    return () => recognitionRef.current?.stop();
  }, []);

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(node.scrollHeight, 130)}px`;
  }, [draft]);

  useEffect(() => {
    if (focusInputSignal > 0) {
      window.setTimeout(() => textareaRef.current?.focus(), 40);
    }
  }, [focusInputSignal]);

  useEffect(() => {
    if (!isChat) return;
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [isChat, messages, steps, sending]);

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
    baseTextRef.current = draft ? `${draft.trim()} ` : "";

    recognition.onresult = (event) => {
      let finalText = "";
      let interimText = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        const txt = res[0]?.transcript ?? "";
        if (res.isFinal) finalText += txt;
        else interimText += txt;
      }
      if (finalText) {
        baseTextRef.current = `${baseTextRef.current}${finalText} `.replace(/\s+/g, " ");
      }
      onDraftChange(`${baseTextRef.current}${interimText}`.trimStart());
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

  const handleShareChat = async () => {
    if (typeof window === "undefined") return;
    const summaryText =
      messages.length > 0
        ? messages
            .slice(-4)
            .map((m) => `${m.role === "user" ? "You" : "Yui"}: ${m.content}`)
            .join("\n\n")
        : window.location.href;
    try {
      await navigator.clipboard.writeText(summaryText);
      setShareToast("Copied!");
    } catch {
      setShareToast("Ready to share");
    }
    window.setTimeout(() => setShareToast(null), 2000);
  };

  const displayName = profile?.displayName?.trim() || "Scholar";
  const canSend = draft.trim().length > 0 && !uploading;

  const composer = (
    <div style={{ width: "100%", maxWidth: 680, margin: "0 auto", position: "relative" }}>
      {/* Soft cyan glow halo behind composer */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: "-10px -14px -18px",
          borderRadius: 28,
          background:
            "radial-gradient(85% 95% at 50% 60%, rgba(56, 189, 248, 0.24) 0%, rgba(28, 163, 158, 0.14) 52%, transparent 78%)",
          filter: "blur(14px)",
          pointerEvents: "none",
        }}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.pdf,.txt,.md,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv"
        style={{ display: "none" }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onAttach(file);
          e.target.value = "";
        }}
      />

      {attachments.length > 0 ? (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 8,
          }}
        >
          {attachments.map((memory) => (
            <span
              key={memory.id}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                maxWidth: 230,
                padding: "5px 10px 5px 6px",
                borderRadius: 9999,
                background: "#FFFFFF",
                border: "1px solid #C8D9D7",
                boxShadow: "0 4px 12px rgba(8, 42, 48, 0.08)",
                fontSize: 12,
                fontWeight: 600,
                color: "#102024",
              }}
            >
              <CoachDoc3DIcon
                kind={detectDocKind(memory.fileName, memory.mimeType)}
                size={20}
              />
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
                  padding: 0,
                  cursor: "pointer",
                  display: "flex",
                }}
              >
                <CoachNav3DIcon variant="close" size={14} />
              </button>
            </span>
          ))}
        </div>
      ) : null}

      <div
        style={{
          position: "relative",
          zIndex: 2,
          borderRadius: 20,
          background: "#FFFFFF",
          border: "1.5px solid #B7DCE4",
          boxShadow:
            "0 14px 36px rgba(13, 86, 102, 0.14), inset 0 1px 0 rgba(255,255,255,0.9)",
          padding: "12px 14px 10px",
        }}
      >
        <textarea
          ref={textareaRef}
          value={draft}
          rows={isChat ? 1 : 2}
          placeholder="Ask me anything..."
          onChange={(e) => onDraftChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (canSend) onSubmit();
            }
          }}
          style={{
            width: "100%",
            border: "none",
            outline: "none",
            resize: "none",
            background: "transparent",
            color: "#102024",
            fontSize: 14,
            lineHeight: 1.5,
            minHeight: isChat ? 26 : 42,
            maxHeight: 130,
            fontFamily: "inherit",
            boxSizing: "border-box",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            marginTop: 8,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Attach file"
              title={uploading ? "Uploading..." : "Attach file"}
              style={{
                border: "none",
                background: "transparent",
                padding: 0,
                cursor: uploading ? "wait" : "pointer",
                opacity: uploading ? 0.6 : 1,
                display: "flex",
              }}
            >
              <CoachAction3DIcon kind="plus" size={26} />
            </button>

            <button
              type="button"
              onClick={() =>
                onSelectMode(activeMode === "think" ? "default" : "think")
              }
              style={{
                height: 28,
                padding: "0 11px",
                borderRadius: 9999,
                border:
                  activeMode === "think"
                    ? "1px solid #1CA39E"
                    : "1px solid #D3E0DE",
                background:
                  activeMode === "think"
                    ? "linear-gradient(135deg, #E2FAF6 0%, #B8EFE5 100%)"
                    : "#F3F7F6",
                color: activeMode === "think" ? "#083A3D" : "#3E5458",
                fontSize: 12,
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                cursor: "pointer",
              }}
            >
              <CoachAction3DIcon
                kind="bulb"
                size={15}
                active={activeMode === "think"}
              />
              <span>Think Longer</span>
            </button>

            {activeMode !== "default" && activeMode !== "think" ? (
              <button
                type="button"
                onClick={() => onSelectMode("default")}
                title="Click to reset mode"
                style={{
                  height: 28,
                  padding: "0 10px",
                  borderRadius: 9999,
                  border: "1px solid #96CFCB",
                  background: "#E6F7F5",
                  color: "#0C5752",
                  fontSize: 11.5,
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  cursor: "pointer",
                }}
              >
                <span>{MODE_LABELS[activeMode]}</span>
                <CoachNav3DIcon variant="close" size={12} />
              </button>
            ) : null}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              disabled={!speechSupported}
              onClick={toggleListening}
              aria-label={listening ? "Stop listening" : "Voice input"}
              title={
                speechSupported
                  ? listening
                    ? "Stop voice dictation"
                    : "Speak prompt"
                  : "Voice input not supported in this browser"
              }
              style={{
                border: "none",
                background: listening ? "#E6FAF7" : "transparent",
                borderRadius: 9999,
                padding: 4,
                cursor: speechSupported ? "pointer" : "not-allowed",
                opacity: speechSupported ? 1 : 0.45,
                display: "flex",
              }}
            >
              <CoachAction3DIcon kind="mic" size={20} active={listening} />
            </button>

            {sending ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop response"
                style={{
                  border: "none",
                  background: "transparent",
                  padding: 0,
                  cursor: "pointer",
                  display: "flex",
                }}
              >
                <CoachAction3DIcon kind="stop" size={30} />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canSend}
                onClick={() => onSubmit()}
                aria-label="Send message"
                style={{
                  border: "none",
                  background: "transparent",
                  padding: 0,
                  cursor: canSend ? "pointer" : "not-allowed",
                  opacity: canSend ? 1 : 0.55,
                  display: "flex",
                }}
              >
                <CoachAction3DIcon kind="send" size={30} />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Feature Banner Strip (matching reference) */}
      {!isChat ? (
        <div
          style={{
            position: "relative",
            zIndex: 2,
            marginTop: 8,
            padding: "9px 14px",
            borderRadius: 14,
            background:
              "linear-gradient(90deg, #E2F4FB 0%, #D9F2F0 52%, #C9EBF7 100%)",
            border: "1px solid #BEE1EC",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
            <CoachAction3DIcon kind="sparkle" size={18} />
            <span style={{ fontSize: 12.5, fontWeight: 600, color: "#152C30" }}>
              Code Compare feature added to boost your workflow.
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              onSelectMode("compare");
              onDraftChange(
                "Compare two approaches for this topic or snippet and highlight tradeoffs: ",
              );
              window.setTimeout(() => textareaRef.current?.focus(), 40);
            }}
            style={{
              border: "none",
              background: "transparent",
              padding: 0,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              color: "#0C5752",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <span>Explore Now</span>
            <CoachAction3DIcon kind="arrowRight" size={17} />
          </button>
        </div>
      ) : null}
    </div>
  );

  return (
    <div className="coach-main-column">
      {/* Top Status Strip */}
      <header className="coach-top-strip">
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0, flexWrap: "wrap" }}>
          {/* Mobile/Tablet controls (< 1024px) */}
          <div className="coach-mobile-only" style={{ alignItems: "center", gap: 6 }}>
            <button
              type="button"
              onClick={onOpenMobileDrawer}
              aria-label="Open Coach tools drawer"
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                border: "1px solid #DCE4E2",
                background: "#082A30",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <CoachNav3DIcon variant="grid-toggle" size={24} />
            </button>
            <button
              type="button"
              onClick={() => router.push("/app")}
              aria-label="Back to Camp"
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                border: "1px solid #DCE4E2",
                background: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <CoachNav3DIcon variant="dashboard" size={18} />
            </button>
          </div>

          <CoachAction3DIcon kind="credits" size={24} />

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12 }}>
              <span style={{ fontWeight: 700, color: "#102024" }}>Daily Limits</span>
              <span style={{ color: "#5C6F73", fontWeight: 600 }}>
                <strong style={{ color: "#102024" }}>{dailyLimits.used}</strong> /{" "}
                {dailyLimits.total} Credits
              </span>
            </div>
            <div
              style={{
                width: 170,
                height: 6,
                borderRadius: 9999,
                background: "#E2EAE8",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.max(8, dailyLimits.percent)}%`,
                  height: "100%",
                  borderRadius: 9999,
                  background: "linear-gradient(90deg, #169C8E 0%, #4BE1C8 100%)",
                  transition: "width 240ms ease",
                }}
              />
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10, position: "relative" }}>
          <button
            type="button"
            className="coach-history-toggle-btn"
            onClick={() => {
              if (typeof window !== "undefined" && window.innerWidth >= 1200) {
                onToggleDesktopHistory();
              } else {
                onOpenMobileHistory();
              }
            }}
            aria-label="Toggle chat history"
            title="Chat History"
            style={{
              height: 34,
              padding: "0 10px",
              borderRadius: 10,
              border: "1px solid #DCE4E2",
              background: "#F4F8F7",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              fontWeight: 600,
              color: "#102024",
              cursor: "pointer",
            }}
          >
            <CoachAction3DIcon kind="chatBubble" size={16} />
            <span className="coach-hide-xs">History</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            title="Switch Light / Dark theme"
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              border: "1px solid #DCE4E2",
              background: "#F4F8F7",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <CoachNav3DIcon variant="sun" size={18} />
          </button>

          <button
            type="button"
            onClick={() => setInfoOpen((prev) => !prev)}
            aria-label="Coach info"
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              border: "1px solid #DCE4E2",
              background: "#F4F8F7",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <CoachNav3DIcon variant="info" size={18} />
          </button>

          {infoOpen ? (
            <div
              style={{
                position: "absolute",
                top: 44,
                right: 0,
                width: 248,
                borderRadius: 14,
                background: "#FFFFFF",
                border: "1px solid #DCE4E2",
                boxShadow: "0 16px 36px rgba(8, 42, 48, 0.16)",
                padding: 12,
                zIndex: 50,
                fontSize: 12,
                color: "#3E5458",
                lineHeight: 1.5,
              }}
            >
              <div style={{ fontWeight: 700, color: "#102024", marginBottom: 4 }}>
                Yui Coach Agent
              </div>
              Attach study files, press ⌘K to search documents, or toggle Think Longer for deeper reasoning.
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => router.push("/app/profile")}
            style={{
              border: "none",
              background: "transparent",
              padding: 0,
              display: "flex",
              alignItems: "center",
              gap: 8,
              cursor: "pointer",
            }}
          >
            <Avatar uid={profile?.uid ?? displayName} src={profile?.photoURL} size={32} />
            <span
              className="coach-hide-xs"
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                color: "#102024",
                maxWidth: 110,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {displayName}
            </span>
          </button>
        </div>
      </header>

      {/* Main Mint-Glow Center Canvas Card */}
      <section className="coach-center-card">
        {/* Canvas Top Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "14px 18px",
            position: "relative",
            zIndex: 10,
            flexWrap: "wrap",
          }}
        >
          <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              onClick={() => setModeMenuOpen((prev) => !prev)}
              style={{
                border: "1px solid #D5E2E0",
                borderRadius: 10,
                padding: "6px 11px",
                background: "rgba(255,255,255,0.85)",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 13,
                fontWeight: 700,
                color: "#102024",
                cursor: "pointer",
              }}
            >
              <span>{MODE_LABELS[activeMode]}</span>
              <CoachNav3DIcon variant="chevron-down" size={14} />
            </button>

            {isChat && conversationTitle ? (
              <span
                className="coach-hide-xs"
                style={{
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: "#4F6569",
                  maxWidth: 220,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                · {conversationTitle}
              </span>
            ) : null}

            {modeMenuOpen ? (
              <div
                style={{
                  position: "absolute",
                  top: 40,
                  left: 0,
                  width: 196,
                  borderRadius: 14,
                  background: "#FFFFFF",
                  border: "1px solid #DCE4E2",
                  boxShadow: "0 16px 36px rgba(8, 42, 48, 0.16)",
                  padding: 6,
                  zIndex: 40,
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                }}
              >
                {(
                  [
                    ["default", "AI Chat (Default)"],
                    ["think", "Think Longer"],
                    ["research", "Deep Research"],
                    ["image", "Create Image"],
                    ["compare", "Code Compare"],
                  ] as [CoachWorkspaceMode, string][]
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      onSelectMode(mode);
                      setModeMenuOpen(false);
                    }}
                    style={{
                      border: "none",
                      borderRadius: 9,
                      padding: "7px 10px",
                      background: activeMode === mode ? "#E5F5F3" : "transparent",
                      color: activeMode === mode ? "#0C5752" : "#102024",
                      fontSize: 12.5,
                      fontWeight: activeMode === mode ? 700 : 500,
                      textAlign: "left",
                      cursor: "pointer",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              onClick={onOpenMobileDrawer}
              aria-label="Open tools menu"
              className="coach-mobile-only"
              style={{
                border: "1px solid #D5E2E0",
                borderRadius: 10,
                width: 32,
                height: 32,
                background: "rgba(255,255,255,0.85)",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <CoachAction3DIcon kind="dots" size={16} />
            </button>

            <button
              type="button"
              onClick={() => void handleShareChat()}
              aria-label="Copy link or summary"
              style={{
                border: "1px solid #D5E2E0",
                borderRadius: 10,
                width: 32,
                height: 32,
                background: "rgba(255,255,255,0.85)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <CoachAction3DIcon kind="link" size={16} />
            </button>

            <button
              type="button"
              onClick={() => void handleShareChat()}
              style={{
                height: 32,
                padding: "0 12px",
                borderRadius: 10,
                border: "1px solid #D5E2E0",
                background: "rgba(255,255,255,0.92)",
                color: "#102024",
                fontSize: 12,
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                cursor: "pointer",
              }}
            >
              <span>{shareToast ?? "Share"}</span>
              <CoachAction3DIcon kind="share" size={15} />
            </button>

            <button
              type="button"
              onClick={onNewChat}
              style={{
                height: 32,
                padding: "0 13px",
                borderRadius: 10,
                border: "none",
                background: "linear-gradient(135deg, #169C8E 0%, #1CA39E 100%)",
                color: "#FFFFFF",
                fontSize: 12,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                cursor: "pointer",
                boxShadow: "0 6px 14px rgba(22, 156, 142, 0.28)",
              }}
            >
              <span>New Chat</span>
              <CoachAction3DIcon kind="editNote" size={15} />
            </button>
          </div>
        </div>

        {/* Center Body: Idle Hero or Live Conversation Stream */}
        {!isChat ? (
          <div
            style={{
              flex: 1,
              minHeight: 0,
              overflowY: "auto",
              padding: "8px 20px 26px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CoachMascot3D state={mascotState} size={174} />

            <h1
              style={{
                margin: "2px 0 0",
                textAlign: "center",
                fontSize: "clamp(24px, 3vw, 32px)",
                fontWeight: 800,
                letterSpacing: -0.7,
                color: "#0F1E22",
                lineHeight: 1.18,
              }}
            >
              Let&apos;s Unleash Your Skills With AI
            </h1>
            <p
              style={{
                margin: "8px 0 22px",
                textAlign: "center",
                fontSize: 13.5,
                color: "#52686C",
                maxWidth: 460,
                lineHeight: 1.5,
              }}
            >
              Turn skills into impact with AI built to unlock endless possibilities
            </p>

            {error ? (
              <div
                role="alert"
                style={{
                  width: "100%",
                  maxWidth: 680,
                  marginBottom: 12,
                  padding: "9px 12px",
                  borderRadius: 12,
                  background: "#FEF2F2",
                  border: "1px solid #FECACA",
                  color: "#991B1B",
                  fontSize: 12.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={onDismissError}
                  aria-label="Dismiss error"
                  style={{ border: "none", background: "transparent", cursor: "pointer", padding: 0 }}
                >
                  <CoachNav3DIcon variant="close" size={15} />
                </button>
              </div>
            ) : null}

            {composer}

            {/* Quick Prompt Pills */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                marginTop: 18,
                maxWidth: 720,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  onDraftChange("Help me write a clear, well-structured explanation about ");
                  window.setTimeout(() => textareaRef.current?.focus(), 30);
                }}
                style={{
                  height: 36,
                  padding: "0 14px",
                  borderRadius: 12,
                  border: "1px solid #DAE5E3",
                  background: "#F4F8F7",
                  color: "#162B2F",
                  fontSize: 12.5,
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  cursor: "pointer",
                }}
              >
                <CoachAction3DIcon kind="write" size={16} />
                <span>Help me write</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onDraftChange("Teach me step-by-step and quiz me on ");
                  window.setTimeout(() => textareaRef.current?.focus(), 30);
                }}
                style={{
                  height: 36,
                  padding: "0 14px",
                  borderRadius: 12,
                  border: "1px solid #DAE5E3",
                  background: "#F4F8F7",
                  color: "#162B2F",
                  fontSize: 12.5,
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  cursor: "pointer",
                }}
              >
                <CoachAction3DIcon kind="learn" size={16} />
                <span>Learn about</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  height: 36,
                  padding: "0 14px",
                  borderRadius: 12,
                  border: "1px solid #DAE5E3",
                  background: "#F4F8F7",
                  color: "#162B2F",
                  fontSize: 12.5,
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  cursor: "pointer",
                }}
              >
                <CoachAction3DIcon kind="analyze" size={16} />
                <span>Analyze Image</span>
              </button>

              <button
                type="button"
                onClick={() => setMorePillsOpen((prev) => !prev)}
                style={{
                  height: 36,
                  padding: "0 14px",
                  borderRadius: 12,
                  border: "1px solid #DAE5E3",
                  background: morePillsOpen ? "#E2F4F2" : "#F4F8F7",
                  color: "#162B2F",
                  fontSize: 12.5,
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  cursor: "pointer",
                }}
              >
                <CoachAction3DIcon kind="plus" size={16} />
                <span>{morePillsOpen ? "Show Less" : "+ See More"}</span>
              </button>
            </div>

            {morePillsOpen ? (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: 8,
                  marginTop: 12,
                  maxWidth: 720,
                }}
              >
                {COACH_TOPICS.slice(0, 6).map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => onSubmit(topic.prompt)}
                    style={{
                      padding: "7px 12px",
                      borderRadius: 9999,
                      border: "1px solid #CEE0DE",
                      background: "#FFFFFF",
                      color: "#1D3B40",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {topic.title}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : (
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
                padding: "12px 20px 18px",
              }}
            >
              <div
                style={{
                  width: "100%",
                  maxWidth: 740,
                  margin: "0 auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                }}
              >
                {loadingConversation ? (
                  <div style={{ margin: "32px auto", fontSize: 13, color: "#52686C" }}>
                    Opening conversation...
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
                          padding: "11px 16px",
                          borderRadius: "18px 18px 6px 18px",
                          background: "linear-gradient(135deg, #0D4B52 0%, #082F35 100%)",
                          color: "#FFFFFF",
                          fontSize: 14,
                          lineHeight: 1.55,
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                          boxShadow: "0 8px 20px rgba(8, 42, 48, 0.16)",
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
                        gap: 10,
                        maxWidth: "94%",
                      }}
                    >
                      <div style={{ marginTop: 2, flexShrink: 0 }}>
                        <CoachMascot3D state={mascotState} size={34} />
                      </div>
                      <div
                        style={{
                          minWidth: 0,
                          padding: "12px 16px",
                          borderRadius: "6px 18px 18px 18px",
                          background: "#FFFFFF",
                          border: "1px solid #D8E6E4",
                          color: "#102024",
                          fontSize: 14,
                          lineHeight: 1.6,
                          boxShadow: "0 6px 18px rgba(8, 42, 48, 0.06)",
                        }}
                      >
                        {message.content ? (
                          <MarkdownRenderer content={message.content} theme={theme} compact />
                        ) : (
                          <span style={{ fontSize: 12.5, color: "#52686C" }}>
                            Yui is thinking...
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {steps.length > 0 ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 7,
                      marginLeft: 44,
                      padding: "10px 14px",
                      borderRadius: 14,
                      background: "rgba(255,255,255,0.86)",
                      border: "1px solid #D3E3E1",
                    }}
                  >
                    {steps.map((step) => (
                      <StepRow key={step.id} step={step} />
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            {error ? (
              <div
                role="alert"
                style={{
                  width: "min(94%, 680px)",
                  margin: "0 auto 8px",
                  padding: "8px 12px",
                  borderRadius: 10,
                  background: "#FEF2F2",
                  border: "1px solid #FECACA",
                  color: "#991B1B",
                  fontSize: 12.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={onDismissError}
                  aria-label="Dismiss error"
                  style={{ border: "none", background: "transparent", cursor: "pointer", padding: 0 }}
                >
                  <CoachNav3DIcon variant="close" size={14} />
                </button>
              </div>
            ) : null}

            <div style={{ padding: "8px 16px 18px" }}>{composer}</div>
          </div>
        )}
      </section>
    </div>
  );
}
