"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import ResourceComposer from "../../../components/explore/ResourceComposer";
import Avatar from "../../../components/explore/Avatar";
import {
  ExploreAction3DIcon,
  ExploreSearch3DIcon,
  ExploreSvg3DDefs,
} from "../../../components/explore/Explore3DSvgKit";
import type { ExploreDrawerSection } from "../../../components/explore/ExploreDesktopDualNav";
import { useRegisterSidebarSubNav } from "../../../components/camp/SidebarSubNavContext";
import { ExploreSubNavPanel } from "../../../components/camp/SidebarSubNavPanels";
import ExploreCenterCanvas, {
  type ExploreFeedFilterChip,
} from "../../../components/explore/ExploreCenterCanvas";
import ExploreRightRail from "../../../components/explore/ExploreRightRail";
import { useProfile } from "../../../lib/profile";
import { useExploreFeed } from "../../../hooks/useExploreFeed";
import { useThreadStore } from "../../../store/threadStore";
import { useCommunityStore } from "../../../store/communityStore";
import { useStatsStore } from "../../../store/statsStore";
import { useCheckInStore } from "../../../store/checkInStore";
import { useEnrollmentStore } from "../../../store/courseEnrollmentStore";
import { courseHref, formatRelativeTime } from "../../../lib/threads/format";
import type { ThreadComment, ThreadPost } from "../../../types/thread";

const SAVED_POSTS_STORAGE_KEY = "yuinx_explore_saved_v1";

export default function ExplorePage() {
  const { getToken } = useAuth();
  const router = useRouter();
  const { profile } = useProfile();

  const [refreshKey, setRefreshKey] = useState(0);
  const [composerOpen, setComposerOpen] = useState(false);

  const [drawerSection, setDrawerSection] =
    useState<ExploreDrawerSection>("Explore Feeds");
  const [activeChip, setActiveChip] =
    useState<ExploreFeedFilterChip>("All Activity");
  const [searchText, setSearchText] = useState("");
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [promoOpen, setPromoOpen] = useState(false);

  useRegisterSidebarSubNav(
    () => (
      <ExploreSubNavPanel
        activeSection={drawerSection}
        onSelectSection={(section) => setDrawerSection(section)}
        onOpenPromo={() => setPromoOpen(true)}
      />
    ),
    [drawerSection],
    { variant: "light" },
  );

  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(() => new Set());
  const [connectedPeerIds, setConnectedPeerIds] = useState<Set<string>>(
    () => new Set(),
  );

  const [commentsPost, setCommentsPost] = useState<ThreadPost | null>(null);
  const [comments, setComments] = useState<ThreadComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentBody, setCommentBody] = useState("");
  const [commentSending, setCommentSending] = useState(false);

  const posts = useThreadStore((s) => s.posts);
  const postsLoading = useThreadStore((s) => s.loading);
  const postsLoaded = useThreadStore((s) => s.loaded);
  const fetchFeed = useThreadStore((s) => s.fetchFeed);
  const likePost = useThreadStore((s) => s.likePost);
  const followUser = useThreadStore((s) => s.followUser);
  const getComments = useThreadStore((s) => s.getComments);
  const addComment = useThreadStore((s) => s.addComment);

  const communityOverview = useCommunityStore((s) => s.overview);
  const fetchCommunity = useCommunityStore((s) => s.fetch);
  const days = useStatsStore((s) => s.days);
  const loadDays = useStatsStore((s) => s.loadDays);
  const currentStreak = useCheckInStore((s) => s.currentStreak);
  const lastCheckInDate = useCheckInStore((s) => s.lastCheckInDate);
  const loadCheckIn = useCheckInStore((s) => s.load);
  const enrollments = useEnrollmentStore((s) => s.enrollments);
  const fetchEnrollments = useEnrollmentStore((s) => s.fetchEnrollments);

  const enrolledCourseIds = useMemo(
    () => enrollments.map((e) => e.courseId),
    [enrollments],
  );

  const resourcesFeed = useExploreFeed(
    getToken,
    "resources",
    refreshKey,
    profile?.uid,
    enrolledCourseIds,
  );
  const coursesFeed = useExploreFeed(
    getToken,
    "courses",
    refreshKey,
    profile?.uid,
    enrolledCourseIds,
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_POSTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setSavedPostIds(
            new Set(parsed.filter((v): v is string => typeof v === "string")),
          );
        }
      }
    } catch {
      // ignore storage read issues
    }
  }, []);

  useEffect(() => {
    if (!postsLoaded) void fetchFeed(getToken);
    fetchCommunity(getToken).catch(() => {});
  }, [postsLoaded, fetchFeed, fetchCommunity, getToken]);

  useEffect(() => {
    if (!profile?.uid) return;
    loadDays(profile.uid, getToken);
    loadCheckIn(profile.uid, getToken);
    fetchEnrollments(profile.uid, getToken);
  }, [profile?.uid, getToken, loadDays, loadCheckIn, fetchEnrollments]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "f") {
        if (typeof window !== "undefined" && window.innerWidth >= 1024) {
          event.preventDefault();
          setGlobalQuery("");
          setGlobalSearchOpen(true);
        }
      } else if (event.key === "Escape") {
        setGlobalSearchOpen(false);
        setCommentsPost(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleSavePost = useCallback((postId: string) => {
    setSavedPostIds((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) next.delete(postId);
      else next.add(postId);
      try {
        window.localStorage.setItem(
          SAVED_POSTS_STORAGE_KEY,
          JSON.stringify([...next]),
        );
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const handleConnectPeer = useCallback(
    (peerId: string) => {
      setConnectedPeerIds((prev) => {
        const next = new Set(prev);
        if (next.has(peerId)) next.delete(peerId);
        else next.add(peerId);
        return next;
      });
      void followUser(peerId, getToken);
    },
    [followUser, getToken],
  );

  const handleOpenComments = useCallback(
    async (post: ThreadPost) => {
      setCommentsPost(post);
      setComments([]);
      setCommentBody("");
      setCommentsLoading(true);
      try {
        const list = await getComments(post.id, getToken);
        setComments(list);
      } catch {
        setComments([]);
      } finally {
        setCommentsLoading(false);
      }
    },
    [getComments, getToken],
  );

  const handleSendComment = async () => {
    if (!commentsPost || !commentBody.trim() || commentSending) return;
    setCommentSending(true);
    try {
      const created = await addComment(
        commentsPost.id,
        commentBody.trim(),
        getToken,
      );
      setComments((prev) => [...prev, created]);
      setCommentBody("");
    } finally {
      setCommentSending(false);
    }
  };

  const filteredDesktopPosts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return posts.filter((post) => {
      if (drawerSection === "Saved posts" && !savedPostIds.has(post.id)) {
        return false;
      }
      if (
        (drawerSection === "Shared Documents" || drawerSection === "Resources") &&
        post.attachments.length === 0 &&
        post.mediaType !== "document"
      ) {
        return false;
      }
      if (activeChip === "Study Notes") {
        if (post.mediaType !== "document" && post.attachments.length === 0) {
          return false;
        }
      } else if (activeChip === "Code & Dev") {
        const text = `${post.courseTitle} ${post.subtopicTitle} ${post.content}`.toLowerCase();
        if (
          post.mediaType !== "visual_lesson" &&
          !text.includes("code") &&
          !text.includes("react") &&
          !text.includes("dev") &&
          !text.includes("algorithm")
        ) {
          return false;
        }
      } else if (activeChip === "Project files") {
        if (post.attachments.length === 0) return false;
      } else if (activeChip === "Events") {
        if (post.mediaType !== "quiz") return false;
      }

      if (!q) return true;
      return (
        post.subtopicTitle.toLowerCase().includes(q) ||
        post.courseTitle.toLowerCase().includes(q) ||
        post.content.toLowerCase().includes(q) ||
        (post.author.name ?? "").toLowerCase().includes(q)
      );
    });
  }, [posts, searchText, activeChip, drawerSection, savedPostIds]);

  const globalResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    return posts
      .filter(
        (post) =>
          !q ||
          post.subtopicTitle.toLowerCase().includes(q) ||
          post.courseTitle.toLowerCase().includes(q) ||
          (post.author.name ?? "").toLowerCase().includes(q),
      )
      .slice(0, 7);
  }, [posts, globalQuery]);

  const peerInteractionsCount = useMemo(() => {
    const liked = posts.filter((p) => p.isLikedByMe).length;
    const following = posts.filter((p) => p.author.isFollowing).length;
    return liked + following + connectedPeerIds.size;
  }, [posts, connectedPeerIds.size]);

  return (
    <div style={{ width: "100%" }}>
      <style>{`@keyframes yuinx-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}@keyframes yuinx-pulse{0%,100%{opacity:.45}50%{opacity:.9}}`}</style>

      {/* Unified Explore Peers 3D SVG Workspace across all screen sizes */}
      <div className="explore-workspace-shell">
        <ExploreSvg3DDefs />

        <ExploreCenterCanvas
          profile={profile}
          searchText={searchText}
          onSearchChange={setSearchText}
          activeChip={activeChip}
          onChipChange={setActiveChip}
          posts={filteredDesktopPosts}
          postsLoading={postsLoading}
          trendingResources={resourcesFeed.posts}
          trendingCourses={coursesFeed.posts}
          savedPostIds={savedPostIds}
          onToggleSave={toggleSavePost}
          onLikePost={(postId) => void likePost(postId, getToken)}
          onOpenComments={(post) => void handleOpenComments(post)}
          onOpenComposer={() => setComposerOpen(true)}
          onOpenSearchModal={() => {
            setGlobalQuery("");
            setGlobalSearchOpen(true);
          }}
          onFollowAuthor={handleConnectPeer}
        />

        <ExploreRightRail
          currentUserId={profile?.uid ?? ""}
          leaders={communityOverview?.leaderboard ?? []}
          posts={posts}
          days={days}
          lastCheckInDate={lastCheckInDate}
          currentStreak={currentStreak}
          resourcesSavedCount={savedPostIds.size + resourcesFeed.posts.length}
          peerInteractionsCount={peerInteractionsCount}
          connectedPeerIds={connectedPeerIds}
          onConnectPeer={handleConnectPeer}
        />
      </div>

      {/* Global Search Modal */}
      {globalSearchOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search peers and posts"
          onClick={() => setGlobalSearchOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(8, 42, 48, 0.45)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            padding: "88px 16px 24px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 500,
              borderRadius: 20,
              background: "#FFFFFF",
              border: "1px solid #DCE4E2",
              boxShadow: "0 24px 60px rgba(4, 24, 28, 0.28)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "14px 16px",
                borderBottom: "1px solid #E7ECEB",
              }}
            >
              <ExploreSearch3DIcon size={16} />
              <input
                autoFocus
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Search peer threads, courses, or topics..."
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  fontSize: 14,
                  color: "#102024",
                  background: "transparent",
                }}
              />
              <button
                type="button"
                aria-label="Close search"
                onClick={() => setGlobalSearchOpen(false)}
                style={{
                  border: "none",
                  background: "#F4F6F6",
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ExploreAction3DIcon kind="close" size={14} />
              </button>
            </div>
            <div style={{ maxHeight: 320, overflowY: "auto", padding: 8 }}>
              {globalResults.length === 0 ? (
                <div style={{ padding: "24px 12px", textAlign: "center", fontSize: 13, color: "#5C6F73" }}>
                  No matching peer posts found.
                </div>
              ) : (
                globalResults.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => {
                      setGlobalSearchOpen(false);
                      router.push(courseHref(post.courseId));
                    }}
                    style={{
                      width: "100%",
                      border: "none",
                      background: "transparent",
                      padding: "10px 12px",
                      borderRadius: 12,
                      textAlign: "left",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: "#102024" }}>
                        {post.subtopicTitle}
                      </div>
                      <div style={{ fontSize: 11.5, color: "#5C6F73", marginTop: 2 }}>
                        {post.author.name || post.author.handle} · {post.courseTitle}
                      </div>
                    </div>
                    <ExploreAction3DIcon kind="arrow-up-right" size={14} />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Comments Modal */}
      {commentsPost ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Post comments"
          onClick={() => setCommentsPost(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(8, 42, 48, 0.45)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 480,
              borderRadius: 20,
              background: "#FFFFFF",
              color: "#102024",
              padding: 20,
              boxShadow: "0 24px 60px rgba(4, 24, 28, 0.25)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
              maxHeight: "80vh",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
                Comments · {commentsPost.subtopicTitle}
              </h3>
              <button
                type="button"
                aria-label="Close comments"
                onClick={() => setCommentsPost(null)}
                style={{
                  border: "none",
                  background: "#F4F6F6",
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ExploreAction3DIcon kind="close" size={14} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
              {commentsLoading ? (
                <div style={{ fontSize: 12.5, color: "#5C6F73", padding: "16px 0" }}>
                  Loading comments…
                </div>
              ) : comments.length === 0 ? (
                <div style={{ fontSize: 12.5, color: "#5C6F73", padding: "16px 0" }}>
                  No comments yet. Start the discussion below!
                </div>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: "flex",
                      gap: 10,
                      padding: 10,
                      borderRadius: 12,
                      background: "#F4F6F6",
                    }}
                  >
                    <Avatar
                      uid={c.author.id}
                      src={c.author.avatarUrl}
                      size={28}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>
                        {c.author.name || `@${c.author.handle}`}{" "}
                        <span style={{ fontWeight: 400, color: "#5C6F73" }}>
                          · {formatRelativeTime(c.createdAt)}
                        </span>
                      </div>
                      <div style={{ fontSize: 12.5, marginTop: 3, lineHeight: 1.45 }}>
                        {c.body}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <input
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") void handleSendComment();
                }}
                placeholder="Write a helpful reply..."
                style={{
                  flex: 1,
                  borderRadius: 10,
                  border: "1px solid #DCE4E2",
                  padding: "9px 12px",
                  fontSize: 13,
                  outline: "none",
                }}
              />
              <button
                type="button"
                disabled={commentSending || !commentBody.trim()}
                onClick={() => void handleSendComment()}
                style={{
                  border: "none",
                  borderRadius: 10,
                  padding: "0 14px",
                  background: "#156E74",
                  color: "#FFFFFF",
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: commentSending ? "default" : "pointer",
                  opacity: commentSending || !commentBody.trim() ? 0.6 : 1,
                }}
              >
                {commentSending ? "Sending…" : "Post"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {promoOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Study Haven Promo"
          onClick={() => setPromoOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(8, 42, 48, 0.5)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 400,
              borderRadius: 20,
              background: "#082A30",
              color: "#FFFFFF",
              padding: 24,
              boxShadow: "0 24px 60px rgba(4, 24, 28, 0.35)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
                Peer Study Haven
              </h3>
              <button
                type="button"
                aria-label="Close promo"
                onClick={() => setPromoOpen(false)}
                style={{
                  border: "none",
                  background: "rgba(255,255,255,0.12)",
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ExploreAction3DIcon kind="close" size={14} />
              </button>
            </div>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: "rgba(255,255,255,0.8)", lineHeight: 1.5 }}>
              Share your study notes, publish custom AI quests, and team up in live study rooms.
            </p>
            <button
              type="button"
              onClick={() => {
                setPromoOpen(false);
                setComposerOpen(true);
              }}
              style={{
                width: "100%",
                border: "none",
                borderRadius: 10,
                padding: "10px 14px",
                background: "#FFFFFF",
                color: "#102024",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Share your first resource
            </button>
          </div>
        </div>
      ) : null}

      <ResourceComposer
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        onCreated={() => setRefreshKey((value) => value + 1)}
      />
    </div>
  );
}
