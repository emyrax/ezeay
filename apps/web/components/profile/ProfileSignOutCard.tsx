import type { CSSProperties } from "react";
import NavIcon from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { withAlpha } from "../../lib/color";

interface ProfileSignOutCardProps {
  onSignOut: () => void;
  version?: string;
}

const card: CSSProperties = {
  borderRadius: 20,
  borderWidth: 1,
  borderStyle: "solid",
  padding: "0 12px",
  boxShadow: "0 8px 16px rgba(0, 0, 0, 0.08)",
};

export default function ProfileSignOutCard({
  onSignOut,
  version = "1.0.0",
}: ProfileSignOutCardProps) {
  const theme = useThemeColors();

  return (
    <div>
      <div
        style={{
          ...card,
          background: theme.surface,
          borderColor: theme.borderLight,
        }}
      >
        <button
          type="button"
          onClick={onSignOut}
          aria-label="Sign out"
          style={{
            display: "flex",
            alignItems: "center",
            width: "100%",
            padding: "13px 0",
            gap: 12,
            border: "none",
            background: "transparent",
            cursor: "pointer",
            textAlign: "left",
            color: "inherit",
            font: "inherit",
          }}
        >
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: 12,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: withAlpha(theme.danger, 0.12),
              flexShrink: 0,
            }}
          >
            <NavIcon name="logout" size={19} color={theme.danger} />
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span
              style={{
                display: "block",
                fontSize: 14,
                fontWeight: 800,
                color: theme.text,
              }}
            >
              Sign out
            </span>
            <span
              style={{
                display: "block",
                fontSize: 11,
                fontWeight: 500,
                color: theme.textMuted,
                marginTop: 2,
              }}
            >
              Securely end your session on this device
            </span>
          </span>
          <NavIcon name="chevron-right" size={15} color={theme.textMuted} />
        </button>
      </div>
      <div
        style={{
          textAlign: "center",
          fontSize: 11,
          fontWeight: 500,
          color: theme.textMuted,
          marginTop: 14,
        }}
      >
        Yuinx · Version {version}
      </div>
    </div>
  );
}
