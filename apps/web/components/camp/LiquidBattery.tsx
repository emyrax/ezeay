"use client";

import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";

interface LiquidBatteryProps {
  progress: number;
  tint?: string;
  color?: string;
  textColor?: string;
}

const WAVE_PATH =
  "M0 5 Q5.5 0 11 5 T22 5 T33 5 T44 5 V10 H0 Z";

export default function LiquidBattery({
  progress,
  tint = "#FDE8E8",
  color = "#F08A8A",
  textColor = "#7A3E3E",
}: LiquidBatteryProps) {
  const reduceMotion = usePrefersReducedMotion();
  const clamped = Math.max(0, Math.min(100, progress));
  const showWave = clamped > 6;

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-label="XP progress to next level"
      style={{
        width: 22,
        height: 34,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <span
        aria-hidden
        style={{
          width: 9,
          height: 3,
          borderTopLeftRadius: 2,
          borderTopRightRadius: 2,
          background: color,
        }}
      />
      <div
        style={{
          position: "relative",
          width: 22,
          height: 30,
          borderRadius: 6,
          border: `1.5px solid ${color}`,
          background: tint,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 1,
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              height: `${clamped}%`,
              borderRadius: 4,
              background: color,
              transition: reduceMotion
                ? "none"
                : "height 600ms cubic-bezier(0.33, 1, 0.68, 1)",
            }}
          >
            {showWave ? (
              <svg
                aria-hidden
                className={reduceMotion ? undefined : "liquid-wave"}
                width={44}
                height={10}
                viewBox="0 0 44 10"
                style={{ position: "absolute", top: 0, left: -11 }}
              >
                <path d={WAVE_PATH} fill="rgba(255,255,255,0.28)" />
              </svg>
            ) : null}
          </div>
        </div>
        <span
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 4,
            textAlign: "center",
            fontSize: 6,
            fontWeight: 800,
            letterSpacing: 0.4,
            color: textColor,
            lineHeight: 1,
          }}
        >
          XP
        </span>
      </div>
    </div>
  );
}
