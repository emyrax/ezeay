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
      }}
    >
      <div
        style={{
          width: `${percent}%`,
          height: "100%",
          borderRadius: 99,
          background: `linear-gradient(90deg,${filledColors[0]},${filledColors[1]})`,
          transition: "width 240ms ease",
        }}
      />
    </div>
  );
}
