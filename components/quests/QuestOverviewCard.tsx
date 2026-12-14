"use client";

import { useThemeColors } from "../../hooks/useTheme";
import QuestGlyph3D, { type QuestGlyphName } from "../quest/QuestGlyph3D";
import { cardDepth, glassSurface, iconTile3D } from "../quest/questVisuals";
import ProgressBar from "./ProgressBar";

interface QuestOverviewCardProps {
  total: number;
  inProgress: number;
  completed: number;
  gems: number;
}

function Stat({
  glyph,
  label,
  value,
  from,
  to,
}: {
  glyph: QuestGlyphName;
  label: string;
  value: number;
  from: string;
  to: string;
}) {
  const theme = useThemeColors();
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ ...iconTile3D(from, to, 34, 10), marginBottom: 9 }}>
        <QuestGlyph3D name={glyph} size={21} tone={[from, to]} />
      </div>
      <div
        style={{
          fontSize: 24,
          fontWeight: 800,
          color: theme.text,
          lineHeight: 1.1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: theme.textMuted,
          marginTop: 1,
        }}
      >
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
      className="quest-lift"
      style={{
        position: "relative",
        width: "100%",
        borderRadius: 20,
        border: `1px solid ${theme.border}`,
        padding: 20,
        overflow: "hidden",
        ...glassSurface(theme),
        ...cardDepth(theme),
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: -46,
          right: -34,
          width: 140,
          height: 140,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${theme.accent}2E 0%, transparent 68%)`,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div style={iconTile3D(theme.accent, theme.primary, 44, 14)}>
          <QuestGlyph3D name="spark" size={27} />
        </div>
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: 1,
              color: theme.textMuted,
            }}
          >
            QUEST LOG
          </div>
          <div
            style={{
              fontSize: 15,
              fontWeight: 700,
              color: theme.text,
              marginTop: 2,
            }}
          >
            Your learning at a glance
          </div>
        </div>
      </div>

      <div
        style={{
          position: "relative",
          display: "flex",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <Stat
          glyph="layers"
          label="Quests"
          value={total}
          from={theme.accent}
          to={theme.primary}
        />
        <Stat
          glyph="play"
          label="In progress"
          value={inProgress}
          from={theme.info}
          to="#1D4ED8"
        />
      </div>
      <div style={{ position: "relative", display: "flex", gap: 12 }}>
        <Stat
          glyph="badge"
          label="Completed"
          value={completed}
          from={theme.success}
          to="#15803D"
        />
        <Stat
          glyph="gem"
          label="Gems"
          value={gems}
          from="#FBBF24"
          to="#D97706"
        />
      </div>

      <div style={{ position: "relative", marginTop: 16 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <span
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: theme.textSecondary,
            }}
          >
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
          height={7}
        />
      </div>
    </div>
  );
}
