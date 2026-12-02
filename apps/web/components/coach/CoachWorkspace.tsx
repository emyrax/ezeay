"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import type { CoachHistoryFilter } from "@yuinx/core";
import { webApi } from "../../lib/api";
import { useProfile } from "../../lib/profile";
import { useThemeColors, useThemeMode } from "../../hooks/useTheme";
import { useThemeStore } from "../../store/themeStore";
import { useStatsStore } from "../../store/statsStore";
import { useCoachChat } from "../../hooks/useCoachChat";
import {
  applyCoachModeToPrompt,
  computeDailyLimits,
  type CoachWorkspaceMode,
} from "../../lib/coach/workspaceMetrics";
import type { AgentMemoryRecord } from "../../types/agent";
import type { ExploreResourcePost } from "../../types/community";
import {
  useRegisterSidebarSubNav,
  useSidebarSubNav,
} from "../camp/SidebarSubNavContext";
import { Coach3DDefs } from "./Coach3DVisuals";
import CoachNavigationShell from "./CoachNavigationShell";
import CoachChatCanvas from "./CoachChatCanvas";
import CoachHistorySidebar from "./CoachHistorySidebar";

export default function CoachWorkspace() {
  const { getToken } = useAuth();
  const { profile } = useProfile();
  const resolvedTheme = useThemeMode();
  const theme = useThemeColors();
  const setThemeMode = useThemeStore((s) => s.setMode);
  const days = useStatsStore((s) => s.days);
  const loadDays = useStatsStore((s) => s.loadDays);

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

  const subNav = useSidebarSubNav();
  const [activeMode, setActiveMode] = useState<CoachWorkspaceMode>("default");
  const [localToolsOpen, setLocalToolsOpen] = useState(false);
  const desktopToolsOpen = subNav ? subNav.subNavOpen : localToolsOpen;
  const setDesktopToolsOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      if (subNav) {
        const resolved =
          typeof next === "function" ? next(subNav.subNavOpen) : next;
        subNav.setSubNavOpen(resolved);
      } else {
        setLocalToolsOpen(next);
      }
    },
    [subNav],
  );
  useRegisterSidebarSubNav(() => null, [], { handlesOwnDrawer: true });
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [desktopHistoryOpen, setDesktopHistoryOpen] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CoachHistoryFilter>("all");
  const [pinnedDocs, setPinnedDocs] = useState<AgentMemoryRecord[]>([]);
  const [sharedDocs, setSharedDocs] = useState<ExploreResourcePost[]>([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [focusInputSignal, setFocusInputSignal] = useState(0);

  const loadWorkspaceDocs = useCallback(async () => {
    const token = await getToken();
    if (!token) {
      setDocsLoading(false);
      return;
    }
    try {
      const [memoriesRes, feedRes] = await Promise.all([
        webApi.agent.memories.list(token).catch(() => ({ memories: [] })),
        webApi.community.feed(token, 24, true).catch(() => ({ posts: [] })),
      ]);
      setPinnedDocs(memoriesRes.memories ?? []);
      const resources = (feedRes.posts ?? [])
        .map((post) => post.resourcePost)
        .filter((doc): doc is ExploreResourcePost => Boolean(doc));
      setSharedDocs(resources);
    } finally {
      setDocsLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    void loadWorkspaceDocs();
  }, [loadWorkspaceDocs]);

  useEffect(() => {
    if (!profile?.uid) return;
    void loadDays(profile.uid, getToken);
  }, [profile?.uid, loadDays, getToken]);

  const dailyLimits = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    const todayActivity = days.find((d) => d.date === todayIso)?.count ?? 0;
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todayChats = conversations.filter((c) => {
      const stamp = new Date(c.updatedAt || c.createdAt).getTime();
      return Number.isFinite(stamp) && stamp >= startOfToday.getTime();
    }).length;
    return computeDailyLimits(
      todayActivity,
      todayChats,
      Boolean(profile?.isPro),
    );
  }, [days, conversations, profile?.isPro]);

  const handleSubmit = (overrideText?: string) => {
    const sourceText = overrideText ?? state.draft;
    const formatted = applyCoachModeToPrompt(sourceText, activeMode);
    if (!formatted) return;
    void sendMessage(formatted);
  };

  const handleUploadDoc = async (file: File) => {
    await attachFile(file);
    void loadWorkspaceDocs();
  };

  const handleSelectPinnedDoc = (doc: AgentMemoryRecord) => {
    const label = doc.fileName || "this pinned document";
    dispatch({
      type: "setDraft",
      value: `Using my study material "${label}", explain the key concepts and quiz me.`,
    });
    setFocusInputSignal((n) => n + 1);
  };

  const handleSelectSharedDoc = (post: ExploreResourcePost) => {
    dispatch({
      type: "setDraft",
      value: `Break down "${post.title}" (${post.resourceType}) and summarize the main takeaways: ${post.summary}`,
    });
    setFocusInputSignal((n) => n + 1);
  };

  const handleApplyToolPrompt = (prompt: string, mode?: CoachWorkspaceMode) => {
    if (mode) setActiveMode(mode);
    if (prompt) dispatch({ type: "setDraft", value: prompt });
    setFocusInputSignal((n) => n + 1);
  };

  const handleNewChat = () => {
    newChat();
    setMobileHistoryOpen(false);
  };

  const handleOpenConversation = (id: string) => {
    void openConversation(id);
    setMobileHistoryOpen(false);
  };

  const isChat = state.view === "chat";

  return (
    <div className="coach-workspace-shell">
      <Coach3DDefs />

      <CoachNavigationShell
        activeMode={activeMode}
        onSelectMode={setActiveMode}
        onApplyToolPrompt={handleApplyToolPrompt}
        pinnedDocs={pinnedDocs}
        sharedDocs={sharedDocs}
        docsLoading={docsLoading}
        uploadingDoc={uploading}
        onUploadDoc={(file) => void handleUploadDoc(file)}
        onSelectPinnedDoc={handleSelectPinnedDoc}
        onSelectSharedDoc={handleSelectSharedDoc}
        mobileOpen={mobileDrawerOpen}
        onCloseMobile={() => setMobileDrawerOpen(false)}
        desktopOpen={desktopToolsOpen}
        onSetDesktopOpen={setDesktopToolsOpen}
      />

      <main className="coach-main-frame">
        <div className="coach-canvas-grid">
          <CoachChatCanvas
            profile={profile}
            theme={theme}
            dailyLimits={dailyLimits}
            isChat={isChat}
            conversationTitle={state.activeConversationTitle}
            messages={messages}
            steps={state.steps}
            mascotState={state.mascot}
            draft={state.draft}
            onDraftChange={(value) => dispatch({ type: "setDraft", value })}
            activeMode={activeMode}
            onSelectMode={setActiveMode}
            onSubmit={handleSubmit}
            onStop={stopStreaming}
            onNewChat={handleNewChat}
            sending={sending}
            uploading={uploading}
            loadingConversation={openingId !== null}
            attachments={attachments}
            onAttach={(file) => void handleUploadDoc(file)}
            onRemoveAttachment={(id) => void removeAttachment(id)}
            error={state.error}
            onDismissError={() => dispatch({ type: "clearError" })}
            onToggleTheme={() =>
              setThemeMode(resolvedTheme === "dark" ? "light" : "dark")
            }
            onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
            onOpenMobileHistory={() => setMobileHistoryOpen(true)}
            onToggleDesktopHistory={() =>
              setDesktopHistoryOpen((prev) => !prev)
            }
            desktopToolsOpen={desktopToolsOpen}
            onToggleDesktopTools={() => setDesktopToolsOpen((prev) => !prev)}
            focusInputSignal={focusInputSignal}
          />

          {desktopHistoryOpen ? (
            <div className="coach-history-rail">
              <CoachHistorySidebar
                conversations={conversations}
                activeId={state.activeConversationId}
                query={query}
                filter={filter}
                onQueryChange={setQuery}
                onFilterChange={setFilter}
                onNewChat={handleNewChat}
                onOpen={handleOpenConversation}
                onDelete={(id) => void removeConversation(id)}
                variant="rail"
                loading={loading}
                openingId={openingId}
                deletingId={deletingId}
              />
            </div>
          ) : null}
        </div>
      </main>

      {mobileHistoryOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Chat history drawer"
          onClick={() => setMobileHistoryOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 90,
            display: "flex",
            justifyContent: "flex-end",
            background: "rgba(6, 28, 32, 0.48)",
            backdropFilter: "blur(3px)",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ height: "100%" }}
          >
            <CoachHistorySidebar
              conversations={conversations}
              activeId={state.activeConversationId}
              query={query}
              filter={filter}
              onQueryChange={setQuery}
              onFilterChange={setFilter}
              onNewChat={handleNewChat}
              onOpen={handleOpenConversation}
              onDelete={(id) => void removeConversation(id)}
              onClose={() => setMobileHistoryOpen(false)}
              variant="drawer"
              loading={loading}
              openingId={openingId}
              deletingId={deletingId}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
