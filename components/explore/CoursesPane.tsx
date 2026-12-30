"use client";

import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import Avatar from "./Avatar";
import NavIcon from "../app/NavIcon";
import { MASCOT_IMAGES } from "../../lib/mascot/catalog";
import { useProfile } from "../../lib/profile";
import { useThemeColors } from "../../hooks/useTheme";
import { useResponsive } from "../../hooks/useResponsive";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { useExploreFeed } from "../../hooks/useExploreFeed";
import { useEnrollmentStore } from "../../store/courseEnrollmentStore";
import {
  courseHref,
  formatCount,
  formatRelativeTime,
} from "../../lib/threads/format";
import type { CommunityFeedPost } from "../../types/community";

export default function CoursesPane({ refreshKey = 0 }: { refreshKey?: number }) {
  const { getToken } = useAuth();
  const { profile } = useProfile();
  const theme = useThemeColors();
  const { width } = useResponsive();
  const router = useRouter();
  const enrollments = useEnrollmentStore((s) => s.enrollments);

  const enrolledCourseIds = useMemo(
    () => enrollments.map((enrollment) => enrollment.courseId),
    [enrollments],
  );

  const { posts, loading, refreshing, loadingMore, error, refresh, loadMore } =
    useExploreFeed(
      getToken,
      "courses",
      refreshKey,
      profile?.uid,
      enrolledCourseIds,
    );

  const sentinelRef = useInfiniteScroll(loadMore, !loading && !loadingMore);
  const columns = width >= 768 ? 2 : 1;

  return (
    <div style={{ width: "100%", paddingTop: 12 }}>
      <style>{`@keyframes yuinx-pulse{0%,100%{opacity:.45}50%{opacity:.9}}`}</style>

      {loading && posts.length === 0 ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            gap: 12,
          }}
        >
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              style={{
                height: 220,
                borderRadius: 18,
                border: `1px solid ${theme.border}`,
                background: theme.surface,
                animation: "yuinx-pulse 1.4s ease-in-out infinite",
              }}
            />
          ))}
        </div>
      ) : error && posts.length === 0 ? (
        <FeedState
          title="Courses couldn't load"
          message={error}
          actionLabel="Try again"
          onAction={refresh}
          tone="error"
        />
      ) : posts.length === 0 ? (
        <FeedState
          title="No courses yet"
          message="Publish a course to share it with the camp."
          actionLabel="Refresh"
          onAction={refresh}
        />
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            gap: 12,
            alignItems: "start",
          }}
        >
          {posts.map((post) => (
            <CourseCard
              key={post.id}
              post={post}
              onPress={() => router.push(courseHref(post.id))}
            />
          ))}
        </div>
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

      {refreshing ? (
        <div
          style={{
            padding: "10px 0",
            textAlign: "center",
            color: theme.textMuted,
            fontSize: 11,
          }}
        >
          Refreshing…
        </div>
      ) : null}
    </div>
  );
}

function CourseCard({
  post,
  onPress,
}: {
  post: CommunityFeedPost;
  onPress: () => void;
}) {
  const theme = useThemeColors();
  const [failedThumb, setFailedThumb] = useState(false);

  const card: CSSProperties = {
    border: `1px solid ${theme.border}`,
    background: theme.surface,
    borderRadius: 18,
    padding: 14,
    display: "flex",
    flexDirection: "column",
    cursor: "pointer",
  };

  return (
    <article style={card} onClick={onPress}>
      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <Avatar uid={post.creatorId} src={post.creatorAvatar} size={36} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              color: theme.text,
              fontSize: 13,
              fontWeight: 800,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {post.creatorName || "Scholar"}
          </div>
          <div style={{ marginTop: 2, color: theme.textMuted, fontSize: 10 }}>
            {formatRelativeTime(post.sharedAt)}
          </div>
        </div>
        <span
          style={{
            width: 32,
            height: 32,
            borderRadius: 10,
            background: `${theme.primary}18`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <NavIcon name="book" size={16} color={theme.primary} />
        </span>
      </div>

      {post.thumbnailUrl && !failedThumb ? (
        <img
          src={post.thumbnailUrl}
          alt={`Cover for ${post.title}`}
          loading="lazy"
          onError={() => setFailedThumb(true)}
          style={{
            width: "100%",
            height: 160,
            objectFit: "cover",
            borderRadius: 12,
            marginTop: 12,
            background: theme.surfaceAlt,
            display: "block",
          }}
        />
      ) : null}

      <h3
        style={{
          margin: "12px 0 0",
          color: theme.text,
          fontSize: 17,
          fontWeight: 800,
          lineHeight: 1.3,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {post.title}
      </h3>

      {post.description ? (
        <p
          style={{
            margin: "6px 0 0",
            color: theme.textSecondary,
            fontSize: 13,
            lineHeight: 1.5,
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {post.description}
        </p>
      ) : null}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 12 }}>
        {[post.category, post.difficulty, `${post.totalChapters} chapters`]
          .filter(Boolean)
          .map((tag) => (
            <span
              key={tag}
              style={{
                padding: "4px 9px",
                borderRadius: 999,
                background: theme.surfaceAlt,
                color: theme.textMuted,
                fontSize: 10,
                fontWeight: 700,
              }}
            >
              {tag}
            </span>
          ))}
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 12,
          marginTop: 12,
        }}
      >
        <Meta icon="heart" value={formatCount(post.likeCount)} />
        <Meta icon="activity" value={formatCount(post.viewCount)} />
        <Meta icon="star" value={`${formatCount(post.rewardXp)} XP`} />
        <span
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            gap: 4,
            color: theme.primary,
            fontSize: 10,
            fontWeight: 800,
          }}
        >
          Open course
          <NavIcon name="chevron-right" size={14} color={theme.primary} />
        </span>
      </div>
    </article>
  );
}

function Meta({
  icon,
  value,
}: {
  icon: "heart" | "activity" | "star";
  value: string;
}) {
  const theme = useThemeColors();
  return (
    <span
      style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        color: theme.textMuted,
        fontSize: 10,
        fontWeight: 700,
      }}
    >
      <NavIcon name={icon} size={14} color={theme.textMuted} />
      {value}
    </span>
  );
}

function FeedState({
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
            : MASCOT_IMAGES.hikingWithBackpack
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
          maxWidth: 340,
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
