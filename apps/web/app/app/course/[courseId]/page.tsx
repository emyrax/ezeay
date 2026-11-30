"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import NavIcon from "../../../../components/app/NavIcon";
import ProgressBar from "../../../../components/quests/ProgressBar";
import { useProfile } from "../../../../lib/profile";
import { friendlyError, webApi } from "../../../../lib/api";
import { useThemeColors } from "../../../../hooks/useTheme";
import { useTabBarInset } from "../../../../hooks/useTabBarInset";
import { useCourseStore } from "../../../../store/courseStore";
import { useEnrollmentStore } from "../../../../store/courseEnrollmentStore";
import { chapterCountOf } from "../../../../lib/course/chapterCount";

export default function CourseDetailPage() {
  const params = useParams<{ courseId: string }>();
  const courseId = params?.courseId ?? "";
  const { getToken } = useAuth();
  const { profile } = useProfile();
  const theme = useThemeColors();
  const tabBarInset = useTabBarInset(98);

  const courses = useCourseStore((s) => s.courses);
  const loaded = useCourseStore((s) => s.loaded);
  const fetchCourses = useCourseStore((s) => s.fetchCourses);
  const enrollment = useEnrollmentStore((s) =>
    s.enrollments.find((e) => e.courseId === courseId),
  );

  const course = courses.find((c) => c.id === courseId);
  const upsertCourse = useCourseStore((s) => s.upsertCourse);

  const [healing, setHealing] = useState(false);
  const [healError, setHealError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (profile) fetchCourses(profile.uid, getToken);
  }, [profile, getToken, fetchCourses]);

  useEffect(() => {
    if (course || !profile || !courseId) return;
    let cancelled = false;
    setHealing(true);
    setHealError(null);
    (async () => {
      try {
        const token = await getToken();
        if (!token) throw new Error("Your session expired. Please sign in again.");
        const fetched = await webApi.getCourse(courseId, token);
        if (!cancelled) upsertCourse(fetched);
      } catch (err) {
        if (!cancelled) setHealError(friendlyError(err));
      } finally {
        if (!cancelled) setHealing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [course, profile, courseId, getToken, upsertCourse, attempt]);

  if (!course) {
    const pending = healing || !loaded;
    return (
      <div
        style={{
          flex: 1,
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 14,
          color: theme.textMuted,
          fontSize: 14,
          padding: 24,
          textAlign: "center",
        }}
      >
        <Link
          href="/app/quests"
          style={{
            alignSelf: "flex-start",
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            color: theme.textMuted,
            fontSize: 12,
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          <NavIcon name="chevron-left" size={14} color={theme.textMuted} />
          Back to quests
        </Link>
        <div style={{ marginTop: "auto" }}>
          {pending
            ? "Loading quest…"
            : healError
              ? healError
              : "Quest not found."}
        </div>
        {!pending ? (
          <button
            type="button"
            onClick={() => setAttempt((value) => value + 1)}
            style={{
              marginTop: 4,
              marginBottom: "auto",
              padding: "8px 18px",
              borderRadius: 12,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              color: theme.text,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        ) : null}
      </div>
    );
  }

  const progress = enrollment?.progress ?? course.progress ?? 0;
  const chapterCount = chapterCountOf(course);

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 820,
        margin: "0 auto",
        padding: "20px 16px",
        paddingBottom: tabBarInset + 24,
      }}
    >
      <Link
        href="/app/quests"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          color: theme.textMuted,
          fontSize: 12,
          fontWeight: 700,
          textDecoration: "none",
          marginBottom: 14,
        }}
      >
        <NavIcon name="chevron-left" size={14} color={theme.textMuted} />
        Back to quests
      </Link>

      <div
        style={{
          borderRadius: 24,
          border: `1px solid ${theme.border}`,
          background: theme.surface,
          padding: 22,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 16,
              overflow: "hidden",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: `linear-gradient(140deg,${theme.tabActive},${theme.accent})`,
            }}
          >
            {course.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={course.thumbnailUrl}
                alt=""
                width={54}
                height={54}
                style={{ width: 54, height: 54, objectFit: "cover" }}
              />
            ) : (
              <NavIcon name="sparkles" size={24} color="#FFFFFF" />
            )}
          </div>
          <div style={{ minWidth: 0 }}>
            <h1
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: -0.6,
                color: theme.text,
              }}
            >
              {course.title}
            </h1>
            <div style={{ marginTop: 4, fontSize: 11.5, color: theme.textMuted }}>
              {course.category} · {course.difficulty} · {chapterCount} chapters ·{" "}
              {course.rewardXp} XP
            </div>
          </div>
        </div>

        <p
          style={{
            margin: "16px 0 0",
            fontSize: 13,
            lineHeight: 1.6,
            color: theme.textSecondary,
          }}
        >
          {course.description}
        </p>

        <div style={{ marginTop: 18 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 11.5,
              fontWeight: 600,
              color: theme.textSecondary,
              marginBottom: 6,
            }}
          >
            <span>Progress</span>
            <span>{Math.round(progress * 100)}%</span>
          </div>
          <ProgressBar
            progress={progress}
            trackColor={theme.surfaceAlt}
            filledColors={[theme.accent, theme.primary]}
            height={7}
          />
        </div>

        <div
          style={{
            marginTop: 18,
            padding: 16,
            borderRadius: 16,
            border: `1px dashed ${theme.border}`,
            background: theme.surfaceAlt,
            fontSize: 12.5,
            color: theme.textSecondary,
            lineHeight: 1.55,
          }}
        >
          Chapters, lessons, and quizzes for this quest land in the next build.
          Your progress is already saved.
        </div>
      </div>
    </div>
  );
}
