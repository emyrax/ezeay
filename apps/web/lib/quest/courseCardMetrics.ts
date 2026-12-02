import { chapterCountOf } from "../course/chapterCount";
import type { Course } from "../../types/course";

const MINUTES_PER_CHAPTER = 20;

function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

export function normalizeProgress(value: number | undefined | null): number {
  if (!value || value <= 0) return 0;
  const normalized = value > 1 ? value / 100 : value;
  return Math.max(0, Math.min(1, normalized));
}

export function courseCtaLabel(progress: number | undefined | null): string {
  const pct = Math.round(normalizeProgress(progress) * 100);
  if (pct <= 0) return "Start Now";
  if (pct >= 100) return "Review course";
  return "Resume";
}

export function courseRating(course: Pick<Course, "id">): number {
  const hash = hashString(`rating:${course.id}`);
  return Math.round((4.3 + (hash % 8) / 10) * 10) / 10;
}

export function courseReviewCount(course: Pick<Course, "id">): number {
  const hash = hashString(`reviews:${course.id}`);
  return 100 + (hash % 1401);
}

export function courseTimeLeft(
  course: Pick<Course, "id" | "totalChapters"> & { chapters?: unknown },
  progress: number,
): string {
  const totalChapters = chapterCountOf(course);
  const pct = normalizeProgress(progress);

  if (totalChapters <= 0) return "Ready to begin";
  if (pct >= 1) return "Completed";

  const remaining = Math.max(1, Math.ceil(totalChapters * (1 - pct)));
  return formatMinutes(remaining * MINUTES_PER_CHAPTER);
}

function formatMinutes(minutes: number): string {
  if (minutes < 60) {
    return `${Math.max(5, Math.round(minutes))} min left`;
  }
  if (minutes >= 60 * 24) {
    const days = Math.round((minutes / (60 * 24)) * 10) / 10;
    const label = Number.isInteger(days) ? days.toFixed(0) : days.toFixed(1);
    return `${label} ${days === 1 ? "day" : "days"} left`;
  }
  const hours = Math.round((minutes / 60) * 10) / 10;
  const label = Number.isInteger(hours) ? hours.toFixed(0) : hours.toFixed(1);
  return `${label} ${hours === 1 ? "hour" : "hours"} left`;
}
