"use client";

import { useThemeColors } from "../../hooks/useTheme";
import { useThemeStore } from "../../store/themeStore";
import type { ThemeMode } from "../../lib/theme/resolve";
import NavIcon from "./NavIcon";

const ORDER: ThemeMode[] = ["dark", "light", "system"];

function label(mode: ThemeMode): string {
  if (mode === "light") return "Light";
  if (mode === "system") return "System";
  return "Dark";
}

interface ThemeToggleProps {
  compact?: boolean;
  variant?: "default" | "ghost";
}

export default function ThemeToggle({
  compact = false,
  variant = "default",
}: ThemeToggleProps) {
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);
  const theme = useThemeColors();

  const next = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];
  const ghost = variant === "ghost";
  const iconColor = ghost ? theme.textMuted : theme.textSecondary;

  return (
    <button
      type="button"
      onClick={() => setMode(next)}
      title={ghost ? undefined : `Appearance: ${label(mode)} (click for ${label(next)})`}
      aria-label={`Appearance: ${label(mode)}. Switch to ${label(next)}.`}
      className={
        ghost ? `sidebar-item${compact ? " sidebar-compact" : ""}` : undefined
      }
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: ghost && !compact ? "flex-start" : "center",
        gap: ghost ? 12 : 8,
        width: compact ? (ghost ? 52 : 40) : "100%",
        height: compact ? (ghost ? 52 : 40) : ghost ? 44 : 40,
        padding: compact ? 0 : ghost ? "0 12px" : "0 10px",
        borderRadius: ghost ? 14 : 12,
        border: `1px solid ${ghost ? "transparent" : theme.border}`,
        background: ghost ? undefined : theme.surface,
        color: ghost ? theme.textMuted : theme.textSecondary,
        cursor: "pointer",
        fontSize: ghost ? 14 : 13,
        fontWeight: ghost ? 500 : 600,
      }}
    >
      <NavIcon name={mode === "light" ? "sun" : "moon"} size={compact ? 20 : 18} color={iconColor} />
      {compact ? null : <span>{label(mode)}</span>}
      {ghost && compact ? (
        <span className="sidebar-tooltip" aria-hidden>
          Appearance: {label(mode)}
        </span>
      ) : null}
    </button>
  );
}
