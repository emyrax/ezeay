"use client";

import { ChapterCelebrationOverlay } from "@/components/lesson/ChapterCelebrationOverlay";
import { ChapterKnowledgeQuizModal } from "@/components/lesson/ChapterKnowledgeQuizModal";
import { LessonCheckpointCard } from "@/components/lesson/LessonCheckpointCard";
import { LessonCompleteCard } from "@/components/lesson/LessonCompleteCard";
import { LessonProgress } from "@/components/lesson/LessonProgress";
import { LessonStage } from "@/components/lesson/LessonStage";
import Mascot from "@/components/onboarding/Mascot";
import QuestGlyph3D from "@/components/quest/QuestGlyph3D";
import { iconTile3D } from "@/components/quest/questVisuals";
import { useLesson } from "@/hooks/useLesson";
import { useResponsive } from "@/hooks/useResponsive";
import { useThemeColors } from "@/hooks/useTheme";
import { parseChaptersList } from "@/lib/course/chapterProgress";
import { useProfile } from "@/lib/profile";
import { useChapterProductionStore } from "@/store/chapterProductionStore";
import { useEnrollmentStore } from "@/store/courseEnrollmentStore";
import { useProgressStore } from "@/store/courseProgressStore";
import { useCourseStore } from "@/store/courseStore";
import { useStatsStore } from "@/store/statsStore";
import { useAuth } from "@clerk/nextjs";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { isDemoCourseId, isDemoModeActive } from "@/lib/demo/demoMode";
import { demoCourse } from "@/data/demoCourse";
import type { MixedQuizGradeResult } from "@/lib/core";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export default function CourseLessonPage() {
  const params = useParams<{
    courseId: string;
    chapterIndex: string;
    subtopicIndex: string;
  }>();
  const courseId = params?.courseId ?? "";
  const chapterIndex = params?.chapterIndex
    ? Number.parseInt(params.chapterIndex, 10)
    : 0;
  const subtopicIndex = params?.subtopicIndex
    ? Number.parseInt(params.subtopicIndex, 10)
    : 0;

  const theme = useThemeColors();
  const reducedMotion = usePrefersReducedMotion();
  const { isWebWide } = useResponsive();
  const router = useRouter();
  const { getToken } = useAuth();
  const { profile } = useProfile();
  const demoActive = isDemoCourseId(courseId) || isDemoModeActive();

  const storedCourse = useCourseStore((s) => s.getCourseById(courseId));
  const course = storedCourse ?? (isDemoCourseId(courseId) ? demoCourse : undefined);
  const enrollment = useEnrollmentStore((s) =>
    s.enrollments.find((e) => e.courseId === courseId),
  );
  const enroll = useEnrollmentStore((s) => s.enroll);
  const updateEnrollmentProgress = useEnrollmentStore((s) => s.updateProgress);
  const markSlidesFinished = useProgressStore((s) => s.markSlidesFinished);
  const markSubtopicCompleted = useProgressStore(
    (s) => s.markSubtopicCompleted,
  );
  const recordQuizAttempt = useProgressStore((s) => s.recordQuizAttempt);
  const recordQuizScore = useProgressStore((s) => s.recordQuizScore);
  const isQuizPassed = useProgressStore((s) => s.isQuizPassed);
  const getProgressDetails = useProgressStore((s) => s.getProgressDetails);
  const getCompletionPercent = useProgressStore((s) => s.getCompletionPercent);
  const recordActivity = useStatsStore((s) => s.recordActivity);

  const {
    data: lesson,
    isLoading,
    building,
    stageLabel,
    error,
  } = useLesson(courseId, chapterIndex, subtopicIndex);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [celebrationGrade, setCelebrationGrade] =
    useState<MixedQuizGradeResult | null>(null);
  const prefetchUpcoming = useChapterProductionStore((s) => s.prefetchUpcoming);

  useEffect(() => {
    setCurrentIndex(0);
    setFinished(false);
  }, [courseId, chapterIndex, subtopicIndex, lesson?.id]);

  // While the learner reads/listens to this lesson, silently craft & save
  // the next subtopics (and cloud audio) in the background.
  useEffect(() => {
    if (demoActive || !lesson || !course || !profile) return;
    const chapters = parseChaptersList(course.chapters);
    if (chapters.length === 0) return;
    void prefetchUpcoming({
      courseId,
      chapters,
      currentChapterIndex: chapterIndex,
      currentSubtopicIndex: subtopicIndex,
      getToken,
      limit: 2,
    });
  }, [
    demoActive,
    lesson,
    course,
    profile,
    courseId,
    chapterIndex,
    subtopicIndex,
    getToken,
    prefetchUpcoming,
  ]);

  const slides = lesson?.slides ?? [];
  const total = slides.length;
  const currentSlide = slides[currentIndex] ?? null;

  const completeLessonAndSync = useCallback(async () => {
    markSlidesFinished(courseId, chapterIndex, subtopicIndex);
    if (demoActive) return;
    try {
      let targetEnrollment = enrollment;
      if (!targetEnrollment && profile?.uid) {
        await enroll(profile.uid, courseId, getToken);
        targetEnrollment = useEnrollmentStore
          .getState()
          .getEnrollmentForCourse(courseId);
      }
      if (targetEnrollment) {
        const chaptersList = parseChaptersList(course?.chapters);
        const totalSubtopics = chaptersList.reduce(
          (sum, ch) => sum + (ch.subtopics?.length ?? 0),
          0,
        );
        const pct = getCompletionPercent(courseId, totalSubtopics);
        const details = getProgressDetails(courseId);
        await updateEnrollmentProgress(
          targetEnrollment.id,
          chapterIndex,
          pct,
          details,
          getToken,
        );
      }
    } catch {
      // Local slide completion is already saved; network sync will retry cleanly later.
    }
  }, [
    markSlidesFinished,
    demoActive,
    courseId,
    chapterIndex,
    subtopicIndex,
    profile?.uid,
    getToken,
    enrollment,
    enroll,
    course?.chapters,
    getCompletionPercent,
    getProgressDetails,
    updateEnrollmentProgress,
  ]);

  const handleQuizPassed = useCallback(
    async (result: MixedQuizGradeResult) => {
      recordQuizAttempt(courseId, chapterIndex, subtopicIndex);
      recordQuizScore(courseId, chapterIndex, subtopicIndex, result.scorePct);
      markSubtopicCompleted(courseId, chapterIndex, subtopicIndex);
      setCelebrationGrade(result);

      if (demoActive) return;

      try {
        if (profile?.uid) {
          await recordActivity(profile.uid, getToken, 1);
        }
        let targetEnrollment = enrollment;
        if (!targetEnrollment && profile?.uid) {
          await enroll(profile.uid, courseId, getToken);
          targetEnrollment = useEnrollmentStore
            .getState()
            .getEnrollmentForCourse(courseId);
        }
        if (targetEnrollment) {
          const chaptersList = parseChaptersList(course?.chapters);
          const totalSubtopics = chaptersList.reduce(
            (sum, ch) => sum + (ch.subtopics?.length ?? 0),
            0,
          );
          const currentCh = chaptersList[chapterIndex];
          const chSubCount = currentCh?.subtopics?.length ?? 1;
          const chapterDone = Array.from({ length: chSubCount }).every(
            (_, si) =>
              si === subtopicIndex || isQuizPassed(courseId, chapterIndex, si),
          );
          const nextChapterIdx =
            chapterDone && chapterIndex + 1 < chaptersList.length
              ? chapterIndex + 1
              : chapterIndex;
          const pct = getCompletionPercent(courseId, totalSubtopics);
          const details = getProgressDetails(courseId);
          await updateEnrollmentProgress(
            targetEnrollment.id,
            nextChapterIdx,
            pct,
            details,
            getToken,
          );
        }
      } catch {
        // Local mastery state is persisted; enrollment sync will retry later.
      }
    },
    [
      recordQuizAttempt,
      recordQuizScore,
      markSubtopicCompleted,
      demoActive,
      courseId,
      chapterIndex,
      subtopicIndex,
      profile?.uid,
      recordActivity,
      getToken,
      enrollment,
      enroll,
      course?.chapters,
      isQuizPassed,
      getCompletionPercent,
      getProgressDetails,
      updateEnrollmentProgress,
    ],
  );

  const handleNext = useCallback(() => {
    if (currentIndex >= total - 1) {
      setFinished(true);
      void completeLessonAndSync();
      return;
    }
    setCurrentIndex((idx) => idx + 1);
  }, [currentIndex, total, completeLessonAndSync]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((idx) => (idx <= 0 ? 0 : idx - 1));
  }, []);

  useEffect(() => {
    if (finished || quizOpen || celebrationGrade !== null || total === 0) return;

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target) {
        const tag = target.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          target.isContentEditable
        ) {
          return;
        }
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
      } else if (event.key === "ArrowLeft" && currentIndex > 0) {
        event.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [finished, quizOpen, celebrationGrade, total, currentIndex, handleNext, handlePrev]);

  if (isLoading) {
    return (
      <div
        style={{
          flex: 1,
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
          color: theme.textMuted,
          fontSize: 14,
          padding: 24,
          textAlign: "center",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            className="savannah-beacon"
            style={iconTile3D("#60A5FA", "#2563EB", 46, 14)}
          >
            <QuestGlyph3D name="layers" size={26} />
          </div>
          <Mascot action="emitting_energy" size={68} />
          <div
            className="savannah-beacon"
            style={iconTile3D("#FDBA74", "#EA580C", 46, 14)}
          >
            <QuestGlyph3D name="spark" size={26} />
          </div>
        </div>
        <div style={{ fontSize: 17, fontWeight: 800, color: theme.text }}>
          {building ? "Crafting your lesson…" : "Opening lesson…"}
        </div>
        <div
          style={{ fontSize: 13, color: theme.textSecondary, maxWidth: 360 }}
        >
          {stageLabel}
        </div>
      </div>
    );
  }

  if (error) {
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
        <span>{error}</span>
        <button
          type="button"
          onClick={() =>
            router.replace(`/app/course/${courseId}/chapter/${chapterIndex}`)
          }
          style={{
            marginTop: 4,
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
          Back to chapter
        </button>
      </div>
    );
  }

  if (!lesson || !currentSlide) {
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
        <span>This lesson has no slides yet.</span>
        <button
          type="button"
          onClick={() =>
            router.replace(`/app/course/${courseId}/chapter/${chapterIndex}`)
          }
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
          Go back
        </button>
      </div>
    );
  }

  const audioUrl =
    currentSlide.audioUrl ??
    lesson.audio?.find((clip) => clip.slideId === currentSlide.id)?.url;

  return (
    <div
      style={{
        width: "100%",
        maxWidth: isWebWide ? 960 : "100%",
        margin: "0 auto",
        padding: "20px 16px",
        paddingBottom: isWebWide ? 32 : 24,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          marginBottom: 16,
          paddingBottom: 16,
          borderBottom: `1px solid ${theme.border}`,
        }}
      >
        <Link
          href={`/app/course/${courseId}/chapter/${chapterIndex}`}
          style={{
            color: theme.textMuted,
            fontSize: 13,
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          ← Back to chapter
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span
            style={{
              fontSize: 12,
              color: theme.textSecondary,
              fontWeight: 500,
            }}
          >
            Slide {currentIndex + 1} of {total}
          </span>
        </div>
      </div>

      {finished ? (
        <LessonCompleteCard
          total={total}
          chapterIndex={chapterIndex}
          totalChapters={Math.max(
            1,
            parseChaptersList(course?.chapters).length,
          )}
          chapterTitle={
            parseChaptersList(course?.chapters)[chapterIndex]?.title ??
            `Chapter ${chapterIndex + 1}`
          }
          quizPassed={isQuizPassed(courseId, chapterIndex, subtopicIndex)}
          onTestKnowledge={() => setQuizOpen(true)}
          onReplay={() => {
            setCurrentIndex(0);
            setFinished(false);
          }}
          onDone={() =>
            router.replace(`/app/course/${courseId}/chapter/${chapterIndex}`)
          }
        />
      ) : (
        <div>
          <div
            key={currentSlide.id}
            style={{
              transition: reducedMotion ? "none" : "opacity 220ms ease",
            }}
          >
            <LessonStage
              slide={currentSlide}
              index={currentIndex}
              total={total}
            />

            <LessonProgress index={currentIndex} total={total} />

            {currentSlide.checkpoint ? (
              <LessonCheckpointCard
                key={currentSlide.id}
                checkpoint={currentSlide.checkpoint}
                onSolved={() => {}}
                onContinue={handleNext}
              />
            ) : null}

            {currentSlide.narration && (
              <div
                style={{
                  marginTop: 20,
                  background: theme.surface,
                  borderRadius: 16,
                  border: `1px solid ${theme.border}`,
                  padding: "16px 20px",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: 0.65,
                    textTransform: "uppercase",
                    color: theme.textMuted,
                    marginBottom: 6,
                  }}
                >
                  {audioUrl ? "Voice Narration & Notes" : "Lesson Notes"}
                </div>
                {audioUrl && (
                  <audio
                    controls
                    src={audioUrl}
                    style={{
                      width: "100%",
                      margin: "8px 0 12px",
                    }}
                  >
                    Your browser does not support the audio element.
                  </audio>
                )}
                <p
                  style={{
                    margin: 0,
                    fontSize: 13.5,
                    lineHeight: 1.6,
                    color: theme.textSecondary,
                  }}
                >
                  {currentSlide.narration}
                </p>
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginTop: 28,
              paddingTop: 20,
              borderTop: `1px solid ${theme.border}`,
            }}
          >
            <button
              type="button"
              onClick={handlePrev}
              style={{
                padding: "9px 16px",
                border: `1px solid ${theme.border}`,
                borderRadius: 12,
                background: theme.surface,
                color: theme.text,
                fontSize: 13,
                fontWeight: 600,
                cursor: currentIndex <= 0 ? "not-allowed" : "pointer",
                opacity: currentIndex <= 0 ? 0.4 : 1,
              }}
              disabled={currentIndex <= 0}
            >
              ← Previous
            </button>

            {isWebWide && (
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 600,
                  color: theme.textMuted,
                }}
              >
                Use ← / → keys to navigate slides
              </span>
            )}

            <button
              type="button"
              onClick={handleNext}
              style={{
                padding: "9px 18px",
                border: `1px solid ${currentIndex >= total - 1 ? theme.primary : theme.border}`,
                borderRadius: 12,
                background:
                  currentIndex >= total - 1 ? theme.primary : theme.surfaceAlt,
                color: currentIndex >= total - 1 ? "#FFFFFF" : theme.text,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {currentIndex >= total - 1 ? "Finish →" : "Next →"}
            </button>
          </div>
        </div>
      )}
      <ChapterKnowledgeQuizModal
        open={quizOpen}
        courseId={courseId}
        chapterIndex={chapterIndex}
        subtopicIndex={subtopicIndex}
        chapterTitle={
          parseChaptersList(course?.chapters)[chapterIndex]?.title ??
          `Chapter ${chapterIndex + 1}`
        }
        getToken={getToken}
        onClose={() => setQuizOpen(false)}
        onQuizPassed={(result) => void handleQuizPassed(result)}
      />
      {(() => {
        const chaptersList = parseChaptersList(course?.chapters);
        const currentCh = chaptersList[chapterIndex];
        const chSubCount = currentCh?.subtopics?.length ?? 1;
        const chapterDone = Array.from({ length: chSubCount }).every((_, si) =>
          isQuizPassed(courseId, chapterIndex, si),
        );
        const hasNextSub = subtopicIndex + 1 < chSubCount;
        const chaptersListing = chaptersList.map((ch, idx) => {
          const count = Math.max(1, ch.subtopics?.length ?? 1);
          const done = Array.from({ length: count }).every((_, si) =>
            isQuizPassed(courseId, idx, si),
          );
          return {
            index: idx,
            title: ch.title ?? `Chapter ${idx + 1}`,
            completed: done,
            isCurrent: idx === chapterIndex,
          };
        });
        const xpEarned = Math.max(
          40,
          Math.round((celebrationGrade?.scorePct ?? 80) * 1.5),
        );
        return (
          <ChapterCelebrationOverlay
            open={celebrationGrade !== null}
            grade={celebrationGrade}
            courseId={courseId}
            chapterIndex={chapterIndex}
            chapterTitle={currentCh?.title ?? `Chapter ${chapterIndex + 1}`}
            totalChapters={Math.max(1, chaptersList.length)}
            chapterCompleted={chapterDone}
            hasNextSubtopic={hasNextSub}
            xpEarned={xpEarned}
            chaptersListing={chaptersListing}
            onGoToSavannahMap={() => {
              setCelebrationGrade(null);
              setQuizOpen(false);
              router.push(`/app/course/${courseId}`);
            }}
            onNextLesson={
              hasNextSub
                ? () => {
                    setCelebrationGrade(null);
                    setQuizOpen(false);
                    router.push(
                      `/app/course/${courseId}/chapter/${chapterIndex}/lesson/${subtopicIndex + 1}`,
                    );
                  }
                : undefined
            }
            onReviewFeedback={() => setCelebrationGrade(null)}
          />
        );
      })()}
    </div>
  );
}
