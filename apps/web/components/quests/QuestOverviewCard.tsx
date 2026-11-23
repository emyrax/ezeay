"use client";

import NavIcon, { type NavIconName } from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import ProgressBar from "./ProgressBar";

interface QuestOverviewCardProps {
  total: number;
  inProgress: number;
  completed: number;
  gems: number;
}

function Stat({
  icon,
  label,
  value,
  tint,
}: {
  icon: NavIconName;
  label: string;
  value: number;
  tint: string;
}) {
  const theme = useThemeColors();
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div
        style={{
          width: 28,
          height: 28,
          borderRadius: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: `${tint}18`,
          marginBottom: 8,
        }}
      >
        <NavIcon name={icon} size={15} color={tint} strokeWidth={2} />
      </div>
      <div style={{ fontSize: 24, fontWeight: 800, color: theme.text, lineHeight: 1.1 }}>
        {value}
      </div>
      <div style={{ fontSize: 11, fontWeight: 600, color: theme.textMuted, marginTop: 1 }}>
        {label}
      </div>
    </div>
  );
}

export default function QuestOverviewCard({
  total,
  inProgress,
  completed,
  gems,
}: QuestOverviewCardProps) {
  const theme = useThemeColors();
  const completion = total > 0 ? completed / total : 0;

  return (
    <div
      style={{
        width: "100%",
        borderRadius: 20,
        border: `1px solid ${theme.border}`,
        background: theme.surface,
        padding: 20,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: `${theme.accent}18`,
          }}
        >
          <NavIcon name="sparkles" size={18} color={theme.accent} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1, color: theme.textMuted }}>
            QUEST LOG
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: theme.text, marginTop: 2 }}>
            Your learning at a glance
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
        <Stat icon="layers" label="Quests" value={total} tint={theme.accent} />
        <Stat icon="play" label="In progress" value={inProgress} tint={theme.info} />
      </div>
      <div style={{ display: "flex", gap: 12 }}>
        <Stat icon="check" label="Completed" value={completed} tint={theme.success} />
        <Stat icon="gem" label="Gems" value={gems} tint="#F59E0B" />
      </div>

      <div style={{ marginTop: 14 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: 12, fontWeight: 600, color: theme.textSecondary }}>
            Completion
          </span>
          <span style={{ fontSize: 12, fontWeight: 800, color: theme.primary }}>
            {Math.round(completion * 100)}%
          </span>
        </div>
        <ProgressBar
          progress={completion}
          trackColor={theme.surfaceAlt}
          filledColors={[theme.accent, theme.primary]}
          height={6}
        />
      </div>
    </div>
  );
}
