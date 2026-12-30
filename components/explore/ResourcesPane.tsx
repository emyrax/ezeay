"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useAuth } from "@clerk/nextjs";
import Avatar from "./Avatar";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import { MASCOT_IMAGES } from "../../lib/mascot/catalog";
import { useProfile } from "../../lib/profile";
import { useThemeColors } from "../../hooks/useTheme";
import { useResponsive } from "../../hooks/useResponsive";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { useExploreFeed } from "../../hooks/useExploreFeed";
import { useEnrollmentStore } from "../../store/courseEnrollmentStore";
import { formatCount, formatRelativeTime } from "../../lib/threads/format";
import type {
  CommunityFeedPost,
  ExploreResourcePost,
  ResourceType,
} from "../../types/community";

const TYPE_ICONS: Record<ResourceType, NavIconName> = {
  handwritten: "pencil",
  pdf: "notebook",
  text: "book",
  image: "camera",
  audio: "play",
  other: "layers",
};

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb >= 10 ? Math.round(mb) : mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function ResourcesPane({ refreshKey = 0 }: { refreshKey?: number }) {
  const { getToken } = useAuth();
  const { profile } = useProfile();
  const theme = useThemeColors();
  const { width } = useResponsive();
  const enrollments = useEnrollmentStore((s) => s.enrollments);

  const enrolledCourseIds = useMemo(
    () => enrollments.map((enrollment) => enrollment.courseId),
    [enrollments],
  );

  const { posts, loading, refreshing, loadingMore, error, refresh, loadMore } =
    useExploreFeed(
      getToken,
      "resources",
      refreshKey,
      profile?.uid,
      enrolledCourseIds,
    );

  const [expandedId, setExpandedId] = useState<string | null>(null);

  const sentinelRef = useInfiniteScroll(loadMore, !loading && !loadingMore);

  const columns = width >= 768 ? 2 : 1;

  const openResource = (resource: ExploreResourcePost) => {
    const url = resource.storageUrl || resource.previewUrl;
    if (url && typeof window !== "undefined") {
      window.open(url, "_blank", "noopener,noreferrer");
      return;
    }
    setExpandedId((current) => (current === resource.id ? null : resource.id));
  };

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
                height: 200,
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
          title="Resources couldn't load"
          message={error}
          actionLabel="Try again"
          onAction={refresh}
          tone="error"
        />
      ) : posts.length === 0 ? (
        <FeedState
          title="No resources yet"
          message="Share notes, PDFs, or images to get the camp started."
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
          {posts.map((post) => {
            const resource = post.resourcePost;
            if (!resource) return null;
            return (
              <ResourceCard
                key={post.id}
                resource={resource}
                expanded={expandedId === resource.id}
                onPress={() => openResource(resource)}
              />
            );
          })}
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

function ResourceCard({
  resource,
  expanded,
  onPress,
}: {
  resource: ExploreResourcePost;
  expanded: boolean;
  onPress: () => void;
}) {
  const theme = useThemeColors();
  const tags = resource.tags.slice(0, 3);
  const fileSize = formatFileSize(resource.fileSizeBytes);
  const icon = TYPE_ICONS[resource.resourceType] ?? "layers";

  const card: CSSProperties = {
    border: `1px solid ${theme.border}`,
    background: theme.surface,
    borderRadius: 18,
    padding: 14,
    display: "flex",
    flexDirection: "column",
    cursor: "pointer",
    transition: "transform 160ms ease",
  };

  return (
    <article style={card} onClick={onPress}>
      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
        <Avatar
          uid={resource.authorId}
          src={resource.authorAvatar}
          size={36}
        />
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
            {resource.authorName || "Scholar"}
          </div>
          <div
            style={{
              marginTop: 2,
              color: theme.textMuted,
              fontSize: 10,
            }}
          >
            {formatRelativeTime(resource.createdAt)} ·{" "}
            {resource.resourceType.toUpperCase()}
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
          <NavIcon name={icon} size={16} color={theme.primary} />
        </span>
      </div>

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
        {resource.title}
      </h3>

      {resource.summary ? (
        <p
          style={{
            margin: "6px 0 0",
            color: theme.textSecondary,
            fontSize: 13,
            lineHeight: 1.5,
            display: "-webkit-box",
            WebkitLineClamp: expanded ? undefined : 3,
            WebkitBoxOrient: "vertical",
            overflow: expanded ? "visible" : "hidden",
          }}
        >
          {expanded && resource.previewText
            ? resource.previewText
            : resource.summary}
        </p>
      ) : null}

      {resource.previewUrl ? (
        <img
          src={resource.previewUrl}
          alt={`Preview of ${resource.title}`}
          loading="lazy"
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

      {tags.length > 0 ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            marginTop: 12,
          }}
        >
          {tags.map((tag) => (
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
      ) : null}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 12,
          marginTop: 12,
        }}
      >
        <Meta icon="heart" value={formatCount(resource.likes)} />
        <Meta icon="layers" value={formatCount(resource.saves)} />
        <Meta icon="activity" value={formatCount(resource.views)} />
        {fileSize ? (
          <span style={{ color: theme.textMuted, fontSize: 10, fontWeight: 600 }}>
            {fileSize}
          </span>
        ) : null}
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
          Open
          <NavIcon name="arrow-up-right" size={14} color={theme.primary} />
        </span>
      </div>
    </article>
  );
}

function Meta({ icon, value }: { icon: NavIconName; value: string }) {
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
            : MASCOT_IMAGES.carryingGroceryBag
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
