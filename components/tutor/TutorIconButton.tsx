"use client";

import NavIcon, { type NavIconName } from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";

interface TutorIconButtonProps {
  label: string;
  icon: NavIconName;
  onClick: () => void;
  disabled?: boolean;
}

export default function TutorIconButton({
  label,
  icon,
  onClick,
  disabled,
}: TutorIconButtonProps) {
  const theme = useThemeColors();

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      disabled={disabled}
      style={{
        width: 38,
        height: 38,
        borderRadius: 19,
        border: `1px solid ${theme.border}`,
        background: theme.surface,
        color: theme.textSecondary,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.5 : 1,
      }}
    >
      <NavIcon name={icon} size={18} />
    </button>
  );
}
