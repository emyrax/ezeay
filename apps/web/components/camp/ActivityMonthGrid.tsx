"use client";

import {
  WEEKDAY_LABELS,
  formatDateKeyLabel,
  getActivityLevel,
  type MonthGrid,
} from "@yuinx/core";
import { useThemeColors } from "../../hooks/useTheme";
import type { ThemeColors } from "../../constants/themes";
import { activityColor } from "./activityColors";

interface ActivityMonthGridProps {
  grid: MonthGrid;
  selectedKey: string | null;
  onSelect: (key: string) => void;
  themeOverride?: ThemeColors;
}

export default function ActivityMonthGrid({
  grid,
  selectedKey,
  onSelect,
  themeOverride,
}: ActivityMonthGridProps) {
  const defaultTheme = useThemeColors();
  const theme = themeOverride ?? defaultTheme;

  return (
    <div>
      <div
        aria-hidden
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          gap: 4,
          marginBottom: 6,
        }}
      >
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            style={{
              fontSize: 9,
              fontWeight: 600,
              textAlign: "center",
              color: theme.textMuted,
            }}
          >
            {label.slice(0, 1)}
          </div>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
          gap: 4,
        }}
      >
        {grid.weeks.flat().map((cell) => {
          if (!cell.inMonth) {
            return <div key={`empty-${cell.key}`} aria-hidden />;
          }

          const level = getActivityLevel(cell.count);
          const selected = selectedKey === cell.key;
          const background = cell.isFuture
            ? "transparent"
            : activityColor(cell.count, level, theme);

          return (
            <button
              key={cell.key}
              type="button"
              onClick={() => {
                if (!cell.isFuture) onSelect(cell.key);
              }}
              disabled={cell.isFuture}
              aria-label={`${formatDateKeyLabel(cell.key)} — ${
                cell.count === 1 ? "1 activity" : `${cell.count} activities`
              }`}
              aria-pressed={selected}
              style={{
                aspectRatio: "1 / 1",
                minHeight: 28,
                borderRadius: 7,
                border: cell.isFuture
                  ? `1px dashed ${theme.border}`
                  : cell.isToday
                    ? `2px solid ${theme.tabActive}`
                    : "1px solid transparent",
                background,
                color: cell.count > 0 ? "#0B2545" : theme.textMuted,
                fontSize: 10,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: cell.isFuture ? "not-allowed" : "pointer",
                outline: selected ? `2px solid ${theme.tabActive}` : "none",
                outlineOffset: 1,
                padding: 0,
                opacity: cell.isFuture ? 0.45 : 1,
                transition: "background-color 160ms ease",
              }}
            >
              {cell.day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
