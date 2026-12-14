"use client";

import { useId } from "react";

interface EnergyScoreGaugeProps {
  score: number;
  max?: number;
  label?: string;
  trackColor?: string;
  progressColor?: string;
  valueColor?: string;
  mutedColor?: string;
}

const WIDTH = 220;
const HEIGHT = 122;
const CENTER_X = WIDTH / 2;
const CENTER_Y = 94;
const RADIUS = 78;
const START_ANGLE = 170;
const SWEEP = 200;

function polar(angle: number) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: CENTER_X + RADIUS * Math.cos(radians),
    y: CENTER_Y + RADIUS * Math.sin(radians),
  };
}

function arcPath(sweep: number) {
  const start = polar(START_ANGLE);
  const end = polar(START_ANGLE + Math.max(0.01, sweep));
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

export default function EnergyScoreGauge({
  score,
  max = 100,
  label = "Daily energy",
  trackColor = "#E1E4E8",
  progressColor = "#D8F1A0",
  valueColor = "#111827",
  mutedColor = "#6B7280",
}: EnergyScoreGaugeProps) {
  const reactId = useId();
  const hatchId = `energyHatch${reactId.replace(/[^a-zA-Z0-9]/g, "")}`;
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.max(0, Math.min(score, safeMax));
  const progressSweep = (clamped / safeMax) * SWEEP;

  return (
    <div
      role="img"
      aria-label={`${label} ${Math.round(clamped)} out of ${Math.round(safeMax)}`}
      style={{
        position: "relative",
        width: WIDTH,
        height: HEIGHT,
        maxWidth: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        width={WIDTH}
        height={HEIGHT}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        aria-hidden
        style={{ display: "block", maxWidth: "100%" }}
      >
        <defs>
          <pattern
            id={hatchId}
            width={7}
            height={7}
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              x1={0}
              y1={0}
              x2={0}
              y2={7}
              stroke={trackColor}
              strokeWidth={2}
            />
          </pattern>
        </defs>

        <path
          d={arcPath(SWEEP)}
          stroke={`url(#${hatchId})`}
          strokeWidth={12}
          fill="none"
          strokeLinecap="round"
        />
        {progressSweep > 0 ? (
          <path
            d={arcPath(progressSweep)}
            stroke={progressColor}
            strokeWidth={12}
            fill="none"
            strokeLinecap="round"
          />
        ) : null}
      </svg>

      <div
        style={{
          position: "absolute",
          top: 36,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <span
            style={{
              fontSize: 28,
              lineHeight: "33px",
              letterSpacing: -0.5,
              fontWeight: 700,
              color: valueColor,
            }}
          >
            {Math.round(clamped)}
          </span>
          <span
            style={{
              fontSize: 12,
              lineHeight: "24px",
              fontWeight: 500,
              color: mutedColor,
              marginBottom: 1,
            }}
          >
            /{Math.round(safeMax)}
          </span>
        </div>
          <span
            style={{
              marginTop: 1,
              fontSize: 11,
              fontWeight: 500,
              color: mutedColor,
            }}
          >
          {label}
        </span>
      </div>
    </div>
  );
}
