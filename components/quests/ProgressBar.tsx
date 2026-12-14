"use client";

interface ProgressBarProps {
  progress: number;
  trackColor?: string;
  filledColors?: [string, string];
  height?: number;
}

export default function ProgressBar({
  progress,
  trackColor = "rgba(148,163,184,0.22)",
  filledColors = ["#38BDF8", "#2563EB"],
  height = 6,
}: ProgressBarProps) {
  const percent = Math.max(0, Math.min(100, progress * 100));

  return (
    <div
      style={{
        width: "100%",
        height,
        borderRadius: 99,
        background: trackColor,
        overflow: "hidden",
        boxShadow:
          "inset 0 1px 2px rgba(0,0,0,0.28), inset 0 -1px 0 rgba(255,255,255,0.08)",
      }}
    >
      <div
        style={{
          width: `${percent}%`,
          height: "100%",
          borderRadius: 99,
          background: `linear-gradient(90deg,${filledColors[0]},${filledColors[1]})`,
          backgroundImage: `linear-gradient(180deg, rgba(255,255,255,0.42), rgba(255,255,255,0) 60%), linear-gradient(90deg,${filledColors[0]},${filledColors[1]})`,
          boxShadow:
            percent > 0
              ? `0 0 8px ${filledColors[1]}55, inset 0 1px 0 rgba(255,255,255,0.4)`
              : "inset 0 1px 0 rgba(255,255,255,0.4)",
          transition: "width 240ms ease",
        }}
      />
    </div>
  );
}
