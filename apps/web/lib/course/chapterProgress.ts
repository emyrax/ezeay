import type { Chapter } from "../../types/chapter";
import { normalizeProgress } from "../quest/courseCardMetrics";

export const SAVANNAH_NODE_KEYS = [
  "acacia_trailhead",
  "sunstone_oasis",
  "baobab_sanctuary",
  "lions_ridge",
  "zambezi_crossing",
  "termite_citadel",
  "elephant_arch",
  "giraffe_lookout",
  "rhino_bastion",
  "starlight_campfire",
  "savanna_boma",
  "kilimanjaro_summit",
] as const;

export type SavannahNodeKey = (typeof SAVANNAH_NODE_KEYS)[number];

export type ChapterNodeState = "passed" | "current" | "unlocked" | "locked";

export interface ChapterNodeMetrics {
  chapterIndex: number;
  state: ChapterNodeState;
  passedCount: number;
  totalSubtopics: number;
  progressFraction: number;
  stars: 0 | 1 | 2 | 3;
  nodeKey: SavannahNodeKey;
  isFinalBoss: boolean;
}

export interface ParsedProgressDetails {
  passedQuizzes: Record<string, boolean>;
  completedSubtopics: Record<string, boolean>;
  quizAttempts: Record<string, number>;
  quizScores: Record<string, number>;
}

export interface EnrollmentProgressInput {
  courseId: string;
  progressDetails?: string;
  chapterTotal?: number;
}

export function savannahNodeForChapter(
  chapterIndex: number,
  totalChapters: number,
): SavannahNodeKey {
  if (totalChapters > 1 && chapterIndex === totalChapters - 1) {
    return "kilimanjaro_summit";
  }
  const safeIdx = Math.max(0, chapterIndex);
  return SAVANNAH_NODE_KEYS[safeIdx % (SAVANNAH_NODE_KEYS.length - 1)];
}

export function parseChaptersList(raw: unknown): Chapter[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw as Chapter[];
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Chapter[]) : [];
    } catch {
      return [];
    }
  }
  return [];
}

/**
 * Parses enrollment.progressDetails across both canonical mobile/server JSON
 * (`passedQuizzes`, `completedSubtopics`, `quizAttempts`, `quizScores`) and
 * legacy array format (`passedSubtopics: ["chapter_0_1"]`).
 */
export function parseEnrollmentProgressDetails(
  courseId: string,
  progressDetails?: string,
): ParsedProgressDetails {
  const empty: ParsedProgressDetails = {
    passedQuizzes: {},
    completedSubtopics: {},
    quizAttempts: {},
    quizScores: {},
  };
  if (!progressDetails) return empty;

  try {
    const parsed = JSON.parse(progressDetails) as Record<string, unknown>;
    if (!parsed || typeof parsed !== "object") return empty;

    if (
      parsed.passedQuizzes &&
      typeof parsed.passedQuizzes === "object" &&
      !Array.isArray(parsed.passedQuizzes)
    ) {
      for (const [k, v] of Object.entries(
        parsed.passedQuizzes as Record<string, unknown>,
      )) {
        if (v) empty.passedQuizzes[k] = true;
      }
    }

    if (
      parsed.completedSubtopics &&
      typeof parsed.completedSubtopics === "object" &&
      !Array.isArray(parsed.completedSubtopics)
    ) {
      for (const [k, v] of Object.entries(
        parsed.completedSubtopics as Record<string, unknown>,
      )) {
        if (v) empty.completedSubtopics[k] = true;
      }
    }

    if (
      parsed.quizAttempts &&
      typeof parsed.quizAttempts === "object" &&
      !Array.isArray(parsed.quizAttempts)
    ) {
      for (const [k, v] of Object.entries(
        parsed.quizAttempts as Record<string, unknown>,
      )) {
        if (typeof v === "number" && Number.isFinite(v)) {
          empty.quizAttempts[k] = v;
        }
      }
    }

    if (
      parsed.quizScores &&
      typeof parsed.quizScores === "object" &&
      !Array.isArray(parsed.quizScores)
    ) {
      for (const [k, v] of Object.entries(
        parsed.quizScores as Record<string, unknown>,
      )) {
        if (typeof v === "number" && Number.isFinite(v)) {
          empty.quizScores[k] = v;
        }
      }
    }

    if (Array.isArray(parsed.passedSubtopics)) {
      for (const entry of parsed.passedSubtopics) {
        if (typeof entry !== "string") continue;
        const match = /^chapter_(\d+)_(\d+)$/.exec(entry);
        if (!match) continue;
        const key = `${courseId}_${match[1]}_${match[2]}`;
        empty.passedQuizzes[key] = true;
        empty.completedSubtopics[key] = true;
      }
    }

    return empty;
  } catch {
    return empty;
  }
}

export function computeChapterStars(
  courseId: string,
  chapterIndex: number,
  totalSubtopics: number,
  allPassed: boolean,
  quizScores: Record<string, number>,
): 0 | 1 | 2 | 3 {
  if (!allPassed) return 0;
  if (totalSubtopics <= 0) return 3;

  let scored = 0;
  let totalScore = 0;
  for (let i = 0; i < totalSubtopics; i++) {
    const score = quizScores[`${courseId}_${chapterIndex}_${i}`];
    if (typeof score === "number" && Number.isFinite(score)) {
      totalScore += score;
      scored++;
    }
  }
  if (scored === 0) return 3;
  const avg = totalScore / scored;
  if (avg >= 90) return 3;
  if (avg >= 75) return 2;
  return 1;
}

export function buildChapterNodeMetrics(params: {
  courseId: string;
  chapters: Chapter[];
  passedQuizzes: Record<string, boolean>;
  quizScores?: Record<string, number>;
  enrollmentCurrentChapter?: number;
}): {
  nodes: ChapterNodeMetrics[];
  completedChapters: number;
  firstIncompleteIndex: number;
} {
  const {
    courseId,
    chapters,
    passedQuizzes,
    quizScores = {},
    enrollmentCurrentChapter = 0,
  } = params;

  const totalChapters = chapters.length;
  if (totalChapters === 0) {
    return { nodes: [], completedChapters: 0, firstIncompleteIndex: 0 };
  }

  const perChapter = chapters.map((ch, idx) => {
    const totalSubtopics = ch.subtopics?.length ?? 0;
    let passedCount = 0;
    for (let si = 0; si < totalSubtopics; si++) {
      if (passedQuizzes[`${courseId}_${idx}_${si}`]) {
        passedCount++;
      }
    }
    const allDone = totalSubtopics > 0 && passedCount >= totalSubtopics;
    return { totalSubtopics, passedCount, allDone };
  });

  const firstIncompleteRaw = perChapter.findIndex((c) => !c.allDone);
  const firstIncompleteIndex =
    firstIncompleteRaw === -1
      ? totalChapters - 1
      : Math.max(firstIncompleteRaw, Math.min(enrollmentCurrentChapter, totalChapters - 1));

  const completedChapters = perChapter.filter((c) => c.allDone).length;

  const nodes: ChapterNodeMetrics[] = perChapter.map((c, idx) => {
    let state: ChapterNodeState;
    if (c.allDone) {
      state = "passed";
    } else if (idx === firstIncompleteIndex) {
      state = "current";
    } else if (idx < firstIncompleteIndex || c.passedCount > 0) {
      state = "unlocked";
    } else {
      state = "locked";
    }

    const progressFraction =
      c.totalSubtopics > 0
        ? Math.min(1, c.passedCount / c.totalSubtopics)
        : c.allDone
          ? 1
          : 0;

    return {
      chapterIndex: idx,
      state,
      passedCount: c.passedCount,
      totalSubtopics: c.totalSubtopics,
      progressFraction,
      stars: computeChapterStars(
        courseId,
        idx,
        c.totalSubtopics,
        c.allDone,
        quizScores,
      ),
      nodeKey: savannahNodeForChapter(idx, totalChapters),
      isFinalBoss: totalChapters > 1 && idx === totalChapters - 1,
    };
  });

  return { nodes, completedChapters, firstIncompleteIndex };
}

function parseLegacyPassedSubtopics(progressDetails?: string): string[] {
  if (!progressDetails) return [];
  try {
    const parsed = JSON.parse(progressDetails) as { passedSubtopics?: unknown };
    return Array.isArray(parsed.passedSubtopics)
      ? parsed.passedSubtopics.filter(
          (item): item is string => typeof item === "string",
        )
      : [];
  } catch {
    return [];
  }
}

export function getCompletedSubtopicCount(
  courseId: string,
  chapterIndex: number,
  enrollments: EnrollmentProgressInput[],
): number {
  const enrollment = enrollments.find((e) => e.courseId === courseId);
  if (!enrollment) return 0;

  const legacy = parseLegacyPassedSubtopics(enrollment.progressDetails);
  if (legacy.length > 0) {
    return legacy.filter((p) => {
      const idx = parseInt(p.split("_")[1] ?? "", 10);
      return !Number.isNaN(idx) && idx < chapterIndex;
    }).length;
  }

  const parsed = parseEnrollmentProgressDetails(
    courseId,
    enrollment.progressDetails,
  );
  return Object.keys(parsed.passedQuizzes).filter((key) => {
    if (!key.startsWith(`${courseId}_`)) return false;
    const rest = key.slice(courseId.length + 1);
    const ch = parseInt(rest.split("_")[0] ?? "", 10);
    return !Number.isNaN(ch) && ch < chapterIndex;
  }).length;
}

export function getProgressDetails(
  courseId: string,
  _chapterIndex: number,
  enrollments: EnrollmentProgressInput[],
): { completed: number; total: number; passed: string[] } {
  const enrollment = enrollments.find((e) => e.courseId === courseId);
  if (!enrollment) return { completed: 0, total: 0, passed: [] };

  const legacy = parseLegacyPassedSubtopics(enrollment.progressDetails);
  if (legacy.length > 0) {
    return {
      completed: legacy.length,
      total: enrollment.chapterTotal ?? 0,
      passed: legacy,
    };
  }

  const parsed = parseEnrollmentProgressDetails(
    courseId,
    enrollment.progressDetails,
  );
  const passed = Object.keys(parsed.passedQuizzes);
  return {
    completed: passed.length,
    total: enrollment.chapterTotal ?? 0,
    passed,
  };
}

/**
 * Resolves normalized 0..1 course progress by combining enrollment state,
 * `enrollment.progressDetails`, local `passedQuizzes`, and `course.progress`.
 */
export function resolveCourseProgress(
  course: { id: string; chapters?: unknown; progress?: number },
  enrollment?: {
    isCompleted?: boolean;
    progress?: number;
    progressDetails?: string;
  },
  passedQuizzes: Record<string, boolean> = {},
): number {
  if (enrollment?.isCompleted) return 1;

  const chapters = parseChaptersList(course.chapters);
  const fromDetails = parseEnrollmentProgressDetails(
    course.id,
    enrollment?.progressDetails,
  ).passedQuizzes;

  const mergedPassed = { ...fromDetails, ...passedQuizzes };
  let totalSubtopics = 0;
  let passedCount = 0;

  chapters.forEach((ch, chIdx) => {
    const subs = ch.subtopics ?? [];
    totalSubtopics += subs.length;
    subs.forEach((_, subIdx) => {
      if (mergedPassed[`${course.id}_${chIdx}_${subIdx}`]) {
        passedCount += 1;
      }
    });
  });

  const subtopicFraction =
    totalSubtopics > 0 ? Math.min(1, passedCount / totalSubtopics) : 0;
  const storedFraction = normalizeProgress(
    enrollment?.progress ?? course.progress,
  );

  return Math.max(storedFraction, subtopicFraction);
}
