import { create } from "zustand";
import { readJSON, removeKey, writeJSON } from "../lib/storage";
import { parseEnrollmentProgressDetails } from "../lib/course/chapterProgress";

const PROGRESS_STORAGE_KEY = "yuinx_course_progress_v1";

interface PersistedProgress {
  completedSubtopics: Record<string, boolean>;
  passedQuizzes: Record<string, boolean>;
  quizAttempts: Record<string, number>;
  quizScores: Record<string, number>;
}

interface ProgressState extends PersistedProgress {
  loaded: boolean;
  loadProgress: () => void;
  markSlidesFinished: (
    courseId: string,
    chapterIndex: number,
    subtopicIndex: number,
  ) => void;
  markSubtopicCompleted: (
    courseId: string,
    chapterIndex: number,
    subtopicIndex: number,
  ) => void;
  recordQuizAttempt: (
    courseId: string,
    chapterIndex: number,
    subtopicIndex: number,
  ) => void;
  recordQuizScore: (
    courseId: string,
    chapterIndex: number,
    subtopicIndex: number,
    score: number,
  ) => void;
  isQuizPassed: (
    courseId: string,
    chapterIndex: number,
    subtopicIndex: number,
  ) => boolean;
  isSubtopicUnlocked: (
    courseId: string,
    chapterIndex: number,
    subtopicIndex: number,
    prevChapterSubtopicCount?: number,
  ) => boolean;
  getCompletionPercent: (courseId: string, totalSubtopics: number) => number;
  getProgressDetails: (courseId: string) => string;
  loadProgressFromDetails: (courseId: string, details: string) => void;
  clearProgress: () => void;
  reset: () => void;
}

export function subtopicKey(
  courseId: string,
  chapterIndex: number,
  subtopicIndex: number,
): string {
  return `${courseId}_${chapterIndex}_${subtopicIndex}`;
}

function persistProgress(state: PersistedProgress): void {
  writeJSON(PROGRESS_STORAGE_KEY, {
    completedSubtopics: state.completedSubtopics,
    passedQuizzes: state.passedQuizzes,
    quizAttempts: state.quizAttempts,
    quizScores: state.quizScores,
  });
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  completedSubtopics: {},
  passedQuizzes: {},
  quizAttempts: {},
  quizScores: {},
  loaded: false,

  reset: () =>
    set({
      completedSubtopics: {},
      passedQuizzes: {},
      quizAttempts: {},
      quizScores: {},
      loaded: false,
    }),

  loadProgress: () => {
    const stored = readJSON<Partial<PersistedProgress>>(PROGRESS_STORAGE_KEY);
    if (stored) {
      set({
        completedSubtopics: stored.completedSubtopics ?? {},
        passedQuizzes: stored.passedQuizzes ?? {},
        quizAttempts: stored.quizAttempts ?? {},
        quizScores: stored.quizScores ?? {},
        loaded: true,
      });
      return;
    }
    set({ loaded: true });
  },

  isQuizPassed: (courseId, chapterIndex, subtopicIndex) =>
    !!get().passedQuizzes[subtopicKey(courseId, chapterIndex, subtopicIndex)],

  isSubtopicUnlocked: (
    courseId,
    chapterIndex,
    subtopicIndex,
    prevChapterSubtopicCount = 0,
  ) => {
    if (chapterIndex === 0 && subtopicIndex === 0) return true;
    const passed = get().passedQuizzes;
    if (subtopicIndex > 0) {
      return !!passed[subtopicKey(courseId, chapterIndex, subtopicIndex - 1)];
    }
    if (chapterIndex > 0 && prevChapterSubtopicCount > 0) {
      return !!passed[
        subtopicKey(courseId, chapterIndex - 1, prevChapterSubtopicCount - 1)
      ];
    }
    return false;
  },

  getCompletionPercent: (courseId, totalSubtopics) => {
    if (totalSubtopics <= 0) return 0;
    const prefix = `${courseId}_`;
    const passed = Object.keys(get().passedQuizzes).filter(
      (k) => k.startsWith(prefix) && get().passedQuizzes[k],
    ).length;
    return Math.min(100, Math.round((passed / totalSubtopics) * 100));
  },

  markSlidesFinished: (courseId, chapterIndex, subtopicIndex) => {
    const key = subtopicKey(courseId, chapterIndex, subtopicIndex);
    const state = get();
    if (state.completedSubtopics[key]) return;
    const next: PersistedProgress = {
      completedSubtopics: { ...state.completedSubtopics, [key]: true },
      passedQuizzes: state.passedQuizzes,
      quizAttempts: state.quizAttempts,
      quizScores: state.quizScores,
    };
    set({ completedSubtopics: next.completedSubtopics });
    persistProgress(next);
  },

  markSubtopicCompleted: (courseId, chapterIndex, subtopicIndex) => {
    const key = subtopicKey(courseId, chapterIndex, subtopicIndex);
    const state = get();
    const next: PersistedProgress = {
      completedSubtopics: { ...state.completedSubtopics, [key]: true },
      passedQuizzes: { ...state.passedQuizzes, [key]: true },
      quizAttempts: state.quizAttempts,
      quizScores: state.quizScores,
    };
    set(next);
    persistProgress(next);
  },

  recordQuizAttempt: (courseId, chapterIndex, subtopicIndex) => {
    const key = subtopicKey(courseId, chapterIndex, subtopicIndex);
    const state = get();
    const next: PersistedProgress = {
      ...state,
      quizAttempts: {
        ...state.quizAttempts,
        [key]: (state.quizAttempts[key] ?? 0) + 1,
      },
    };
    set({ quizAttempts: next.quizAttempts });
    persistProgress(next);
  },

  recordQuizScore: (courseId, chapterIndex, subtopicIndex, score) => {
    const key = subtopicKey(courseId, chapterIndex, subtopicIndex);
    const state = get();
    const current = state.quizScores[key] ?? 0;
    if (score <= current) return;
    const next: PersistedProgress = {
      ...state,
      quizScores: { ...state.quizScores, [key]: score },
    };
    set({ quizScores: next.quizScores });
    persistProgress(next);
  },

  getProgressDetails: (courseId) => {
    const state = get();
    const prefix = `${courseId}_`;
    const passedQuizzes: Record<string, boolean> = {};
    const completedSubtopics: Record<string, boolean> = {};
    const quizAttempts: Record<string, number> = {};
    const quizScores: Record<string, number> = {};

    for (const [k, v] of Object.entries(state.passedQuizzes)) {
      if (k.startsWith(prefix) && v) passedQuizzes[k] = true;
    }
    for (const [k, v] of Object.entries(state.completedSubtopics)) {
      if (k.startsWith(prefix) && v) completedSubtopics[k] = true;
    }
    for (const [k, v] of Object.entries(state.quizAttempts)) {
      if (k.startsWith(prefix)) quizAttempts[k] = v;
    }
    for (const [k, v] of Object.entries(state.quizScores)) {
      if (k.startsWith(prefix)) quizScores[k] = v;
    }

    return JSON.stringify({
      passedQuizzes,
      completedSubtopics,
      quizAttempts,
      quizScores,
    });
  },

  loadProgressFromDetails: (courseId, details) => {
    const parsed = parseEnrollmentProgressDetails(courseId, details);
    const state = get();
    const mergedPassed = { ...state.passedQuizzes, ...parsed.passedQuizzes };
    const mergedCompleted = {
      ...state.completedSubtopics,
      ...parsed.completedSubtopics,
    };
    const mergedAttempts = { ...state.quizAttempts, ...parsed.quizAttempts };
    const mergedScores = { ...state.quizScores };

    for (const [k, score] of Object.entries(parsed.quizScores)) {
      if (score > (mergedScores[k] ?? 0)) {
        mergedScores[k] = score;
      }
    }

    const next: PersistedProgress = {
      passedQuizzes: mergedPassed,
      completedSubtopics: mergedCompleted,
      quizAttempts: mergedAttempts,
      quizScores: mergedScores,
    };
    set(next);
    persistProgress(next);
  },

  clearProgress: () => {
    removeKey(PROGRESS_STORAGE_KEY);
    set({
      completedSubtopics: {},
      passedQuizzes: {},
      quizAttempts: {},
      quizScores: {},
    });
  },
}));
