export type ProductionStage =
  | "checking"
  | "slides"
  | "audio"
  | "finalizing"
  | "ready"
  | "error";

export type SubtopicProductionStatus =
  | "pending"
  | "checking"
  | "generating_slides"
  | "generating_audio"
  | "ready"
  | "error";

export interface SubtopicProductionState {
  index: number;
  title: string;
  status: SubtopicProductionStatus;
  lessonId?: string;
  error?: string;
}

export interface ChapterProductionJob {
  key: string;
  courseId: string;
  chapterIndex: number;
  chapterTitle: string;
  stage: ProductionStage;
  subtopics: SubtopicProductionState[];
  completedUnits: number;
  totalUnits: number;
  progressPercent: number;
  statusLabel: string;
  detailLabel: string;
  audioWarning?: string | null;
  error?: string | null;
  firstLessonReady?: boolean;
  hasFailures?: boolean;
  startedAt: number;
  finishedAt?: number;
}

export interface LessonLike {
  id: string;
  status?: string;
  slides?: Array<{ id: string }>;
  audio?: Array<{ slideId: string; url?: string }>;
  audioError?: string;
}

export interface CourseLessonReadiness {
  chapterIndex: number;
  subtopicIndex: number;
  lessonId: string;
  status: string;
  hasScript: boolean;
  hasAudio: boolean;
  slideCount: number;
  audioCount: number;
}

export interface CourseChapterReadiness {
  chapterIndex: number;
  totalSubtopics: number;
  scriptReadySubtopics: number;
  audioReadySubtopics: number;
  hasAllScripts: boolean;
  hasAllAudio: boolean;
  isReady: boolean;
}

export interface CourseLessonsStatusResponse {
  courseId: string;
  lessons: CourseLessonReadiness[];
  chapters: CourseChapterReadiness[];
}

export interface PrefetchLessonTarget {
  chapterIndex: number;
  subtopicIndex: number;
  hasScript: boolean;
  hasAudio: boolean;
  lessonId?: string;
}

export interface ChapterProductionAdapters<TLesson extends LessonLike = LessonLike> {
  getLesson: (
    courseId: string,
    chapterIndex: number,
    subtopicIndex: number,
  ) => Promise<TLesson>;
  generateLesson: (
    courseId: string,
    chapterIndex: number,
    subtopicIndex: number,
  ) => Promise<TLesson>;
  generateAudio: (lessonId: string) => Promise<TLesson>;
  isMissingLessonError: (err: unknown) => boolean;
  formatError: (err: unknown, fallback: string) => string;
  onUpdate: (job: ChapterProductionJob) => void;
  isCancelled?: () => boolean;
}

export function chapterJobKey(courseId: string, chapterIndex: number): string {
  return `${courseId}:${chapterIndex}`;
}

export function lessonHasCompleteAudio(lesson: LessonLike): boolean {
  if (lesson.status === "audio_ready") return true;
  const slides = lesson.slides ?? [];
  if (slides.length === 0) return true;
  const audio = lesson.audio ?? [];
  const withUrl = new Set(audio.filter((c) => !!c.url).map((c) => c.slideId));
  return slides.every((s) => withUrl.has(s.id));
}

export function computeProductionPercent(
  subtopics: SubtopicProductionState[],
  stage: ProductionStage,
): number {
  if (stage === "ready") return 100;
  if (subtopics.length === 0) {
    return stage === "finalizing" ? 95 : 15;
  }
  const weight: Record<SubtopicProductionStatus, number> = {
    pending: 0,
    checking: 0.12,
    generating_slides: 0.42,
    generating_audio: 0.78,
    ready: 1,
    error: 0,
  };
  const sum = subtopics.reduce((acc, s) => acc + weight[s.status], 0);
  const pct = Math.round((sum / subtopics.length) * 94);
  return Math.max(stage === "checking" ? 5 : 8, Math.min(96, pct));
}

export function createInitialProductionJob(params: {
  courseId: string;
  chapterIndex: number;
  chapterTitle: string;
  subtopicTitles: string[];
}): ChapterProductionJob {
  const { courseId, chapterIndex, chapterTitle, subtopicTitles } = params;
  return {
    key: chapterJobKey(courseId, chapterIndex),
    courseId,
    chapterIndex,
    chapterTitle,
    stage: "checking",
    subtopics: subtopicTitles.map((title, index) => ({
      index,
      title,
      status: "pending",
    })),
    completedUnits: 0,
    totalUnits: Math.max(1, subtopicTitles.length),
    progressPercent: 6,
    statusLabel: "Inspecting chapter blueprint",
    detailLabel: `Checking ${subtopicTitles.length || 1} lesson${subtopicTitles.length === 1 ? "" : "s"}…`,
    audioWarning: null,
    error: null,
    startedAt: Date.now(),
  };
}

/**
 * Builds a completed job snapshot for chapters already persisted in DB + cloud storage.
 */
export function buildReadyChapterJob(params: {
  courseId: string;
  chapterIndex: number;
  chapterTitle: string;
  subtopicTitles: string[];
  lessonIds?: Array<string | undefined>;
}): ChapterProductionJob {
  const { courseId, chapterIndex, chapterTitle, subtopicTitles, lessonIds } = params;
  return {
    key: chapterJobKey(courseId, chapterIndex),
    courseId,
    chapterIndex,
    chapterTitle,
    stage: "ready",
    subtopics: subtopicTitles.map((title, index) => ({
      index,
      title,
      status: "ready",
      lessonId: lessonIds?.[index],
    })),
    completedUnits: subtopicTitles.length,
    totalUnits: Math.max(1, subtopicTitles.length),
    progressPercent: 100,
    statusLabel: "Chapter ready!",
    detailLabel: `${subtopicTitles.length} lesson${subtopicTitles.length === 1 ? "" : "s"} saved & ready`,
    audioWarning: null,
    error: null,
    startedAt: Date.now(),
    finishedAt: Date.now(),
  };
}

/**
 * Selects the next subtopics across the active chapter and the following chapter
 * that still need script generation or cloud audio synthesis.
 */
export function buildUpcomingPrefetchTargets(params: {
  chapters: Array<{ subtopics?: Array<unknown> }>;
  lessons?: CourseLessonReadiness[];
  currentChapterIndex: number;
  currentSubtopicIndex?: number;
  limit?: number;
}): PrefetchLessonTarget[] {
  const {
    chapters,
    lessons = [],
    currentChapterIndex,
    currentSubtopicIndex = -1,
    limit = 3,
  } = params;
  const byCoord = new Map<string, CourseLessonReadiness>();
  for (const item of lessons) {
    byCoord.set(`${item.chapterIndex}:${item.subtopicIndex}`, item);
  }

  const targets: PrefetchLessonTarget[] = [];
  for (let ch = Math.max(0, currentChapterIndex); ch < chapters.length; ch++) {
    const subCount = chapters[ch]?.subtopics?.length ?? 0;
    const startSub = ch === currentChapterIndex ? currentSubtopicIndex + 1 : 0;
    for (let sub = Math.max(0, startSub); sub < subCount; sub++) {
      const existing = byCoord.get(`${ch}:${sub}`);
      const hasScript = existing?.hasScript ?? false;
      const hasAudio = existing?.hasAudio ?? false;
      if (!hasScript || !hasAudio) {
        targets.push({
          chapterIndex: ch,
          subtopicIndex: sub,
          hasScript,
          hasAudio,
          lessonId: existing?.lessonId,
        });
        if (targets.length >= limit) return targets;
      }
    }
  }
  return targets;
}

/**
 * Orchestrates checking and background AI generation of every ungenerated
 * lesson script (slides, visuals, checkpoints) and narration audio in a chapter.
 */
export async function runChapterProduction<TLesson extends LessonLike>(
  params: {
    courseId: string;
    chapterIndex: number;
    chapterTitle: string;
    subtopicTitles: string[];
  },
  adapters: ChapterProductionAdapters<TLesson>,
): Promise<ChapterProductionJob> {
  const { courseId, chapterIndex, chapterTitle, subtopicTitles } = params;
  const subtopics: SubtopicProductionState[] = subtopicTitles.map(
    (title, index) => ({
      index,
      title,
      status: "pending",
    }),
  );

  let currentJob = createInitialProductionJob(params);
  let audioWarning: string | null = null;

  const emit = (patch: Partial<ChapterProductionJob>) => {
    const stage = patch.stage ?? currentJob.stage;
    const nextSubtopics = patch.subtopics ?? subtopics.map((s) => ({ ...s }));
    const completedUnits = nextSubtopics.filter((s) => s.status === "ready").length;
    const firstLessonReady =
      patch.firstLessonReady ??
      (nextSubtopics.length === 0 || nextSubtopics[0]?.status === "ready");
    currentJob = {
      ...currentJob,
      ...patch,
      subtopics: nextSubtopics,
      completedUnits,
      totalUnits: Math.max(1, nextSubtopics.length),
      firstLessonReady,
      progressPercent:
        patch.progressPercent ?? computeProductionPercent(nextSubtopics, stage),
    };
    adapters.onUpdate(currentJob);
  };

  emit({});

  if (subtopicTitles.length === 0) {
    emit({
      stage: "ready",
      progressPercent: 100,
      firstLessonReady: true,
      hasFailures: false,
      statusLabel: "Chapter ready",
      detailLabel: "All materials prepared",
      finishedAt: Date.now(),
    });
    return currentJob;
  }

  for (let i = 0; i < subtopicTitles.length; i++) {
    if (adapters.isCancelled?.()) return currentJob;

    const title = subtopicTitles[i] ?? `Lesson ${i + 1}`;
    try {
      subtopics[i] = { ...subtopics[i], status: "checking" };
      emit({
        stage: "checking",
        statusLabel: `Checking lesson ${i + 1} of ${subtopicTitles.length}`,
        detailLabel: title,
      });

      let lesson: TLesson;
      try {
        lesson = await adapters.getLesson(courseId, chapterIndex, i);
      } catch (err) {
        if (!adapters.isMissingLessonError(err)) {
          throw err;
        }
        if (adapters.isCancelled?.()) return currentJob;

        subtopics[i] = { ...subtopics[i], status: "generating_slides" };
        emit({
          stage: "slides",
          statusLabel: `Crafting slides (${i + 1}/${subtopicTitles.length})`,
          detailLabel: `Writing visuals & checkpoints for "${title}"`,
        });

        lesson = await adapters.generateLesson(courseId, chapterIndex, i);
      }

      if (adapters.isCancelled?.()) return currentJob;

      if (!lessonHasCompleteAudio(lesson)) {
        subtopics[i] = {
          ...subtopics[i],
          status: "generating_audio",
          lessonId: lesson.id,
        };
        emit({
          stage: "audio",
          statusLabel: `Recording narration (${i + 1}/${subtopicTitles.length})`,
          detailLabel: `Synthesizing voice audio for "${title}"`,
        });

        try {
          lesson = await adapters.generateAudio(lesson.id);
          if (lesson.audioError) {
            audioWarning = lesson.audioError;
          }
        } catch (audioErr) {
          audioWarning = adapters.formatError(
            audioErr,
            "Voice narration could not be synthesized for every slide.",
          );
        }
      }

      subtopics[i] = {
        ...subtopics[i],
        status: "ready",
        lessonId: lesson.id,
      };
      emit({
        stage: i === subtopicTitles.length - 1 ? "finalizing" : "slides",
        statusLabel:
          i === subtopicTitles.length - 1
            ? "Polishing chapter experience"
            : `Lesson ${i + 1} crafted`,
        detailLabel:
          i === subtopicTitles.length - 1
            ? `Finalizing ${chapterTitle}`
            : `Preparing next lesson…`,
        audioWarning,
      });
    } catch (subErr) {
      const subMsg = adapters.formatError(
        subErr,
        `Could not craft "${title}". Will retry in background.`,
      );
      subtopics[i] = {
        ...subtopics[i],
        status: "error",
        error: subMsg,
      };
      emit({
        statusLabel: `Retrying remaining lessons`,
        detailLabel: `"${title}" paused — continuing chapter`,
        audioWarning,
      });
    }
  }

  const failures = subtopics.filter((s) => s.status === "error");
  const firstReady = subtopics[0]?.status === "ready";
  const anyReady = subtopics.some((s) => s.status === "ready");

  if (failures.length === 0) {
    emit({
      stage: "ready",
      progressPercent: 100,
      firstLessonReady: true,
      hasFailures: false,
      statusLabel: "Chapter ready!",
      detailLabel: `${subtopicTitles.length} lesson${subtopicTitles.length === 1 ? "" : "s"} crafted with slides & audio`,
      audioWarning,
      error: null,
      finishedAt: Date.now(),
    });
    return currentJob;
  }

  if (firstReady || anyReady) {
    const readyCount = subtopics.filter((s) => s.status === "ready").length;
    emit({
      stage: firstReady ? "ready" : "error",
      firstLessonReady: firstReady,
      hasFailures: true,
      progressPercent: Math.max(25, computeProductionPercent(subtopics, "slides")),
      statusLabel: firstReady
        ? "Lesson 1 ready · Finishing the rest"
        : "Partial progress saved",
      detailLabel: `${readyCount}/${subtopicTitles.length} saved to database. Retrying failed lessons in background…`,
      audioWarning,
      error: failures[0]?.error ?? null,
      finishedAt: firstReady ? Date.now() : undefined,
    });
    return currentJob;
  }

  const message = failures[0]?.error ?? "Could not finish crafting this chapter. Please try again.";
  emit({
    stage: "error",
    firstLessonReady: false,
    hasFailures: true,
    statusLabel: "Production paused",
    detailLabel: message,
    error: message,
    audioWarning,
  });
  return currentJob;
}
