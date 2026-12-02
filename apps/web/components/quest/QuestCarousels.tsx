"use client";

import { useState } from "react";
import NavIcon from "../app/NavIcon";
import QuestGlyph3D, { type QuestGlyphName } from "./QuestGlyph3D";
import { useThemeColors } from "../../hooks/useTheme";
import HatchedProgressBar from "./HatchedProgressBar";
import { cardDepth, glassSurface, iconTile3D } from "./questVisuals";
import {
  courseCtaLabel,
  courseRating,
  courseReviewCount,
  courseTimeLeft,
  normalizeProgress,
} from "../../lib/quest/courseCardMetrics";
import type { Course } from "../../types/course";
import { mockHackathons, type HackathonItem } from "./questData";

function SectionHeader({
  title,
  count,
  glyph = "spark",
  onViewAll,
}: {
  title: string;
  count?: number;
  glyph?: QuestGlyphName;
  onViewAll?: () => void;
}) {
  const theme = useThemeColors();
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        marginBottom: 12,
      }}
    >
      <div style={iconTile3D(theme.accent, theme.primary, 30, 9)}>
        <QuestGlyph3D name={glyph} size={18} tone={[theme.accent, theme.primary]} />
      </div>
      <span style={{ fontSize: 15, fontWeight: 800, color: theme.text }}>
        {title}
      </span>
      {typeof count === "number" ? (
        <span
          style={{
            padding: "1px 8px",
            borderRadius: 9999,
            background: `linear-gradient(180deg, ${theme.primary}22, ${theme.primary}0F)`,
            border: `1px solid ${theme.primary}33`,
            color: theme.primary,
            fontSize: 10.5,
            fontWeight: 800,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.1)",
          }}
        >
          {count}
        </span>
      ) : null}

      <div style={{ flex: 1 }} />

      {onViewAll ? (
        <button
          type="button"
          onClick={onViewAll}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            padding: "5px 10px",
            borderRadius: 9999,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            color: theme.textSecondary,
            fontSize: 11,
            fontWeight: 700,
            cursor: "pointer",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
          }}
        >
          View All
          <NavIcon name="chevron-right" size={12} color={theme.textSecondary} />
        </button>
      ) : null}
    </div>
  );
}

function scrollRowStyle(): React.CSSProperties {
  return {
    display: "flex",
    gap: 14,
    overflowX: "auto",
    scrollSnapType: "x mandatory",
    paddingBottom: 6,
    minWidth: 0,
    scrollbarWidth: "none",
  };
}

function cardShell(theme: ReturnType<typeof useThemeColors>): React.CSSProperties {
  return {
    flex: "0 0 auto",
    scrollSnapAlign: "start",
    borderRadius: 16,
    border: `1px solid ${theme.border}`,
    padding: 14,
    ...glassSurface(theme),
    ...cardDepth(theme),
  };
}

function courseAccent(difficulty: string): [string, string] {
  if (difficulty === "Intermediate") return ["#F59E0B", "#DC2626"];
  if (difficulty === "Advanced") return ["#EF4444", "#EC4899"];
  return ["#7C3AED", "#DB2777"];
}

function hackathonGlyph(icon: string): QuestGlyphName {
  if (icon === "bolt") return "bolt";
  if (icon === "layers") return "layers";
  if (icon === "school") return "book";
  return "trophy";
}

function HackathonCard({ item }: { item: HackathonItem }) {
  const theme = useThemeColors();
  return (
    <div className="quest-lift" style={{ ...cardShell(theme), width: 236 }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <div style={iconTile3D(theme.accent, theme.primary, 40, 12)}>
          <QuestGlyph3D
            name={hackathonGlyph(item.icon)}
            size={22}
            tone={[theme.accent, theme.primary]}
          />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 800,
              color: theme.text,
              lineHeight: 1.3,
            }}
          >
            {item.title}
          </div>
        </div>
        <NavIcon name="more" size={14} color={theme.textMuted} />
      </div>

      <div style={{ marginTop: 12 }}>
        <HatchedProgressBar progress={item.progress} />
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          marginTop: 10,
          fontSize: 10,
          color: theme.textMuted,
          flexWrap: "wrap",
        }}
      >
        <NavIcon name="map" size={11} color={theme.textMuted} />
        <span>{item.scopeLabel}</span>
        <span>·</span>
        <NavIcon name="clock" size={11} color={theme.textMuted} />
        <span>{item.timeLeft}</span>
      </div>

      <div
        style={{
          marginTop: 12,
          paddingTop: 10,
          borderTop: `1px solid ${theme.border}`,
          display: "flex",
          alignItems: "center",
          gap: 5,
          fontSize: 12,
          fontWeight: 700,
          color: theme.primary,
          cursor: "pointer",
        }}
      >
        Apply
        <NavIcon name="arrow-up-right" size={12} color={theme.primary} />
      </div>
    </div>
  );
}

function MenuItem({
  label,
  color,
  onClick,
}: {
  label: string;
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: "100%",
        border: "none",
        background: "transparent",
        color,
        textAlign: "left",
        padding: "7px 9px",
        borderRadius: 8,
        fontSize: 11.5,
        fontWeight: 600,
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}

function CourseResumeCard({
  course,
  progress,
  onOpen,
  onPin,
  onFavorite,
  onDelete,
}: {
  course: Course;
  progress: number;
  onOpen: () => void;
  onPin?: () => void;
  onFavorite?: () => void;
  onDelete?: () => void;
}) {
  const theme = useThemeColors();
  const [menuOpen, setMenuOpen] = useState(false);

  const pct = Math.round(normalizeProgress(progress) * 100);
  const ctaLabel = courseCtaLabel(progress);
  const [from, to] = courseAccent(course.difficulty);
  const rating = courseRating(course);
  const reviews = courseReviewCount(course);
  const timeLeft = courseTimeLeft(course, progress);
  const hasActions = Boolean(onPin || onFavorite || onDelete);

  return (
    <div
      className="quest-lift"
      onMouseLeave={() => setMenuOpen(false)}
      style={{
        ...cardShell(theme),
        width: 340,
        padding: 12,
        display: "flex",
        gap: 12,
        position: "relative",
      }}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${ctaLabel} ${course.title}`}
        style={{
          position: "relative",
          width: 96,
          minHeight: 132,
          borderRadius: 12,
          flexShrink: 0,
          border: "none",
          padding: 0,
          overflow: "hidden",
          cursor: "pointer",
          background: `linear-gradient(135deg,${from},${to})`,
          backgroundImage: `radial-gradient(circle at 28% 18%, rgba(255,255,255,0.42), transparent 55%), linear-gradient(135deg,${from},${to})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 10px 22px -12px ${to}cc, inset 0 1px 0 rgba(255,255,255,0.35)`,
        }}
      >
        {course.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={course.thumbnailUrl}
            alt=""
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : null}
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(160deg, rgba(255,255,255,0.22), transparent 46%)",
            pointerEvents: "none",
          }}
        />
        {course.thumbnailUrl ? null : (
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 22,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(255,255,255,0.2)",
                boxShadow:
                  "inset 0 1px 0 rgba(255,255,255,0.5), 0 8px 18px rgba(0,0,0,0.28)",
              }}
            >
              <QuestGlyph3D name="play" size={26} />
            </span>
          </span>
        )}
      </button>

      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <button
          type="button"
          onClick={onOpen}
          style={{
            border: "none",
            background: "transparent",
            padding: 0,
            paddingRight: hasActions ? 16 : 0,
            textAlign: "left",
            cursor: "pointer",
          }}
        >
          <div
            style={{
              fontSize: 13,
              fontWeight: 800,
              color: theme.text,
              lineHeight: 1.3,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {course.title}
          </div>
        </button>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 8,
            fontSize: 10.5,
            color: theme.textSecondary,
          }}
        >
          <span style={{ fontWeight: 600 }}>Your Progress</span>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 3,
              padding: "1px 6px",
              borderRadius: 9999,
              background: theme.surfaceAlt,
              border: `1px solid ${theme.border}`,
              color: theme.textMuted,
              fontWeight: 700,
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
            }}
          >
            <NavIcon name="star" size={11} color="#FBBF24" />
            {rating.toFixed(1)} ({reviews})
          </span>
        </div>

        <div style={{ marginTop: 6 }}>
          <HatchedProgressBar progress={pct} />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            marginTop: 8,
            fontSize: 10,
            color: theme.textMuted,
          }}
        >
          <NavIcon name="clock" size={11} color={theme.textMuted} />
          {timeLeft}
        </div>

        <div
          style={{
            marginTop: "auto",
            paddingTop: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
          }}
        >
          <button
            type="button"
            onClick={onOpen}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              border: "none",
              background: "transparent",
              padding: 0,
              fontSize: 11,
              fontWeight: 700,
              color: theme.primary,
              cursor: "pointer",
            }}
          >
            {ctaLabel}
            <NavIcon name="play" size={11} color={theme.primary} />
          </button>

          {hasActions ? (
            <button
              type="button"
              aria-label="Course actions"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              style={{
                width: 24,
                height: 24,
                borderRadius: 8,
                border: "none",
                background: "transparent",
                color: theme.textMuted,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <NavIcon name="more" size={15} color={theme.textMuted} />
            </button>
          ) : null}
        </div>
      </div>

      {menuOpen ? (
        <div
          style={{
            position: "absolute",
            right: 10,
            bottom: 36,
            zIndex: 5,
            minWidth: 150,
            padding: 4,
            borderRadius: 12,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            boxShadow: "0 14px 34px rgba(0,0,0,0.25)",
          }}
        >
          {onPin ? (
            <MenuItem
              label={course.pinned ? "Unpin quest" : "Pin quest"}
              color={course.pinned ? "#F59E0B" : theme.textSecondary}
              onClick={() => {
                setMenuOpen(false);
                onPin();
              }}
            />
          ) : null}
          {onFavorite ? (
            <MenuItem
              label={course.favorite ? "Remove favourite" : "Favourite quest"}
              color={course.favorite ? "#FB7185" : theme.textSecondary}
              onClick={() => {
                setMenuOpen(false);
                onFavorite();
              }}
            />
          ) : null}
          {onDelete ? (
            <MenuItem
              label="Delete quest"
              color={theme.danger}
              onClick={() => {
                setMenuOpen(false);
                onDelete();
              }}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function GeneratingResumeCard() {
  const theme = useThemeColors();
  return (
    <div
      className="quest-lift"
      style={{
        ...cardShell(theme),
        width: 340,
        padding: 12,
        display: "flex",
        gap: 12,
        minHeight: 156,
      }}
    >
      <div
        style={{
          width: 96,
          borderRadius: 12,
          flexShrink: 0,
          background: theme.surfaceAlt,
          animation: "yuinx-pulse 1.4s ease-in-out infinite",
        }}
      />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
        <div
          style={{
            height: 12,
            width: "80%",
            borderRadius: 6,
            background: theme.surfaceAlt,
            animation: "yuinx-pulse 1.4s ease-in-out infinite",
          }}
        />
        <div
          style={{
            height: 10,
            width: "50%",
            borderRadius: 6,
            background: theme.surfaceAlt,
            animation: "yuinx-pulse 1.4s ease-in-out infinite",
          }}
        />
        <div
          style={{
            height: 10,
            width: "90%",
            borderRadius: 6,
            background: theme.surfaceAlt,
            animation: "yuinx-pulse 1.4s ease-in-out infinite",
            marginTop: "auto",
          }}
        />
        <div style={{ fontSize: 11, color: theme.textMuted }}>
          Generating your quest…
        </div>
      </div>
    </div>
  );
}

export function CourseResumeCarousel({
  title,
  courses,
  getProgress,
  onOpen,
  onPin,
  onFavorite,
  onDelete,
  onViewAll,
  emptyLabel,
}: {
  title: string;
  courses: Course[];
  getProgress: (course: Course) => number;
  onOpen: (course: Course) => void;
  onPin?: (course: Course) => void;
  onFavorite?: (course: Course) => void;
  onDelete?: (course: Course) => void;
  onViewAll?: () => void;
  emptyLabel?: string;
}) {
  const theme = useThemeColors();

  return (
    <section style={{ minWidth: 0 }}>
      <SectionHeader
        title={title}
        count={courses.length}
        glyph={title.toLowerCase().includes("enrolled") ? "layers" : "book"}
        onViewAll={onViewAll}
      />
      <div style={scrollRowStyle()}>
        {courses.length === 0 ? (
          <div
            className="quest-lift"
            style={{
              ...cardShell(theme),
              width: "100%",
              maxWidth: 460,
              padding: 20,
              color: theme.textMuted,
              fontSize: 12.5,
              lineHeight: 1.5,
            }}
          >
            {emptyLabel ?? "No courses yet."}
          </div>
        ) : (
          courses.map((course) =>
            course.id.startsWith("generating_") ? (
              <GeneratingResumeCard key={course.id} />
            ) : (
              <CourseResumeCard
                key={course.id}
                course={course}
                progress={getProgress(course)}
                onOpen={() => onOpen(course)}
                onPin={onPin ? () => onPin(course) : undefined}
                onFavorite={onFavorite ? () => onFavorite(course) : undefined}
                onDelete={onDelete ? () => onDelete(course) : undefined}
              />
            ),
          )
        )}
      </div>
    </section>
  );
}

export function HackathonCarousel() {
  return (
    <section style={{ minWidth: 0 }}>
      <SectionHeader title="Hackathon News" glyph="trophy" />
      <div style={scrollRowStyle()}>
        {mockHackathons.map((item) => (
          <HackathonCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
