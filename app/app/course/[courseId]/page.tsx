"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import NavIcon from "@/components/app/NavIcon";
import { CourseMap } from "@/components/course/CourseMap";
import { DailyEnergyCard } from "@/components/course/DailyEnergyCard";
import { CourseHero } from "@/components/course/CourseHero";
import ChapterPreviewSheet from "@/components/course/ChapterPreviewSheet";
import ChapterProductionModal, {
  ChapterProductionPill,
} from "@/components/course/ChapterProductionModal";
import { Chest3D } from "@/components/course/NodeArt";
import { cardDepth, glassSurface } from "@/components/quest/questVisuals";
import { useThemeColors } from "@/hooks/useTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { useTabBarInset } from "@/hooks/useTabBarInset";
import { useProfile } from "@/lib/profile";
import { MASCOT_IMAGES } from "@/lib/mascot/catalog";
import { friendlyError, webApi } from "@/lib/api";
import {
  buildChapterNodeMetrics,
  parseChaptersList,
} from "@/lib/course/chapterProgress";
import { useCourseStore } from "@/store/courseStore";
import { useEnrollmentStore } from "@/store/courseEnrollmentStore";
import { useProgressStore } from "@/store/courseProgressStore";
import { useChapterProductionStore } from "@/store/chapterProductionStore";
import { useStatsStore } from "@/store/statsStore";
import { useCheckInStore } from "@/store/checkInStore";
import { chapterJobKey } from "@/lib/core";

interface CourseFeedStats {
  likedByMe: boolean;
  likeCount: number;
  viewCount: number;
}

const RING_SIZE = 62;
const RING_STROKE = 6;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export default function CourseDetailPage() {
  const params = useParams<{ courseId: string }>();
  const courseId = params?.courseId ?? "";
  const router = useRouter();
  const { getToken } = useAuth();
  const { profile } = useProfile();
  const theme = useThemeColors();
  const { width, isWebWide } = useResponsive();
  const tabBarInset = useTabBarInset(98);

  const course = useCourseStore((s) => s.getCourseById(courseId));
  const loaded = useCourseStore((s) => s.loaded);
  const fetchCourses = useCourseStore((s) => s.fetchCourses);
  const upsertCourse = useCourseStore((s) => s.upsertCourse);

  const enrollments = useEnrollmentStore((s) => s.enrollments);
  const fetchEnrollments = useEnrollmentStore((s) => s.fetchEnrollments);
  const enroll = useEnrollmentStore((s) => s.enroll);
  const completeEnrollment = useEnrollmentStore((s) => s.complete);
  const enrollment = useMemo(
    () => enrollments.find((e) => e.courseId === courseId),
    [enrollments, courseId],
  );

  const progressLoaded = useProgressStore((s) => s.loaded);
  const loadProgress = useProgressStore((s) => s.loadProgress);
  const loadProgressFromDetails = useProgressStore(
    (s) => s.loadProgressFromDetails,
  );
  const passedQuizzes = useProgressStore((s) => s.passedQuizzes);
  const quizScores = useProgressStore((s) => s.quizScores);

  const loadDays = useStatsStore((s) => s.loadDays);
  const ensureTodaySession = useStatsStore((s) => s.ensureTodaySession);
  const loadCheckIn = useCheckInStore((s) => s.load);

  const productionJobs = useChapterProductionStore((s) => s.jobs);
  const activeModalKey = useChapterProductionStore((s) => s.activeModalKey);
  const minimizedKey = useChapterProductionStore((s) => s.minimizedKey);
  const syncCourseReadiness = useChapterProductionStore(
    (s) => s.syncCourseReadiness,
  );
  const prefetchUpcoming = useChapterProductionStore(
    (s) => s.prefetchUpcoming,
  );
  const startChapterCraft = useChapterProductionStore(
    (s) => s.startChapterCraft,
  );
  const openProductionModal = useChapterProductionStore((s) => s.openModal);
  const minimizeProduction = useChapterProductionStore((s) => s.minimize);
  const closeProductionModal = useChapterProductionStore((s) => s.closeModal);
  const dismissProductionJob = useChapterProductionStore((s) => s.dismissJob);

  const [healing, setHealing] = useState(false);
  const [healError, setHealError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [selectedChapterIdx, setSelectedChapterIdx] = useState<number | null>(
    null,
  );
  const [courseStats, setCourseStats] = useState<CourseFeedStats | null>(null);

  const enrollSyncedRef = useRef(false);
  const viewTrackedRef = useRef(false);
  const statsFetchedRef = useRef(false);
  const completionSyncedRef = useRef(false);
  const likingRef = useRef(false);

  // Hydrate courses, enrollments, local progress, and Camp Daily Energy sync
  useEffect(() => {
    if (!progressLoaded) loadProgress();
  }, [progressLoaded, loadProgress]);

  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    (async () => {
      await Promise.allSettled([
        fetchCourses(profile.uid, getToken),
        fetchEnrollments(profile.uid, getToken),
        loadDays(profile.uid, getToken),
        loadCheckIn(profile.uid, getToken),
      ]);
      if (!cancelled) {
        await ensureTodaySession(profile.uid, getToken);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [
    profile,
    getToken,
    fetchCourses,
    fetchEnrollments,
    loadDays,
    loadCheckIn,
    ensureTodaySession,
  ]);

  // Merge DB enrollment.progressDetails into courseProgressStore
  useEffect(() => {
    if (!courseId || !enrollment?.progressDetails) return;
    loadProgressFromDetails(courseId, enrollment.progressDetails);
  }, [courseId, enrollment?.progressDetails, loadProgressFromDetails]);

  // Self-heal direct deep links when course isn't in store yet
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
  }, [course, profile, courseId, getToken, upsertCourse, attempt]);

  const canTrack = useMemo(
    () =>
      !!(
        courseId &&
        course &&
        profile &&
        !course.id.startsWith("generating_") &&
        course.isPublic &&
        course.sharedAt &&
        course.creatorId !== profile.uid
      ),
    [courseId, course, profile],
  );

  // Sync auto-enroll, views, and public stats
  useEffect(() => {
    if (!canTrack || !course || !profile) return;
    let cancelled = false;
    (async () => {
      const token = await getToken();
      if (!token || cancelled) return;

      if (!enrollSyncedRef.current && !enrollment) {
        enrollSyncedRef.current = true;
        try {
          await enroll(profile.uid, course.id, () => Promise.resolve(token));
        } catch {
          enrollSyncedRef.current = false;
        }
      }

      if (!viewTrackedRef.current) {
        viewTrackedRef.current = true;
        try {
          const res = await webApi.community.trackView(course.id, token);
          if (!cancelled) {
            setCourseStats((prev) =>
              prev
                ? { ...prev, viewCount: res.viewCount }
                : { likedByMe: false, likeCount: 0, viewCount: res.viewCount },
            );
          }
        } catch {
          // ignore view tracking errors
        }
      }

      if (statsFetchedRef.current) return;
      statsFetchedRef.current = true;
      try {
        const feed = await webApi.community.feed(token, 40, true, 0);
        const post = feed.posts.find((p) => p.id === course.id);
        if (!cancelled) {
          setCourseStats(
            post
              ? {
                  likedByMe: post.likedByMe,
                  likeCount: post.likeCount,
                  viewCount: post.viewCount,
                }
              : { likedByMe: false, likeCount: 0, viewCount: 0 },
          );
        }
      } catch {
        if (!cancelled) {
          setCourseStats({ likedByMe: false, likeCount: 0, viewCount: 0 });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [canTrack, course, profile, enrollment, getToken, enroll]);

  const chapters = useMemo(
    () => parseChaptersList(course?.chapters),
    [course?.chapters],
  );

  const { nodes, completedChapters, firstIncompleteIndex } = useMemo(
    () =>
      buildChapterNodeMetrics({
        courseId,
        chapters,
        passedQuizzes,
        quizScores,
        enrollmentCurrentChapter: enrollment?.currentChapter ?? 0,
      }),
    [courseId, chapters, passedQuizzes, quizScores, enrollment?.currentChapter],
  );

  const totalChapters = chapters.length;
  const progressFraction =
    totalChapters > 0 ? completedChapters / totalChapters : 0;
  const xpPerChapter =
    totalChapters > 0
      ? Math.max(10, Math.round((course?.rewardXp ?? 100) / totalChapters))
      : 20;

  // Hydrate persisted DB + Cloudinary chapter readiness on load (prevents redundant
  // crafting modals) and silently prepare the next ungenerated subtopics.
  const prefetchedCourseRef = useRef<string | null>(null);
  useEffect(() => {
    if (!courseId || !profile || chapters.length === 0) return;
    if (courseId.startsWith("generating_")) return;
    let cancelled = false;
    (async () => {
      await syncCourseReadiness({ courseId, chapters, getToken });
      if (cancelled || prefetchedCourseRef.current === courseId) return;
      prefetchedCourseRef.current = courseId;
      void prefetchUpcoming({
        courseId,
        chapters,
        currentChapterIndex: firstIncompleteIndex,
        currentSubtopicIndex: -1,
        getToken,
        limit: 2,
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [
    courseId,
    profile,
    chapters,
    firstIncompleteIndex,
    getToken,
    syncCourseReadiness,
    prefetchUpcoming,
  ]);

  // Sync course completion to DB once all chapters pass
  useEffect(() => {
    if (!courseId || !profile || totalChapters === 0) return;
    if (completedChapters !== totalChapters) return;
    if (!enrollment || enrollment.isCompleted || completionSyncedRef.current) {
      return;
    }
    completionSyncedRef.current = true;
    void completeEnrollment(enrollment.id, getToken);
  }, [
    courseId,
    profile,
    totalChapters,
    completedChapters,
    enrollment,
    completeEnrollment,
    getToken,
  ]);

  const handleToggleLike = useCallback(async () => {
    if (!course || !courseStats || likingRef.current) return;
    likingRef.current = true;
    const prev = courseStats;
    const optimistic: CourseFeedStats = {
      likedByMe: !prev.likedByMe,
      likeCount: Math.max(0, prev.likeCount + (prev.likedByMe ? -1 : 1)),
      viewCount: prev.viewCount,
    };
    setCourseStats(optimistic);
    try {
      const token = await getToken();
      if (!token) throw new Error("Not authenticated");
      const res = await webApi.community.feedLike(course.id, token);
      setCourseStats({
        likedByMe: res.liked,
        likeCount: res.likeCount,
        viewCount: optimistic.viewCount,
      });
    } catch {
      setCourseStats(prev);
    } finally {
      likingRef.current = false;
    }
  }, [course, courseStats, getToken]);

  const handleOpenChapterRoute = useCallback(
    (chapterIndex: number) => {
      closeProductionModal();
      setSelectedChapterIdx(null);
      router.push(
        `/app/course/${encodeURIComponent(courseId)}/chapter/${chapterIndex}`,
      );
    },
    [closeProductionModal, router, courseId],
  );

  const handleStartChapter = useCallback(
    (chapterIndex: number) => {
      setSelectedChapterIdx(null);
      const ch = chapters[chapterIndex];
      const existingJob = productionJobs[chapterJobKey(courseId, chapterIndex)];
      if (existingJob?.stage === "ready") {
        handleOpenChapterRoute(chapterIndex);
        return;
      }
      void startChapterCraft({
        courseId,
        chapterIndex,
        chapterTitle: ch?.title ?? `Chapter ${chapterIndex + 1}`,
        subtopicTitles: (ch?.subtopics ?? []).map((s) => s.title),
        getToken,
      });
    },
    [chapters, courseId, getToken, handleOpenChapterRoute, productionJobs, startChapterCraft],
  );

  const handleMapChapterClick = useCallback(
    (chapterIndex: number) => {
      const existingJob = productionJobs[chapterJobKey(courseId, chapterIndex)];
      if (existingJob?.stage === "ready") {
        setSelectedChapterIdx(chapterIndex);
        return;
      }
      handleStartChapter(chapterIndex);
    },
    [courseId, handleStartChapter, productionJobs],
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
          href="/app/quests"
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
          Back to quests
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
            ? "Loading your Savannah quest…"
            : healError || "Quest not found."}
        </div>
        {!healing && loaded && healError && (
          <button
            type="button"
            onClick={() => setAttempt((n) => n + 1)}
            style={{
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
        )}
      </div>
    );
  }

  const desktopSplit = width >= 1024;
  const activeChapter = chapters[firstIncompleteIndex] ?? chapters[0];
  const selectedChapter =
    selectedChapterIdx !== null ? chapters[selectedChapterIdx] ?? null : null;
  const selectedMetrics =
    selectedChapterIdx !== null ? nodes[selectedChapterIdx] ?? null : null;

  const progressCard = (
    <section
      style={{
        borderRadius: 24,
        border: `1px solid ${theme.border}`,
        padding: 18,
        ...glassSurface(theme),
        ...cardDepth(theme),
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
              r={RING_RADIUS}
              stroke={theme.border}
              strokeWidth={RING_STROKE}
              fill="none"
            />
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              stroke={theme.primary}
              strokeWidth={RING_STROKE}
              fill="none"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={RING_CIRCUMFERENCE * (1 - progressFraction)}
              strokeLinecap="round"
              transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
            />
          </svg>
          <span
            style={{
              position: "absolute",
              fontSize: 13,
              fontWeight: 800,
              color: theme.primary,
            }}
          >
            {Math.round(progressFraction * 100)}%
          </span>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: theme.text }}>
            Course Progress
          </div>
          <div style={{ fontSize: 12, color: theme.textSecondary, marginTop: 2 }}>
            {completedChapters}/{totalChapters} chapters complete
          </div>
        </div>

        <Chest3D size={24} />
      </div>

      {activeChapter && (
        <button
          type="button"
          onClick={() => setSelectedChapterIdx(firstIncompleteIndex)}
          style={{
            marginTop: 14,
            width: "100%",
            padding: "11px 14px",
            borderRadius: 14,
            border: "none",
            background: `linear-gradient(135deg,${theme.accent},${theme.primary})`,
            color: "#FFFFFF",
            fontSize: 13,
            fontWeight: 800,
            cursor: "pointer",
            boxShadow: `0 8px 18px ${theme.primary}38`,
          }}
        >
          {completedChapters >= totalChapters
            ? "Review Final Chapter"
            : `Continue: Ch. ${firstIncompleteIndex + 1} · ${activeChapter.title}`}
        </button>
      )}
    </section>
  );

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 1180,
        margin: "0 auto",
        padding: isWebWide ? "22px 24px" : "16px 14px",
        paddingBottom: tabBarInset + 28,
      }}
    >
      <Link
        href="/app/quests"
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
        Back to quests
      </Link>

      <CourseHero
        courseId={courseId}
        completedChapters={completedChapters}
        totalChapters={totalChapters}
        canTrack={canTrack}
        courseStats={courseStats}
        onToggleLike={handleToggleLike}
      />

      {desktopSplit ? (
        <div
          style={{
            marginTop: 20,
            display: "grid",
            gridTemplateColumns: "minmax(310px, 360px) minmax(0, 1fr)",
            gap: 20,
            alignItems: "start",
          }}
        >
          <div
            style={{
              position: "sticky",
              top: 20,
              display: "grid",
              gap: 16,
            }}
          >
            {progressCard}
            <DailyEnergyCard courseId={courseId} />
          </div>

          <CourseMap
            courseId={courseId}
            onChapterSelect={handleMapChapterClick}
          />
        </div>
      ) : (
        <div style={{ marginTop: 16, display: "grid", gap: 16 }}>
          {progressCard}
          <CourseMap
            courseId={courseId}
            onChapterSelect={handleMapChapterClick}
          />
          <DailyEnergyCard courseId={courseId} />
        </div>
      )}

      <ChapterPreviewSheet
        open={selectedChapterIdx !== null}
        courseId={courseId}
        chapter={selectedChapter}
        metrics={selectedMetrics}
        passedQuizzes={passedQuizzes}
        quizScores={quizScores}
        xpReward={xpPerChapter}
        onClose={() => setSelectedChapterIdx(null)}
        onStartChapter={handleStartChapter}
      />

      <ChapterProductionModal
        job={activeModalKey ? productionJobs[activeModalKey] ?? null : null}
        totalChapters={totalChapters}
        open={!!activeModalKey && !!productionJobs[activeModalKey]}
        onMinimize={() => {
          if (activeModalKey) minimizeProduction(activeModalKey);
        }}
        onOpenChapter={handleOpenChapterRoute}
        onRetry={() => {
          const activeJob = activeModalKey
            ? productionJobs[activeModalKey]
            : null;
          if (!activeJob) return;
          const ch = chapters[activeJob.chapterIndex];
          void startChapterCraft({
            courseId,
            chapterIndex: activeJob.chapterIndex,
            chapterTitle: activeJob.chapterTitle,
            subtopicTitles: (ch?.subtopics ?? []).map((s) => s.title),
            getToken,
            force: true,
          });
        }}
        onClose={closeProductionModal}
      />

      {!activeModalKey && minimizedKey && productionJobs[minimizedKey] && (
        <ChapterProductionPill
          job={productionJobs[minimizedKey]}
          onRestore={() => {
            const job = productionJobs[minimizedKey];
            if (job?.stage === "ready") {
              handleOpenChapterRoute(job.chapterIndex);
              dismissProductionJob(minimizedKey);
              return;
            }
            openProductionModal(minimizedKey);
          }}
          onDismiss={() => dismissProductionJob(minimizedKey)}
        />
      )}
    </div>
  );
}
