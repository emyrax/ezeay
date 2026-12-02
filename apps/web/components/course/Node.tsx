"use client";

import React, { forwardRef } from "react";
import {
  ArrowBeacon3D,
  Chest3D,
  NodeArt,
  Padlock3D,
  StarCluster3D,
  savannahLabel,
} from "./NodeArt";
import { useThemeColors } from "@/hooks/useTheme";
import { useResponsive } from "@/hooks/useResponsive";
import type {
  ChapterNodeState,
  SavannahNodeKey,
} from "@/lib/course/chapterProgress";

type NodeProps = {
  chapterIndex: number;
  chapterTitle: string;
  nodeKey: SavannahNodeKey;
  state: ChapterNodeState;
  passedCount: number;
  totalSubtopics: number;
  progressFraction: number;
  stars: 0 | 1 | 2 | 3;
  xpReward: number;
  isFinalBoss?: boolean;
  craftingPercent?: number | null;
  onSelect: () => void;
};

const MAX_PIPS = 6;

export const Node = forwardRef<HTMLButtonElement, NodeProps>(function Node(
  {
    chapterIndex,
    chapterTitle,
    nodeKey,
    state,
    passedCount,
    totalSubtopics,
    progressFraction,
    stars,
    xpReward,
    isFinalBoss = false,
    craftingPercent = null,
    onSelect,
  },
  ref,
) {
  const theme = useThemeColors();
  const { isWebWide } = useResponsive();
  const locked = state === "locked";
  const current = state === "current";
  const passed = state === "passed";
  const showTopProgressBar =
    current || (!locked && !passed && passedCount > 0 && totalSubtopics > 0);
  const pct = Math.round(Math.max(0, Math.min(1, progressFraction)) * 100);
  const landmarkName = savannahLabel(nodeKey);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        width: isWebWide ? 220 : 186,
        position: "relative",
        zIndex: 2,
      }}
    >
      {/* Top Progress Bar (Reference Image 1) on currently unlocked active node */}
      {showTopProgressBar && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 9px",
            borderRadius: 999,
            background: theme.surface,
            border: `1.5px solid ${theme.primary}66`,
            boxShadow: `0 8px 20px rgba(2,8,20,0.35), inset 0 1px 0 rgba(255,255,255,0.18)`,
            marginBottom: 4,
            minWidth: isWebWide ? 168 : 148,
          }}
        >
          <span
            style={{
              width: 22,
              height: 22,
              borderRadius: 7,
              background: "linear-gradient(145deg,#FDE68A,#D97706)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.5)",
            }}
          >
            <Chest3D size={14} />
          </span>

          <div
            style={{
              flex: 1,
              height: 8,
              borderRadius: 99,
              background: theme.surfaceAlt,
              overflow: "hidden",
              boxShadow: "inset 0 1px 2px rgba(0,0,0,0.3)",
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                borderRadius: 99,
                background: `linear-gradient(90deg,#FACC15,${theme.primary})`,
                transition: "width 240ms ease",
              }}
            />
          </div>

          <span
            style={{
              fontSize: 10.5,
              fontWeight: 800,
              color: theme.text,
              whiteSpace: "nowrap",
            }}
          >
            {passedCount}/{totalSubtopics || 1}
          </span>

          <span
            aria-hidden="true"
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              background: "#FACC15",
              color: "#1E293B",
              fontSize: 10,
              fontWeight: 900,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            !
          </span>
        </div>
      )}

      {/* Bouncing active indicator arrow (Reference Image 2 & 3) */}
      {current && (
        <div className="savannah-beacon" style={{ marginBottom: -4 }}>
          <ArrowBeacon3D size={22} />
        </div>
      )}

      {/* 3-Star mastery cluster above passed nodes (Reference Image 3 & 5) */}
      {passed && (
        <div style={{ marginBottom: -2 }}>
          <StarCluster3D stars={stars} size={17} />
        </div>
      )}

      <button
        ref={ref}
        type="button"
        onClick={onSelect}
        aria-disabled={locked}
        aria-label={`Chapter ${chapterIndex + 1}: ${chapterTitle} (${state})`}
        className="savannah-node-btn"
        style={{
          position: "relative",
          background: "transparent",
          border: "none",
          padding: "4px 8px 2px",
          cursor: locked ? "not-allowed" : "pointer",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          opacity: locked ? 0.72 : 1,
        }}
      >
        <div style={{ position: "relative" }}>
          <NodeArt
            name={nodeKey}
            size={isWebWide ? 92 : 82}
            state={state}
            isFinalBoss={isFinalBoss}
          />

          {/* Chapter number emblem at pedestal front */}
          <span
            style={{
              position: "absolute",
              bottom: 3,
              left: "50%",
              transform: "translateX(-50%)",
              minWidth: 24,
              height: 20,
              padding: "0 6px",
              borderRadius: 99,
              background: locked
                ? "#334155"
                : passed
                  ? theme.success
                  : current
                    ? "#F59E0B"
                    : theme.primary,
              color: "#FFFFFF",
              fontSize: 11,
              fontWeight: 800,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid rgba(255,255,255,0.85)",
              boxShadow: "0 3px 8px rgba(0,0,0,0.35)",
            }}
          >
            {passed ? "✓" : chapterIndex + 1}
          </span>

          {/* Padlock badge on locked nodes */}
          {locked && (
            <span
              style={{
                position: "absolute",
                top: 4,
                right: 2,
                width: 26,
                height: 26,
                borderRadius: 13,
                background: "rgba(15, 23, 42, 0.86)",
                border: "1px solid rgba(148,163,184,0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 10px rgba(0,0,0,0.35)",
              }}
            >
              <Padlock3D size={15} />
            </span>
          )}
        </div>
      </button>

      {/* Subtopic progress pips */}
      {totalSubtopics > 0 && !locked && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            marginTop: 2,
            marginBottom: 4,
          }}
        >
          {Array.from({ length: Math.min(totalSubtopics, MAX_PIPS) }).map(
            (_, pipIdx) => {
              const filled = pipIdx < passedCount;
              return (
                <span
                  key={pipIdx}
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: 4,
                    background: filled
                      ? theme.success
                      : current
                        ? `${theme.primary}55`
                        : theme.border,
                    border: filled ? "none" : `1px solid ${theme.border}`,
                  }}
                />
              );
            },
          )}
        </div>
      )}

      {/* Chapter Title + Status Pill */}
      <div
        style={{
          textAlign: "center",
          padding: "5px 10px",
          borderRadius: 12,
          background: current
            ? `${theme.primary}18`
            : passed
              ? `${theme.success}14`
              : "transparent",
          border: current ? `1px solid ${theme.primary}40` : "1px solid transparent",
          maxWidth: "100%",
        }}
      >
        <div
          style={{
            fontSize: isWebWide ? 13 : 12.5,
            fontWeight: 800,
            color: passed
              ? theme.success
              : locked
                ? theme.textMuted
                : theme.text,
            lineHeight: 1.25,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {chapterTitle}
        </div>
        <div
          style={{
            marginTop: 2,
            fontSize: 10.5,
            fontWeight: 700,
            color: passed
              ? theme.success
              : current
                ? theme.primary
                : theme.textMuted,
          }}
        >
          {craftingPercent !== null
            ? `Crafting ${craftingPercent}%…`
            : passed
              ? `+${xpReward} XP · Mastered`
              : current
                ? `${landmarkName} · Continue`
                : locked
                  ? `${landmarkName} · Locked`
                  : landmarkName}
        </div>
      </div>
    </div>
  );
});

export default Node;
