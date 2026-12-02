"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Node } from "./Node";
import { Chest3D } from "./NodeArt";
import Mascot from "@/components/onboarding/Mascot";
import { useThemeColors } from "@/hooks/useTheme";
import { useResponsive } from "@/hooks/useResponsive";
import {
  buildChapterNodeMetrics,
  parseChaptersList,
} from "@/lib/course/chapterProgress";
import { useCourseStore } from "@/store/courseStore";
import { useEnrollmentStore } from "@/store/courseEnrollmentStore";
import { useProgressStore } from "@/store/courseProgressStore";
import { useChapterProductionStore } from "@/store/chapterProductionStore";
import { chapterJobKey } from "@yuinx/core";
import { cardDepth, glassSurface } from "@/components/quest/questVisuals";

type CourseMapProps = {
  courseId: string;
  onChapterSelect: (chapterIndex: number) => void;
  className?: string;
};

const ROW_STEP = 178;

function sineOffset(index: number, amplitude: number): number {
  const pattern = index % 4;
  if (pattern === 1) return -amplitude;
  if (pattern === 3) return amplitude;
  return 0;
}

export function CourseMap({
  courseId,
  onChapterSelect,
  className,
}: CourseMapProps) {
  const theme = useThemeColors();
  const { isWebWide } = useResponsive();
  const course = useCourseStore((s) => s.getCourseById(courseId));
  const enrollment = useEnrollmentStore((s) =>
    s.enrollments.find((e) => e.courseId === courseId),
  );
  const passedQuizzes = useProgressStore((s) => s.passedQuizzes);
  const quizScores = useProgressStore((s) => s.quizScores);
  const productionJobs = useChapterProductionStore((s) => s.jobs);

  const activeNodeRef = useRef<HTMLButtonElement | null>(null);
  const scrolledCourseRef = useRef<string | null>(null);
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);

  const chapters = useMemo(
    () => parseChaptersList(course?.chapters),
    [course?.chapters],
  );

  const { nodes, completedChapters, firstIncompleteIndex } = useMemo(
    () =>
      buildChapterNodeMetrics({
        courseId,
        chapters,
        passedQuizzes,
        quizScores,
        enrollmentCurrentChapter: enrollment?.currentChapter ?? 0,
      }),
    [courseId, chapters, passedQuizzes, quizScores, enrollment?.currentChapter],
  );

  // Climb bottom-to-top: Chapter 1 sits at the bottom trailhead, final chapter at the top summit.
  const displayNodes = useMemo(() => [...nodes].reverse(), [nodes]);

  const totalChapters = chapters.length;
  const xpPerChapter =
    totalChapters > 0
      ? Math.max(10, Math.round((course?.rewardXp ?? 100) / totalChapters))
      : 20;
  const mapProgressPct =
    totalChapters > 0 ? Math.round((completedChapters / totalChapters) * 100) : 0;

  const amplitude = isWebWide ? 84 : 52;
  const svgCenterX = 200;

  useEffect(() => {
    if (totalChapters === 0) return;
    if (scrolledCourseRef.current === courseId) return;
    const target = activeNodeRef.current;
    if (!target) return;
    scrolledCourseRef.current = courseId;
    const timer = window.setTimeout(() => {
      target.scrollIntoView({ behavior: "auto", block: "center" });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [courseId, totalChapters, firstIncompleteIndex]);

  const jumpToActive = () => {
    activeNodeRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  };

  if (totalChapters === 0) {
    return (
      <div
        className={className}
        style={{
          borderRadius: 24,
          border: `1px solid ${theme.border}`,
          padding: 32,
          textAlign: "center",
          color: theme.textMuted,
          ...glassSurface(theme),
        }}
      >
        No chapters available yet for this quest.
      </div>
    );
  }

  return (
    <section
      className={className}
      style={{
        position: "relative",
        borderRadius: 26,
        border: `1px solid ${theme.border}`,
        padding: isWebWide ? "22px 24px 30px" : "18px 14px 24px",
        overflow: "hidden",
        ...glassSurface(theme),
        ...cardDepth(theme),
      }}
    >
      {/* Savanna atmospheric radial accents */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `radial-gradient(60% 35% at 15% 10%, ${theme.primary}16 0%, transparent 70%), radial-gradient(50% 35% at 88% 72%, #F59E0B14 0%, transparent 72%)`,
          pointerEvents: "none",
        }}
      />

      {/* Map Header HUD (Reference Image 2 top bar with milestone chests) */}
      <div
        style={{
          position: "relative",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          paddingBottom: 16,
          marginBottom: 18,
          borderBottom: `1px solid ${theme.border}`,
        }}
      >
        <div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "3px 10px",
              borderRadius: 999,
              background: "#F59E0B1A",
              border: "1px solid #F59E0B44",
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: 0.7,
              color: "#F59E0B",
              textTransform: "uppercase",
            }}
          >
            Savannah Journey Map
          </div>
          <h2
            style={{
              margin: "6px 0 0",
              fontSize: isWebWide ? 19 : 17,
              fontWeight: 800,
              color: theme.text,
              letterSpacing: -0.3,
            }}
          >
            {completedChapters}/{totalChapters} Landmarks Conquered
          </h2>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* Milestone bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 10px",
              borderRadius: 12,
              background: theme.surfaceAlt,
              border: `1px solid ${theme.border}`,
            }}
          >
            <div
              style={{
                width: isWebWide ? 120 : 88,
                height: 8,
                borderRadius: 99,
                background: theme.border,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${mapProgressPct}%`,
                  height: "100%",
                  borderRadius: 99,
                  background: `linear-gradient(90deg,#FACC15,${theme.success})`,
                  transition: "width 280ms ease",
                }}
              />
            </div>
            <Chest3D size={16} />
            <span
              style={{
                fontSize: 11,
                fontWeight: 800,
                color: theme.text,
              }}
            >
              {mapProgressPct}%
            </span>
          </div>

          <button
            type="button"
            onClick={jumpToActive}
            style={{
              padding: "7px 12px",
              borderRadius: 12,
              border: `1px solid ${theme.primary}55`,
              background: `${theme.primary}18`,
              color: theme.primary,
              fontSize: 11.5,
              fontWeight: 800,
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            Active Node ↑
          </button>
        </div>
      </div>

      {lockedNotice && (
        <div
          role="status"
          style={{
            position: "relative",
            marginBottom: 14,
            padding: "9px 14px",
            borderRadius: 12,
            background: "#F59E0B1A",
            border: "1px solid #F59E0B44",
            color: theme.text,
            fontSize: 12,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <span>{lockedNotice}</span>
          <button
            type="button"
            onClick={() => setLockedNotice(null)}
            style={{
              border: "none",
              background: "transparent",
              color: theme.textMuted,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Vertical Winding Adventure Path */}
      <div
        style={{
          position: "relative",
          maxWidth: 460,
          margin: "0 auto",
          paddingTop: 10,
          paddingBottom: 14,
        }}
      >
        {/* Stepping-stone SVG trail connecting consecutive nodes (bottom-to-top climb) */}
        {displayNodes.length > 1 && (
          <svg
            aria-hidden="true"
            viewBox={`0 0 400 ${(displayNodes.length - 1) * ROW_STEP + 140}`}
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              top: 52,
              left: "50%",
              transform: "translateX(-50%)",
              width: "100%",
              maxWidth: 400,
              height: (displayNodes.length - 1) * ROW_STEP + 140,
              pointerEvents: "none",
              zIndex: 1,
            }}
          >
            {displayNodes.slice(0, -1).map((upperNode, i) => {
              const lowerNode = displayNodes[i + 1];
              const x1 = svgCenterX + sineOffset(i, amplitude);
              const y1 = i * ROW_STEP + 44;
              const x2 = svgCenterX + sineOffset(i + 1, amplitude);
              const y2 = (i + 1) * ROW_STEP + 44;
              const midY = (y1 + y2) / 2;
              const unlockedTrail = lowerNode?.state === "passed";
              const activeTrail = upperNode.state === "current";

              return (
                <path
                  key={upperNode.chapterIndex}
                  d={`M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`}
                  fill="none"
                  stroke={
                    unlockedTrail
                      ? "#F59E0B"
                      : activeTrail
                        ? theme.primary
                        : theme.border
                  }
                  strokeWidth={unlockedTrail ? 7 : 6}
                  strokeLinecap="round"
                  strokeDasharray="2 14"
                  opacity={unlockedTrail ? 0.88 : activeTrail ? 0.55 : 0.45}
                />
              );
            })}
          </svg>
        )}

        {/* Nodes rendered top-to-bottom (summit -> trailhead) so user climbs from bottom up */}
        <div
          style={{
            position: "relative",
            zIndex: 2,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {displayNodes.map((node, revIdx) => {
            const chapterIdx = node.chapterIndex;
            const chapter = chapters[chapterIdx];
            const offset = sineOffset(revIdx, amplitude);
            const isTargetRef = chapterIdx === firstIncompleteIndex;
            const isCurrent = isTargetRef && node.state === "current";
            const craftJob = productionJobs[chapterJobKey(courseId, chapterIdx)];
            const craftingPercent =
              craftJob &&
              craftJob.stage !== "ready" &&
              craftJob.stage !== "error"
                ? craftJob.progressPercent
                : null;

            return (
              <div
                key={chapterIdx}
                style={{
                  position: "relative",
                  minHeight: ROW_STEP,
                  width: "100%",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "flex-start",
                  paddingTop: 6,
                }}
              >
                <div
                  style={{
                    transform: `translateX(${offset}px)`,
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <Node
                    ref={isTargetRef ? activeNodeRef : undefined}
                    chapterIndex={chapterIdx}
                    chapterTitle={chapter?.title ?? `Chapter ${chapterIdx + 1}`}
                    nodeKey={node.nodeKey}
                    state={node.state}
                    passedCount={node.passedCount}
                    totalSubtopics={node.totalSubtopics}
                    progressFraction={node.progressFraction}
                    stars={node.stars}
                    xpReward={xpPerChapter}
                    isFinalBoss={node.isFinalBoss}
                    craftingPercent={craftingPercent}
                    onSelect={() => {
                      if (node.state === "locked") {
                        setLockedNotice(
                          `Complete Chapter ${chapterIdx} first to unlock "${chapter?.title ?? `Chapter ${chapterIdx + 1}`}".`,
                        );
                        return;
                      }
                      setLockedNotice(null);
                      onChapterSelect(chapterIdx);
                    }}
                  />

                  {/* Companion mascot cheering beside the active node */}
                  {isCurrent && isWebWide && (
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        left: offset >= 0 ? -94 : "calc(100% + 12px)",
                        top: 28,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        pointerEvents: "none",
                      }}
                    >
                      <Mascot
                        action={completedChapters > 0 ? "jumping" : "waving"}
                        size={68}
                      />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default CourseMap;
