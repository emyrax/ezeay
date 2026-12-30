"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import NavIcon from "@/components/app/NavIcon";
import ProgressBar from "@/components/quests/ProgressBar";
import { DailyEnergyCard } from "@/components/course/DailyEnergyCard";
import { CourseHero } from "@/components/course/CourseHero";
import { NodeArt } from "@/components/course/NodeArt";
import { cardDepth, glassSurface } from "@/components/quest/questVisuals";
import { useThemeColors } from "@/hooks/useTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { useTabBarInset } from "@/hooks/useTabBarInset";
import { useProfile } from "@/lib/profile";
import { MASCOT_IMAGES } from "@/lib/mascot/catalog";
import { friendlyError, webApi } from "@/lib/api";
import {
  parseChaptersList,
  savannahNodeForChapter,
} from "@/lib/course/chapterProgress";
import { useCourseStore } from "@/store/courseStore";
import { useEnrollmentStore } from "@/store/courseEnrollmentStore";
import { useProgressStore } from "@/store/courseProgressStore";
import { useStatsStore } from "@/store/statsStore";
import { useCheckInStore } from "@/store/checkInStore";

export default function CourseChapterPage() {
  const params = useParams<{ courseId: string; chapterIndex: string }>();
  const courseId = params?.courseId ?? "";
  const chapterIndex = params?.chapterIndex
    ? Number.parseInt(params.chapterIndex, 10)
    : 0;
  const router = useRouter();
  const { getToken } = useAuth();
  const { profile } = useProfile();
  const theme = useThemeColors();
  const { isWebWide } = useResponsive();
  const tabBarInset = useTabBarInset(98);

  const course = useCourseStore((s) => s.getCourseById(courseId));
  const loaded = useCourseStore((s) => s.loaded);
  const fetchCourses = useCourseStore((s) => s.fetchCourses);
  const upsertCourse = useCourseStore((s) => s.upsertCourse);

  const enrollments = useEnrollmentStore((s) => s.enrollments);
  const fetchEnrollments = useEnrollmentStore((s) => s.fetchEnrollments);
  const enrollment = useMemo(
    () => enrollments.find((e) => e.courseId === courseId),
    [enrollments, courseId],
  );

  const progressLoaded = useProgressStore((s) => s.loaded);
  const loadProgress = useProgressStore((s) => s.loadProgress);
  const loadProgressFromDetails = useProgressStore(
    (s) => s.loadProgressFromDetails,
  );
  const isQuizPassed = useProgressStore((s) => s.isQuizPassed);
  const isSubtopicUnlocked = useProgressStore((s) => s.isSubtopicUnlocked);
  const quizScores = useProgressStore((s) => s.quizScores);

  const loadDays = useStatsStore((s) => s.loadDays);
  const loadCheckIn = useCheckInStore((s) => s.load);

  const [healing, setHealing] = useState(false);
  const [healError, setHealError] = useState<string | null>(null);

  useEffect(() => {
    if (!progressLoaded) loadProgress();
  }, [progressLoaded, loadProgress]);

  useEffect(() => {
    if (!profile) return;
    void Promise.allSettled([
      fetchCourses(profile.uid, getToken),
      fetchEnrollments(profile.uid, getToken),
      loadDays(profile.uid, getToken),
      loadCheckIn(profile.uid, getToken),
    ]);
  }, [profile, getToken, fetchCourses, fetchEnrollments, loadDays, loadCheckIn]);

  useEffect(() => {
    if (!courseId || !enrollment?.progressDetails) return;
    loadProgressFromDetails(courseId, enrollment.progressDetails);
  }, [courseId, enrollment?.progressDetails, loadProgressFromDetails]);

  useEffect(() => {
    if (course || !profile || !courseId) return;
    if (courseId.startsWith("generating_")) return;
    let cancelled = false;
    setHealing(true);
    setHealError(null);
    (async () => {
      try {
        const token = await getToken();
        if (!token) throw new Error("Your session expired. Please sign in again.");
        const fetched = await webApi.getCourse(courseId, token);
        if (!cancelled) await upsertCourse(fetched);
      } catch (err) {
        if (!cancelled) setHealError(friendlyError(err));
      } finally {
        if (!cancelled) setHealing(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [course, profile, courseId, getToken, upsertCourse]);

  const chapters = useMemo(
    () => parseChaptersList(course?.chapters),
    [course?.chapters],
  );
  const chapter = chapters[chapterIndex] ?? null;
  const subtopics = chapter?.subtopics ?? [];
  const prevChapterCount =
    chapterIndex > 0 ? chapters[chapterIndex - 1]?.subtopics?.length ?? 0 : 0;

  const completedInChapter = subtopics.filter((_, si) =>
    isQuizPassed(courseId, chapterIndex, si),
  ).length;
  const isChapterComplete =
    subtopics.length > 0 && completedInChapter >= subtopics.length;
  const progress =
    subtopics.length > 0 ? completedInChapter / subtopics.length : 0;
  const nodeKey = savannahNodeForChapter(chapterIndex, chapters.length);

  const handleStartLesson = useCallback(
    (subtopicIdx: number) => {
      router.push(
        `/app/course/${encodeURIComponent(courseId)}/chapter/${chapterIndex}/lesson/${subtopicIdx}`,
      );
    },
    [router, courseId, chapterIndex],
  );

  if (!course) {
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
          href={`/app/course/${encodeURIComponent(courseId)}`}
          style={{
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
          Back to quest map
        </Link>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={
            healing || !loaded
              ? MASCOT_IMAGES.sleepingZzz
              : MASCOT_IMAGES.lookingThroughBinoculars
          }
          alt=""
          width={108}
          height={108}
          style={{
            width: 108,
            height: 108,
            objectFit: "contain",
            borderRadius: 22,
            background: "#FFFFFF",
          }}
        />
        <div>
          {healing || !loaded
            ? "Loading chapter..."
            : healError || "Quest not found."}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 960,
        margin: "0 auto",
        padding: isWebWide ? "22px 24px" : "18px 14px",
        paddingBottom: tabBarInset + 24,
      }}
    >
      <Link
        href={`/app/course/${encodeURIComponent(courseId)}`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          color: theme.textMuted,
          fontSize: 12.5,
          fontWeight: 700,
          textDecoration: "none",
          marginBottom: 14,
        }}
      >
        <NavIcon name="chevron-left" size={14} color={theme.textMuted} />
        Back to Savannah Map
      </Link>

      <CourseHero courseId={courseId} totalChapters={chapters.length} />

      <div
        style={{
          marginTop: 18,
          borderRadius: 24,
          border: `1px solid ${theme.border}`,
          padding: 22,
          ...glassSurface(theme),
          ...cardDepth(theme),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginBottom: 14,
          }}
        >
          <NodeArt
            name={nodeKey}
            size={64}
            state={isChapterComplete ? "passed" : "current"}
          />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                color: theme.primary,
                letterSpacing: 0.6,
                textTransform: "uppercase",
              }}
            >
              Chapter {chapterIndex + 1} of {chapters.length}
            </div>
            <h2
              style={{
                margin: "2px 0 0",
                fontSize: 20,
                fontWeight: 800,
                color: theme.text,
              }}
            >
              {chapter?.title ?? `Chapter ${chapterIndex + 1}`}
            </h2>
          </div>
        </div>

        {chapter?.description && (
          <p
            style={{
              margin: "0 0 16px",
              fontSize: 13.5,
              lineHeight: 1.55,
              color: theme.textSecondary,
            }}
          >
            {chapter.description}
          </p>
        )}

        <div style={{ marginBottom: 20 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 12,
              fontWeight: 700,
              color: theme.textSecondary,
              marginBottom: 6,
            }}
          >
            <span>Chapter Progress</span>
            <span>
              {completedInChapter}/{subtopics.length} lessons
            </span>
          </div>
          <ProgressBar
            progress={progress}
            trackColor={theme.surfaceAlt}
            filledColors={["#FACC15", theme.primary]}
            height={8}
          />
        </div>

        <div
          style={{
            display: "grid",
            gap: 12,
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          }}
        >
          {subtopics.map((subtopic, subIdx) => {
            const passed = isQuizPassed(courseId, chapterIndex, subIdx);
            const unlocked =
              isSubtopicUnlocked(
                courseId,
                chapterIndex,
                subIdx,
                prevChapterCount,
              ) ||
              (enrollment?.currentChapter ?? 0) >= chapterIndex && subIdx === 0;
            const score = quizScores[`${courseId}_${chapterIndex}_${subIdx}`];
            const isActive = unlocked && !passed;

            return (
              <button
                key={subIdx}
                type="button"
                disabled={!unlocked}
                onClick={unlocked ? () => handleStartLesson(subIdx) : undefined}
                style={{
                  textAlign: "left",
                  borderRadius: 16,
                  padding: 16,
                  background: theme.surfaceAlt,
                  border: `1.5px solid ${
                    passed
                      ? `${theme.success}66`
                      : isActive
                        ? theme.primary
                        : theme.border
                  }`,
                  cursor: unlocked ? "pointer" : "not-allowed",
                  opacity: unlocked ? 1 : 0.6,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 9,
                      background: passed
                        ? `${theme.success}22`
                        : `${theme.primary}22`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12.5,
                      fontWeight: 800,
                      color: passed ? theme.success : theme.primary,
                      flexShrink: 0,
                    }}
                  >
                    {passed ? "✓" : subIdx + 1}
                  </span>
                  <span
                    style={{
                      flex: 1,
                      color: unlocked ? theme.text : theme.textMuted,
                      fontWeight: 700,
                      fontSize: 13.5,
                    }}
                  >
                    {subtopic.title}
                  </span>
                </div>

                <div
                  style={{
                    marginTop: 8,
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: passed
                      ? theme.success
                      : unlocked
                        ? theme.primary
                        : theme.textMuted,
                  }}
                >
                  {passed
                    ? `✓ Completed${typeof score === "number" ? ` · ${score}%` : ""}`
                    : unlocked
                      ? "Start lesson →"
                      : "Locked until previous lesson passes"}
                </div>
              </button>
            );
          })}
        </div>

        {isChapterComplete && (
          <div
            style={{
              marginTop: 22,
              padding: 16,
              background: `${theme.success}14`,
              borderRadius: 16,
              border: `1px solid ${theme.success}44`,
            }}
          >
            <h3
              style={{
                margin: 0,
                color: theme.success,
                fontSize: 17,
                fontWeight: 800,
              }}
            >
              Chapter Complete!
            </h3>
            <p
              style={{
                margin: "6px 0 0",
                fontSize: 13,
                color: theme.textSecondary,
              }}
            >
              All lessons mastered. Return to the Savannah Map to continue your
              journey.
            </p>
          </div>
        )}
      </div>

      {!isWebWide && (
        <div style={{ marginTop: 18 }}>
          <DailyEnergyCard courseId={courseId} />
        </div>
      )}
    </div>
  );
}
