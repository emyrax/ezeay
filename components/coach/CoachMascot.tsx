"use client";

import type { CoachMascotState } from "@/lib/core";
import type { CoachPalette } from "@/lib/core";

const SOURCES: Record<CoachMascotState, string> = {
  idle: "/mascot/mascot_friendly_salute.png",
  listening: "/mascot/mascot_relaxing_armchair_phone.png",
  thinking: "/mascot/mascot_looking_through_binoculars.png",
  responding: "/mascot/mascot_tablet_high_five.png",
};

export default function CoachMascot({
  state,
  palette,
  size = 220,
}: {
  state: CoachMascotState;
  palette: CoachPalette;
  size?: number;
}) {
  const source = SOURCES[state];

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <style>{`@keyframes yuinx-coach-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.035)}}`}</style>
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: size * 0.08,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${palette.glow} 0%, transparent 68%)`,
          filter: "blur(8px)",
        }}
      />
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: size * 0.16,
          borderRadius: "50%",
          border: `1px solid ${palette.haloBorder}`,
          background: palette.haloBg,
          boxShadow: `0 18px 50px ${palette.shadow}`,
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={source}
        alt="Yui"
        width={size * 0.82}
        height={size * 0.82}
        draggable={false}
        style={{
          position: "relative",
          width: size * 0.82,
          height: size * 0.82,
          objectFit: "contain",
          background: "#FFFFFF",
          padding: 6,
          borderRadius: "50%",
          animation:
            state === "idle"
              ? "yuinx-coach-breathe 4.8s ease-in-out infinite"
              : undefined,
        }}
      />
    </div>
  );
}
