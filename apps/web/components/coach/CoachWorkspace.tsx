"use client";

import { useEffect, useState } from "react";
import {
  COACH_LAYOUT,
  coachPaletteFor,
  type CoachHistoryFilter,
} from "@yuinx/core";
import { useResponsive } from "../../hooks/useResponsive";
import { useThemeColors, useThemeMode } from "../../hooks/useTheme";
import { useCoachChat } from "../../hooks/useCoachChat";
import CoachChat from "./CoachChat";
import CoachHistorySidebar from "./CoachHistorySidebar";
import CoachIdle from "./CoachIdle";
import CoachTopBar from "./CoachTopBar";

export default function CoachWorkspace() {
  const { width } = useResponsive();
  const resolved = useThemeMode();
  const theme = useThemeColors();
  const palette = coachPaletteFor(resolved);
  const {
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
    attachFile,
    removeAttachment,
  } = useCoachChat();

  const [historyOpen, setHistoryOpen] = useState(false);
  const [railOpen, setRailOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CoachHistoryFilter>("all");

  const showRail = width >= COACH_LAYOUT.historyBreakpoint;
  const isChat = state.view === "chat";
  const title = isChat
    ? state.activeConversationTitle || "Yui"
    : "Yui";
  const subtitle = isChat
    ? state.pendingPrompt
      ? "Thinking with you"
      : "AI Coach"
    : "AI Coach";

  useEffect(() => {
    if (showRail) setHistoryOpen(false);
  }, [showRail]);

  const handleNewChat = () => {
    newChat();
    setHistoryOpen(false);
  };

  const handleMenu = () => {
    if (showRail) setRailOpen((open) => !open);
    else setHistoryOpen(true);
  };

  const handleOpen = (id: string) => {
    void openConversation(id);
    setHistoryOpen(false);
  };

  const handleDismissError = () => dispatch({ type: "clearError" });

  const history = (
    <CoachHistorySidebar
      palette={palette}
      conversations={conversations}
      activeId={state.activeConversationId}
      query={query}
      filter={filter}
      onQueryChange={setQuery}
      onFilterChange={setFilter}
      onNewChat={handleNewChat}
      onOpen={handleOpen}
      onDelete={(id) => void removeConversation(id)}
      onClose={() => setHistoryOpen(false)}
      variant={showRail ? "rail" : "drawer"}
      loading={loading}
      openingId={openingId}
      deletingId={deletingId}
    />
  );

  return (
    <div
      style={{
        height: "100dvh",
        minHeight: 0,
        display: "flex",
        overflow: "hidden",
        background: palette.canvas,
        color: palette.text,
      }}
    >
      {showRail && railOpen ? history : null}

      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <CoachTopBar
          palette={palette}
          title={title}
          subtitle={subtitle}
          onMenu={handleMenu}
          showMenu={true}
          menuOpen={showRail && railOpen}
          onNewChat={handleNewChat}
        />

        {isChat ? (
          <CoachChat
            palette={palette}
            theme={theme}
            messages={messages}
            steps={state.steps}
            mascotState={state.mascot}
            draft={state.draft}
            onDraftChange={(value) => dispatch({ type: "setDraft", value })}
            onSubmit={() => void sendMessage()}
            sending={sending}
            uploading={uploading}
            attachments={attachments}
            onAttach={(file) => void attachFile(file)}
            onRemoveAttachment={(id) => void removeAttachment(id)}
            onStop={stopStreaming}
            error={state.error}
            onDismissError={handleDismissError}
            loadingConversation={openingId !== null}
          />
        ) : (
          <CoachIdle
            palette={palette}
            mascotState={state.mascot}
            draft={state.draft}
            onDraftChange={(value) => dispatch({ type: "setDraft", value })}
            onSubmit={() => void sendMessage()}
            onQuickAction={(action) =>
              dispatch({ type: "selectQuickAction", prompt: action.prompt })
            }
            onTopic={(topic) =>
              dispatch({ type: "selectTopic", prompt: topic.prompt })
            }
            sending={sending}
            uploading={uploading}
            attachments={attachments}
            onAttach={(file) => void attachFile(file)}
            onRemoveAttachment={(id) => void removeAttachment(id)}
            onStop={stopStreaming}
            error={state.error}
            onDismissError={handleDismissError}
          />
        )}
      </div>

      {!showRail && historyOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Chat history"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            display: "flex",
            background: palette.overlay,
            backdropFilter: "blur(2px)",
          }}
          onClick={() => setHistoryOpen(false)}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              height: "100%",
              maxWidth: "86vw",
              background: palette.surface,
              boxShadow: `20px 0 60px ${palette.shadow}`,
            }}
          >
            {history}
          </div>
        </div>
      ) : null}
    </div>
  );
}
