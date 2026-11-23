"use client";

import { useMemo } from "react";
import { useThemeColors } from "../../hooks/useTheme";
import { useUserStore } from "../../store/userStore";
import { DAILY_ACTIVITY_GOAL, type DayActivity } from "../../data/stats";

interface ContributionGraphProps {
  days: DayActivity[];
  loaded: boolean;
}

const CELL = 11;
const GAP = 3;
const WEEKS = 13;

function dayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export default function ContributionGraph({ days, loaded }: ContributionGraphProps) {
  const theme = useThemeColors();
  const profile = useUserStore((s) => s.profile);

  const firstName = profile?.displayName?.trim().split(/\s+/)[0] || "Scholar";

  const { weeks, activeDays, total } = useMemo(() => {
    const counts = new Map(days.map((d) => [d.date, d.count]));
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const end = new Date(today);
    end.setDate(end.getDate() + (6 - end.getDay()));
    const start = new Date(end);
    start.setDate(end.getDate() - (WEEKS * 7 - 1));

    const grid: { key: string; count: number; future: boolean }[][] = [];
    const cursor = new Date(start);
    let active = 0;
    let sum = 0;

    for (let w = 0; w < WEEKS; w += 1) {
      const week: { key: string; count: number; future: boolean }[] = [];
      for (let d = 0; d < 7; d += 1) {
        const key = dayKey(cursor);
        const future = cursor > end;
        const count = future ? 0 : counts.get(key) ?? 0;
        if (!future && count > 0) {
          active += 1;
          sum += count;
        }
        week.push({ key, count, future });
        cursor.setDate(cursor.getDate() + 1);
      }
      grid.push(week);
    }

    return { weeks: grid, activeDays: active, total: sum };
  }, [days]);

  const emptyColor = theme.surfaceAlt;
  const levelColors = ["#1E5FBF", "#2d8dfc", "#38BDF8", "#7DD3FC"];

  const colorFor = (count: number): string => {
    if (count <= 0) return emptyColor;
    const ratio = count / DAILY_ACTIVITY_GOAL;
    if (ratio >= 1) return levelColors[3];
    if (ratio >= 0.66) return levelColors[2];
    if (ratio >= 0.33) return levelColors[1];
    return levelColors[0];
  };

  const width = WEEKS * (CELL + GAP);
  const height = 7 * (CELL + GAP);

  return (
    <section
      style={{
        borderRadius: 24,
        border: `1px solid ${theme.border}`,
        background: theme.surface,
        padding: 18,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 14,
        }}
      >
        <div>
          <div style={{ fontSize: 18, fontWeight: 800, color: theme.text, letterSpacing: -0.4 }}>
            Hello, {firstName}
          </div>
          <div style={{ fontSize: 12, color: theme.textMuted, marginTop: 3 }}>
            {loaded
              ? total > 0
                ? `${total} actions across ${activeDays} active day${activeDays === 1 ? "" : "s"}`
                : "Ready for today's session?"
              : "Loading your activity…"}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "5px 9px",
            borderRadius: 99,
            background: theme.surfaceAlt,
            border: `1px solid ${theme.border}`,
            fontSize: 10,
            fontWeight: 700,
            color: theme.textMuted,
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: 99,
              background: theme.tabActive,
            }}
          />
          LAST {WEEKS} WEEKS
        </div>
      </div>

      <div style={{ overflowX: "auto", paddingBottom: 4 }}>
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Learning activity over the last 13 weeks"
          style={{ display: "block", minWidth: width }}
        >
          {weeks.map((week, wi) =>
            week.map((day, di) => (
              <rect
                key={day.key}
                x={wi * (CELL + GAP)}
                y={di * (CELL + GAP)}
                width={CELL}
                height={CELL}
                rx={2.6}
                fill={day.future ? "transparent" : colorFor(day.count)}
                stroke={day.future ? "transparent" : "rgba(148,163,184,0.12)"}
                strokeWidth={0.5}
              >
                <title>
                  {day.key}: {day.count} action{day.count === 1 ? "" : "s"}
                </title>
              </rect>
            )),
          )}
        </svg>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 6,
          marginTop: 10,
          fontSize: 10,
          color: theme.textMuted,
        }}
      >
        <span>Less</span>
        {[emptyColor, ...levelColors].map((color) => (
          <span
            key={color}
            style={{
              width: 10,
              height: 10,
              borderRadius: 3,
              background: color,
            }}
          />
        ))}
        <span>More</span>
      </div>
    </section>
  );
}
