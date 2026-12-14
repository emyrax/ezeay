"use client";

import NavIcon from "../app/NavIcon";
import EnergyScoreGauge from "./EnergyScoreGauge";
import LiquidBattery from "./LiquidBattery";
import MetricCard from "./MetricCard";

interface HealthOverviewBoardProps {
  score: number;
  progress: number;
  heart?: string;
  sleep?: string;
  stress?: string;
  onCheckIn?: () => void;
  checkedInToday?: boolean;
  streak?: number;
  compact?: boolean;
  accentColor?: string;
}

export default function HealthOverviewBoard({
  score,
  progress,
  heart = "72 bpm",
  sleep = "7h 45m",
  stress = "28 low",
  onCheckIn,
  checkedInToday = false,
  streak = 0,
  compact = false,
  accentColor = "#2563EB",
}: HealthOverviewBoardProps) {
  return (
    <div
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: 24,
        border: "1px solid rgba(255,255,255,0.9)",
        background:
          "linear-gradient(135deg,#FFFFFF 0%,#FBFDFF 55%,#F7FBF8 100%)",
        boxShadow: "0 12px 26px rgba(40,52,74,0.12)",
        padding: compact ? "12px 14px" : "14px 16px",
      }}
    >
      <div
        aria-hidden
        style={{
          position: "absolute",
          top: -70,
          right: -50,
          width: 160,
          height: 160,
          borderRadius: "50%",
          background: "rgba(139,126,248,0.10)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span
              aria-hidden
              style={{
                width: 5,
                height: 5,
                borderRadius: 3,
                background: "#5BB98C",
              }}
            />
            <span
              style={{
                fontSize: 8,
                fontWeight: 600,
                letterSpacing: 0.9,
                color: "#6B7280",
              }}
            >
              DAILY
            </span>
          </div>
          <div
            style={{
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: -0.25,
              color: "#111827",
              marginTop: 2,
            }}
          >
            Today&apos;s health
          </div>
        </div>

        {onCheckIn ? (
          <button
            type="button"
            onClick={onCheckIn}
            aria-label={
              checkedInToday
                ? "Daily check-in complete"
                : "Open daily check-in"
            }
            style={{
              position: "relative",
              width: 32,
              height: 32,
              borderRadius: 16,
              border: "none",
              padding: 0,
              cursor: "pointer",
              background: "linear-gradient(135deg,#FFFFFF,#DCEBFF)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#0A1730",
              flexShrink: 0,
            }}
          >
            <NavIcon
              name={checkedInToday ? "check-circle" : "calendar"}
              size={16}
              color="#0A1730"
            />
            {streak > 1 ? (
              <span
                style={{
                  position: "absolute",
                  top: -4,
                  right: -4,
                  minWidth: 16,
                  height: 16,
                  padding: "0 3px",
                  borderRadius: 9,
                  background: accentColor,
                  color: "#FFFFFF",
                  fontSize: 9,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  lineHeight: 1,
                }}
              >
                {streak}
              </span>
            ) : null}
          </button>
        ) : null}
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          justifyContent: "center",
          marginTop: 2,
        }}
      >
        <EnergyScoreGauge score={score} />
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          gap: 7,
          marginTop: 6,
        }}
      >
        <MetricCard
          label="Heart rate"
          value={heart}
          icon="heart"
          tint="#FDE8E8"
          iconColor="#F08A8A"
          visual={<LiquidBattery progress={progress} />}
        />
        <MetricCard
          label="Sleep"
          value={sleep}
          icon="moon"
          tint="#EAE6FA"
          iconColor="#8B7EF8"
        />
        <MetricCard
          label="Stress"
          value={stress}
          icon="activity"
          tint="#E3F6EC"
          iconColor="#5BB98C"
        />
      </div>
    </div>
  );
}
