import type { CSSProperties } from "react";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { withAlpha } from "../../lib/color";
import { getLevelProgress } from "../../services/LevelService";
import type { ApiUserProfile } from "../../lib/api";

interface ProfileStatCardProps {
  profile: ApiUserProfile;
  wide?: boolean;
}

interface StatItem {
  key: string;
  label: string;
  value: string;
  color: string;
  icon: NavIconName;
}

const cardBase: CSSProperties = {
  borderRadius: 24,
  borderWidth: 1,
  borderStyle: "solid",
  padding: 18,
  boxShadow: "0 14px 24px rgba(0, 0, 0, 0.12)",
};

export default function ProfileStatCard({
  profile,
  wide = false,
}: ProfileStatCardProps) {
  const theme = useThemeColors();
  const levelProgress = getLevelProgress(profile.xp, profile.gamingLevel);
  const xpProgress = levelProgress.xpProgress ?? 0;
  const xpForNext = levelProgress.xpForNext ?? 100;
  const target =
    xpForNext > 0 ? Math.min(xpProgress / xpForNext, 1) : 1;

  const stats: StatItem[] = [
    {
      key: "xp",
      label: "Total XP",
      value: (profile.xp ?? 0).toLocaleString(),
      color: theme.primary,
      icon: "bolt",
    },
    {
      key: "level",
      label: "Level",
      value: String(profile.gamingLevel ?? 1),
      color: theme.accent,
      icon: "star",
    },
    {
      key: "coins",
      label: "Coins",
      value: (profile.coins ?? 0).toLocaleString(),
      color: theme.warning,
      icon: "gem",
    },
    {
      key: "rank",
      label: "Rank",
      value: profile.rank || "Spark",
      color: theme.success,
      icon: "shield",
    },
  ];

  return (
    <div
      style={{
        ...cardBase,
        padding: wide ? 22 : 18,
        background: theme.surface,
        borderColor: theme.borderLight,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: 1.1,
              color: theme.textMuted,
              marginBottom: 4,
            }}
          >
            YOUR PROGRESS
          </div>
          <div
            style={{
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: -0.2,
              color: theme.text,
            }}
          >
            Learning momentum
          </div>
        </div>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            borderRadius: 999,
            border: `1px solid ${withAlpha(theme.primary, 0.3)}`,
            background: withAlpha(theme.primary, 0.14),
            padding: "5px 9px",
          }}
        >
          <NavIcon name="gem" size={11} color={theme.primary} />
          <span
            style={{
              fontSize: 9,
              fontWeight: 800,
              letterSpacing: 0.7,
              color: theme.primary,
            }}
          >
            {profile.isPro ? "PRO" : "PREMIUM"}
          </span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: 8,
          marginBottom: 18,
        }}
      >
        {stats.map((stat) => (
          <div
            key={stat.key}
            style={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 5,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 11,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: withAlpha(stat.color, 0.14),
              }}
            >
              <NavIcon name={stat.icon} size={15} color={stat.color} />
            </div>
            <span
              style={{
                fontSize: 16,
                fontWeight: 900,
                color: stat.color,
                maxWidth: "100%",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {stat.value}
            </span>
            <span
              style={{ fontSize: 10, fontWeight: 600, color: theme.textMuted }}
            >
              {stat.label}
            </span>
          </div>
        ))}
      </div>

      <div
        style={{
          height: 6,
          borderRadius: 3,
          overflow: "hidden",
          background: withAlpha(theme.textMuted, 0.16),
        }}
      >
        <div
          style={{
            height: "100%",
            borderRadius: 3,
            width: `${Math.round(target * 100)}%`,
            background: theme.primary,
            boxShadow: `0 0 6px ${withAlpha(theme.primary, 0.6)}`,
            transition: "width 900ms ease",
          }}
        />
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 8,
        }}
      >
        <span
          style={{ fontSize: 11, fontWeight: 600, color: theme.textMuted }}
        >
          {xpForNext > 0
            ? `${xpProgress.toLocaleString()} / ${xpForNext.toLocaleString()} XP`
            : "Max level reached"}
        </span>
        <span
          style={{ fontSize: 11, fontWeight: 600, color: theme.primary }}
        >
          {xpForNext > 0 ? `Level ${profile.gamingLevel ?? 1}` : "Legend"}
        </span>
      </div>
    </div>
  );
}
