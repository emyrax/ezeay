"use client";

import {
  formatDateKeyLabel,
  getActivityLevel,
  type YearMonth,
} from "@yuinx/core";
import { useThemeColors } from "../../hooks/useTheme";
import type { ThemeColors } from "../../constants/themes";
import { activityColor } from "./activityColors";

interface ActivityYearGridProps {
  months: YearMonth[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
  themeOverride?: ThemeColors;
}

const CELL = 11;
const GAP = 3;

export default function ActivityYearGrid({
  months,
  selectedKey,
  onSelect,
  themeOverride,
}: ActivityYearGridProps) {
  const defaultTheme = useThemeColors();
  const theme = themeOverride ?? defaultTheme;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
        gap: 14,
      }}
    >
      {months.map((month) => (
        <div key={month.month} style={{ minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              gap: 6,
              marginBottom: 6,
            }}
          >
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: theme.textSecondary,
              }}
            >
              {month.shortLabel}
            </span>
            <span
              style={{
                fontSize: 9,
                fontWeight: 600,
                color: theme.textMuted,
              }}
            >
              {month.total > 0 ? `${month.total} act` : "—"}
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: `repeat(7, ${CELL}px)`,
              gap: GAP,
            }}
          >
            {month.grid.weeks.flat().map((cell) => {
              if (!cell.inMonth) {
                return (
                  <span
                    key={`empty-${cell.key}`}
                    aria-hidden
                    style={{ width: CELL, height: CELL }}
                  />
                );
              }

              const level = getActivityLevel(cell.count);
              const selected = selectedKey === cell.key;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => {
                    if (!cell.isFuture) onSelect(cell.key);
                  }}
                  disabled={cell.isFuture}
                  title={`${formatDateKeyLabel(cell.key)} — ${cell.count} ${
                    cell.count === 1 ? "activity" : "activities"
                  }`}
                  aria-label={`${formatDateKeyLabel(cell.key)} — ${
                    cell.count === 1 ? "1 activity" : `${cell.count} activities`
                  }`}
                  aria-pressed={selected}
                  style={{
                    width: CELL,
                    height: CELL,
                    borderRadius: 3,
                    border: cell.isToday
                      ? `1px solid ${theme.tabActive}`
                      : "none",
                    padding: 0,
                    background: cell.isFuture
                      ? "transparent"
                      : activityColor(cell.count, level, theme),
                    cursor: cell.isFuture ? "not-allowed" : "pointer",
                    outline: selected ? `1.5px solid ${theme.text}` : "none",
                    outlineOffset: 1,
                    opacity: cell.isFuture ? 0.35 : 1,
                  }}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
