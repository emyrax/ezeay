"use client";

import type { CSSProperties } from "react";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { withAlpha } from "../../lib/color";

export type ExploreTab = "threads" | "resources" | "reels" | "other";

interface ExploreTabsProps {
  active: ExploreTab;
  onChange: (tab: ExploreTab) => void;
  counts?: Partial<Record<ExploreTab, number>>;
}

const TABS: { key: ExploreTab; label: string; icon: NavIconName }[] = [
  { key: "threads", label: "Uinx", icon: "users" },
  { key: "resources", label: "Resources", icon: "layers" },
  { key: "reels", label: "Reels", icon: "play" },
  { key: "other", label: "Courses", icon: "school" },
];

const row: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  padding: "10px 0",
  borderBottom: "1px solid",
  overflowX: "auto",
};

export default function ExploreTabs({
  active,
  onChange,
  counts,
}: ExploreTabsProps) {
  const theme = useThemeColors();

  return (
    <div
      role="tablist"
      aria-label="Explore sections"
      style={{ ...row, borderBottomColor: theme.border }}
    >
      {TABS.map((tab) => {
        const selected = active === tab.key;
        const count = counts?.[tab.key];
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.key)}
            style={{
              flex: "1 0 auto",
              minHeight: 42,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              padding: "0 12px",
              borderRadius: 12,
              border: `1px solid ${
                selected ? theme.primary : "transparent"
              }`,
              background: selected
                ? withAlpha(theme.primary, 0.14)
                : "transparent",
              color: selected ? theme.primary : theme.textSecondary,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              transition: "background 160ms ease, color 160ms ease",
            }}
          >
            <NavIcon name={tab.icon} size={16} color="currentColor" />
            <span>{tab.label}</span>
            {typeof count === "number" && count > 0 ? (
              <span
                style={{
                  minWidth: 18,
                  padding: "1px 6px",
                  borderRadius: 999,
                  background: selected
                    ? withAlpha(theme.primary, 0.2)
                    : theme.surfaceAlt,
                  color: selected ? theme.primary : theme.textMuted,
                  fontSize: 10,
                  fontWeight: 800,
                }}
              >
                {count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
