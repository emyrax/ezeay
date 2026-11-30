"use client";

import { useThemeColors } from "../../hooks/useTheme";

interface HatchedProgressBarProps {
  progress: number;
  height?: number;
}

export default function HatchedProgressBar({
  progress,
  height = 10,
}: HatchedProgressBarProps) {
  const theme = useThemeColors();
  const pct = Math.max(0, Math.min(100, progress));

  return (
    <div style={{ position: "relative", width: "100%", height: height + 6 }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          height,
          top: 3,
          borderRadius: 9999,
          overflow: "hidden",
          background: theme.surfaceAlt,
          backgroundImage: `repeating-linear-gradient(-45deg, ${theme.border} 0 4px, transparent 4px 8px)`,
          boxShadow:
            "inset 0 1px 2px rgba(0,0,0,0.28), inset 0 -1px 0 rgba(255,255,255,0.08)",
        }}
      >
        <div
          style={{
            width: `${pct}%`,
            height: "100%",
            borderRadius: 9999,
            background: theme.primary,
            backgroundImage: `linear-gradient(180deg, rgba(255,255,255,0.45), rgba(255,255,255,0) 55%), repeating-linear-gradient(-45deg, ${theme.accent} 0 3px, ${theme.primary} 3px 6px)`,
            boxShadow:
              pct > 0
                ? `0 0 10px ${theme.primary}66, inset 0 1px 0 rgba(255,255,255,0.35)`
                : "inset 0 1px 0 rgba(255,255,255,0.35)",
            transition: "width 240ms ease",
          }}
        />
      </div>
      <span
        style={{
          position: "absolute",
          top: -2,
          left: `clamp(0px, calc(${pct}% - 20px), calc(100% - 40px))`,
          boxSizing: "border-box",
          minWidth: 40,
          textAlign: "center",
          padding: "2px 6px",
          borderRadius: 9999,
          background: theme.surface,
          border: `1px solid ${theme.border}`,
          color: theme.text,
          fontSize: 9.5,
          fontWeight: 800,
          lineHeight: 1.2,
          boxShadow: "0 2px 6px rgba(0,0,0,0.22)",
        }}
      >
        {Math.round(pct)}%
      </span>
    </div>
  );
}
