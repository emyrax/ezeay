import type { Course } from "../../types/course";

type ChapterCarrier = Pick<Course, "totalChapters"> & {
  chapters?: unknown;
};

/**
 * Count a course's chapters.
 *
 * `GET /api/courses` returns raw Drizzle rows, so `chapters` can arrive as a
 * JSON string even though the client type says `Chapter[]`. Never trust
 * `.length` on it directly — a string's length is its character count.
 */
export function chapterCountOf(course: ChapterCarrier): number {
  const raw = course.chapters;

  const fromArray = (value: unknown): number => {
    return Array.isArray(value) && value.length > 0 ? value.length : 0;
  };

  const direct = fromArray(raw);
  if (direct > 0) return direct;

  if (typeof raw === "string") {
    try {
      const parsed: unknown = JSON.parse(raw);
      const parsedCount = fromArray(parsed);
      if (parsedCount > 0) return parsedCount;
    } catch {
      // Not JSON — fall back to totalChapters below.
    }
  }

  return Math.max(0, Math.trunc(course.totalChapters ?? 0));
}
