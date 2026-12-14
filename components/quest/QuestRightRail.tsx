"use client";

import { useState } from "react";
import NavIcon from "../app/NavIcon";
import QuestGlyph3D, { type QuestGlyphName } from "./QuestGlyph3D";
import QuestOverviewCard from "../quests/QuestOverviewCard";
import { useThemeColors } from "../../hooks/useTheme";
import { cardDepth, glassSurface, iconTile3D } from "./questVisuals";
import {
  mockQuestProfile,
  mockSpecialChallenges,
  mockStreakDays,
} from "./questData";

function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  const theme = useThemeColors();
  return (
    <div
      className="quest-lift"
      style={{
        borderRadius: 18,
        border: `1px solid ${theme.border}`,
        padding: 16,
        ...glassSurface(theme),
        ...cardDepth(theme),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function ProfileSummary() {
  const theme = useThemeColors();
  const p = mockQuestProfile;

  const stats: {
    glyph: QuestGlyphName;
    value: number;
    label: string;
    from: string;
    to: string;
  }[] = [
    { glyph: "fire", value: p.daysStreak, label: "Days Streak", from: "#FDBA74", to: "#EA580C" },
    { glyph: "target", value: p.goalsInMonth, label: "Goals in Month", from: "#F9A8D4", to: "#DB2777" },
    { glyph: "trophy", value: p.rankPlace, label: "2nd Place", from: "#FCD34D", to: "#D97706" },
  ];

  return (
    <Card>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 26,
            padding: 2,
            background: `linear-gradient(135deg,${theme.accent},${theme.primary})`,
            boxShadow: `0 8px 18px ${theme.primary}55, inset 0 1px 0 rgba(255,255,255,0.4)`,
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 24,
              background: theme.surfaceAlt,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "inset 0 2px 6px rgba(0,0,0,0.28)",
            }}
          >
            <NavIcon name="profile" size={24} color={theme.textMuted} />
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: theme.text }}>
            {p.name}
          </div>
          <div style={{ fontSize: 11, color: theme.textMuted, marginTop: 2 }}>
            {p.role}
          </div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              marginTop: 6,
              padding: "2px 8px",
              borderRadius: 9999,
              background: "#F59E0B18",
              color: "#F59E0B",
              fontSize: 10,
              fontWeight: 800,
              border: "1px solid #F59E0B33",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25)",
            }}
          >
            <NavIcon name="gem" size={11} color="#F59E0B" />
            {p.points} Points
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: 8,
          marginTop: 16,
          paddingTop: 14,
          borderTop: `1px solid ${theme.border}`,
        }}
      >
        {stats.map((s) => (
          <div key={s.label} style={{ flex: 1, minWidth: 0 }}>
            <div style={{ ...iconTile3D(s.from, s.to, 28, 9), marginBottom: 6 }}>
              <QuestGlyph3D name={s.glyph} size={17} tone={[s.from, s.to]} />
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: theme.text }}>
              {s.value}
            </div>
            <div style={{ fontSize: 9.5, color: theme.textMuted, marginTop: 1 }}>
              {s.label}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function WeeklyStreak() {
  const theme = useThemeColors();
  const [week, setWeek] = useState(4);

  return (
    <Card>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={iconTile3D("#FDBA74", "#EA580C", 28, 9)}>
            <QuestGlyph3D name="fire" size={17} tone={["#FDBA74", "#EA580C"]} />
          </div>
          <span style={{ fontSize: 13, fontWeight: 800, color: theme.text }}>
            Weekly Streak
          </span>
        </div>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            padding: "3px 8px",
            borderRadius: 8,
            border: `1px solid ${theme.border}`,
            background: theme.surfaceAlt,
            fontSize: 10.5,
            fontWeight: 700,
            color: theme.textSecondary,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
          }}
        >
          May 2025
          <NavIcon name="chevron-down" size={12} color={theme.textSecondary} />
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 10,
        }}
      >
        <span style={{ fontSize: 11, fontWeight: 700, color: theme.textSecondary }}>
          {week}/4 Weeks
        </span>
        <div style={{ display: "flex", gap: 4 }}>
          <button
            type="button"
            aria-label="Previous week"
            onClick={() => setWeek((w) => Math.max(1, w - 1))}
            style={navArrow(theme)}
          >
            <NavIcon name="chevron-left" size={13} color={theme.textSecondary} />
          </button>
          <button
            type="button"
            aria-label="Next week"
            onClick={() => setWeek((w) => Math.min(4, w + 1))}
            style={navArrow(theme)}
          >
            <NavIcon name="chevron-right" size={13} color={theme.textSecondary} />
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 4 }}>
        {mockStreakDays.map((day) => (
          <div
            key={day.label}
            style={{
              flex: 1,
              textAlign: "center",
              borderRadius: 10,
              padding: "6px 0",
              background: day.active
                ? `linear-gradient(180deg, ${theme.accent}, ${theme.primary})`
                : theme.surfaceAlt,
              boxShadow: day.active
                ? `0 6px 14px ${theme.primary}44, inset 0 1px 0 rgba(255,255,255,0.4)`
                : "inset 0 1px 2px rgba(0,0,0,0.18)",
            }}
          >
            <div
              style={{
                fontSize: 8.5,
                color: day.active ? "rgba(255,255,255,0.85)" : theme.textMuted,
                fontWeight: 600,
              }}
            >
              {day.label}
            </div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: day.active ? "#FFFFFF" : theme.text,
                marginTop: 2,
              }}
            >
              {day.date}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function navArrow(theme: ReturnType<typeof useThemeColors>): React.CSSProperties {
  return {
    width: 22,
    height: 22,
    borderRadius: 7,
    border: `1px solid ${theme.border}`,
    background: theme.surfaceAlt,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
  };
}

export function SpecialChallenges() {
  const theme = useThemeColors();
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(mockSpecialChallenges.filter((c) => c.selected).map((c) => c.id)),
  );

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const accents: [string, string][] = [
    ["#A78BFA", "#6D28D9"],
    ["#7DD3FC", "#0284C7"],
    ["#F9A8D4", "#DB2777"],
    ["#FCD34D", "#D97706"],
  ];
  const glyphs: QuestGlyphName[] = ["badge", "compass", "bolt", "trophy"];

  return (
    <Card>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 800, color: theme.text }}>
          Special Challenges
        </span>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            fontSize: 10.5,
            fontWeight: 700,
            color: theme.textSecondary,
            cursor: "pointer",
          }}
        >
          Show More
          <NavIcon name="chevron-right" size={12} color={theme.textSecondary} />
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {mockSpecialChallenges.map((item, index) => {
          const isOn = selected.has(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggle(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: 8,
                borderRadius: 12,
                border: `1px solid ${isOn ? theme.primary : theme.border}`,
                background: isOn
                  ? `linear-gradient(180deg, ${theme.primary}16, ${theme.primary}08)`
                  : theme.surface,
                boxShadow: isOn
                  ? `0 8px 18px -12px ${theme.primary}99, inset 0 1px 0 rgba(255,255,255,0.08)`
                  : "inset 0 1px 0 rgba(255,255,255,0.04)",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <div style={iconTile3D(accents[index % 4][0], accents[index % 4][1], 34, 10)}>
                <QuestGlyph3D
                  name={glyphs[index % 4]}
                  size={20}
                  tone={accents[index % 4]}
                />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: theme.text,
                  }}
                >
                  {item.title}
                </div>
                <div style={{ fontSize: 9.5, color: theme.textMuted }}>
                  {item.author}
                </div>
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 800,
                    color: theme.textSecondary,
                    marginTop: 1,
                  }}
                >
                  ${item.price}
                </div>
              </div>
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  border: `1.5px solid ${isOn ? theme.primary : theme.border}`,
                  background: isOn ? theme.primary : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  boxShadow: isOn ? `0 4px 10px ${theme.primary}66` : "none",
                }}
              >
                {isOn ? <NavIcon name="check" size={11} color="#FFFFFF" /> : null}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        style={{
          marginTop: 14,
          width: "100%",
          padding: "11px 14px",
          borderRadius: 12,
          border: "none",
          background: `linear-gradient(180deg, ${theme.accent}, ${theme.primary})`,
          color: "#FFFFFF",
          fontSize: 12.5,
          fontWeight: 800,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          boxShadow: `0 10px 22px ${theme.primary}44, inset 0 1px 0 rgba(255,255,255,0.35)`,
        }}
      >
        <NavIcon name="book" size={14} color="#FFFFFF" />
        Save Courses
      </button>
    </Card>
  );
}

export default function QuestRightRail({
  inProgress,
  completed,
  total,
  gems,
}: {
  inProgress: number;
  completed: number;
  total: number;
  gems: number;
}) {
  return (
    <div
      className="quest-pane"
      style={{
        height: "100%",
        minHeight: 0,
        overflowY: "auto",
        padding: "4px 6px 8px 2px",
        display: "flex",
        flexDirection: "column",
        gap: 14,
      }}
    >
      <ProfileSummary />
      <WeeklyStreak />
      <QuestOverviewCard
        total={total}
        inProgress={inProgress}
        completed={completed}
        gems={gems}
      />
      <SpecialChallenges />
    </div>
  );
}
