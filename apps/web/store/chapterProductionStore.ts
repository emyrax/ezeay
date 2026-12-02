import { create } from "zustand";
import {
  buildReadyChapterJob,
  buildUpcomingPrefetchTargets,
  chapterJobKey,
  createInitialProductionJob,
  runChapterProduction,
  type ChapterProductionJob,
  type CourseLessonsStatusResponse,
} from "@yuinx/core";
import { ApiError, friendlyError, webApi } from "../lib/api";

interface ChapterDescriptor {
  title: string;
  subtopics?: Array<{ title: string }>;
}

interface StartChapterCraftParams {
  courseId: string;
  chapterIndex: number;
  chapterTitle: string;
  subtopicTitles: string[];
  getToken: () => Promise<string | null>;
  force?: boolean;
}

interface SyncReadinessParams {
  courseId: string;
  chapters: ChapterDescriptor[];
  getToken: () => Promise<string | null>;
}

interface PrefetchUpcomingParams {
  courseId: string;
  chapters: ChapterDescriptor[];
  currentChapterIndex: number;
  currentSubtopicIndex?: number;
  getToken: () => Promise<string | null>;
  limit?: number;
}

interface ChapterProductionStore {
  jobs: Record<string, ChapterProductionJob>;
  readinessByCourse: Record<string, CourseLessonsStatusResponse>;
  activeModalKey: string | null;
  minimizedKey: string | null;
  syncCourseReadiness: (
    params: SyncReadinessParams,
  ) => Promise<CourseLessonsStatusResponse | null>;
  prefetchUpcoming: (params: PrefetchUpcomingParams) => Promise<void>;
  startChapterCraft: (
    params: StartChapterCraftParams,
  ) => Promise<ChapterProductionJob>;
  openModal: (key: string) => void;
  minimize: (key: string) => void;
  closeModal: () => void;
  dismissJob: (key: string) => void;
  getJob: (courseId: string, chapterIndex: number) => ChapterProductionJob | undefined;
}

const activePromises = new Map<string, Promise<ChapterProductionJob>>();
const prefetchInflight = new Set<string>();
const backgroundRetryLoops = new Set<string>();

async function runBackgroundRetryLoop(params: {
  key: string;
  courseId: string;
  chapterIndex: number;
  chapterTitle: string;
  subtopicTitles: string[];
  getToken: () => Promise<string | null>;
  onJob: (job: ChapterProductionJob) => void;
  onStatus: (status: CourseLessonsStatusResponse) => void;
}) {
  const { key, courseId, chapterIndex, chapterTitle, subtopicTitles, getToken, onJob, onStatus } =
    params;
  if (backgroundRetryLoops.has(key)) return;
  backgroundRetryLoops.add(key);

  try {
    const maxAttempts = 5;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      await new Promise((r) => setTimeout(r, attempt === 0 ? 1200 : 4000));
      const token = await getToken();
      if (!token) return;

      const result = await runChapterProduction(
        { courseId, chapterIndex, chapterTitle, subtopicTitles },
        {
          getLesson: async (cId, chIdx, subIdx) =>
            webApi.lessons.get(cId, chIdx, subIdx, (await getToken()) || token),
          generateLesson: async (cId, chIdx, subIdx) =>
            webApi.lessons.generate(
              cId,
              chIdx,
              subIdx,
              (await getToken()) || token,
            ),
          generateAudio: async (lessonId) =>
            webApi.lessons.generateAudio(lessonId, (await getToken()) || token),
          isMissingLessonError: (err) =>
            err instanceof ApiError &&
            (err.code === "lesson_missing" ||
              err.code === "lesson_stale" ||
              err.status === 404),
          formatError: (err, fallback) => friendlyError(err, fallback),
          onUpdate: onJob,
        },
      );

      try {
        const refreshed = await webApi.lessons.status(
          courseId,
          (await getToken()) || token,
        );
        onStatus(refreshed);
      } catch {
        // Ignore status refresh errors in background loop.
      }

      if (!result.hasFailures && result.stage === "ready") {
        return;
      }
    }
  } finally {
    backgroundRetryLoops.delete(key);
  }
}

export const useChapterProductionStore = create<ChapterProductionStore>(
  (set, get) => ({
    jobs: {},
    readinessByCourse: {},
    activeModalKey: null,
    minimizedKey: null,

    getJob: (courseId, chapterIndex) =>
      get().jobs[chapterJobKey(courseId, chapterIndex)],

    openModal: (key) => set({ activeModalKey: key, minimizedKey: null }),

    minimize: (key) =>
      set((state) => ({
        activeModalKey: state.activeModalKey === key ? null : state.activeModalKey,
        minimizedKey: key,
      })),

    closeModal: () => set({ activeModalKey: null }),

    dismissJob: (key) =>
      set((state) => {
        const next = { ...state.jobs };
        delete next[key];
        return {
          jobs: next,
          activeModalKey: state.activeModalKey === key ? null : state.activeModalKey,
          minimizedKey: state.minimizedKey === key ? null : state.minimizedKey,
        };
      }),

    syncCourseReadiness: async ({ courseId, chapters, getToken }) => {
      if (!courseId || courseId.startsWith("generating_")) return null;
      try {
        const token = await getToken();
        if (!token) return null;
        const status = await webApi.lessons.status(courseId, token);

        set((state) => {
          const nextJobs = { ...state.jobs };
          for (const chSummary of status.chapters) {
            if (!chSummary.isReady) continue;
            const key = chapterJobKey(courseId, chSummary.chapterIndex);
            const existing = nextJobs[key];
            if (existing && existing.stage !== "ready" && existing.stage !== "error") {
              continue;
            }
            const ch = chapters[chSummary.chapterIndex];
            const subTitles = (ch?.subtopics ?? []).map((s) => s.title);
            const lessonIds = subTitles.map(
              (_, subIdx) =>
                status.lessons.find(
                  (l) =>
                    l.chapterIndex === chSummary.chapterIndex &&
                    l.subtopicIndex === subIdx,
                )?.lessonId,
            );
            nextJobs[key] = buildReadyChapterJob({
              courseId,
              chapterIndex: chSummary.chapterIndex,
              chapterTitle: ch?.title ?? `Chapter ${chSummary.chapterIndex + 1}`,
              subtopicTitles: subTitles,
              lessonIds,
            });
          }
          return {
            readinessByCourse: {
              ...state.readinessByCourse,
              [courseId]: status,
            },
            jobs: nextJobs,
          };
        });

        return status;
      } catch {
        return null;
      }
    },

    prefetchUpcoming: async ({
      courseId,
      chapters,
      currentChapterIndex,
      currentSubtopicIndex = -1,
      getToken,
      limit = 2,
    }) => {
      if (!courseId || courseId.startsWith("generating_") || chapters.length === 0) {
        return;
      }
      const token = await getToken();
      if (!token) return;

      let status: CourseLessonsStatusResponse | null =
        get().readinessByCourse[courseId] ?? null;
      if (!status) {
        status = await get().syncCourseReadiness({ courseId, chapters, getToken });
      }

      const targets = buildUpcomingPrefetchTargets({
        chapters,
        lessons: status?.lessons ?? [],
        currentChapterIndex,
        currentSubtopicIndex,
        limit,
      });

      for (const target of targets) {
        const coordKey = `${courseId}:${target.chapterIndex}:${target.subtopicIndex}`;
        if (prefetchInflight.has(coordKey)) continue;
        prefetchInflight.add(coordKey);
        try {
          const freshToken = (await getToken()) || token;
          if (!target.hasScript) {
            await webApi.lessons.generate(
              courseId,
              target.chapterIndex,
              target.subtopicIndex,
              freshToken,
              { includeAudio: true },
            );
          } else if (!target.hasAudio && target.lessonId) {
            await webApi.lessons.generateAudio(target.lessonId, freshToken);
          } else {
            await webApi.lessons.generate(
              courseId,
              target.chapterIndex,
              target.subtopicIndex,
              freshToken,
              { includeAudio: true },
            );
          }
        } catch {
          // Background pre-generation is best-effort and silent.
        } finally {
          prefetchInflight.delete(coordKey);
        }
      }

      await get().syncCourseReadiness({ courseId, chapters, getToken });
    },

    startChapterCraft: async ({
      courseId,
      chapterIndex,
      chapterTitle,
      subtopicTitles,
      getToken,
      force = false,
    }) => {
      const key = chapterJobKey(courseId, chapterIndex);
      const existing = get().jobs[key];

      if (!force && existing) {
        if (existing.stage === "ready") {
          return existing;
        }
        if (existing.stage !== "error") {
          set({ activeModalKey: key, minimizedKey: null });
          const inflight = activePromises.get(key);
          if (inflight) return inflight;
        }
      }

      const task = (async () => {
        const token = await getToken();
        const initial = createInitialProductionJob({
          courseId,
          chapterIndex,
          chapterTitle,
          subtopicTitles,
        });

        if (!token) {
          const failed: ChapterProductionJob = {
            ...initial,
            stage: "error",
            statusLabel: "Sign in required",
            detailLabel: "Your session expired. Please sign in again.",
            error: "Your session expired. Please sign in again.",
          };
          set((state) => ({
            jobs: { ...state.jobs, [key]: failed },
            activeModalKey: key,
            minimizedKey: null,
          }));
          return failed;
        }

        // Silent pre-check against persisted DB + Cloudinary state so already
        // generated chapters open immediately without flashing a crafting modal.
        if (!force) {
          try {
            const status = await webApi.lessons.status(courseId, token);
            const chStatus = status.chapters.find(
              (c) => c.chapterIndex === chapterIndex,
            );
            set((state) => ({
              readinessByCourse: {
                ...state.readinessByCourse,
                [courseId]: status,
              },
            }));
            const firstLessonSaved = status.lessons.some(
              (l) =>
                l.chapterIndex === chapterIndex &&
                l.subtopicIndex === 0 &&
                l.hasScript,
            );
            if (chStatus?.isReady || firstLessonSaved) {
              const lessonIds = subtopicTitles.map(
                (_, subIdx) =>
                  status.lessons.find(
                    (l) =>
                      l.chapterIndex === chapterIndex &&
                      l.subtopicIndex === subIdx,
                  )?.lessonId,
              );
              const readyJob: ChapterProductionJob = {
                ...buildReadyChapterJob({
                  courseId,
                  chapterIndex,
                  chapterTitle,
                  subtopicTitles,
                  lessonIds,
                }),
                hasFailures: !chStatus?.isReady,
              };
              set((state) => ({
                jobs: { ...state.jobs, [key]: readyJob },
              }));
              if (!chStatus?.isReady) {
                void runBackgroundRetryLoop({
                  key,
                  courseId,
                  chapterIndex,
                  chapterTitle,
                  subtopicTitles,
                  getToken,
                  onJob: (job) =>
                    set((state) => ({
                      jobs: { ...state.jobs, [key]: job },
                    })),
                  onStatus: (refreshed) =>
                    set((state) => ({
                      readinessByCourse: {
                        ...state.readinessByCourse,
                        [courseId]: refreshed,
                      },
                    })),
                });
              }
              return readyJob;
            }
          } catch {
            // Fall through to full check/generation if status endpoint fails.
          }
        }

        set((state) => ({
          jobs: { ...state.jobs, [key]: initial },
          activeModalKey: key,
          minimizedKey: null,
        }));

        const result = await runChapterProduction(
          { courseId, chapterIndex, chapterTitle, subtopicTitles },
          {
            getLesson: async (cId, chIdx, subIdx) =>
              webApi.lessons.get(cId, chIdx, subIdx, (await getToken()) || token),
            generateLesson: async (cId, chIdx, subIdx) =>
              webApi.lessons.generate(
                cId,
                chIdx,
                subIdx,
                (await getToken()) || token,
              ),
            generateAudio: async (lessonId) =>
              webApi.lessons.generateAudio(
                lessonId,
                (await getToken()) || token,
              ),
            isMissingLessonError: (err) =>
              err instanceof ApiError &&
              (err.code === "lesson_missing" ||
                err.code === "lesson_stale" ||
                err.status === 404),
            formatError: (err, fallback) => friendlyError(err, fallback),
            onUpdate: (job) => {
              set((state) => ({
                jobs: { ...state.jobs, [key]: job },
              }));
            },
          },
        );

        if (result.stage === "ready" || result.hasFailures) {
          try {
            const refreshed = await webApi.lessons.status(
              courseId,
              (await getToken()) || token,
            );
            set((state) => ({
              readinessByCourse: {
                ...state.readinessByCourse,
                [courseId]: refreshed,
              },
            }));
          } catch {
            // Ignore secondary refresh errors.
          }
        }

        if (result.hasFailures) {
          void runBackgroundRetryLoop({
            key,
            courseId,
            chapterIndex,
            chapterTitle,
            subtopicTitles,
            getToken,
            onJob: (job) =>
              set((state) => ({
                jobs: { ...state.jobs, [key]: job },
              })),
            onStatus: (refreshed) =>
              set((state) => ({
                readinessByCourse: {
                  ...state.readinessByCourse,
                  [courseId]: refreshed,
                },
              })),
          });
        }

        return result;
      })().finally(() => {
        activePromises.delete(key);
      });

      activePromises.set(key, task);
      return task;
    },
  }),
);
