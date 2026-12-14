import Link from "next/link";
import type { CSSProperties } from "react";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { withAlpha } from "../../lib/color";
import type { ApiUserProfile } from "../../lib/api";
import type { ProfileCourse } from "../../types/user";

interface ProfileProgressPanelProps {
  profile: ApiUserProfile;
  trophies: number;
  streak: number;
  wide?: boolean;
}

const card: CSSProperties = {
  borderRadius: 22,
  borderWidth: 1,
  borderStyle: "solid",
  padding: 18,
  boxShadow: "0 10px 18px rgba(0, 0, 0, 0.08)",
};

function toCourse(value: unknown): ProfileCourse | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (typeof record.id !== "string" || typeof record.title !== "string") {
    return null;
  }
  return {
    id: record.id,
    title: record.title,
    progress:
      typeof record.progress === "number" ? record.progress : undefined,
    icon: typeof record.icon === "string" ? record.icon : undefined,
  };
}

function MilestoneCard({
  icon,
  value,
  label,
  color,
}: {
  icon: NavIconName;
  value: number | string;
  label: string;
  color: string;
}) {
  const theme = useThemeColors();
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        borderRadius: 16,
        border: `1px solid ${theme.borderLight}`,
        background: theme.surfaceAlt,
        padding: "12px 8px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 3,
      }}
    >
      <span
        style={{
          width: 32,
          height: 32,
          borderRadius: 11,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: withAlpha(color, 0.14),
          marginBottom: 2,
        }}
      >
        <NavIcon name={icon} size={18} color={color} />
      </span>
      <span style={{ fontSize: 18, fontWeight: 900, color: theme.text }}>
        {value}
      </span>
      <span
        style={{
          fontSize: 10,
          fontWeight: 600,
          color: theme.textMuted,
          textAlign: "center",
        }}
      >
        {label}
      </span>
    </div>
  );
}

export default function ProfileProgressPanel({
  profile,
  trophies,
  streak,
  wide = false,
}: ProfileProgressPanelProps) {
  const theme = useThemeColors();
  const courses = (profile.courses ?? [])
    .map(toCourse)
    .filter((course): course is ProfileCourse => course !== null);

  const coursesCard = (
    <div
      style={{
        ...card,
        background: theme.surface,
        borderColor: theme.borderLight,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: withAlpha(theme.primary, 0.14),
            }}
          >
            <NavIcon name="book" size={16} color={theme.primary} />
          </span>
          <span style={{ fontSize: 15, fontWeight: 800, color: theme.text }}>
            Active courses
          </span>
        </div>
        <span
          style={{
            minWidth: 22,
            height: 22,
            borderRadius: 11,
            padding: "0 7px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            background: withAlpha(theme.primary, 0.12),
            color: theme.primary,
            fontSize: 11,
            fontWeight: 800,
          }}
        >
          {courses.length}
        </span>
      </div>

      {courses.length > 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {courses.map((course) => {
            const progress = Math.round(course.progress ?? 0);
            return (
              <Link
                key={course.id}
                href={`/app/course/${course.id}`}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  borderRadius: 14,
                  border: `1px solid ${theme.borderLight}`,
                  background: theme.surfaceAlt,
                  padding: 11,
                  textDecoration: "none",
                }}
              >
                <span
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: withAlpha(theme.primary, 0.14),
                    flexShrink: 0,
                  }}
                >
                  <NavIcon name="book" size={16} color={theme.primary} />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      marginBottom: 6,
                    }}
                  >
                    <span
                      style={{
                        flex: 1,
                        fontSize: 13,
                        fontWeight: 700,
                        color: theme.text,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {course.title}
                    </span>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 800,
                        color: theme.primary,
                      }}
                    >
                      {progress}%
                    </span>
                  </span>
                  <span
                    style={{
                      display: "block",
                      height: 4,
                      borderRadius: 2,
                      overflow: "hidden",
                      background: withAlpha(theme.textMuted, 0.18),
                    }}
                  >
                    <span
                      style={{
                        display: "block",
                        height: "100%",
                        borderRadius: 2,
                        width: `${progress}%`,
                        background: theme.primary,
                      }}
                    />
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 12,
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 13,
              lineHeight: 1.45,
              color: theme.textMuted,
            }}
          >
            No active courses yet. Pick a realm and start your first quest.
          </p>
          <Link
            href="/app/explore"
            aria-label="Explore courses"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              borderRadius: 999,
              border: `1px solid ${withAlpha(theme.primary, 0.3)}`,
              background: withAlpha(theme.primary, 0.14),
              padding: "8px 14px",
              color: theme.primary,
              fontSize: 12,
              fontWeight: 800,
              textDecoration: "none",
            }}
          >
            <NavIcon name="explore" size={15} color={theme.primary} />
            Explore courses
          </Link>
        </div>
      )}
    </div>
  );

  const milestonesCard = (
    <div
      style={{
        ...card,
        background: theme.surface,
        borderColor: theme.borderLight,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: withAlpha(theme.warning, 0.14),
            }}
          >
            <NavIcon name="trophy" size={16} color={theme.warning} />
          </span>
          <span style={{ fontSize: 15, fontWeight: 800, color: theme.text }}>
            Milestones
          </span>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <MilestoneCard
          icon="trophy"
          value={trophies}
          label="Trophies"
          color={theme.warning}
        />
        <MilestoneCard
          icon="fire"
          value={streak}
          label="Day streak"
          color={theme.primary}
        />
        <MilestoneCard
          icon="star"
          value={profile.gamingLevel ?? 1}
          label="Level"
          color={theme.accent}
        />
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <Link
          href="/app/quests"
          aria-label="Open quests"
          style={{
            flex: 1,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            borderRadius: 12,
            border: `1px solid ${theme.borderLight}`,
            background: theme.surfaceAlt,
            padding: "10px 0",
            color: theme.text,
            fontSize: 12,
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          <NavIcon name="quests" size={16} color={theme.text} />
          Quests
        </Link>
        <Link
          href="/app/explore"
          aria-label="Open explore"
          style={{
            flex: 1,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            borderRadius: 12,
            border: `1px solid ${theme.borderLight}`,
            background: theme.surfaceAlt,
            padding: "10px 0",
            color: theme.text,
            fontSize: 12,
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          <NavIcon name="explore" size={16} color={theme.text} />
          Explore
        </Link>
      </div>
    </div>
  );

  if (!wide) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {coursesCard}
        {milestonesCard}
      </div>
    );
  }

  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
      <div style={{ flex: 1.35, minWidth: 0 }}>{coursesCard}</div>
      <div style={{ flex: 1, minWidth: 0 }}>{milestonesCard}</div>
    </div>
  );
}
