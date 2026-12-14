"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import NavIcon from "@/components/app/NavIcon";
import { NodeArt, savannahLabel } from "./NodeArt";
import { useThemeColors } from "@/hooks/useTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { cardDepth, glassSurface } from "@/components/quest/questVisuals";
import type { Chapter } from "@/types/chapter";
import type { ChapterNodeMetrics } from "@/lib/course/chapterProgress";

interface ChapterPreviewSheetProps {
  open: boolean;
  courseId: string;
  chapter: Chapter | null;
  metrics: ChapterNodeMetrics | null;
  passedQuizzes: Record<string, boolean>;
  quizScores: Record<string, number>;
  xpReward: number;
  onClose: () => void;
  onStartChapter: (chapterIndex: number) => void;
}

export default function ChapterPreviewSheet({
  open,
  courseId,
  chapter,
  metrics,
  passedQuizzes,
  quizScores,
  xpReward,
  onClose,
  onStartChapter,
}: ChapterPreviewSheetProps) {
  const theme = useThemeColors();
  const { width } = useResponsive();
  const isPhone = width < 768;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || !chapter || !metrics) return null;

  const { chapterIndex, state, passedCount, totalSubtopics, progressFraction, nodeKey } =
    metrics;
  const subtopics = chapter.subtopics ?? [];
  const nextSubtopicIdx = Math.max(
    0,
    subtopics.findIndex(
      (_, si) => !passedQuizzes[`${courseId}_${chapterIndex}_${si}`],
    ),
  );
  const pct = Math.round(progressFraction * 100);
  const ctaLabel =
    state === "passed"
      ? "Review Chapter"
      : passedCount > 0
        ? "Continue Chapter"
        : "Start Chapter";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chapter-preview-title"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 80,
        background: "rgba(4, 10, 24, 0.68)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: isPhone ? "flex-end" : "center",
        justifyContent: "center",
        padding: isPhone ? 0 : 24,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: isPhone ? "100%" : 500,
          maxHeight: isPhone ? "85vh" : "86vh",
          overflowY: "auto",
          borderRadius: isPhone ? "26px 26px 0 0" : 26,
          border: `1px solid ${theme.border}`,
          padding: isPhone ? "12px 20px 26px" : "22px 24px 24px",
          ...glassSurface(theme),
          ...cardDepth(theme),
        }}
      >
        {isPhone && (
          <div
            aria-hidden="true"
            style={{
              width: 42,
              height: 4,
              borderRadius: 99,
              background: theme.border,
              margin: "0 auto 14px",
            }}
          />
        )}

        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: 18,
                background: theme.surfaceAlt,
                border: `1px solid ${theme.border}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <NodeArt name={nodeKey} size={58} state={state} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: 800,
                    color: theme.primary,
                    letterSpacing: 0.4,
                    textTransform: "uppercase",
                  }}
                >
                  Chapter {chapter.order || chapterIndex + 1}
                </span>
                <span
                  style={{
                    fontSize: 10.5,
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: 999,
                    background: "#F59E0B1A",
                    color: "#F59E0B",
                  }}
                >
                  +{xpReward} XP
                </span>
              </div>
              <h2
                id="chapter-preview-title"
                style={{
                  margin: "4px 0 0",
                  fontSize: 20,
                  fontWeight: 800,
                  color: theme.text,
                  lineHeight: 1.2,
                }}
              >
                {chapter.title}
              </h2>
              <div style={{ marginTop: 3, fontSize: 11.5, color: theme.textMuted }}>
                {savannahLabel(nodeKey)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close chapter preview"
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              color: theme.textSecondary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            <NavIcon name="close" size={16} />
          </button>
        </div>

        {chapter.description && (
          <p
            style={{
              margin: "14px 0 0",
              fontSize: 13.5,
              lineHeight: 1.55,
              color: theme.textSecondary,
            }}
          >
            {chapter.description}
          </p>
        )}

        {/* Chapter Progress */}
        <div
          style={{
            marginTop: 16,
            padding: "10px 12px",
            borderRadius: 14,
            background: theme.surfaceAlt,
            border: `1px solid ${theme.border}`,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 11.5,
              fontWeight: 700,
              color: theme.text,
              marginBottom: 6,
            }}
          >
            <span>Lesson Plan Progress</span>
            <span>
              {passedCount}/{totalSubtopics} ({pct}%)
            </span>
          </div>
          <div
            style={{
              height: 7,
              borderRadius: 99,
              background: theme.border,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                borderRadius: 99,
                background: `linear-gradient(90deg,#FACC15,${theme.primary})`,
              }}
            />
          </div>
        </div>

        {/* Subtopics Checklist */}
        <div style={{ marginTop: 16 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 800,
              color: theme.text,
              marginBottom: 8,
            }}
          >
            Lesson Plan
          </div>
          <div
            style={{
              display: "grid",
              gap: 8,
              maxHeight: 230,
              overflowY: "auto",
              paddingRight: 2,
            }}
          >
            {subtopics.map((sub, si) => {
              const key = `${courseId}_${chapterIndex}_${si}`;
              const done = !!passedQuizzes[key];
              const score = quizScores[key];
              const isNext = !done && si === nextSubtopicIdx;

              return (
                <div
                  key={si}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "9px 12px",
                    borderRadius: 12,
                    background: isNext ? `${theme.primary}14` : theme.surfaceAlt,
                    border: `1px solid ${isNext ? `${theme.primary}44` : theme.border}`,
                  }}
                >
                  <NavIcon
                    name={done ? "check-circle" : "circle"}
                    size={17}
                    color={
                      done
                        ? theme.success
                        : isNext
                          ? theme.primary
                          : theme.textMuted
                    }
                  />
                  <span
                    style={{
                      flex: 1,
                      fontSize: 13,
                      fontWeight: done || isNext ? 700 : 500,
                      color: done || isNext ? theme.text : theme.textSecondary,
                    }}
                  >
                    {sub.title}
                  </span>
                  {typeof score === "number" && (
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        color: theme.success,
                      }}
                    >
                      {score}%
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div style={{ marginTop: 18, display: "flex", gap: 10 }}>
          <button
            type="button"
            onClick={() => onStartChapter(chapterIndex)}
            style={{
              flex: 1,
              padding: "13px 18px",
              borderRadius: 14,
              border: "none",
              background: `linear-gradient(135deg,${theme.accent},${theme.primary})`,
              color: "#FFFFFF",
              fontSize: 15,
              fontWeight: 800,
              cursor: "pointer",
              boxShadow: `0 8px 20px ${theme.primary}44`,
            }}
          >
            {ctaLabel}
          </button>

          {subtopics.length > 0 && (
            <Link
              href={`/app/course/${encodeURIComponent(courseId)}/chapter/${chapterIndex}/lesson/${nextSubtopicIdx}`}
              onClick={onClose}
              style={{
                padding: "13px 14px",
                borderRadius: 14,
                border: `1px solid ${theme.border}`,
                background: theme.surfaceAlt,
                color: theme.text,
                fontSize: 13,
                fontWeight: 700,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                whiteSpace: "nowrap",
              }}
            >
              Next Lesson →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
