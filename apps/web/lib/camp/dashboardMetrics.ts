import { MONTH_LABELS, parseDateKeyUTC, toDateKeyUTC } from "@yuinx/core";
import type { DayActivity } from "../../data/stats";
import type { Course } from "../../types/course";
import type { CourseEnrollment } from "../../types/courseEnrollment";
import { resolveCourseProgress } from "../course/chapterProgress";

export type AnalyticsRange = "last_week" | "this_week" | "last_month";

export interface AnalyticsBarItem {
  key: string;
  label: string;
  value: number;
  heightPct: number;
  tone: "teal" | "charcoal" | "gray";
}

export interface AnalyticsSummary {
  bars: AnalyticsBarItem[];
  deltaPercent: number;
  calloutText: string;
  isFallback: boolean;
}

const FALLBACK_BARS: Record<AnalyticsRange, number[]> = {
  last_week: [44, 58, 86, 63, 32, 72, 61],
  this_week: [52, 68, 92, 74, 48, 80, 66],
  last_month: [60, 74, 65, 88, 54, 79, 70],
};

const WEEK_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export function buildAnalyticsSummary(
  days: DayActivity[],
  range: AnalyticsRange,
  today: Date = new Date(),
): AnalyticsSummary {
  const byDate = new Map<string, number>();
  for (const d of days) {
    if (d && typeof d.date === "string") {
      byDate.set(d.date, Number.isFinite(d.count) ? d.count : 0);
    }
  }

  const todayUtc = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
  );
  const dayMs = 24 * 60 * 60 * 1000;
  const mondayOffset = (todayUtc.getUTCDay() + 6) % 7;
  const thisMonday = new Date(todayUtc.getTime() - mondayOffset * dayMs);

  const rangeStart =
    range === "this_week"
      ? thisMonday
      : range === "last_week"
        ? new Date(thisMonday.getTime() - 7 * dayMs)
        : new Date(thisMonday.getTime() - 21 * dayMs);

  const values: number[] = [];
  const keys: string[] = [];

  for (let i = 0; i < 7; i += 1) {
    if (range === "last_month") {
      let bucket = 0;
      for (let d = 0; d < 4; d += 1) {
        const dt = new Date(rangeStart.getTime() + (i * 4 + d) * dayMs);
        bucket += byDate.get(toDateKeyUTC(dt)) ?? 0;
      }
      values.push(bucket);
      keys.push(toDateKeyUTC(new Date(rangeStart.getTime() + i * 4 * dayMs)));
    } else {
      const dt = new Date(rangeStart.getTime() + i * dayMs);
      const key = toDateKeyUTC(dt);
      values.push(byDate.get(key) ?? 0);
      keys.push(key);
    }
  }

  const totalCurrent = values.reduce((sum, v) => sum + v, 0);

  if (totalCurrent === 0) {
    const heights = FALLBACK_BARS[range];
    const maxVal = Math.max(...heights);
    const minVal = Math.min(...heights);
    return {
      isFallback: true,
      deltaPercent: 25,
      calloutText: "This week learning time tracking is higher than last week",
      bars: heights.map((heightPct, idx) => ({
        key: keys[idx] ?? `day-${idx}`,
        label: WEEK_SHORT[idx],
        value: Math.round(heightPct * 0.6),
        heightPct,
        tone:
          heightPct === maxVal
            ? "teal"
            : heightPct === minVal
              ? "charcoal"
              : "gray",
      })),
    };
  }

  let prevTotal = 0;
  for (let i = 0; i < 7; i += 1) {
    const prevDate = new Date(rangeStart.getTime() - (7 - i) * dayMs);
    prevTotal += byDate.get(toDateKeyUTC(prevDate)) ?? 0;
  }

  const maxVal = Math.max(...values);
  const minVal = Math.min(...values);
  const deltaPercent =
    prevTotal > 0
      ? Math.round(((totalCurrent - prevTotal) / prevTotal) * 100)
      : 25;

  const bars: AnalyticsBarItem[] = values.map((val, idx) => {
    const heightPct =
      maxVal > 0 ? Math.max(24, Math.round((val / maxVal) * 88)) : 28;
    const tone: AnalyticsBarItem["tone"] =
      val === maxVal
        ? "teal"
        : val === minVal && val < maxVal
          ? "charcoal"
          : "gray";

    return {
      key: keys[idx],
      label: range === "last_month" ? `W${idx + 1}` : WEEK_SHORT[idx],
      value: val,
      heightPct,
      tone,
    };
  });

  const calloutText =
    deltaPercent >= 0
      ? "This week learning time tracking is higher than last week"
      : "Learning time is slightly lower than the previous period";

  return {
    bars,
    deltaPercent: Math.abs(deltaPercent),
    calloutText,
    isFallback: false,
  };
}

export interface CompletionSummary {
  completedPct: number;
  pendingPct: number;
  inactivePct: number;
  completedCount: number;
  pendingCount: number;
  inactiveCount: number;
  totalCount: number;
  isFallback: boolean;
}

export function buildCompletionSummary(
  courses: Course[],
  enrollments: CourseEnrollment[],
  passedQuizzes: Record<string, boolean>,
): CompletionSummary {
  const activeCourses = courses.filter((c) => !c.id.startsWith("generating_"));
  const seen = new Set(activeCourses.map((c) => c.id));
  const items: { progress: number; completed: boolean }[] = [];

  for (const course of activeCourses) {
    const enrollment = enrollments.find((e) => e.courseId === course.id);
    const progress = resolveCourseProgress(course, enrollment, passedQuizzes);
    items.push({
      progress,
      completed: Boolean(enrollment?.isCompleted || progress >= 1),
    });
  }

  for (const enrollment of enrollments) {
    if (seen.has(enrollment.courseId)) continue;
    seen.add(enrollment.courseId);
    const progress =
      enrollment.isCompleted
        ? 1
        : typeof enrollment.progress === "number"
          ? Math.max(0, Math.min(1, enrollment.progress > 1 ? enrollment.progress / 100 : enrollment.progress))
          : 0;
    items.push({
      progress,
      completed: Boolean(enrollment.isCompleted || progress >= 1),
    });
  }

  if (items.length === 0) {
    return {
      completedPct: 60,
      pendingPct: 30,
      inactivePct: 10,
      completedCount: 6,
      pendingCount: 3,
      inactiveCount: 1,
      totalCount: 10,
      isFallback: true,
    };
  }

  let completedCount = 0;
  let pendingCount = 0;
  let inactiveCount = 0;

  for (const item of items) {
    if (item.completed) completedCount += 1;
    else if (item.progress > 0) pendingCount += 1;
    else inactiveCount += 1;
  }

  const total = items.length;
  const completedPct = Math.round((completedCount / total) * 100);
  const pendingPct = Math.round((pendingCount / total) * 100);
  const inactivePct = Math.max(0, 100 - completedPct - pendingPct);

  return {
    completedPct,
    pendingPct,
    inactivePct,
    completedCount,
    pendingCount,
    inactiveCount,
    totalCount: total,
    isFallback: false,
  };
}

export interface StreakDayPill {
  key: string;
  label: string;
  dateNumber: string;
  count: number;
  isActive: boolean;
  isToday: boolean;
}

export interface WeeklyStreakView {
  monthLabel: string;
  days: StreakDayPill[];
}

export function buildWeeklyStreakView(
  days: DayActivity[],
  weekOffset = 0,
  lastCheckInDate?: string | null,
  today: Date = new Date(),
): WeeklyStreakView {
  const byDate = new Map<string, number>();
  for (const d of days) {
    if (d && typeof d.date === "string") {
      byDate.set(d.date, Number.isFinite(d.count) ? d.count : 0);
    }
  }
  if (lastCheckInDate) {
    byDate.set(lastCheckInDate, Math.max(1, byDate.get(lastCheckInDate) ?? 0));
  }

  const dayMs = 24 * 60 * 60 * 1000;
  const todayUtc = new Date(
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
  );
  const todayKey = toDateKeyUTC(todayUtc);
  const mondayOffset = (todayUtc.getUTCDay() + 6) % 7;
  const monday = new Date(
    todayUtc.getTime() - mondayOffset * dayMs + weekOffset * 7 * dayMs,
  );

  const pills: StreakDayPill[] = [];
  for (let i = 0; i < 7; i += 1) {
    const dt = new Date(monday.getTime() + i * dayMs);
    const key = toDateKeyUTC(dt);
    const count = byDate.get(key) ?? 0;
    pills.push({
      key,
      label: WEEK_SHORT[i],
      dateNumber: String(dt.getUTCDate()),
      count,
      isActive: count > 0,
      isToday: key === todayKey,
    });
  }

  const midDate = parseDateKeyUTC(pills[3]?.key ?? todayKey);
  const monthLabel = `${MONTH_LABELS[midDate.getUTCMonth()]} ${midDate.getUTCFullYear()}`;

  return { monthLabel, days: pills };
}
