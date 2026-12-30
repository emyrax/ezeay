"use client";

import { useEffect, useRef, useState } from "react";
import type { MixedQuizGradeResult } from "@/lib/core";
import { useThemeColors } from "@/hooks/useTheme";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import {
  isCelebrationSoundEnabled,
  playCelebrationChime,
  setCelebrationSoundEnabled,
} from "@/lib/audio/celebrationSound";
import { savannahNodeForChapter } from "@/lib/course/chapterProgress";
import { NodeArt } from "@/components/course/NodeArt";
import QuestGlyph3D from "@/components/quest/QuestGlyph3D";
import { iconTile3D } from "@/components/quest/questVisuals";
import Mascot from "@/components/onboarding/Mascot";
import { ConfettiCannon } from "./ConfettiCannon";

interface ChapterListingItem {
  index: number;
  title: string;
  completed: boolean;
  isCurrent: boolean;
}

interface ChapterCelebrationOverlayProps {
  open: boolean;
  grade: MixedQuizGradeResult | null;
  courseId: string;
  chapterIndex: number;
  chapterTitle: string;
  totalChapters: number;
  chapterCompleted: boolean;
  hasNextSubtopic: boolean;
  xpEarned: number;
  chaptersListing: ChapterListingItem[];
  onGoToSavannahMap: () => void;
  onNextLesson?: () => void;
  onReviewFeedback: () => void;
}

const CONFETTI_SPOTS = [
  { left: "8%", top: "12%", color: "#FACC15", size: 12, delay: "0s" },
  { left: "18%", top: "24%", color: "#38BDF8", size: 10, delay: "0.2s" },
  { left: "30%", top: "9%", color: "#22C55E", size: 14, delay: "0.45s" },
  { left: "72%", top: "10%", color: "#F472B6", size: 11, delay: "0.15s" },
  { left: "84%", top: "22%", color: "#A78BFA", size: 13, delay: "0.35s" },
  { left: "90%", top: "38%", color: "#FACC15", size: 9, delay: "0.55s" },
  { left: "12%", top: "48%", color: "#34D399", size: 11, delay: "0.25s" },
  { left: "86%", top: "58%", color: "#60A5FA", size: 12, delay: "0.4s" },
];

export function ChapterCelebrationOverlay({
  open,
  grade,
  chapterIndex,
  chapterTitle,
  totalChapters,
  chapterCompleted,
  hasNextSubtopic,
  xpEarned,
  chaptersListing,
  onGoToSavannahMap,
  onNextLesson,
  onReviewFeedback,
}: ChapterCelebrationOverlayProps) {
  const theme = useThemeColors();
  const reducedMotion = usePrefersReducedMotion();
  const [soundEnabled, setSoundEnabled] = useState(true);
  const playedForOpenRef = useRef(false);

  useEffect(() => {
    setSoundEnabled(isCelebrationSoundEnabled());
  }, []);

  useEffect(() => {
    if (!open || !grade) {
      playedForOpenRef.current = false;
      return;
    }
    if (playedForOpenRef.current) return;
    playedForOpenRef.current = true;
    if (isCelebrationSoundEnabled()) {
      playCelebrationChime(chapterCompleted);
    }
  }, [open, grade, chapterCompleted]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    setCelebrationSoundEnabled(next);
    if (next) {
      playCelebrationChime(chapterCompleted);
    }
  };

  if (!open || !grade) return null;

  const nodeKey = savannahNodeForChapter(chapterIndex, Math.max(1, totalChapters));
  const nextChapter = chaptersListing.find((c) => c.index === chapterIndex + 1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Chapter Celebration"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 95,
        background:
          "radial-gradient(circle at 50% 28%, rgba(37, 99, 235, 0.34), rgba(6, 12, 26, 0.96) 70%)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        overflowY: "auto",
      }}
    >
      <style>{`
        @keyframes yuinx-float-3d {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-8px) scale(1.03); }
        }
        @keyframes yuinx-confetti-pop {
          0%, 100% { transform: translateY(0px) rotate(0deg); opacity: 0.95; }
          50% { transform: translateY(-14px) rotate(140deg); opacity: 0.55; }
        }
        @keyframes yuinx-halo-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* Ambient floating 3D confetti gems */}
      {!reducedMotion &&
        CONFETTI_SPOTS.map((spot, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            style={{
              position: "fixed",
              left: spot.left,
              top: spot.top,
              width: spot.size,
              height: spot.size,
              borderRadius: idx % 2 === 0 ? 4 : 99,
              background: spot.color,
              boxShadow: `0 0 18px ${spot.color}`,
              pointerEvents: "none",
              opacity: 0.72,
              animation: `yuinx-confetti-pop 3s ease-in-out ${spot.delay} infinite`,
            }}
          />
        ))}

      <ConfettiCannon active={open} intense={chapterCompleted} />

      <div
        style={{
          width: "100%",
          maxWidth: 640,
          borderRadius: 28,
          border: `1.5px solid ${theme.success}66`,
          background: `linear-gradient(180deg, ${theme.surface}, ${theme.bg})`,
          boxShadow: `0 28px 90px rgba(0, 0, 0, 0.65), 0 0 60px ${theme.primary}33`,
          padding: "28px 22px 24px",
          position: "relative",
          zIndex: 1,
          overflow: "hidden",
          textAlign: "center",
        }}
      >
        <button
          type="button"
          onClick={handleToggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? "Mute celebration sound" : "Enable celebration sound"}
          title={soundEnabled ? "Celebration sound on" : "Celebration sound off"}
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            width: 34,
            height: 34,
            borderRadius: 10,
            border: `1px solid ${theme.border}`,
            background: soundEnabled ? `${theme.primary}18` : theme.surfaceAlt,
            color: soundEnabled ? theme.primary : theme.textMuted,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            zIndex: 2,
          }}
        >
          {soundEnabled ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H2v6h4l5 4V5Z" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H2v6h4l5 4V5Z" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          )}
        </button>

        {/* Top Hero 3D Badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 14px",
            borderRadius: 999,
            background: `${theme.success}22`,
            border: `1px solid ${theme.success}66`,
            color: theme.success,
            fontSize: 11.5,
            fontWeight: 900,
            letterSpacing: 0.9,
            textTransform: "uppercase",
          }}
        >
          <QuestGlyph3D name="trophy" size={16} />
          <span>
            {chapterCompleted ? "Chapter Complete & Unlocked!" : "Quiz Passed!"}
          </span>
        </div>

        {/* 3D Orbital Celebration Centerpiece */}
        <div
          style={{
            marginTop: 18,
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            padding: "10px 0",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              width: 190,
              height: 190,
              borderRadius: "50%",
              border: `2px dashed ${theme.accent}44`,
              animation: "yuinx-halo-spin 22s linear infinite",
            }}
          />

          <div
            style={{
              animation: "yuinx-float-3d 3.2s ease-in-out infinite",
              ...iconTile3D("#FACC15", "#EA580C", 56, 18),
            }}
          >
            <QuestGlyph3D name="trophy" size={32} />
          </div>

          <div
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              animation: "yuinx-float-3d 2.8s ease-in-out 0.2s infinite",
            }}
          >
            <Mascot action="celebrating" size={96} />
            <div style={{ marginTop: -12 }}>
              <NodeArt name={nodeKey} size={78} state="passed" />
            </div>
          </div>

          <div
            style={{
              animation: "yuinx-float-3d 3.2s ease-in-out 0.4s infinite",
              ...iconTile3D("#34D399", "#059669", 56, 18),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <QuestGlyph3D name="gem" size={32} />
          </div>
        </div>

        <h2
          style={{
            margin: "12px 0 4px",
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: -0.6,
            color: theme.text,
          }}
        >
          {chapterCompleted
            ? `Savannah Node ${chapterIndex + 1} Conquered!`
            : "Awesome Mastery!"}
        </h2>
        <div
          style={{
            fontSize: 13.5,
            fontWeight: 600,
            color: theme.textSecondary,
            maxWidth: 460,
            margin: "0 auto",
            lineHeight: 1.5,
          }}
        >
          {chapterTitle} · {grade.summary}
        </div>

        {/* 3D Stat Cards */}
        <div
          style={{
            marginTop: 18,
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 10,
          }}
        >
          <div
            style={{
              borderRadius: 16,
              padding: "12px 10px",
              background: theme.surfaceAlt,
              border: `1px solid ${theme.success}44`,
            }}
          >
            <div style={{ fontSize: 10.5, fontWeight: 700, color: theme.textMuted }}>
              QUIZ SCORE
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: theme.success, marginTop: 2 }}>
              {grade.scorePct}%
            </div>
          </div>

          <div
            style={{
              borderRadius: 16,
              padding: "12px 10px",
              background: theme.surfaceAlt,
              border: "1px solid rgba(250, 204, 21, 0.35)",
            }}
          >
            <div style={{ fontSize: 10.5, fontWeight: 700, color: theme.textMuted }}>
              REWARD
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: "#FACC15", marginTop: 2 }}>
              +{xpEarned} XP
            </div>
          </div>

          <div
            style={{
              borderRadius: 16,
              padding: "12px 10px",
              background: theme.surfaceAlt,
              border: `1px solid ${theme.primary}44`,
            }}
          >
            <div style={{ fontSize: 10.5, fontWeight: 700, color: theme.textMuted }}>
              MARKS
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: theme.primary, marginTop: 2 }}>
              {grade.correctCount}/{grade.totalCount}
            </div>
          </div>
        </div>

        {/* Savannah Map Journey Chapter Listing */}
        {chaptersListing.length > 0 && (
          <div
            style={{
              marginTop: 18,
              borderRadius: 18,
              padding: "12px 14px",
              background: theme.surfaceAlt,
              border: `1px solid ${theme.border}`,
              textAlign: "left",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                  color: theme.primary,
                }}
              >
                Savannah Map Journey
              </span>
              {nextChapter && (
                <span style={{ fontSize: 11, fontWeight: 700, color: theme.success }}>
                  Next: Ch. {nextChapter.index + 1}
                </span>
              )}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 6,
                maxHeight: 150,
                overflowY: "auto",
              }}
            >
              {chaptersListing.map((ch) => {
                const isNext = ch.index === chapterIndex + 1;
                return (
                  <div
                    key={ch.index}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "7px 10px",
                      borderRadius: 12,
                      background: isNext
                        ? `${theme.primary}18`
                        : ch.completed
                          ? `${theme.success}12`
                          : theme.surface,
                      border: `1px solid ${
                        isNext
                          ? `${theme.primary}66`
                          : ch.completed
                            ? `${theme.success}44`
                            : theme.border
                      }`,
                    }}
                  >
                    <span
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 7,
                        background: ch.completed
                          ? theme.success
                          : isNext
                            ? theme.primary
                            : theme.border,
                        color: "#FFFFFF",
                        fontSize: 11,
                        fontWeight: 900,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {ch.completed ? "✓" : ch.index + 1}
                    </span>
                    <span
                      style={{
                        flex: 1,
                        fontSize: 12.5,
                        fontWeight: isNext || ch.isCurrent ? 700 : 500,
                        color: theme.text,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {ch.title}
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 800,
                        color: ch.completed
                          ? theme.success
                          : isNext
                            ? theme.primary
                            : theme.textMuted,
                      }}
                    >
                      {ch.completed
                        ? "Completed"
                        : isNext
                          ? "Pick on Map"
                          : ch.isCurrent
                            ? "Active"
                            : "Upcoming"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Primary & Secondary Actions */}
        <div
          style={{
            marginTop: 20,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <button
            type="button"
            onClick={onGoToSavannahMap}
            style={{
              width: "100%",
              padding: "14px 18px",
              borderRadius: 16,
              border: "none",
              background: `linear-gradient(135deg, ${theme.accent}, ${theme.primary})`,
              color: "#FFFFFF",
              fontSize: 14.5,
              fontWeight: 900,
              cursor: "pointer",
              boxShadow: `0 12px 28px ${theme.primary}55, inset 0 1px 0 rgba(255,255,255,0.35)`,
            }}
          >
            {nextChapter
              ? `Continue on Savannah Map · Pick Chapter ${nextChapter.index + 1} →`
              : "Go to Savannah Map · Pick Next Chapter →"}
          </button>

          <div style={{ display: "flex", gap: 10 }}>
            {hasNextSubtopic && onNextLesson && (
              <button
                type="button"
                onClick={onNextLesson}
                style={{
                  flex: 1,
                  padding: "11px 14px",
                  borderRadius: 14,
                  border: `1px solid ${theme.success}55`,
                  background: `${theme.success}18`,
                  color: theme.success,
                  fontSize: 12.5,
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Next Lesson in Chapter →
              </button>
            )}
            <button
              type="button"
              onClick={onReviewFeedback}
              style={{
                flex: 1,
                padding: "11px 14px",
                borderRadius: 14,
                border: `1px solid ${theme.border}`,
                background: theme.surfaceAlt,
                color: theme.textSecondary,
                fontSize: 12.5,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Review AI Feedback
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
