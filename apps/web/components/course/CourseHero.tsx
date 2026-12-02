"use client";

import React, { forwardRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import NavIcon from "@/components/app/NavIcon";
import { NodeArt } from "@/components/course/NodeArt";
import Mascot, { type MascotAction } from "@/components/onboarding/Mascot";
import { cardDepth, glassSurface } from "@/components/quest/questVisuals";
import { useThemeColors } from "@/hooks/useTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { useProfile } from "@/lib/profile";
import { parseChaptersList } from "@/lib/course/chapterProgress";
import { useCourseStore } from "@/store/courseStore";

const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner: "#22C55E",
  Intermediate: "#F59E0B",
  Advanced: "#EF4444",
};

interface CourseStats {
  likedByMe: boolean;
  likeCount: number;
  viewCount: number;
}

type CourseHeroProps = {
  courseId: string;
  completedChapters?: number;
  totalChapters?: number;
  canTrack?: boolean;
  courseStats?: CourseStats | null;
  onToggleLike?: () => void;
  className?: string;
};

export const CourseHero = forwardRef<HTMLDivElement, CourseHeroProps>(
  function CourseHero(
    {
      courseId,
      completedChapters = 0,
      totalChapters,
      canTrack = false,
      courseStats = null,
      onToggleLike,
      className,
    },
    ref,
  ) {
    const theme = useThemeColors();
    const { isWebWide } = useResponsive();
    const { getToken } = useAuth();
    const { profile } = useProfile();
    const course = useCourseStore((s) => s.getCourseById(courseId));
    const setCourseVisibility = useCourseStore((s) => s.setCourseVisibility);

    const [expanded, setExpanded] = useState(false);
    const [sharing, setSharing] = useState(false);

    const chapters = parseChaptersList(course?.chapters);
    const totalCh = totalChapters ?? (chapters.length || course?.totalChapters || 0);
    const isComplete = totalCh > 0 && completedChapters >= totalCh;
    const mascotAction: MascotAction = isComplete
      ? "celebrating"
      : completedChapters > 0
        ? "emitting_energy"
        : "posing";
    const mascotNote = isComplete
      ? "Savannah conquered!"
      : completedChapters > 0
        ? `${totalCh - completedChapters} stage${totalCh - completedChapters === 1 ? "" : "s"} left!`
        : "Ready for adventure?";

    const diffColor =
      DIFFICULTY_COLORS[course?.difficulty ?? ""] ?? theme.primary;
    const isCreator = !!profile?.uid && profile.uid === course?.creatorId;

    const handleToggleShare = async () => {
      if (!course || sharing) return;
      setSharing(true);
      try {
        await setCourseVisibility(course.id, !course.isPublic, getToken);
      } finally {
        setSharing(false);
      }
    };

    return (
      <section
        ref={ref}
        className={className}
        style={{
          position: "relative",
          width: "100%",
          padding: isWebWide ? "22px 24px" : "18px 16px",
          borderRadius: 26,
          border: `1px solid ${theme.border}`,
          overflow: "hidden",
          ...glassSurface(theme),
          ...cardDepth(theme),
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: -80,
            right: -60,
            width: 220,
            height: 220,
            borderRadius: "50%",
            background: `radial-gradient(circle,${theme.primary}26 0%,transparent 70%)`,
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            alignItems: isWebWide ? "center" : "flex-start",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: isWebWide ? 18 : 14,
              flex: 1,
              minWidth: 0,
            }}
          >
            <div
              style={{
                width: isWebWide ? 80 : 62,
                height: isWebWide ? 80 : 62,
                borderRadius: 20,
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                background: `linear-gradient(140deg,${theme.tabActive},${theme.accent})`,
                boxShadow: `0 10px 22px ${theme.primary}38`,
              }}
            >
              {course?.thumbnailUrl ? (
                <img
                  src={course.thumbnailUrl}
                  alt=""
                  width={isWebWide ? 80 : 62}
                  height={isWebWide ? 80 : 62}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <NodeArt
                  name="acacia_trailhead"
                  size={isWebWide ? 60 : 48}
                  state="current"
                />
              )}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 4,
                }}
              >
                {course?.difficulty && (
                  <span
                    style={{
                      padding: "2px 9px",
                      borderRadius: 999,
                      background: `${diffColor}20`,
                      color: diffColor,
                      fontSize: 11,
                      fontWeight: 800,
                    }}
                  >
                    {course.difficulty}
                  </span>
                )}
                {course?.category && (
                  <span
                    style={{
                      fontSize: 11.5,
                      fontWeight: 600,
                      color: theme.textMuted,
                    }}
                  >
                    {course.category}
                  </span>
                )}
                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: "#F59E0B",
                  }}
                >
                  · {totalCh} chapters · {course?.rewardXp ?? 0} XP
                </span>
              </div>

              <h1
                style={{
                  margin: 0,
                  fontSize: isWebWide ? 24 : 19,
                  fontWeight: 800,
                  letterSpacing: -0.5,
                  color: theme.text,
                  lineHeight: 1.2,
                }}
              >
                {course?.title ?? "Course"}
              </h1>

              {course?.description && (
                <div style={{ marginTop: 6 }}>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13,
                      lineHeight: 1.5,
                      color: theme.textSecondary,
                      ...(expanded
                        ? {}
                        : {
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }),
                    }}
                  >
                    {course.description}
                  </p>
                  {course.description.length > 100 && (
                    <button
                      type="button"
                      onClick={() => setExpanded((prev) => !prev)}
                      style={{
                        marginTop: 4,
                        padding: 0,
                        border: "none",
                        background: "transparent",
                        color: theme.primary,
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      {expanded ? "Show less" : "Read more"}
                    </button>
                  )}
                </div>
              )}

              {/* Community & Creator Controls */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 12,
                }}
              >
                {canTrack && (
                  <>
                    <button
                      type="button"
                      onClick={onToggleLike}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "5px 10px",
                        borderRadius: 999,
                        border: `1px solid ${theme.border}`,
                        background: theme.surfaceAlt,
                        color: courseStats?.likedByMe
                          ? "#FB7185"
                          : theme.textSecondary,
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      <NavIcon name="heart" size={14} />
                      <span>{courseStats ? courseStats.likeCount : "…"}</span>
                    </button>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "5px 10px",
                        borderRadius: 999,
                        border: `1px solid ${theme.border}`,
                        background: theme.surfaceAlt,
                        color: theme.textSecondary,
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      <NavIcon name="activity" size={14} />
                      <span>{courseStats?.viewCount ?? "…"} views</span>
                    </div>
                  </>
                )}

                {isCreator && course && (
                  <button
                    type="button"
                    disabled={sharing}
                    onClick={handleToggleShare}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 7,
                      padding: "5px 11px",
                      borderRadius: 999,
                      border: `1px solid ${
                        course.isPublic ? `${theme.success}55` : theme.border
                      }`,
                      background: course.isPublic
                        ? `${theme.success}1A`
                        : theme.surfaceAlt,
                      color: course.isPublic ? theme.success : theme.textSecondary,
                      fontSize: 11.5,
                      fontWeight: 800,
                      cursor: sharing ? "wait" : "pointer",
                    }}
                  >
                    <NavIcon
                      name={course.isPublic ? "globe" : "shield"}
                      size={13}
                    />
                    <span>
                      {sharing
                        ? "Updating…"
                        : course.isPublic
                          ? "Public in Camp"
                          : "Private Quest"}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Mascot companion */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              flexShrink: 0,
              gap: 4,
            }}
          >
            <Mascot action={mascotAction} size={isWebWide ? 82 : 58} />
            {isWebWide && (
              <span
                style={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  padding: "3px 8px",
                  borderRadius: 999,
                  background: theme.surfaceAlt,
                  border: `1px solid ${theme.border}`,
                  color: theme.textSecondary,
                  whiteSpace: "nowrap",
                }}
              >
                {mascotNote}
              </span>
            )}
          </div>
        </div>
      </section>
    );
  },
);

export default CourseHero;
