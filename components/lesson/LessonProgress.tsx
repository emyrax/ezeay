"use client";

import React from "react";
import { useThemeColors } from "@/hooks/useTheme";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type LessonProgressProps = {
  index: number;
  total: number;
  preset?: string;
};

export const LessonProgress = ({ index, total }: LessonProgressProps) => {
  const theme = useThemeColors();
  const reducedMotion = usePrefersReducedMotion();
  const safeTotal = Math.max(1, total);
  const clampedIndex = Math.max(0, Math.min(safeTotal - 1, index));
  const percent = ((clampedIndex + 1) / safeTotal) * 100;

  return (
    <div style={{ marginTop: 8 }}>
      <div
        role="progressbar"
        aria-label="Lesson progress"
        aria-valuemin={1}
        aria-valuemax={safeTotal}
        aria-valuenow={clampedIndex + 1}
        style={{
          width: "100%",
          height: 8,
          background: theme.surfaceAlt,
          border: `1px solid ${theme.border}`,
          borderRadius: 999,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${percent}%`,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${theme.primary}, ${theme.success})`,
            transition: reducedMotion ? "none" : "width 280ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </div>

      {safeTotal <= 12 && (
        <div
          aria-hidden="true"
          style={{
            display: "flex",
            justifyContent: "center",
            gap: 6,
            marginTop: 10,
          }}
        >
          {Array.from({ length: safeTotal }, (_, pipIdx) => {
            const isCurrent = pipIdx === clampedIndex;
            const isDone = pipIdx < clampedIndex;
            return (
              <span
                key={pipIdx}
                style={{
                  width: isCurrent ? 18 : 7,
                  height: 7,
                  borderRadius: 999,
                  background: isCurrent
                    ? theme.primary
                    : isDone
                      ? theme.success
                      : theme.border,
                  transition: reducedMotion ? "none" : "all 220ms ease",
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};