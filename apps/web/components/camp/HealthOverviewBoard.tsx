"use client";

import NavIcon from "../app/NavIcon";

interface HealthOverviewBoardProps {
  energyScore: number;
  streak: number;
  canCheckIn: boolean;
  checkingIn: boolean;
  onCheckIn: () => void;
  xpPercent: number;
  levelLabel: string;
}

function MetricCard({
  icon,
  label,
  value,
  detail,
  tint,
  color,
  progress,
}: {
  icon: "heart" | "moon" | "bolt";
  label: string;
  value: string;
  detail: string;
  tint: string;
  color: string;
  progress?: number;
}) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        borderRadius: 16,
        background: tint,
        padding: "10px 10px 9px",
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <NavIcon name={icon} size={14} color={color} strokeWidth={2} />
        <span
          style={{
            fontSize: 9,
            fontWeight: 700,
            letterSpacing: 0.6,
            textTransform: "uppercase",
            color,
            opacity: 0.85,
          }}
        >
          {label}
        </span>
      </div>
      <div
        style={{
          fontSize: 17,
          fontWeight: 800,
          color: "#0F172A",
          letterSpacing: -0.4,
          lineHeight: 1.1,
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </div>
      {progress !== undefined ? (
        <div
          style={{
            height: 4,
            borderRadius: 99,
            background: "rgba(15,23,42,0.08)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${Math.max(0, Math.min(100, progress))}%`,
              height: "100%",
              borderRadius: 99,
              background: color,
            }}
          />
        </div>
      ) : (
        <span style={{ fontSize: 10, color: "#64748B", fontWeight: 500 }}>
          {detail}
        </span>
      )}
    </div>
  );
}

export default function HealthOverviewBoard({
  energyScore,
  streak,
  canCheckIn,
  checkingIn,
  onCheckIn,
  xpPercent,
  levelLabel,
}: HealthOverviewBoardProps) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, energyScore));
  const offset = circumference * (1 - clamped / 100);

  return (
    <div
      style={{
        borderRadius: 24,
        padding: 14,
        background: "linear-gradient(135deg,#FFFFFF 0%,#FBFDFF 55%,#F6FBF8 100%)",
        border: "1px solid rgba(255,255,255,0.9)",
        boxShadow: "0 12px 28px rgba(2,12,30,0.28)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          marginBottom: 10,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: 99,
                background: "#22C55E",
                boxShadow: "0 0 0 3px rgba(34,197,94,0.18)",
              }}
            />
            <span
              style={{
                fontSize: 9,
                fontWeight: 800,
                letterSpacing: 1,
                color: "#16A34A",
              }}
            >
              DAILY
            </span>
          </div>
          <div
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: "#0F172A",
              letterSpacing: -0.3,
              marginTop: 3,
            }}
          >
            Today&apos;s health
          </div>
        </div>

        <button
          type="button"
          onClick={onCheckIn}
          disabled={!canCheckIn || checkingIn}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            border: "none",
            borderRadius: 99,
            padding: "7px 11px",
            fontSize: 11,
            fontWeight: 700,
            cursor: canCheckIn && !checkingIn ? "pointer" : "default",
            background: canCheckIn
              ? "linear-gradient(135deg,#2563EB,#38BDF8)"
              : "#EEF2F7",
            color: canCheckIn ? "#FFFFFF" : "#64748B",
            opacity: checkingIn ? 0.7 : 1,
          }}
        >
          <NavIcon
            name="fire"
            size={13}
            color={canCheckIn ? "#FFFFFF" : "#F97316"}
            strokeWidth={2}
          />
          {checkingIn ? "…" : canCheckIn ? "Check in" : `${streak}d streak`}
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ position: "relative", width: 84, height: 84, flexShrink: 0 }}>
          <svg width={84} height={84} viewBox="0 0 84 84" aria-hidden>
            <circle
              cx={42}
              cy={42}
              r={radius}
              fill="none"
              stroke="#E6EDF5"
              strokeWidth={8}
            />
            <circle
              cx={42}
              cy={42}
              r={radius}
              fill="none"
              stroke="url(#energyGrad)"
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 42 42)"
            />
            <defs>
              <linearGradient id="energyGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#0EA5E9" />
              </linearGradient>
            </defs>
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontSize: 22,
                fontWeight: 800,
                color: "#0F172A",
                letterSpacing: -0.8,
                lineHeight: 1,
              }}
            >
              {clamped}
            </span>
            <span
              style={{
                fontSize: 8,
                fontWeight: 700,
                letterSpacing: 0.6,
                color: "#64748B",
                marginTop: 2,
              }}
            >
              ENERGY
            </span>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 6,
              marginBottom: 2,
            }}
          >
            <span
              style={{
                fontSize: 15,
                fontWeight: 800,
                color: "#0F172A",
                letterSpacing: -0.3,
              }}
            >
              {levelLabel}
            </span>
          </div>
          <div style={{ fontSize: 11, color: "#64748B", lineHeight: 1.45 }}>
            {clamped >= 70
              ? "You're charged up — a great day to learn."
              : clamped >= 30
                ? "Steady pace. A short session will lift your energy."
                : "Low energy. A quick check-in gets you moving."}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <MetricCard
          icon="heart"
          label="Heart"
          value="72"
          detail="bpm · resting"
          tint="#FEF2F2"
          color="#EF4444"
        />
        <MetricCard
          icon="moon"
          label="Sleep"
          value="7h 45m"
          detail="last night"
          tint="#F5F3FF"
          color="#8B5CF6"
        />
        <MetricCard
          icon="bolt"
          label="XP"
          value={`${xpPercent}%`}
          detail="to next level"
          tint="#FFFBEB"
          color="#F59E0B"
          progress={xpPercent}
        />
      </div>
    </div>
  );
}
