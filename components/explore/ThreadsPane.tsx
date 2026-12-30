"use client";

import { useCallback, useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import Avatar from "./Avatar";
import NavIcon from "../app/NavIcon";
import { MASCOT_IMAGES } from "../../lib/mascot/catalog";
import { useProfile } from "../../lib/profile";
import { friendlyError } from "../../lib/api";
import { useThemeColors } from "../../hooks/useTheme";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { useEnrollmentStore } from "../../store/courseEnrollmentStore";
import { useThreadStore } from "../../store/threadStore";
import {
  chapterDisplayNumber,
  courseHref,
  formatCount,
  formatRelativeTime,
} from "../../lib/threads/format";
import type { ThreadAttachment, ThreadPost } from "../../types/thread";

interface Toast {
  message: string;
  tone: "success" | "error" | "info";
}

function BubbleIcon({ size = 16, color }: { size?: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.9-.9L3 21l1.9-4.6A8.4 8.4 0 0 1 3.6 11.5 8.4 8.4 0 0 1 12 3.1a8.4 8.4 0 0 1 9 8.4Z" />
    </svg>
  );
}

export default function ThreadsPane() {
  const router = useRouter();
  const { getToken } = useAuth();
  const { profile } = useProfile();
  const theme = useThemeColors();

  const posts = useThreadStore((s) => s.posts);
  const loading = useThreadStore((s) => s.loading);
  const loaded = useThreadStore((s) => s.loaded);
  const loadingMore = useThreadStore((s) => s.loadingMore);
  const refreshing = useThreadStore((s) => s.refreshing);
  const error = useThreadStore((s) => s.error);
  const includeMine = useThreadStore((s) => s.includeMine);
  const hasMore = useThreadStore((s) => s.hasMore);
  const fetchFeed = useThreadStore((s) => s.fetchFeed);
  const loadMore = useThreadStore((s) => s.loadMore);
  const refresh = useThreadStore((s) => s.refresh);
  const likePost = useThreadStore((s) => s.likePost);
  const followUser = useThreadStore((s) => s.followUser);

  const enrollments = useEnrollmentStore((s) => s.enrollments);
  const fetchEnrollments = useEnrollmentStore((s) => s.fetchEnrollments);
  const getEnrollmentForCourse = useEnrollmentStore(
    (s) => s.getEnrollmentForCourse,
  );
  const enroll = useEnrollmentStore((s) => s.enroll);
  const unenroll = useEnrollmentStore((s) => s.unenroll);

  const [toast, setToast] = useState<Toast | null>(null);
  const [commentsPost, setCommentsPost] = useState<ThreadPost | null>(null);
  const [pendingCourseId, setPendingCourseId] = useState<string | null>(null);

  const notify = useCallback((message: string, tone: Toast["tone"]) => {
    setToast({ message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!loaded) void fetchFeed(getToken);
  }, [loaded, fetchFeed, getToken]);

  useEffect(() => {
    if (profile?.uid) void fetchEnrollments(profile.uid, getToken);
  }, [profile?.uid, fetchEnrollments, getToken]);

  const sentinelRef = useInfiniteScroll(
    () => void loadMore(getToken),
    loaded && hasMore && !loadingMore && !loading,
  );

  const handleFilter = useCallback(
    (next: boolean) => {
      if (next === includeMine) return;
      void refresh(getToken, next);
    },
    [getToken, includeMine, refresh],
  );

  const handleShare = useCallback(async (post: ThreadPost) => {
    const message = `${post.subtopicTitle} — ${post.content}\n\nLearn on Yuinx`;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: post.subtopicTitle, text: message });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(message);
        setToast({ message: "Copied to clipboard", tone: "success" });
        return;
      }
      setToast({ message: "Sharing is not available.", tone: "error" });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      console.warn("[Threads] share failed:", err);
    }
  }, []);

  const handleToggleEnroll = useCallback(
    async (post: ThreadPost) => {
      if (!profile?.uid) {
        notify("Sign in to enroll", "error");
        return;
      }
      const enrollment = getEnrollmentForCourse(post.courseId);
      setPendingCourseId(post.courseId);
      try {
        if (enrollment) {
          const result = await unenroll(enrollment.id, getToken);
          notify(
            result.success ? "Left course" : result.error ?? "Couldn't leave course.",
            result.success ? "success" : "error",
          );
        } else {
          const result = await enroll(profile.uid, post.courseId, getToken);
          notify(
            result.success ? "Enrolled" : result.error ?? "Couldn't enroll.",
            result.success ? "success" : "error",
          );
        }
      } catch (err) {
        notify(friendlyError(err, "Couldn't update enrollment."), "error");
      } finally {
        setPendingCourseId(null);
      }
    },
    [
      profile?.uid,
      getEnrollmentForCourse,
      unenroll,
      enroll,
      getToken,
      notify,
    ],
  );

  const openCourse = useCallback(
    (post: ThreadPost) => router.push(courseHref(post.courseId)),
    [router],
  );

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <style>{`@keyframes yuinx-pulse{0%,100%{opacity:.45}50%{opacity:.9}}`}</style>

      {toast ? (
        <div
          role="status"
          style={{
            position: "fixed",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 80,
            padding: "10px 16px",
            borderRadius: 999,
            border: `1px solid ${
              toast.tone === "success"
                ? theme.success
                : toast.tone === "info"
                  ? theme.info
                  : theme.danger
            }`,
            background: theme.surface,
            color:
              toast.tone === "success"
                ? theme.success
                : toast.tone === "info"
                  ? theme.info
                  : theme.danger,
            fontSize: 13,
            fontWeight: 700,
            boxShadow: "0 14px 28px rgba(0,0,0,0.24)",
          }}
        >
          {toast.message}
        </div>
      ) : null}

      <div
        style={{
          display: "flex",
          gap: 8,
          padding: "12px 0 4px",
        }}
      >
        {[
          { label: "Discover", value: false },
          { label: "Everyone", value: true },
        ].map((chip) => {
          const active = includeMine === chip.value;
          return (
            <button
              key={chip.label}
              type="button"
              onClick={() => handleFilter(chip.value)}
              style={{
                minHeight: 34,
                padding: "0 14px",
                borderRadius: 999,
                border: `1px solid ${
                  active ? theme.primary : theme.border
                }`,
                background: active
                  ? theme.primary
                    ? `${theme.primary}1F`
                    : theme.surfaceAlt
                  : theme.surfaceAlt,
                color: active ? theme.primary : theme.textSecondary,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <div style={{ paddingTop: 8 }}>
        {loading && posts.length === 0 ? (
          <ThreadSkeleton />
        ) : error && posts.length === 0 ? (
          <StateBlock
            title="Uinx couldn't load"
            message={error}
            actionLabel="Try again"
            onAction={() => void refresh(getToken, includeMine)}
            tone="error"
          />
        ) : loaded && posts.length === 0 ? (
          <StateBlock
            title="No posts yet"
            message="Share a resource or publish a course to start a conversation."
            actionLabel="Refresh"
            onAction={() => void refresh(getToken, includeMine)}
          />
        ) : (
          posts.map((post) => (
            <ThreadCard
              key={post.id}
              post={post}
              isOwn={!!profile?.uid && profile.uid === post.authorId}
              enrolled={!!getEnrollmentForCourse(post.courseId)}
              enrollPending={pendingCourseId === post.courseId}
              onLike={() => void likePost(post.id, getToken)}
              onFollow={() => void followUser(post.authorId, getToken)}
              onOpen={() => openCourse(post)}
              onOpenComments={() => setCommentsPost(post)}
              onShare={() => void handleShare(post)}
              onToggleEnroll={() => void handleToggleEnroll(post)}
            />
          ))
        )}

        <div ref={sentinelRef} style={{ height: 1 }} />

        {loadingMore ? (
          <div
            style={{
              padding: "18px 0",
              textAlign: "center",
              color: theme.textMuted,
              fontSize: 12,
            }}
          >
            Loading more…
          </div>
        ) : null}

        {!hasMore && posts.length > 0 ? (
          <div
            style={{
              padding: "18px 0",
              textAlign: "center",
              color: theme.textMuted,
              fontSize: 11,
            }}
          >
            You&apos;re all caught up.
          </div>
        ) : null}
      </div>

      {refreshing ? (
        <div
          style={{
            position: "fixed",
            top: 16,
            right: 16,
            padding: "6px 12px",
            borderRadius: 999,
            background: theme.surface,
            border: `1px solid ${theme.border}`,
            color: theme.textMuted,
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          Refreshing…
        </div>
      ) : null}

      <CommentsDialog
        post={commentsPost}
        onClose={() => setCommentsPost(null)}
        onNotify={notify}
      />
    </div>
  );
}

function ThreadCard({
  post,
  isOwn,
  enrolled,
  enrollPending,
  onLike,
  onFollow,
  onOpen,
  onOpenComments,
  onShare,
  onToggleEnroll,
}: {
  post: ThreadPost;
  isOwn: boolean;
  enrolled: boolean;
  enrollPending: boolean;
  onLike: () => void;
  onFollow: () => void;
  onOpen: () => void;
  onOpenComments: () => void;
  onShare: () => void;
  onToggleEnroll: () => void;
}) {
  const theme = useThemeColors();

  const card: CSSProperties = {
    border: `1px solid ${theme.border}`,
    background: theme.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    display: "flex",
    flexDirection: "column",
  };

  const actionButton: CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 6,
    minHeight: 34,
    padding: "0 6px",
    border: "none",
    background: "transparent",
    color: theme.textSecondary,
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
  };

  return (
    <article style={card}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Avatar uid={post.author.id} src={post.author.avatarUrl} size={40} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              minWidth: 0,
            }}
          >
            <span
              style={{
                color: theme.text,
                fontSize: 14,
                fontWeight: 700,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {post.author.name ?? "Scholar"}
            </span>
            <span
              style={{
                padding: "1px 6px",
                borderRadius: 6,
                background: `${theme.primary}1A`,
                color: theme.primary,
                fontSize: 10,
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              IQ {post.author.iqScore}
            </span>
            {post.examCategory !== "General" ? (
              <span
                style={{
                  padding: "1px 6px",
                  borderRadius: 6,
                  border: `1px solid ${theme.info}`,
                  color: theme.info,
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: 0.3,
                  flexShrink: 0,
                }}
              >
                {post.examCategory}
              </span>
            ) : null}
          </div>
          <div
            style={{
              marginTop: 2,
              color: theme.textMuted,
              fontSize: 11,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            @{post.author.handle} · {formatRelativeTime(post.createdAt)}
          </div>
        </div>

        {!isOwn ? (
          <button
            type="button"
            onClick={onFollow}
            style={{
              minHeight: 30,
              padding: "0 12px",
              borderRadius: 999,
              border: `1px solid ${
                post.author.isFollowing ? theme.border : theme.primary
              }`,
              background: post.author.isFollowing
                ? theme.surfaceAlt
                : theme.primary,
              color: post.author.isFollowing
                ? theme.textSecondary
                : "#FFFFFF",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            {post.author.isFollowing ? "Following" : "Follow"}
          </button>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onOpen}
        style={{
          marginTop: 12,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 10px",
          borderRadius: 10,
          border: "none",
          background: theme.surfaceAlt,
          textAlign: "left",
          cursor: "pointer",
          width: "100%",
        }}
      >
        <NavIcon name="book" size={15} color={theme.info} />
        <span style={{ flex: 1, minWidth: 0 }}>
          <span
            style={{
              display: "block",
              color: theme.info,
              fontSize: 12,
              fontWeight: 700,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {post.courseTitle || post.chapterTitle}
          </span>
          {post.courseTitle ? (
            <span
              style={{
                display: "block",
                marginTop: 1,
                color: theme.textMuted,
                fontSize: 10,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {post.chapterTitle}
            </span>
          ) : null}
        </span>
        <span
          style={{
            padding: "4px 6px",
            borderRadius: 7,
            background: theme.bg,
            color: theme.textSecondary,
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: 0.3,
            flexShrink: 0,
          }}
        >
          M{chapterDisplayNumber(post.chapterIndex)} · L{post.partNumber}
        </span>
      </button>

      <div
        role="button"
        tabIndex={0}
        onClick={onOpen}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            onOpen();
          }
        }}
        style={{
          margin: 0,
          padding: 0,
          textAlign: "left",
          cursor: "pointer",
        }}
      >
        <h3
          style={{
            margin: "12px 0 0",
            color: theme.text,
            fontSize: 17,
            fontWeight: 800,
            lineHeight: 1.3,
          }}
        >
          {post.subtopicTitle}
        </h3>
        {post.content ? (
          <p
            style={{
              margin: "6px 0 0",
              color: theme.textSecondary,
              fontSize: 13,
              lineHeight: 1.5,
              display: "-webkit-box",
              WebkitLineClamp: 4,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {post.content}
          </p>
        ) : null}
      </div>

      {post.attachments.map((attachment, index) => (
        <AttachmentView
          key={`${attachment.url}-${index}`}
          attachment={attachment}
        />
      ))}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 8,
          marginTop: 12,
        }}
      >
        <button
          type="button"
          onClick={onToggleEnroll}
          disabled={enrollPending}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            minHeight: 34,
            padding: "0 12px",
            borderRadius: 10,
            border: `1px solid ${enrolled ? theme.primary : theme.border}`,
            background: enrolled ? `${theme.primary}12` : theme.surfaceAlt,
            color: enrolled ? theme.primary : theme.textSecondary,
            fontSize: 12,
            fontWeight: 700,
            cursor: enrollPending ? "wait" : "pointer",
            opacity: enrollPending ? 0.6 : 1,
          }}
        >
          <NavIcon
            name={enrolled ? "check-circle" : "book"}
            size={15}
            color={enrolled ? theme.primary : theme.textSecondary}
          />
          {enrolled ? "Enrolled" : "Enroll"}
        </button>

        {post.mediaType === "visual_lesson" ? (
          <button
            type="button"
            onClick={onOpen}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              minHeight: 34,
              padding: "0 12px",
              borderRadius: 10,
              border: `1px solid ${theme.primary}`,
              background: `${theme.primary}10`,
              color: theme.primary,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <NavIcon name="play" size={15} color={theme.primary} />
            Visual lesson
          </button>
        ) : null}
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 10,
          marginTop: 12,
          paddingTop: 10,
          borderTop: `1px solid ${theme.border}`,
        }}
      >
        <button
          type="button"
          onClick={onLike}
          style={actionButton}
          aria-label={post.isLikedByMe ? "Unlike" : "Like"}
        >
          <NavIcon
            name="heart"
            size={16}
            color={post.isLikedByMe ? theme.danger : theme.textSecondary}
          />
          {formatCount(post.likesCount)}
        </button>

        <button type="button" onClick={onOpenComments} style={actionButton}>
          <BubbleIcon size={16} color={theme.textSecondary} />
          {formatCount(post.commentsCount)}
        </button>

        <button type="button" onClick={onShare} style={actionButton}>
          <NavIcon name="share" size={16} color={theme.textSecondary} />
          Share
        </button>
      </div>
    </article>
  );
}

function AttachmentView({ attachment }: { attachment: ThreadAttachment }) {
  const theme = useThemeColors();

  if (attachment.type === "image") {
    return (
      <a
        href={attachment.url}
        target="_blank"
        rel="noreferrer"
        style={{ display: "block", marginTop: 12 }}
      >
        <img
          src={attachment.url}
          alt="Lesson attachment"
          loading="lazy"
          style={{
            width: "100%",
            maxHeight: 280,
            objectFit: "cover",
            borderRadius: 12,
            background: theme.surfaceAlt,
            display: "block",
          }}
        />
      </a>
    );
  }

  return (
    <a
      href={attachment.url}
      target="_blank"
      rel="noreferrer"
      style={{
        marginTop: 10,
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: 10,
        borderRadius: 12,
        border: `1px solid ${theme.border}`,
        background: theme.surfaceAlt,
        textDecoration: "none",
      }}
    >
      <span
        style={{
          width: 40,
          height: 40,
          borderRadius: 10,
          background: `${theme.primary}18`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <NavIcon name="notebook" size={18} color={theme.primary} />
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span
          style={{
            display: "block",
            color: theme.text,
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          {attachment.type === "pdf" ? "PDF resource" : "Study attachment"}
        </span>
        <span
          style={{
            display: "block",
            marginTop: 1,
            color: theme.textMuted,
            fontSize: 11,
          }}
        >
          {attachment.fileSizeMb.toFixed(2)} MB
        </span>
      </span>
      <NavIcon name="arrow-up-right" size={16} color={theme.textMuted} />
    </a>
  );
}

function ThreadSkeleton() {
  const theme = useThemeColors();
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          style={{
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            borderRadius: 18,
            padding: 16,
            animation: "yuinx-pulse 1.4s ease-in-out infinite",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                background: theme.surfaceAlt,
              }}
            />
            <div style={{ flex: 1, display: "grid", gap: 6 }}>
              <div
                style={{
                  width: "42%",
                  height: 10,
                  borderRadius: 5,
                  background: theme.surfaceAlt,
                }}
              />
              <div
                style={{
                  width: "30%",
                  height: 8,
                  borderRadius: 4,
                  background: theme.surfaceAlt,
                }}
              />
            </div>
          </div>
          <div
            style={{
              height: 36,
              borderRadius: 10,
              background: theme.surfaceAlt,
              marginTop: 12,
            }}
          />
          <div
            style={{
              width: "82%",
              height: 12,
              borderRadius: 6,
              background: theme.surfaceAlt,
              marginTop: 14,
            }}
          />
          <div
            style={{
              height: 10,
              borderRadius: 5,
              background: theme.surfaceAlt,
              marginTop: 10,
            }}
          />
          <div
            style={{
              width: "64%",
              height: 10,
              borderRadius: 5,
              background: theme.surfaceAlt,
              marginTop: 8,
            }}
          />
        </div>
      ))}
    </div>
  );
}

function StateBlock({
  title,
  message,
  actionLabel,
  onAction,
  tone = "muted",
}: {
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
  tone?: "muted" | "error";
}) {
  const theme = useThemeColors();
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        padding: "48px 24px",
        textAlign: "center",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={
          tone === "error"
            ? MASCOT_IMAGES.disconnectedUnpluggedCord
            : MASCOT_IMAGES.announcingMegaphone
        }
        alt=""
        width={108}
        height={108}
        style={{
          width: 108,
          height: 108,
          objectFit: "contain",
          borderRadius: 22,
          background: "#FFFFFF",
          marginBottom: 4,
        }}
      />
      <h3 style={{ margin: 0, color: theme.text, fontSize: 17, fontWeight: 800 }}>
        {title}
      </h3>
      <p
        style={{
          margin: 0,
          color: theme.textSecondary,
          fontSize: 13,
          lineHeight: 1.5,
          maxWidth: 320,
        }}
      >
        {message}
      </p>
      <button
        type="button"
        onClick={onAction}
        style={{
          marginTop: 6,
          minHeight: 38,
          padding: "0 18px",
          borderRadius: 19,
          border: `1px solid ${theme.primary}`,
          background: "transparent",
          color: theme.primary,
          fontSize: 12,
          fontWeight: 800,
          cursor: "pointer",
        }}
      >
        {actionLabel}
      </button>
    </div>
  );
}

function CommentsDialog({
  post,
  onClose,
  onNotify,
}: {
  post: ThreadPost | null;
  onClose: () => void;
  onNotify: (message: string, tone: Toast["tone"]) => void;
}) {
  const theme = useThemeColors();
  const { getToken } = useAuth();
  const getComments = useThreadStore((s) => s.getComments);
  const addComment = useThreadStore((s) => s.addComment);

  const [comments, setComments] = useState<
    Awaited<ReturnType<typeof getComments>>
  >([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (!post) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    setComments([]);
    void getComments(post.id, getToken)
      .then((list) => {
        if (!cancelled) setComments(list);
      })
      .catch((err) => {
        if (!cancelled) setError(friendlyError(err, "Couldn't load comments."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [post, getComments, getToken]);

  if (!post) return null;

  const handleSubmit = async () => {
    const trimmed = body.trim();
    if (!trimmed || posting) return;
    setPosting(true);
    try {
      const comment = await addComment(post.id, trimmed, getToken);
      setComments((prev) => [...prev, comment]);
      setBody("");
      onNotify("Comment posted", "success");
    } catch (err) {
      onNotify(friendlyError(err, "Couldn't post your comment."), "error");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal
      aria-label="Comments"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        background: "rgba(2,6,23,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 520,
          maxHeight: "82vh",
          display: "flex",
          flexDirection: "column",
          background: theme.surface,
          border: `1px solid ${theme.border}`,
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 24px 48px rgba(0,0,0,0.35)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 16px",
            borderBottom: `1px solid ${theme.border}`,
          }}
        >
          <div>
            <div style={{ color: theme.text, fontSize: 15, fontWeight: 800 }}>
              Comments
            </div>
            <div
              style={{
                marginTop: 2,
                color: theme.textMuted,
                fontSize: 11,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                maxWidth: 380,
              }}
            >
              {post.subtopicTitle}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comments"
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              color: theme.textSecondary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <NavIcon name="close" size={15} color={theme.textSecondary} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
          {loading ? (
            <p style={{ margin: 0, color: theme.textMuted, fontSize: 13 }}>
              Loading comments…
            </p>
          ) : error ? (
            <p style={{ margin: 0, color: theme.danger, fontSize: 13 }}>
              {error}
            </p>
          ) : comments.length === 0 ? (
            <p style={{ margin: 0, color: theme.textMuted, fontSize: 13 }}>
              No comments yet. Start the conversation.
            </p>
          ) : (
            <div style={{ display: "grid", gap: 12 }}>
              {comments.map((comment) => (
                <div
                  key={comment.id}
                  style={{ display: "flex", gap: 10 }}
                >
                  <Avatar
                    uid={comment.author.id}
                    src={comment.author.avatarUrl}
                    size={32}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <span
                        style={{
                          color: theme.text,
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        {comment.author.name ?? "Scholar"}
                      </span>
                      <span style={{ color: theme.textMuted, fontSize: 10 }}>
                        {formatRelativeTime(comment.createdAt)}
                      </span>
                    </div>
                    <p
                      style={{
                        margin: "3px 0 0",
                        color: theme.textSecondary,
                        fontSize: 13,
                        lineHeight: 1.5,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {comment.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            padding: 12,
            borderTop: `1px solid ${theme.border}`,
            display: "flex",
            gap: 8,
          }}
        >
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Add a comment…"
            rows={2}
            maxLength={500}
            style={{
              flex: 1,
              resize: "none",
              borderRadius: 12,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              color: theme.text,
              padding: "10px 12px",
              fontSize: 13,
              fontFamily: "inherit",
              outline: "none",
            }}
          />
          <button
            type="button"
            onClick={() => void handleSubmit()}
            disabled={posting || !body.trim()}
            style={{
              alignSelf: "flex-end",
              minHeight: 40,
              padding: "0 16px",
              borderRadius: 12,
              border: "none",
              background: theme.primary,
              color: "#FFFFFF",
              fontSize: 12,
              fontWeight: 800,
              cursor: posting ? "wait" : "pointer",
              opacity: posting || !body.trim() ? 0.55 : 1,
            }}
          >
            {posting ? "Posting…" : "Post"}
          </button>
        </div>
      </div>
    </div>
  );
}
