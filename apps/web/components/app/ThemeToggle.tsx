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
}

export default function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const mode = useThemeStore((state) => state.mode);
  const setMode = useThemeStore((state) => state.setMode);
  const theme = useThemeColors();

  const next = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];

  return (
    <button
      type="button"
      onClick={() => setMode(next)}
      title={`Appearance: ${label(mode)} (click for ${label(next)})`}
      aria-label={`Appearance: ${label(mode)}. Switch to ${label(next)}.`}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        width: compact ? 40 : "100%",
        height: 40,
        padding: compact ? 0 : "0 10px",
        borderRadius: 12,
        border: `1px solid ${theme.border}`,
        background: theme.surface,
        color: theme.textSecondary,
        cursor: "pointer",
        fontSize: 13,
        fontWeight: 600,
      }}
    >
      <NavIcon name={mode === "light" ? "sun" : "moon"} size={18} color={theme.textSecondary} />
      {compact ? null : <span>{label(mode)}</span>}
    </button>
  );
}
