import type { CSSProperties, ReactNode } from "react";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { withAlpha } from "../../lib/color";

export interface ProfileTabItem {
  key: string;
  label: string;
  icon: NavIconName;
  count?: number;
}

interface ProfileTabsProps {
  tabs: ProfileTabItem[];
  activeIndex: number;
  onChange: (index: number) => void;
}

const wrap: CSSProperties = {
  display: "flex",
  flexDirection: "row",
  borderRadius: 18,
  borderWidth: 1,
  borderStyle: "solid",
  padding: 4,
  gap: 4,
};

const tab: CSSProperties = {
  flex: 1,
  borderRadius: 14,
  overflow: "hidden",
  border: "none",
  background: "transparent",
  padding: 0,
  cursor: "pointer",
  color: "inherit",
  font: "inherit",
};

const fill: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
  padding: "10px 8px",
  borderRadius: 14,
  width: "100%",
};

function CountBadge({
  count,
  background,
  color,
}: {
  count: number;
  background: string;
  color: string;
}): ReactNode {
  return (
    <span
      style={{
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 4px",
        background,
        color,
        fontSize: 9,
        fontWeight: 800,
      }}
    >
      {count}
    </span>
  );
}

export default function ProfileTabs({
  tabs,
  activeIndex,
  onChange,
}: ProfileTabsProps) {
  const theme = useThemeColors();

  return (
    <div
      role="tablist"
      style={{
        ...wrap,
        background: theme.surfaceAlt,
        borderColor: theme.borderLight,
      }}
    >
      {tabs.map((item, index) => {
        const active = index === activeIndex;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={item.label}
            onClick={() => onChange(index)}
            style={tab}
          >
            <span
              style={{
                ...fill,
                background: active
                  ? `linear-gradient(135deg, ${theme.primary}, ${theme.accent})`
                  : "transparent",
                boxShadow: active
                  ? "0 6px 10px rgba(0, 0, 0, 0.2)"
                  : "none",
              }}
            >
              <NavIcon
                name={item.icon}
                size={16}
                color={active ? "#FFFFFF" : theme.textMuted}
              />
              <span
                style={{
                  color: active ? "#FFFFFF" : theme.textMuted,
                  fontSize: 12,
                  fontWeight: active ? 800 : 700,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {item.label}
              </span>
              {typeof item.count === "number" && item.count > 0 ? (
                <CountBadge
                  count={item.count}
                  background={
                    active
                      ? withAlpha("#FFFFFF", 0.24)
                      : withAlpha(theme.textMuted, 0.16)
                  }
                  color={active ? "#FFFFFF" : theme.textMuted}
                />
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
