"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Avatar from "./Avatar";
import FolderTabSection from "../quest/FolderTabSection";
import {
  Attachment3DBadge,
  ExploreAction3DIcon,
  ExploreSearch3DIcon,
  Resource3DCoverThumb,
} from "./Explore3DSvgKit";
import { courseHref, formatRelativeTime } from "../../lib/threads/format";
import type { ApiUserProfile } from "../../lib/api";
import type { CommunityFeedPost } from "../../types/community";
import type { ThreadPost } from "../../types/thread";

export type ExploreFeedFilterChip =
  | "All Activity"
  | "Study Notes"
  | "Code & Dev"
  | "Project files"
  | "Events";

const FILTER_CHIPS: ExploreFeedFilterChip[] = [
  "All Activity",
  "Study Notes",
  "Code & Dev",
  "Project files",
  "Events",
];

interface ExploreCenterCanvasProps {
  profile: ApiUserProfile | null;
  searchText: string;
  onSearchChange: (value: string) => void;
  activeChip: ExploreFeedFilterChip;
  onChipChange: (chip: ExploreFeedFilterChip) => void;
  posts: ThreadPost[];
  postsLoading: boolean;
  trendingResources: CommunityFeedPost[];
  trendingCourses: CommunityFeedPost[];
  savedPostIds: Set<string>;
  onToggleSave: (postId: string) => void;
  onLikePost: (postId: string) => void;
  onOpenComments: (post: ThreadPost) => void;
  onOpenComposer: () => void;
  onOpenSearchModal: () => void;
  onFollowAuthor: (authorId: string) => void;
}

function renderContentWithTags(text: string) {
  const parts = text.split(/(#[a-zA-Z0-9_-]+)/g);
  return parts.map((part, idx) =>
    part.startsWith("#") ? (
      <span key={idx} style={{ color: "#156E74", fontWeight: 600 }}>
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

function PreviewDiagramThumb({ post }: { post: ThreadPost }) {
  const firstImage = post.mediaUrl || post.attachments.find((a) => a.type === "image")?.url;
  if (firstImage) {
    return (
      <div
        style={{
          width: "100%",
          height: 128,
          borderRadius: 12,
          overflow: "hidden",
          border: "1px solid #E2E8E7",
          background: "#F4F6F6",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={firstImage}
          alt={post.subtopicTitle}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
    );
  }

  const isCode =
    post.mediaType === "visual_lesson" ||
    post.examCategory === "General" ||
    post.courseTitle.toLowerCase().includes("code");

  return (
    <div
      style={{
        width: "100%",
        height: 128,
        borderRadius: 12,
        border: "1px solid #E2E8E7",
        background: isCode ? "#111B21" : "#F8FAFA",
        padding: 10,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span
          style={{
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: 0.5,
            textTransform: "uppercase",
            color: isCode ? "#48D8B8" : "#156E74",
          }}
        >
          {post.examCategory} · Ch.{post.chapterIndex + 1}
        </span>
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            background: isCode ? "#48D8B8" : "#156E74",
          }}
        />
      </div>

      <svg width="100%" height="58" viewBox="0 0 180 58" fill="none" aria-hidden="true">
        {isCode ? (
          <>
            <rect x="2" y="4" width="68" height="8" rx="3" fill="rgba(72,216,184,0.4)" />
            <rect x="14" y="18" width="110" height="7" rx="3" fill="rgba(255,255,255,0.22)" />
            <rect x="14" y="31" width="84" height="7" rx="3" fill="rgba(144,224,239,0.34)" />
            <rect x="2" y="44" width="52" height="7" rx="3" fill="rgba(255,255,255,0.18)" />
          </>
        ) : (
          <>
            <rect x="64" y="2" width="52" height="16" rx="4" fill="#DCE4E2" stroke="#156E74" strokeWidth="1" />
            <rect x="10" y="36" width="46" height="16" rx="4" fill="#FFFFFF" stroke="#B8C7C4" strokeWidth="1" />
            <rect x="67" y="36" width="46" height="16" rx="4" fill="#FFFFFF" stroke="#B8C7C4" strokeWidth="1" />
            <rect x="124" y="36" width="46" height="16" rx="4" fill="#FFFFFF" stroke="#B8C7C4" strokeWidth="1" />
            <path d="M90 18v18M33 27h114M33 27v9M147 27v9" stroke="#5C6F73" strokeWidth="1.2" />
          </>
        )}
      </svg>

      <div
        style={{
          fontSize: 10.5,
          fontWeight: 600,
          color: isCode ? "#E2E8E7" : "#102024",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {post.subtopicTitle}
      </div>
    </div>
  );
}

export default function ExploreCenterCanvas({
  profile,
  searchText,
  onSearchChange,
  activeChip,
  onChipChange,
  posts,
  postsLoading,
  trendingResources,
  trendingCourses,
  savedPostIds,
  onToggleSave,
  onLikePost,
  onOpenComments,
  onOpenComposer,
  onOpenSearchModal,
  onFollowAuthor,
}: ExploreCenterCanvasProps) {
  const router = useRouter();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const displayName = profile?.displayName?.trim() || "Scholar";

  const trendingItems = useMemo(() => {
    const combined = [...trendingResources, ...trendingCourses];
    return combined.slice(0, 4);
  }, [trendingResources, trendingCourses]);

  return (
    <div
      className="explore-center-canvas"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 18,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: -0.7,
                color: "#102024",
                lineHeight: 1.15,
              }}
            >
              Explore Peers
            </h1>
            <p style={{ margin: "6px 0 0", fontSize: 14, color: "#5C6F73" }}>
              Find resources, scroll through peer updates, and collaborate.
            </p>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              flex: "1 1 260px",
              justifyContent: "flex-end",
              minWidth: 0,
            }}
          >
            <div
              style={{
                height: 40,
                flex: "1 1 200px",
                minWidth: 0,
                maxWidth: 340,
                padding: "0 10px 0 14px",
                borderRadius: 9999,
                border: "1px solid #DCE4E2",
                background: "#E7ECEB",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <ExploreSearch3DIcon size={15} />
              <input
                value={searchText}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search peers, posts, and materials..."
                aria-label="Search peers, posts, and materials"
                style={{
                  flex: 1,
                  minWidth: 0,
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: 12.5,
                  color: "#102024",
                }}
              />
              <button
                type="button"
                onClick={onOpenSearchModal}
                style={{
                  border: "none",
                  borderRadius: 9999,
                  padding: "3px 8px",
                  background: "#FFFFFF",
                  color: "#102024",
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                ⌘ F
              </button>
            </div>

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
                textAlign: "left",
              }}
            >
              <Avatar
                uid={profile?.uid ?? displayName}
                src={profile?.photoURL}
                size={36}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 10.5, color: "#5C6F73" }}>
                  Hey, Welcome
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: "#102024",
                    maxWidth: 120,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {displayName}
                </div>
              </div>
              <ExploreAction3DIcon kind="chevron-down" size={14} />
            </button>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 8,
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={onOpenComposer}
            style={{
              height: 36,
              padding: "0 16px",
              borderRadius: 9999,
              border: "none",
              background: "#156E74",
              color: "#FFFFFF",
              fontSize: 12.5,
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              cursor: "pointer",
              boxShadow: "0 6px 16px rgba(21, 110, 116, 0.25)",
            }}
          >
            <span>+ Share Resource</span>
          </button>

          {FILTER_CHIPS.map((chip) => {
            const active = activeChip === chip;
            return (
              <button
                key={chip}
                type="button"
                onClick={() => onChipChange(chip)}
                style={{
                  height: 36,
                  padding: "0 13px",
                  borderRadius: 9999,
                  border: "1px solid #DCE4E2",
                  background: active ? "#DCE4E2" : "#FFFFFF",
                  color: "#102024",
                  fontSize: 12,
                  fontWeight: active ? 600 : 500,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {chip}
              </button>
            );
          })}
        </div>
      </div>

      <FolderTabSection
        tabLabel="Featured Peers Carousels / Feed View"
        surfaceColor="#D5DFDD"
      >
        {postsLoading && posts.length === 0 ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[0, 1].map((idx) => (
              <div
                key={idx}
                style={{
                  height: 196,
                  borderRadius: 16,
                  background: "#FFFFFF",
                  opacity: 0.7,
                  animation: "yuinx-pulse 1.4s ease-in-out infinite",
                }}
              />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 16,
              padding: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <div>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: "#102024" }}>
                No peer feed updates match right now
              </div>
              <div style={{ fontSize: 12.5, color: "#5C6F73", marginTop: 3 }}>
                Share a study note or resource with peers, or clear your active filter.
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenComposer}
              style={{
                border: "none",
                borderRadius: 9999,
                padding: "9px 16px",
                background: "#156E74",
                color: "#FFFFFF",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              + Share Resource
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {posts.map((post) => {
              const authorName = post.author.name || `@${post.author.handle}`;
              const authorRole =
                post.author.bio?.trim() || `${post.examCategory} peer · ${formatRelativeTime(post.createdAt)}`;
              const isSaved = savedPostIds.has(post.id);
              const firstAttachment = post.attachments[0];
              const attachmentKind =
                firstAttachment?.type === "pdf"
                  ? "pdf"
                  : firstAttachment?.type === "document"
                    ? "doc"
                    : "figma";
              const attachmentLabel = firstAttachment
                ? `${post.subtopicTitle} (${firstAttachment.type.toUpperCase()})`
                : post.courseTitle;
              const attachmentSub = firstAttachment
                ? `${firstAttachment.fileSizeMb.toFixed(1)} MB · Download`
                : `${post.chapterTitle} · Study lesson`;

              return (
                <article
                  key={post.id}
                  style={{
                    position: "relative",
                    background: "#FFFFFF",
                    borderRadius: 16,
                    padding: 16,
                    boxShadow: "0 2px 10px rgba(8, 42, 48, 0.04)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                      <Avatar
                        uid={post.authorId}
                        src={post.author.avatarUrl}
                        size={38}
                      />
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 13.5,
                            fontWeight: 700,
                            color: "#102024",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {authorName}
                        </div>
                        <div
                          style={{
                            fontSize: 11.5,
                            color: "#5C6F73",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {authorRole}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label="Post options"
                      onClick={() =>
                        setOpenMenuId((prev) => (prev === post.id ? null : post.id))
                      }
                      style={{
                        border: "none",
                        background: "transparent",
                        padding: 4,
                        cursor: "pointer",
                      }}
                    >
                      <ExploreAction3DIcon kind="more" size={16} />
                    </button>
                  </div>

                  {openMenuId === post.id ? (
                    <div
                      role="menu"
                      style={{
                        position: "absolute",
                        right: 16,
                        top: 46,
                        zIndex: 10,
                        minWidth: 160,
                        borderRadius: 12,
                        background: "#FFFFFF",
                        border: "1px solid #DCE4E2",
                        boxShadow: "0 14px 28px rgba(8, 42, 48, 0.14)",
                        padding: 4,
                      }}
                    >
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOpenMenuId(null);
                          onFollowAuthor(post.authorId);
                        }}
                        style={{
                          width: "100%",
                          border: "none",
                          background: "transparent",
                          padding: "8px 10px",
                          borderRadius: 8,
                          textAlign: "left",
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#102024",
                          cursor: "pointer",
                        }}
                      >
                        {post.author.isFollowing ? "Unfollow peer" : "Connect with peer"}
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setOpenMenuId(null);
                          router.push(courseHref(post.courseId));
                        }}
                        style={{
                          width: "100%",
                          border: "none",
                          background: "transparent",
                          padding: "8px 10px",
                          borderRadius: 8,
                          textAlign: "left",
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#156E74",
                          cursor: "pointer",
                        }}
                      >
                        Open course
                      </button>
                    </div>
                  ) : null}

                  <div className="explore-feed-split" style={{ marginTop: 12 }}>
                    <button
                      type="button"
                      onClick={() => router.push(courseHref(post.courseId))}
                      style={{
                        border: "none",
                        background: "transparent",
                        padding: 0,
                        cursor: "pointer",
                        textAlign: "left",
                      }}
                    >
                      <PreviewDiagramThumb post={post} />
                    </button>

                    <div
                      style={{
                        minWidth: 0,
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 10,
                      }}
                    >
                      <p
                        style={{
                          margin: 0,
                          fontSize: 13,
                          lineHeight: 1.5,
                          color: "#102024",
                        }}
                      >
                        {renderContentWithTags(post.content || post.subtopicDetails)}
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          if (firstAttachment?.url && typeof window !== "undefined") {
                            window.open(firstAttachment.url, "_blank", "noopener,noreferrer");
                          } else {
                            router.push(courseHref(post.courseId));
                          }
                        }}
                        style={{
                          width: "100%",
                          border: "1px solid #E7ECEB",
                          borderRadius: 12,
                          background: "#F4F6F6",
                          padding: "9px 12px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 10,
                          cursor: "pointer",
                          textAlign: "left",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                          <Attachment3DBadge kind={attachmentKind} size={32} />
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: 12.5,
                                fontWeight: 700,
                                color: "#102024",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {attachmentLabel}
                            </div>
                            <div style={{ fontSize: 11, color: "#5C6F73", marginTop: 1 }}>
                              {attachmentSub}
                            </div>
                          </div>
                        </div>

                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            fontSize: 11.5,
                            fontWeight: 600,
                            color: "#156E74",
                            flexShrink: 0,
                          }}
                        >
                          <ExploreAction3DIcon
                            kind={firstAttachment ? "download" : "plus"}
                            size={15}
                          />
                          {firstAttachment ? <span>Download</span> : null}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: 12,
                      paddingTop: 10,
                      borderTop: "1px solid #EEF2F1",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      flexWrap: "wrap",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                      <button
                        type="button"
                        onClick={() => onToggleSave(post.id)}
                        style={{
                          border: "none",
                          background: "transparent",
                          padding: 0,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          fontSize: 12,
                          fontWeight: isSaved ? 700 : 500,
                          color: isSaved ? "#156E74" : "#102024",
                          cursor: "pointer",
                        }}
                      >
                        <ExploreAction3DIcon kind="bookmark" active={isSaved} size={15} />
                        <span>{isSaved ? "Saved" : "Save for later"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onLikePost(post.id)}
                        style={{
                          border: "none",
                          background: "transparent",
                          padding: 0,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          fontSize: 12,
                          fontWeight: post.isLikedByMe ? 700 : 500,
                          color: post.isLikedByMe ? "#E6396B" : "#102024",
                          cursor: "pointer",
                        }}
                      >
                        <ExploreAction3DIcon kind="heart" active={post.isLikedByMe} size={15} />
                        <span>Like ({post.likesCount})</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenComments(post)}
                        style={{
                          border: "none",
                          background: "transparent",
                          padding: 0,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          fontSize: 12,
                          fontWeight: 500,
                          color: "#102024",
                          cursor: "pointer",
                        }}
                      >
                        <ExploreAction3DIcon kind="comment" size={15} />
                        <span>Comment ({post.commentsCount})</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => router.push(courseHref(post.courseId))}
                      style={{
                        border: "none",
                        borderRadius: 9999,
                        padding: "5px 12px",
                        background: "#DCE4E2",
                        color: "#102024",
                        fontSize: 11.5,
                        fontWeight: 600,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        cursor: "pointer",
                      }}
                    >
                      <span>Resources</span>
                      <ExploreAction3DIcon kind="chevron-down" size={12} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </FolderTabSection>

      <FolderTabSection
        tabLabel="Trending Resources Feed"
        surfaceColor="#D5DFDD"
      >
        {trendingItems.length === 0 ? (
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 16,
              padding: 20,
              fontSize: 13,
              color: "#5C6F73",
              textAlign: "center",
            }}
          >
            Trending resources and shared community courses will appear here once loaded.
          </div>
        ) : (
          <div className="explore-trending-grid">
            {trendingItems.map((item, idx) => {
              const resource = item.resourcePost;
              const title = resource?.title ?? item.title;
              const authorName =
                resource?.authorName ?? item.creatorName ?? "Community Peer";
              const authorAvatar = resource?.authorAvatar ?? item.creatorAvatar;
              const downloads = resource
                ? `${Math.max(1, resource.views + resource.saves)} views`
                : `${Math.max(1, item.viewCount)} views`;

              return (
                <article
                  key={item.id}
                  style={{
                    background: "#FFFFFF",
                    borderRadius: 16,
                    padding: 14,
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    boxShadow: "0 2px 10px rgba(8, 42, 48, 0.04)",
                  }}
                >
                  <Resource3DCoverThumb
                    title={title}
                    variant={idx % 2 === 0 ? "dark" : "teal"}
                    thumbnailUrl={resource?.previewUrl || item.thumbnailUrl}
                  />

                  <div
                    style={{
                      flex: 1,
                      minWidth: 0,
                      display: "flex",
                      flexDirection: "column",
                      gap: 6,
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        fontSize: 14,
                        fontWeight: 700,
                        color: "#102024",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {title}
                    </h3>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        fontSize: 11.5,
                        color: "#5C6F73",
                      }}
                    >
                      <ExploreAction3DIcon
                        kind={idx % 2 === 0 ? "star" : "download"}
                        size={13}
                      />
                      <span style={{ fontWeight: 700, color: "#102024" }}>
                        {idx % 2 === 0 ? `4.9 (${Math.max(12, item.likeCount + 12)})` : downloads}
                      </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Avatar
                        uid={resource?.authorId ?? item.creatorId}
                        src={authorAvatar}
                        size={20}
                      />
                      <span
                        style={{
                          fontSize: 11.5,
                          color: "#5C6F73",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {authorName}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const url = resource?.storageUrl || resource?.previewUrl;
                        if (url && typeof window !== "undefined") {
                          window.open(url, "_blank", "noopener,noreferrer");
                        } else {
                          router.push(courseHref(item.courseId ?? item.id));
                        }
                      }}
                      style={{
                        marginTop: 2,
                        width: "100%",
                        border: "1px solid #C7D3D1",
                        borderRadius: 9999,
                        padding: "6px 12px",
                        background: "#FFFFFF",
                        color: "#102024",
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {idx % 2 === 0 ? "View Resource" : "Preview"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </FolderTabSection>
    </div>
  );
}
