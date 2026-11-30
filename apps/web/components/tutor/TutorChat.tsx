"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import MarkdownRenderer from "./MarkdownRenderer";
import TutorScreenHeader from "./TutorScreenHeader";
import ExamSelect from "./ExamSelect";
import TutorToolsSheet from "./TutorToolsSheet";
import { useThemeColors } from "../../hooks/useTheme";
import { useResponsive } from "../../hooks/useResponsive";
import { friendlyError, webApi } from "../../lib/api";
import {
  fetchTutorNoteTexts,
  type TutorNoteText,
} from "../../lib/tutor/notes";
import {
  TUTOR_PERSONA_OPTIONS,
  personaLabel,
} from "../../lib/tutor/prompt";
import { examLabel } from "../../data/exams";
import { formatRelativeTime } from "../../lib/threads/format";
import type {
  TutorConversation,
  TutorMessage,
  TutorMode,
  TutorPersona,
} from "../../types/tutor";

const SUGGESTIONS = [
  "Explain photosynthesis simply",
  "Quiz me on quadratic equations",
  "Build a 2-week revision plan",
];

function timeLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

interface TutorChatProps {
  title?: string;
  backHref?: string;
}

export default function TutorChat({
  title = "AI Tutor",
  backHref,
}: TutorChatProps = {}) {
  const theme = useThemeColors();
  const { width } = useResponsive();
  const { getToken } = useAuth();
  const isDesktop = width >= 768;

  const [persona, setPersona] = useState<TutorPersona>("patient_tutor");
  const [mode, setMode] = useState<TutorMode>("materials");
  const [examType, setExamType] = useState("");
  const [includeNotes, setIncludeNotes] = useState(true);
  const [noteTexts, setNoteTexts] = useState<TutorNoteText[]>([]);
  const [conversations, setConversations] = useState<TutorConversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const refreshConversations = useCallback(async () => {
    const token = await getToken();
    if (!token) return;
    try {
      const res = await webApi.tutor.conversations.list(token);
      setConversations(res.conversations);
    } catch {
      return;
    }
  }, [getToken]);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const token = await getToken();
      if (!token) {
        if (!cancelled) {
          setError("Sign in to use the AI Tutor.");
          setLoading(false);
        }
        return;
      }

      const [prefs, convs, notes] = await Promise.allSettled([
        webApi.tutor.preferences.get(token),
        webApi.tutor.conversations.list(token),
        fetchTutorNoteTexts(token),
      ]);

      if (cancelled) return;

      if (prefs.status === "fulfilled") {
        setPersona(prefs.value.preferences.persona);
        setExamType(prefs.value.preferences.examType);
      }
      if (convs.status === "fulfilled") {
        setConversations(convs.value.conversations);
      }
      if (notes.status === "fulfilled") {
        setNoteTexts(notes.value);
      }
      setLoading(false);
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [getToken]);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const prefill = window.sessionStorage.getItem("yuinx_tutor_prefill");
    if (!prefill) return;
    window.sessionStorage.removeItem("yuinx_tutor_prefill");
    setInput(prefill);
    window.setTimeout(() => textareaRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const updateAssistant = (
    id: string,
    update: (message: TutorMessage) => TutorMessage,
  ) => {
    setMessages((current) =>
      current.map((message) => (message.id === id ? update(message) : message)),
    );
  };

  const sendMessage = async (rawText?: string) => {
    const text = (rawText ?? input).replace(/\s+$/, "").trim();
    if (!text || sending) return;

    const token = await getToken();
    if (!token) {
      setError("Sign in to use the AI Tutor.");
      return;
    }

    setError(null);
    setSending(true);
    setInput("");

    const now = new Date().toISOString();
    const userMessage: TutorMessage = {
      id: `local-user-${Date.now()}`,
      conversationId: activeId ?? "",
      role: "user",
      kind: "chat",
      content: text,
      citations: [],
      model: null,
      createdAt: now,
    };
    const assistantId = `local-assistant-${Date.now()}`;
    const assistantMessage: TutorMessage = {
      id: assistantId,
      conversationId: activeId ?? "",
      role: "assistant",
      kind: "chat",
      content: "",
      citations: [],
      model: null,
      createdAt: now,
    };

    setMessages((current) => [...current, userMessage, assistantMessage]);

    const controller = new AbortController();
    abortRef.current = controller;
    let streamed = "";

    const notePayload =
      includeNotes && noteTexts.length > 0 ? noteTexts : undefined;

    try {
      await webApi.tutor.chatStream(
        {
          conversationId: activeId ?? undefined,
          message: text,
          persona,
          mode,
          examType,
          noteTexts: notePayload,
        },
        token,
        {
          onDelta: (chunk) => {
            streamed += chunk;
            updateAssistant(assistantId, (message) => ({
              ...message,
              content: streamed,
            }));
          },
          onDone: (payload) => {
            if (payload.conversationId) setActiveId(payload.conversationId);
            setMessages((current) => {
              const index = current.findIndex(
                (message) => message.id === assistantId,
              );
              if (index === -1) return current;
              const next = [...current];
              if (payload.message) {
                next[index] = payload.message;
              } else if (streamed.trim()) {
                next[index] = { ...next[index], content: streamed };
              } else {
                next.splice(index, 1);
              }
              return next;
            });
            if (!payload.message && !streamed.trim()) {
              setError("The tutor returned an empty answer. Try again.");
            }
            void refreshConversations();
          },
          onError: (message) => {
            setError(message);
            setMessages((current) =>
              current.filter(
                (item) => !(item.id === assistantId && !item.content.trim()),
              ),
            );
          },
        },
        controller.signal,
      );
    } catch (err) {
      if (controller.signal.aborted) {
        setMessages((current) =>
          current.filter(
            (item) => !(item.id === assistantId && !item.content.trim()),
          ),
        );
        return;
      }

      if (!streamed.trim()) {
        try {
          const res = await webApi.tutor.chat(
            {
              conversationId: activeId ?? undefined,
              message: text,
              persona,
              mode,
              examType,
              noteTexts: notePayload,
            },
            token,
          );
          setActiveId(res.conversationId);
          updateAssistant(assistantId, () => res.message);
          void refreshConversations();
        } catch (fallbackErr) {
          setError(
            friendlyError(
              fallbackErr,
              "The tutor couldn't answer. Please try again.",
            ),
          );
          setMessages((current) =>
            current.filter((item) => item.id !== assistantId),
          );
        }
      } else {
        setError(
          friendlyError(err, "The answer was cut off. Please try again."),
        );
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setSending(false);
    }
  };

  const stopStreaming = () => {
    abortRef.current?.abort();
  };

  const newChat = () => {
    abortRef.current?.abort();
    setActiveId(null);
    setMessages([]);
    setError(null);
    setInput("");
    setHistoryOpen(false);
    setSending(false);
    window.setTimeout(() => textareaRef.current?.focus(), 0);
  };

  const openConversation = async (id: string) => {
    if (openingId) return;
    abortRef.current?.abort();
    setOpeningId(id);
    setError(null);
    try {
      const token = await getToken();
      if (!token) {
        setError("Sign in to use the AI Tutor.");
        return;
      }
      const res = await webApi.tutor.conversations.get(id, token);
      setActiveId(res.conversation.id);
      setMessages(res.messages);
      setPersona(res.conversation.persona);
      setMode(res.conversation.mode);
      setHistoryOpen(false);
    } catch (err) {
      setError(friendlyError(err, "Couldn't open that chat. Try again."));
    } finally {
      setOpeningId(null);
    }
  };

  const removeConversation = async (id: string) => {
    if (deletingId) return;
    if (typeof window !== "undefined" && !window.confirm("Delete this chat?")) {
      return;
    }
    setDeletingId(id);
    try {
      const token = await getToken();
      if (!token) return;
      await webApi.tutor.conversations.remove(id, token);
      setConversations((current) =>
        current.filter((conversation) => conversation.id !== id),
      );
      if (activeId === id) newChat();
    } catch (err) {
      setError(friendlyError(err, "Couldn't delete that chat. Try again."));
    } finally {
      setDeletingId(null);
    }
  };

  const personaOptions = useMemo(() => {
    if (persona === "custom") {
      return [
        ...TUTOR_PERSONA_OPTIONS,
        { value: "custom" as TutorPersona, label: "Custom", icon: "sparkles" as NavIconName },
      ];
    }
    return TUTOR_PERSONA_OPTIONS;
  }, [persona]);

  const subtitle = `${examLabel(examType)} · ${
    mode === "materials" ? "Your materials" : "General knowledge"
  }`;

  const headerAction = (label: string, icon: NavIconName, onClick: () => void) => (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      style={{
        width: 38,
        height: 38,
        borderRadius: 19,
        border: `1px solid ${theme.border}`,
        background: theme.surface,
        color: theme.textSecondary,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
      }}
    >
      <NavIcon name={icon} size={18} />
    </button>
  );

  const composerDisabled = sending || loading;

  return (
    <div
      style={{
        height: "100dvh",
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        background: theme.bg,
      }}
    >
      <style>{`@keyframes yuinx-typing{0%,60%,100%{transform:translateY(0);opacity:.4}30%{transform:translateY(-3px);opacity:1}}`}</style>

      <div
        style={{
          width: "100%",
          maxWidth: 920,
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          flex: 1,
          minHeight: 0,
        }}
      >
        <TutorScreenHeader
          title={title}
          backHref={backHref}
          subtitle={subtitle}
          actions={
            <>
              {headerAction("Chat history", "clock", () => setHistoryOpen(true))}
              {headerAction("Tutor tools", "tools", () => setToolsOpen(true))}
            </>
          }
        />

        <div
          style={{
            padding: isDesktop ? "12px 20px" : "10px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 10,
            borderBottom: `1px solid ${theme.border}`,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 8,
              overflowX: "auto",
              paddingBottom: 2,
              scrollbarWidth: "none",
            }}
          >
            {personaOptions.map((option) => {
              const active = persona === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setPersona(option.value)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "7px 12px",
                    borderRadius: 999,
                    border: `1px solid ${
                      active ? theme.primary : theme.border
                    }`,
                    background: active ? `${theme.primary}1A` : theme.surface,
                    color: active ? theme.primary : theme.textSecondary,
                    fontSize: 13,
                    fontWeight: active ? 700 : 500,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    flexShrink: 0,
                  }}
                >
                  <NavIcon name={option.icon} size={14} />
                  {option.label}
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              alignItems: "flex-end",
            }}
          >
            <div style={{ flex: "1 1 200px", minWidth: 0 }}>
              <ExamSelect
                value={examType}
                onChange={setExamType}
                label="Exam"
                compact
              />
            </div>

            <div
              style={{
                display: "flex",
                borderRadius: 12,
                border: `1px solid ${theme.border}`,
                background: theme.surface,
                padding: 3,
                flexShrink: 0,
              }}
            >
              {(
                [
                  { value: "materials", label: "My materials" },
                  { value: "general", label: "General" },
                ] as { value: TutorMode; label: string }[]
              ).map((option) => {
                const active = mode === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMode(option.value)}
                    style={{
                      padding: "7px 12px",
                      borderRadius: 9,
                      border: "none",
                      background: active ? theme.primary : "transparent",
                      color: active ? "#FFFFFF" : theme.textSecondary,
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div
          ref={scrollRef}
          role="log"
          aria-live="polite"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            padding: isDesktop ? "20px" : "16px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {loading ? (
            <div
              style={{
                margin: "auto",
                color: theme.textSecondary,
                fontSize: 14,
              }}
            >
              Loading your tutor...
            </div>
          ) : messages.length === 0 ? (
            <div
              style={{
                margin: "auto",
                width: "100%",
                maxWidth: 620,
                display: "flex",
                flexDirection: "column",
                gap: 16,
              }}
            >
              <div
                style={{
                  border: `1px solid ${theme.border}`,
                  borderRadius: 22,
                  background: theme.surface,
                  padding: 22,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  gap: 10,
                }}
              >
                <span
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 28,
                    background: `${theme.primary}1A`,
                    color: theme.primary,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <NavIcon name="tutor" size={28} />
                </span>
                <h2
                  style={{
                    margin: 0,
                    color: theme.text,
                    fontSize: 20,
                    fontWeight: 800,
                  }}
                >
                  Ask anything, get exam-ready answers
                </h2>
                <p
                  style={{
                    margin: 0,
                    color: theme.textSecondary,
                    fontSize: 14,
                    lineHeight: 1.55,
                  }}
                >
                  {mode === "materials"
                    ? "I use your courses, materials, and notes to explain concepts and prepare you for exams."
                    : "I answer from general knowledge. Switch to My materials for answers grounded in your courses."}
                </p>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void sendMessage(suggestion)}
                    style={{
                      padding: "9px 14px",
                      borderRadius: 999,
                      border: `1px solid ${theme.border}`,
                      background: theme.surface,
                      color: theme.text,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: isDesktop ? "1fr 1fr" : "1fr",
                  gap: 10,
                }}
              >
                <Link
                  href="/app/tutor/plan"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: 14,
                    borderRadius: 16,
                    border: `1px solid ${theme.border}`,
                    background: theme.surface,
                    textDecoration: "none",
                  }}
                >
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: `${theme.primary}1A`,
                      color: theme.primary,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <NavIcon name="calendar" size={18} />
                  </span>
                  <span style={{ flex: 1 }}>
                    <span
                      style={{
                        display: "block",
                        color: theme.text,
                        fontSize: 14,
                        fontWeight: 700,
                      }}
                    >
                      Build a study plan
                    </span>
                    <span
                      style={{ display: "block", color: theme.textMuted, fontSize: 12 }}
                    >
                      Schedule sessions up to exam day
                    </span>
                  </span>
                  <NavIcon name="chevron-right" size={16} color={theme.textMuted} />
                </Link>

                <Link
                  href="/app/tutor/quiz"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: 14,
                    borderRadius: 16,
                    border: `1px solid ${theme.border}`,
                    background: theme.surface,
                    textDecoration: "none",
                  }}
                >
                  <span
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 12,
                      background: `${theme.accent}1A`,
                      color: theme.accent,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <NavIcon name="help-circle" size={18} />
                  </span>
                  <span style={{ flex: 1 }}>
                    <span
                      style={{
                        display: "block",
                        color: theme.text,
                        fontSize: 14,
                        fontWeight: 700,
                      }}
                    >
                      Practice quiz
                    </span>
                    <span
                      style={{ display: "block", color: theme.textMuted, fontSize: 12 }}
                    >
                      Test yourself on any topic
                    </span>
                  </span>
                  <NavIcon name="chevron-right" size={16} color={theme.textMuted} />
                </Link>
              </div>
            </div>
          ) : (
            messages.map((message) => {
              const isUser = message.role === "user";
              const isStreaming =
                sending && !isUser && !message.content.trim();

              if (isUser) {
                return (
                  <div
                    key={message.id}
                    style={{
                      alignSelf: "flex-end",
                      maxWidth: isDesktop ? "72%" : "86%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "flex-end",
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        background: theme.primary,
                        color: "#FFFFFF",
                        borderRadius: "18px 18px 4px 18px",
                        padding: "10px 14px",
                        fontSize: 14,
                        lineHeight: 1.55,
                        whiteSpace: "pre-wrap",
                        wordBreak: "break-word",
                      }}
                    >
                      {message.content}
                    </div>
                    <span style={{ color: theme.textMuted, fontSize: 11 }}>
                      {timeLabel(message.createdAt)}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={message.id}
                  style={{
                    display: "flex",
                    gap: 10,
                    maxWidth: isDesktop ? "86%" : "100%",
                  }}
                >
                  <span
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      background: `${theme.primary}1A`,
                      color: theme.primary,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      marginTop: 2,
                    }}
                  >
                    <NavIcon name="tutor" size={18} />
                  </span>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        border: `1px solid ${theme.border}`,
                        borderRadius: "4px 18px 18px 18px",
                        background: theme.surface,
                        padding: "12px 14px",
                      }}
                    >
                      {isStreaming ? (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            padding: "4px 0",
                          }}
                          aria-label="Tutor is typing"
                        >
                          {[0, 1, 2].map((dot) => (
                            <span
                              key={dot}
                              style={{
                                width: 6,
                                height: 6,
                                borderRadius: 3,
                                background: theme.textMuted,
                                animation: `yuinx-typing 1.2s ease-in-out ${dot * 0.15}s infinite`,
                              }}
                            />
                          ))}
                        </span>
                      ) : (
                        <MarkdownRenderer content={message.content} theme={theme} />
                      )}
                    </div>

                    {message.citations.length > 0 ? (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: 6,
                          marginTop: 8,
                        }}
                      >
                        <span
                          style={{
                            color: theme.textMuted,
                            fontSize: 11,
                            fontWeight: 700,
                            textTransform: "uppercase",
                            letterSpacing: 0.4,
                          }}
                        >
                          Sources
                        </span>
                        {message.citations.map((citation, index) => (
                          <div
                            key={`${message.id}-citation-${index}`}
                            style={{
                              borderLeft: `2px solid ${theme.primary}`,
                              background: theme.surfaceAlt,
                              borderRadius: 8,
                              padding: "8px 10px",
                            }}
                          >
                            <div
                              style={{
                                color: theme.textSecondary,
                                fontSize: 12,
                                lineHeight: 1.5,
                              }}
                            >
                              “{citation.quote}”
                            </div>
                            <div
                              style={{
                                color: theme.textMuted,
                                fontSize: 11,
                                marginTop: 2,
                              }}
                            >
                              {citation.source}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}

                    <span
                      style={{
                        display: "block",
                        color: theme.textMuted,
                        fontSize: 11,
                        marginTop: 4,
                      }}
                    >
                      {timeLabel(message.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div
          style={{
            borderTop: `1px solid ${theme.border}`,
            padding: isDesktop ? "12px 20px 18px" : "10px 14px calc(env(safe-area-inset-bottom) + 12px)",
            background: theme.bg,
            flexShrink: 0,
          }}
        >
          <div style={{ width: "100%", maxWidth: 860, margin: "0 auto" }}>
            {error ? (
              <div
                role="alert"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 8,
                  padding: "8px 10px",
                  borderRadius: 10,
                  background: `${theme.danger}14`,
                  border: `1px solid ${theme.danger}44`,
                  color: theme.danger,
                  fontSize: 12,
                }}
              >
                <NavIcon name="alert-circle" size={14} color={theme.danger} />
                <span style={{ flex: 1 }}>{error}</span>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  aria-label="Dismiss error"
                  style={{
                    border: "none",
                    background: "transparent",
                    color: theme.danger,
                    cursor: "pointer",
                    display: "flex",
                    padding: 2,
                  }}
                >
                  <NavIcon name="close" size={14} color={theme.danger} />
                </button>
              </div>
            ) : null}

            <button
              type="button"
              aria-pressed={includeNotes}
              onClick={() => setIncludeNotes((value) => !value)}
              disabled={noteTexts.length === 0}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                marginBottom: 8,
                padding: "5px 10px",
                borderRadius: 999,
                border: `1px solid ${
                  includeNotes && noteTexts.length > 0
                    ? theme.primary
                    : theme.border
                }`,
                background:
                  includeNotes && noteTexts.length > 0
                    ? `${theme.primary}14`
                    : "transparent",
                color:
                  includeNotes && noteTexts.length > 0
                    ? theme.primary
                    : theme.textMuted,
                fontSize: 11,
                fontWeight: 700,
                cursor: noteTexts.length === 0 ? "default" : "pointer",
                opacity: noteTexts.length === 0 ? 0.6 : 1,
              }}
            >
              <NavIcon
                name={includeNotes ? "check-circle" : "circle"}
                size={13}
              />
              Include my notes
              {noteTexts.length > 0 ? ` (${noteTexts.length})` : ""}
            </button>

            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                gap: 8,
                border: `1px solid ${theme.border}`,
                borderRadius: 16,
                background: theme.surface,
                padding: 6,
              }}
            >
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onInput={(event) => {
                  const node = event.currentTarget;
                  node.style.height = "auto";
                  node.style.height = `${Math.min(node.scrollHeight, 120)}px`;
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder="Ask your tutor anything..."
                rows={1}
                disabled={loading}
                aria-label="Message the tutor"
                style={{
                  flex: 1,
                  minHeight: 40,
                  maxHeight: 120,
                  resize: "none",
                  border: "none",
                  background: "transparent",
                  color: theme.text,
                  fontSize: 14,
                  lineHeight: 1.5,
                  padding: "9px 8px",
                  outline: "none",
                }}
              />

              {sending ? (
                <button
                  type="button"
                  onClick={stopStreaming}
                  aria-label="Stop generating"
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 14,
                    border: `1px solid ${theme.border}`,
                    background: theme.surfaceAlt,
                    color: theme.text,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                >
                  <NavIcon name="close" size={18} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void sendMessage()}
                  disabled={composerDisabled || !input.trim()}
                  aria-label="Send message"
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 14,
                    border: "none",
                    background: theme.primary,
                    color: "#FFFFFF",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor:
                      composerDisabled || !input.trim()
                        ? "default"
                        : "pointer",
                    opacity: composerDisabled || !input.trim() ? 0.5 : 1,
                    flexShrink: 0,
                  }}
                >
                  <NavIcon name="send" size={18} color="#FFFFFF" />
                </button>
              )}
            </div>

            <p
              style={{
                margin: "6px 2px 0",
                color: theme.textMuted,
                fontSize: 11,
                textAlign: "center",
              }}
            >
              Tutor can make mistakes. Check important details.
            </p>
          </div>
        </div>
      </div>

      {historyOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Chat history"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setHistoryOpen(false);
          }}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 200,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            alignItems: isDesktop ? "center" : "flex-end",
            justifyContent: "center",
            padding: isDesktop ? 24 : 0,
          }}
        >
          <div
            style={{
              width: "100%",
              maxWidth: isDesktop ? 460 : "100%",
              maxHeight: isDesktop ? "76vh" : "78vh",
              borderRadius: isDesktop ? 22 : "22px 22px 0 0",
              border: `1px solid ${theme.border}`,
              background: theme.surface,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: 16,
                borderBottom: `1px solid ${theme.border}`,
              }}
            >
              <h2
                style={{
                  flex: 1,
                  margin: 0,
                  color: theme.text,
                  fontSize: 18,
                  fontWeight: 800,
                }}
              >
                Chats
              </h2>
              <button
                type="button"
                onClick={newChat}
                style={{
                  height: 34,
                  padding: "0 12px",
                  borderRadius: 10,
                  border: "none",
                  background: theme.primary,
                  color: "#FFFFFF",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <NavIcon name="plus" size={14} color="#FFFFFF" />
                New chat
              </button>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                aria-label="Close chat history"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  border: `1px solid ${theme.border}`,
                  background: theme.surfaceAlt,
                  color: theme.text,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                }}
              >
                <NavIcon name="close" size={16} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: 12 }}>
              {conversations.length === 0 ? (
                <p
                  style={{
                    margin: "24px 8px",
                    textAlign: "center",
                    color: theme.textSecondary,
                    fontSize: 13,
                  }}
                >
                  No saved chats yet. Ask a question to start one.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {conversations.map((conversation) => {
                    const active = conversation.id === activeId;
                    const opening = openingId === conversation.id;
                    return (
                      <div
                        key={conversation.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => void openConversation(conversation.id)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            void openConversation(conversation.id);
                          }
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "10px 12px",
                          borderRadius: 12,
                          border: `1px solid ${
                            active ? theme.primary : theme.border
                          }`,
                          background: active
                            ? `${theme.primary}12`
                            : theme.surfaceAlt,
                          cursor: "pointer",
                          opacity: opening ? 0.6 : 1,
                        }}
                      >
                        <span
                          style={{
                            color: active ? theme.primary : theme.textMuted,
                            display: "flex",
                          }}
                        >
                          <NavIcon name="tutor" size={18} />
                        </span>
                        <span style={{ flex: 1, minWidth: 0 }}>
                          <span
                            style={{
                              display: "block",
                              color: theme.text,
                              fontSize: 13,
                              fontWeight: 600,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {conversation.title || "New chat"}
                          </span>
                          <span
                            style={{
                              display: "block",
                              color: theme.textMuted,
                              fontSize: 11,
                            }}
                          >
                            {personaLabel(conversation.persona)} ·{" "}
                            {formatRelativeTime(conversation.updatedAt)}
                          </span>
                        </span>
                        <button
                          type="button"
                          aria-label="Delete chat"
                          disabled={deletingId === conversation.id}
                          onClick={(event) => {
                            event.stopPropagation();
                            void removeConversation(conversation.id);
                          }}
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 15,
                            border: "none",
                            background: "transparent",
                            color: theme.textMuted,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            flexShrink: 0,
                          }}
                        >
                          <NavIcon name="trash" size={15} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      <TutorToolsSheet
        open={toolsOpen}
        current="chat"
        onClose={() => setToolsOpen(false)}
      />
    </div>
  );
}
