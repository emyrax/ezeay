"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DAILY_ACTIVITY_GOAL,
  buildMonthGrid,
  buildYearActivity,
  getDayDetail,
  shiftMonth,
} from "@yuinx/core";
import NavIcon from "../app/NavIcon";
import ActivityDayDetail from "./ActivityDayDetail";
import ActivityMonthGrid from "./ActivityMonthGrid";
import ActivityYearGrid from "./ActivityYearGrid";
import { ACTIVITY_LEVEL_COLORS } from "./activityColors";
import { useThemeColors } from "../../hooks/useTheme";
import type { ThemeColors } from "../../constants/themes";
import type { DayActivity } from "../../data/stats";

interface ContributionGraphProps {
  days: DayActivity[];
  loaded: boolean;
  themeOverride?: ThemeColors;
  title?: string;
  subtitle?: string;
  initialRange?: Range;
}

type Range = "month" | "year";

interface Cursor {
  year: number;
  month: number;
}

export default function ContributionGraph({
  days,
  loaded,
  themeOverride,
  title = "Activity",
  subtitle,
  initialRange = "month",
}: ContributionGraphProps) {
  const defaultTheme = useThemeColors();
  const theme = themeOverride ?? defaultTheme;
  const [range, setRange] = useState<Range>(initialRange);
  const [today, setToday] = useState<Date | null>(null);
  const [cursor, setCursor] = useState<Cursor | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  useEffect(() => {
    const now = new Date();
    setToday(now);
    setCursor({ year: now.getUTCFullYear(), month: now.getUTCMonth() });
  }, []);

  const monthGrid = useMemo(() => {
    if (!cursor || !today) return null;
    return buildMonthGrid(cursor.year, cursor.month, days, today);
  }, [cursor, today, days]);

  const yearMonths = useMemo(() => {
    if (!cursor || !today) return null;
    return buildYearActivity(cursor.year, days, today);
  }, [cursor, today, days]);

  const detail = useMemo(() => {
    if (!selectedKey) return null;
    return getDayDetail(selectedKey, days, DAILY_ACTIVITY_GOAL);
  }, [selectedKey, days]);

  const handleSelect = (key: string) => {
    setSelectedKey((prev) => (prev === key ? null : key));
  };

  const cardStyle = {
    borderRadius: 24,
    border: `1px solid ${theme.border}`,
    background: theme.surface,
    padding: 18,
  };

  if (!today || !cursor || !monthGrid || !yearMonths) {
    return (
      <section style={cardStyle}>
        <div
          style={{
            fontSize: 18,
            fontWeight: 800,
            color: theme.text,
            letterSpacing: -0.4,
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: 13, color: theme.textSecondary, marginTop: 2 }}>
          Loading your activity…
        </div>
        <div
          style={{
            height: 140,
            marginTop: 14,
            borderRadius: 16,
            background: theme.surfaceAlt,
          }}
        />
      </section>
    );
  }

  const todayYear = today.getUTCFullYear();
  const todayMonth = today.getUTCMonth();
  const canNextMonth =
    cursor.year < todayYear ||
    (cursor.year === todayYear && cursor.month < todayMonth);
  const canNextYear = cursor.year < todayYear;

  const yearTotal = yearMonths.reduce((sum, month) => sum + month.total, 0);
  const yearActiveDays = yearMonths.reduce(
    (sum, month) => sum + month.activeDays,
    0,
  );

  const navButton = (
    label: string,
    icon: "chevron-left" | "chevron-right",
    disabled: boolean,
    onClick: () => void,
  ) => (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        width: 28,
        height: 28,
        borderRadius: 9,
        border: `1px solid ${theme.border}`,
        background: theme.surfaceAlt,
        color: disabled ? theme.textMuted : theme.text,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.45 : 1,
        padding: 0,
      }}
    >
      <NavIcon name={icon} size={14} />
    </button>
  );

  return (
    <section style={cardStyle}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 12,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 18,
              fontWeight: 800,
              color: theme.text,
              letterSpacing: -0.4,
            }}
          >
            {title}
          </div>
          <div
            style={{ fontSize: 13, color: theme.textSecondary, marginTop: 2 }}
          >
            {subtitle ??
              (loaded ? "Your learning consistency" : "Syncing your activity…")}
          </div>
        </div>

        <div
          role="tablist"
          aria-label="Activity range"
          style={{ display: "flex", gap: 6, flexShrink: 0 }}
        >
          {(
            [
              { key: "month" as const, label: "Month" },
              { key: "year" as const, label: "Year" },
            ] as const
          ).map((option) => {
            const active = range === option.key;
            return (
              <button
                key={option.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setRange(option.key);
                  setSelectedKey(null);
                }}
                style={{
                  borderRadius: 16,
                  border: `1px solid ${
                    active ? theme.tabActive : theme.border
                  }`,
                  background: active ? theme.tabActive : "transparent",
                  color: active ? "#FFFFFF" : theme.tabInactive,
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "6px 12px",
                  cursor: "pointer",
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 12,
        }}
      >
        {navButton(
          range === "month" ? "Previous month" : "Previous year",
          "chevron-left",
          false,
          () => {
            if (range === "month") {
              setCursor(shiftMonth(cursor.year, cursor.month, -1));
            } else {
              setCursor({ ...cursor, year: cursor.year - 1 });
            }
            setSelectedKey(null);
          },
        )}

        <div
          style={{
            minWidth: 0,
            flex: 1,
            textAlign: "center",
            fontSize: 13,
            fontWeight: 700,
            color: theme.text,
            whiteSpace: "nowrap",
          }}
        >
          {range === "month" ? monthGrid.label : String(cursor.year)}
        </div>

        {navButton(
          range === "month" ? "Next month" : "Next year",
          "chevron-right",
          range === "month" ? !canNextMonth : !canNextYear,
          () => {
            if (range === "month" && canNextMonth) {
              setCursor(shiftMonth(cursor.year, cursor.month, 1));
            } else if (range === "year" && canNextYear) {
              setCursor({ ...cursor, year: cursor.year + 1 });
            }
            setSelectedKey(null);
          },
        )}
      </div>

      {range === "year" ? (
        <div
          style={{
            fontSize: 10,
            fontWeight: 600,
            color: theme.textMuted,
            marginBottom: 12,
          }}
        >
          {yearTotal} {yearTotal === 1 ? "activity" : "activities"} ·{" "}
          {yearActiveDays} active {yearActiveDays === 1 ? "day" : "days"}
        </div>
      ) : null}

      <div aria-live="polite">
        {detail ? (
          <ActivityDayDetail
            detail={detail}
            onClose={() => setSelectedKey(null)}
            themeOverride={themeOverride}
          />
        ) : null}
      </div>

      {range === "month" ? (
        <ActivityMonthGrid
          grid={monthGrid}
          selectedKey={selectedKey}
          onSelect={handleSelect}
          themeOverride={themeOverride}
        />
      ) : (
        <ActivityYearGrid
          months={yearMonths}
          selectedKey={selectedKey}
          onSelect={handleSelect}
          themeOverride={themeOverride}
        />
      )}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          gap: 6,
          marginTop: 12,
          fontSize: 10,
          color: theme.textMuted,
        }}
      >
        <span>Less</span>
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: 3,
            background: theme.surfaceAlt,
          }}
        />
        {ACTIVITY_LEVEL_COLORS.map((color) => (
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
