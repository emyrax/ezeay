"use client";

import { formatDateKeyLabel, type DayDetail } from "@yuinx/core";
import NavIcon from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import type { ThemeColors } from "../../constants/themes";

interface ActivityDayDetailProps {
  detail: DayDetail;
  onClose: () => void;
  themeOverride?: ThemeColors;
}

export default function ActivityDayDetail({
  detail,
  onClose,
  themeOverride,
}: ActivityDayDetailProps) {
  const defaultTheme = useThemeColors();
  const theme = themeOverride ?? defaultTheme;
  const label =
    detail.count === 1 ? "1 activity" : `${detail.count} activities`;

  return (
    <div
      style={{
        borderRadius: 16,
        border: `1px solid ${theme.border}`,
        background: theme.surfaceAlt,
        padding: 12,
        marginBottom: 12,
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: theme.text,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {formatDateKeyLabel(detail.key)}
        </div>
        <div
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: theme.primary,
            marginTop: 2,
          }}
        >
          {detail.count > 0
            ? label
            : "No activity recorded — start a session to fill this square."}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginTop: 8,
          }}
        >
          <div
            style={{
              flex: 1,
              height: 5,
              borderRadius: 99,
              background: theme.border,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${detail.energyPercent}%`,
                height: "100%",
                borderRadius: 99,
                background: `linear-gradient(90deg,${theme.tabActive},${theme.accent})`,
                transition: "width 220ms ease",
              }}
            />
          </div>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: theme.textMuted,
              whiteSpace: "nowrap",
            }}
          >
            {detail.energyPercent}% of {detail.goal}
          </span>
        </div>

        <div
          style={{
            fontSize: 10,
            color: theme.textMuted,
            marginTop: 6,
          }}
        >
          This week: {detail.weekTotal}{" "}
          {detail.weekTotal === 1 ? "activity" : "activities"}
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        aria-label="Close day details"
        style={{
          width: 26,
          height: 26,
          borderRadius: 9,
          border: `1px solid ${theme.border}`,
          background: theme.surface,
          color: theme.textMuted,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          flexShrink: 0,
        }}
      >
        <NavIcon name="close" size={13} />
      </button>
    </div>
  );
}
