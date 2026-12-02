"use client";

import React, { useEffect } from "react";
import type { ChapterProductionJob, ProductionStage } from "@yuinx/core";
import NavIcon from "@/components/app/NavIcon";
import Mascot from "@/components/onboarding/Mascot";
import { NodeArt } from "@/components/course/NodeArt";
import QuestGlyph3D, { type QuestGlyphName } from "@/components/quest/QuestGlyph3D";
import {
  cardDepth,
  glassSurface,
  iconTile3D,
} from "@/components/quest/questVisuals";
import { useThemeColors } from "@/hooks/useTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { savannahNodeForChapter } from "@/lib/course/chapterProgress";

interface ProductionStep {
  id: ProductionStage;
  title: string;
  subtitle: string;
  glyph: QuestGlyphName;
  tone: [string, string];
}

const PRODUCTION_STEPS: ProductionStep[] = [
  {
    id: "checking",
    title: "Chapter Blueprint",
    subtitle: "Inspecting topics & learning path",
    glyph: "compass",
    tone: ["#7DD3FC", "#0284C7"],
  },
  {
    id: "slides",
    title: "Slides & Visuals",
    subtitle: "Crafting diagrams, equations & text",
    glyph: "layers",
    tone: ["#60A5FA", "#2563EB"],
  },
  {
    id: "audio",
    title: "Voice & Audio",
    subtitle: "Recording AI narration clips",
    glyph: "spark",
    tone: ["#FDBA74", "#EA580C"],
  },
  {
    id: "finalizing",
    title: "Checkpoints & Polish",
    subtitle: "Assembling quizzes & rewards",
    glyph: "trophy",
    tone: ["#FCD34D", "#D97706"],
  },
];

const STAGE_RANK: Record<ProductionStage, number> = {
  checking: 0,
  slides: 1,
  audio: 2,
  finalizing: 3,
  ready: 4,
  error: -1,
};

interface ChapterProductionModalProps {
  job: ChapterProductionJob | null;
  totalChapters: number;
  open: boolean;
  onMinimize: () => void;
  onOpenChapter: (chapterIndex: number) => void;
  onRetry: () => void;
  onClose: () => void;
}

export default function ChapterProductionModal({
  job,
  totalChapters,
  open,
  onMinimize,
  onOpenChapter,
  onRetry,
  onClose,
}: ChapterProductionModalProps) {
  const theme = useThemeColors();
  const { width } = useResponsive();
  const isPhone = width < 768;

  useEffect(() => {
    if (!open || !job || job.stage !== "ready") return;
    const timer = window.setTimeout(() => {
      onOpenChapter(job.chapterIndex);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [open, job, onOpenChapter]);

  if (!open || !job) return null;

  const nodeKey = savannahNodeForChapter(job.chapterIndex, totalChapters);
  const currentRank = STAGE_RANK[job.stage];
  const isError = job.stage === "error";
  const isReady = job.stage === "ready";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="chapter-production-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        background: "rgba(4, 10, 24, 0.76)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: isPhone ? "flex-end" : "center",
        justifyContent: "center",
        padding: isPhone ? 0 : 20,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: isPhone ? "100%" : 580,
          maxHeight: "90vh",
          overflowY: "auto",
          borderRadius: isPhone ? "28px 28px 0 0" : 28,
          border: `1px solid ${theme.border}`,
          padding: isPhone ? "18px 18px 26px" : "24px 26px 26px",
          position: "relative",
          ...glassSurface(theme),
          ...cardDepth(theme),
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 10px",
              borderRadius: 999,
              background: isError
                ? `${theme.danger}22`
                : isReady
                  ? `${theme.success}22`
                  : `${theme.primary}20`,
              color: isError
                ? theme.danger
                : isReady
                  ? theme.success
                  : theme.primary,
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 0.5,
              textTransform: "uppercase",
            }}
          >
            {isError
              ? "Production Paused"
              : isReady
                ? "Production Complete"
                : "Crafting Chapter"}
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {!isError && !isReady && (
              <button
                type="button"
                onClick={onMinimize}
                style={{
                  padding: "6px 11px",
                  borderRadius: 10,
                  border: `1px solid ${theme.border}`,
                  background: theme.surfaceAlt,
                  color: theme.textSecondary,
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Minimize
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close production view"
              style={{
                width: 30,
                height: 30,
                borderRadius: 10,
                border: `1px solid ${theme.border}`,
                background: theme.surfaceAlt,
                color: theme.textSecondary,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <NavIcon name="close" size={15} />
            </button>
          </div>
        </div>

        {/* 3D Orbital Hero Stage */}
        <div
          style={{
            marginTop: 14,
            padding: "18px 16px",
            borderRadius: 22,
            background: `radial-gradient(circle at 50% 45%, ${theme.primary}24 0%, ${theme.surfaceAlt} 72%)`,
            border: `1px solid ${theme.border}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: isPhone ? 12 : 20,
              position: "relative",
            }}
          >
            <div
              className={!isReady && !isError ? "savannah-beacon" : undefined}
              style={{ ...iconTile3D("#60A5FA", "#2563EB", 42, 13) }}
            >
              <QuestGlyph3D name="layers" size={24} />
            </div>

            <div style={{ position: "relative" }}>
              <NodeArt
                name={nodeKey}
                size={isPhone ? 84 : 96}
                state={isReady ? "passed" : "current"}
              />
            </div>

            <div
              className={!isReady && !isError ? "savannah-beacon" : undefined}
              style={{ ...iconTile3D("#FDBA74", "#EA580C", 42, 13) }}
            >
              <QuestGlyph3D name="spark" size={24} />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              marginTop: 8,
            }}
          >
            <Mascot
              action={isReady ? "celebrating" : "emitting_energy"}
              size={48}
            />
            <div style={{ textAlign: "left" }}>
              <h2
                id="chapter-production-title"
                style={{
                  margin: 0,
                  fontSize: isPhone ? 17 : 19,
                  fontWeight: 800,
                  color: theme.text,
                }}
              >
                {job.chapterTitle}
              </h2>
              <div
                style={{
                  marginTop: 2,
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: isError ? theme.danger : theme.textSecondary,
                }}
              >
                {job.statusLabel} · {job.detailLabel}
              </div>
            </div>
          </div>

          {/* Progress Track */}
          <div style={{ width: "100%", marginTop: 14 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 11.5,
                fontWeight: 800,
                color: theme.text,
                marginBottom: 6,
              }}
            >
              <span>
                {job.completedUnits}/{job.totalUnits} lessons crafted
              </span>
              <span>{job.progressPercent}%</span>
            </div>
            <div
              style={{
                height: 10,
                borderRadius: 99,
                background: theme.surface,
                border: `1px solid ${theme.border}`,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${job.progressPercent}%`,
                  height: "100%",
                  borderRadius: 99,
                  background: isError
                    ? theme.danger
                    : isReady
                      ? theme.success
                      : `linear-gradient(90deg,#FACC15,${theme.primary})`,
                  transition: "width 280ms ease",
                }}
              />
            </div>
          </div>
        </div>

        {/* 4-Stage 3D Production Pipeline */}
        <div
          style={{
            marginTop: 14,
            display: "grid",
            gridTemplateColumns: isPhone ? "1fr" : "1fr 1fr",
            gap: 10,
          }}
        >
          {PRODUCTION_STEPS.map((step, idx) => {
            const done = isReady || currentRank > idx;
            const active = !isError && !isReady && currentRank === idx;
            return (
              <div
                key={step.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: 14,
                  background: active
                    ? `${theme.primary}14`
                    : done
                      ? `${theme.success}12`
                      : theme.surfaceAlt,
                  border: `1px solid ${
                    active
                      ? `${theme.primary}55`
                      : done
                        ? `${theme.success}44`
                        : theme.border
                  }`,
                  opacity: !active && !done && !isError ? 0.65 : 1,
                }}
              >
                <div style={iconTile3D(step.tone[0], step.tone[1], 36, 10)}>
                  <QuestGlyph3D name={step.glyph} size={20} tone={step.tone} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 12.5,
                      fontWeight: 800,
                      color: theme.text,
                    }}
                  >
                    {step.title}
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: theme.textMuted,
                      marginTop: 1,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {step.subtitle}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: done
                      ? theme.success
                      : active
                        ? theme.primary
                        : theme.textMuted,
                  }}
                >
                  {done ? "✓" : active ? "•••" : "○"}
                </span>
              </div>
            );
          })}
        </div>

        {/* Live Subtopic Chips */}
        {job.subtopics.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <div
              style={{
                fontSize: 11.5,
                fontWeight: 800,
                color: theme.textMuted,
                marginBottom: 8,
                textTransform: "uppercase",
                letterSpacing: 0.6,
              }}
            >
              Lessons in this chapter
            </div>
            <div style={{ display: "grid", gap: 6, maxHeight: 150, overflowY: "auto" }}>
              {job.subtopics.map((sub) => {
                const statusText =
                  sub.status === "ready"
                    ? "Ready ✓"
                    : sub.status === "generating_audio"
                      ? "Recording audio…"
                      : sub.status === "generating_slides"
                        ? "Crafting slides…"
                        : sub.status === "checking"
                          ? "Checking…"
                          : sub.status === "error"
                            ? "Failed"
                            : "Queued";
                return (
                  <div
                    key={sub.index}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      padding: "7px 11px",
                      borderRadius: 11,
                      background: theme.surfaceAlt,
                      border: `1px solid ${theme.border}`,
                      fontSize: 12,
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 700,
                        color: theme.text,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {sub.index + 1}. {sub.title}
                    </span>
                    <span
                      style={{
                        fontWeight: 800,
                        fontSize: 11,
                        whiteSpace: "nowrap",
                        color:
                          sub.status === "ready"
                            ? theme.success
                            : sub.status === "error"
                              ? theme.danger
                              : sub.status === "pending"
                                ? theme.textMuted
                                : theme.primary,
                      }}
                    >
                      {statusText}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {job.audioWarning && (
          <div
            style={{
              marginTop: 12,
              padding: "8px 12px",
              borderRadius: 12,
              background: "#F59E0B18",
              border: "1px solid #F59E0B44",
              fontSize: 11.5,
              color: theme.textSecondary,
            }}
          >
            {job.audioWarning}
          </div>
        )}

        {/* Actions */}
        <div style={{ marginTop: 16, display: "flex", gap: 10 }}>
          {isError ? (
            <>
              <button
                type="button"
                onClick={onRetry}
                style={{
                  flex: 1,
                  padding: "12px 16px",
                  borderRadius: 14,
                  border: "none",
                  background: theme.primary,
                  color: "#FFFFFF",
                  fontSize: 14,
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Retry Crafting
              </button>
              <button
                type="button"
                onClick={() => onOpenChapter(job.chapterIndex)}
                style={{
                  padding: "12px 14px",
                  borderRadius: 14,
                  border: `1px solid ${theme.border}`,
                  background: theme.surfaceAlt,
                  color: theme.text,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Open Chapter
              </button>
            </>
          ) : isReady ? (
            <button
              type="button"
              onClick={() => onOpenChapter(job.chapterIndex)}
              style={{
                flex: 1,
                padding: "13px 16px",
                borderRadius: 14,
                border: "none",
                background: `linear-gradient(135deg,#22C55E,${theme.primary})`,
                color: "#FFFFFF",
                fontSize: 14.5,
                fontWeight: 800,
                cursor: "pointer",
              }}
            >
              Enter Chapter Now →
            </button>
          ) : (
            <>
              {job.firstLessonReady && (
                <button
                  type="button"
                  onClick={() => {
                    onMinimize();
                    onOpenChapter(job.chapterIndex);
                  }}
                  style={{
                    flex: 1,
                    padding: "12px 16px",
                    borderRadius: 14,
                    border: "none",
                    background: `linear-gradient(135deg,#22C55E,${theme.primary})`,
                    color: "#FFFFFF",
                    fontSize: 13.5,
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  Start Lesson 1 Now →
                </button>
              )}
              <button
                type="button"
                onClick={onMinimize}
                style={{
                  flex: job.firstLessonReady ? undefined : 1,
                  padding: "12px 16px",
                  borderRadius: 14,
                  border: `1px solid ${theme.border}`,
                  background: theme.surfaceAlt,
                  color: theme.text,
                  fontSize: 13.5,
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                {job.firstLessonReady ? "Background" : "Craft in Background"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function ChapterProductionPill({
  job,
  onRestore,
  onDismiss,
}: {
  job: ChapterProductionJob;
  onRestore: () => void;
  onDismiss: () => void;
}) {
  const theme = useThemeColors();
  const isReady = job.stage === "ready";
  const isError = job.stage === "error";

  return (
    <div
      style={{
        position: "fixed",
        right: 18,
        bottom: 92,
        zIndex: 75,
        width: 320,
        maxWidth: "calc(100vw - 32px)",
        borderRadius: 18,
        border: `1px solid ${
          isReady ? `${theme.success}66` : isError ? `${theme.danger}66` : `${theme.primary}66`
        }`,
        padding: 11,
        display: "flex",
        alignItems: "center",
        gap: 10,
        ...glassSurface(theme),
        ...cardDepth(theme),
      }}
    >
      <button
        type="button"
        onClick={onRestore}
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          alignItems: "center",
          gap: 10,
          border: "none",
          background: "transparent",
          padding: 0,
          textAlign: "left",
          cursor: "pointer",
        }}
      >
        <div
          style={iconTile3D(
            isReady ? "#4ADE80" : isError ? "#FB7185" : "#60A5FA",
            isReady ? "#16A34A" : isError ? "#E11D48" : "#2563EB",
            38,
            11,
          )}
        >
          <QuestGlyph3D
            name={isReady ? "trophy" : isError ? "bolt" : "spark"}
            size={21}
          />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: 0.6,
              color: isReady
                ? theme.success
                : isError
                  ? theme.danger
                  : theme.primary,
              textTransform: "uppercase",
            }}
          >
            {isReady
              ? "Chapter Ready · Tap to Open"
              : isError
                ? "Crafting Failed · Retry"
                : `Crafting ${job.progressPercent}%`}
          </div>
          <div
            style={{
              fontSize: 12.5,
              fontWeight: 800,
              color: theme.text,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {job.chapterTitle}
          </div>
          <div
            style={{
              fontSize: 11,
              color: theme.textMuted,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {job.statusLabel}
          </div>
        </div>
      </button>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss crafting indicator"
        style={{
          width: 24,
          height: 24,
          borderRadius: 8,
          border: `1px solid ${theme.border}`,
          background: theme.surfaceAlt,
          color: theme.textMuted,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          flexShrink: 0,
        }}
      >
        <NavIcon name="close" size={13} />
      </button>
    </div>
  );
}
