"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import {
  coachSessionReducer,
  createCoachSessionState,
} from "@yuinx/core";
import { friendlyError, webApi } from "../lib/api";
import { readFileAsBase64 } from "../lib/coach/attachments";
import type { AgentMemoryRecord } from "../types/agent";
import type { TutorConversation, TutorMessage } from "../types/tutor";

function localMessage(
  id: string,
  conversationId: string,
  role: TutorMessage["role"],
  content: string,
): TutorMessage {
  return {
    id,
    conversationId,
    role,
    kind: "chat",
    content,
    citations: [],
    model: null,
    createdAt: new Date().toISOString(),
  };
}

export function useCoachChat() {
  const { getToken } = useAuth();
  const [state, dispatch] = useReducer(
    coachSessionReducer,
    null,
    createCoachSessionState,
  );
  const [conversations, setConversations] = useState<TutorConversation[]>([]);
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [attachments, setAttachments] = useState<AgentMemoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const refreshConversations = useCallback(
    async (silent = true) => {
      const token = await getToken();
      if (!token) return;
      try {
        const res = await webApi.tutor.conversations.list(token);
        setConversations(res.conversations);
      } catch (err) {
        if (!silent) {
          dispatch({
            type: "setError",
            message: friendlyError(err, "Couldn't load your chats."),
          });
        }
      }
    },
    [getToken],
  );

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const token = await getToken();
      if (!token) {
        if (!cancelled) {
          dispatch({
            type: "setError",
            message: "Sign in to chat with Yui.",
          });
          setLoading(false);
        }
        return;
      }

      try {
        const res = await webApi.tutor.conversations.list(token);
        if (!cancelled) setConversations(res.conversations);
      } catch (err) {
        if (!cancelled) {
          dispatch({
            type: "setError",
            message: friendlyError(err, "Couldn't load your chats."),
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();

    return () => {
      cancelled = true;
      abortRef.current?.abort();
    };
  }, [getToken]);

  const sendMessage = useCallback(
    async (rawText?: string) => {
      const text = (rawText ?? state.draft).replace(/\s+$/, "").trim();
      if (!text || sending) return;

      const token = await getToken();
      if (!token) {
        dispatch({ type: "setError", message: "Sign in to chat with Yui." });
        return;
      }

      const conversationId = state.activeConversationId ?? undefined;
      const memoryIds = attachments.map((memory) => memory.id);
      const userMessageId = `local-user-${Date.now()}`;
      const assistantId = `local-assistant-${Date.now()}`;
      const controller = new AbortController();
      abortRef.current = controller;

      dispatch({ type: "submit", prompt: text });
      setSending(true);
      setMessages((current) => [
        ...current,
        localMessage(userMessageId, conversationId ?? "", "user", text),
        localMessage(assistantId, conversationId ?? "", "assistant", ""),
      ]);

      const input = {
        conversationId,
        message: text,
        persona: "patient_tutor" as const,
        mode: memoryIds.length > 0 ? ("materials" as const) : ("general" as const),
        memoryIds: memoryIds.length > 0 ? memoryIds : undefined,
      };

      try {
        await webApi.agent.chatStream(
          input,
          token,
          {
            onStep: (step) => dispatch({ type: "streamStep", step }),
            onDone: (payload) => {
              setMessages((current) =>
                current.map((message) =>
                  message.id === assistantId ? payload.message : message,
                ),
              );
              dispatch({
                type: "streamDone",
                conversationId: payload.conversationId,
                title: text.slice(0, 80),
              });
              setAttachments([]);
              void refreshConversations(true);
            },
            onError: (message) => {
              dispatch({ type: "streamError", message });
              setMessages((current) =>
                current.filter((message) => message.id !== assistantId),
              );
            },
          },
          controller.signal,
        );
      } catch (err) {
        if (controller.signal.aborted) {
          dispatch({ type: "streamDone" });
          setMessages((current) =>
            current.filter((message) => message.id !== assistantId),
          );
          return;
        }

        try {
          const res = await webApi.agent.chat(input, token);
          setMessages((current) =>
            current.map((message) =>
              message.id === assistantId ? res.message : message,
            ),
          );
          dispatch({
            type: "streamDone",
            conversationId: res.conversationId,
            title: text.slice(0, 80),
          });
          setAttachments([]);
          void refreshConversations(true);
        } catch (fallbackErr) {
          dispatch({
            type: "streamError",
            message: friendlyError(
              fallbackErr,
              "Yui couldn't answer. Please try again.",
            ),
          });
          setMessages((current) =>
            current.filter((message) => message.id !== assistantId),
          );
        }
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        setSending(false);
      }
    },
    [
      attachments,
      getToken,
      refreshConversations,
      sending,
      state.activeConversationId,
      state.draft,
    ],
  );

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const newChat = useCallback(() => {
    abortRef.current?.abort();
    dispatch({ type: "newChat" });
    setMessages([]);
    setAttachments([]);
    setSending(false);
  }, []);

  const openConversation = useCallback(
    async (id: string) => {
      if (openingId) return;
      abortRef.current?.abort();
      setOpeningId(id);
      dispatch({ type: "clearError" });

      try {
        const token = await getToken();
        if (!token) {
          dispatch({
            type: "setError",
            message: "Sign in to chat with Yui.",
          });
          return;
        }
        const res = await webApi.tutor.conversations.get(id, token);
        setMessages(res.messages);
        setAttachments([]);
        setSending(false);
        dispatch({
          type: "openRecent",
          conversationId: res.conversation.id,
          title: res.conversation.title || "Untitled chat",
        });
      } catch (err) {
        dispatch({
          type: "setError",
          message: friendlyError(err, "Couldn't open that chat. Try again."),
        });
      } finally {
        setOpeningId(null);
      }
    },
    [getToken, openingId],
  );

  const removeConversation = useCallback(
    async (id: string) => {
      if (deletingId) return;
      if (
        typeof window !== "undefined" &&
        !window.confirm("Delete this chat?")
      ) {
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
        if (state.activeConversationId === id) newChat();
      } catch (err) {
        dispatch({
          type: "setError",
          message: friendlyError(err, "Couldn't delete that chat."),
        });
      } finally {
        setDeletingId(null);
      }
    },
    [deletingId, getToken, newChat, state.activeConversationId],
  );

  const attachFile = useCallback(
    async (file: File) => {
      if (uploading) return;
      setUploading(true);
      dispatch({ type: "clearError" });

      try {
        const token = await getToken();
        if (!token) {
          dispatch({
            type: "setError",
            message: "Sign in to add materials.",
          });
          return;
        }
        const base64 = await readFileAsBase64(file);
        const res = await webApi.agent.memories.upload(
          {
            base64,
            filename: file.name,
            mimeType: file.type || undefined,
            kind: "attachment",
          },
          token,
        );
        setAttachments((current) => [...current, res.memory]);
      } catch (err) {
        dispatch({
          type: "setError",
          message: friendlyError(err, "Couldn't attach that file."),
        });
      } finally {
        setUploading(false);
      }
    },
    [getToken, uploading],
  );

  const removeAttachment = useCallback(
    async (id: string) => {
      setAttachments((current) =>
        current.filter((memory) => memory.id !== id),
      );
      try {
        const token = await getToken();
        if (!token) return;
        await webApi.agent.memories.remove(id, token);
      } catch {
        return;
      }
    },
    [getToken],
  );

  return {
    state,
    dispatch,
    conversations,
    messages,
    attachments,
    loading,
    sending,
    openingId,
    deletingId,
    uploading,
    sendMessage,
    stopStreaming,
    newChat,
    openConversation,
    removeConversation,
    refreshConversations,
    attachFile,
    removeAttachment,
  };
}
