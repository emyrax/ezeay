import type { CSSProperties } from "react";
import NavIcon from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { withAlpha } from "../../lib/color";
import type { ApiUserProfile } from "../../lib/api";
import { getProfileCompletion } from "./profileUtils";

interface ProfileCompletionCardProps {
  profile: ApiUserProfile | null;
  onEdit: () => void;
  compact?: boolean;
}

const RING_SIZE = 66;
const STROKE = 6;
const RADIUS = (RING_SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const cardBase: CSSProperties = {
  borderRadius: 24,
  borderWidth: 1,
  borderStyle: "solid",
  padding: 18,
  boxShadow: "0 12px 20px rgba(0, 0, 0, 0.1)",
};

export default function ProfileCompletionCard({
  profile,
  onEdit,
  compact = false,
}: ProfileCompletionCardProps) {
  const theme = useThemeColors();
  const { filled, total, pct, missing } = getProfileCompletion(profile);
  const offset = CIRCUMFERENCE - (pct / 100) * CIRCUMFERENCE;
  const complete = pct >= 100;

  return (
    <div
      style={{
        ...cardBase,
        background: theme.surface,
        borderColor: theme.borderLight,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            position: "relative",
            width: RING_SIZE,
            height: RING_SIZE,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <svg width={RING_SIZE} height={RING_SIZE}>
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              stroke={withAlpha(theme.primary, 0.18)}
              strokeWidth={STROKE}
              fill="none"
            />
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RADIUS}
              stroke={theme.primary}
              strokeWidth={STROKE}
              fill="none"
              strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
              strokeDashoffset={offset}
              strokeLinecap="round"
              transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
            />
          </svg>
          <span
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 14,
              fontWeight: 900,
              color: theme.primary,
            }}
          >
            {pct}%
          </span>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 16,
              fontWeight: 800,
              color: theme.text,
              marginBottom: 3,
            }}
          >
            Profile strength
          </div>
          <div
            style={{
              fontSize: 12,
              fontWeight: 500,
              lineHeight: 1.4,
              color: theme.textMuted,
            }}
          >
            {complete
              ? "Your profile is fully complete."
              : `${filled} of ${total} details filled in`}
          </div>
        </div>
      </div>

      {!compact && missing.length > 0 ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 6,
            marginTop: 14,
          }}
        >
          {missing.map((label) => (
            <span
              key={label}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 3,
                borderRadius: 999,
                border: `1px solid ${theme.borderLight}`,
                background: theme.surfaceAlt,
                padding: "4px 8px",
                fontSize: 10,
                fontWeight: 600,
                color: theme.textSecondary,
                maxWidth: "100%",
              }}
            >
              <NavIcon name="plus" size={12} color={theme.textMuted} />
              {label}
            </span>
          ))}
        </div>
      ) : null}

      <button
        type="button"
        onClick={onEdit}
        aria-label="Edit profile details"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          marginTop: 14,
          borderRadius: 14,
          border: `1px solid ${
            complete
              ? withAlpha(theme.success, 0.32)
              : withAlpha(theme.primary, 0.32)
          }`,
          background: complete
            ? withAlpha(theme.success, 0.14)
            : withAlpha(theme.primary, 0.14),
          padding: "10px 12px",
          cursor: "pointer",
          fontSize: 12,
          fontWeight: 800,
          color: complete ? theme.success : theme.primary,
        }}
      >
        <NavIcon
          name={complete ? "check-circle" : "pencil"}
          size={15}
          color={complete ? theme.success : theme.primary}
        />
        {complete ? "Looking great" : "Complete your profile"}
        <NavIcon
          name="chevron-right"
          size={16}
          color={complete ? theme.success : theme.primary}
        />
      </button>
    </div>
  );
}
