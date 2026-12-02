import assert from "node:assert/strict";
import test from "node:test";
import {
  buildAnalyticsSummary,
  buildCompletionSummary,
  buildWeeklyStreakView,
} from "./dashboardMetrics";
import type { Course } from "../../types/course";
import type { CourseEnrollment } from "../../types/courseEnrollment";

test("buildAnalyticsSummary falls back cleanly when activity is empty", () => {
  const summary = buildAnalyticsSummary([], "last_week", new Date("2025-05-01T00:00:00Z"));
  assert.equal(summary.isFallback, true);
  assert.equal(summary.bars.length, 7);
  assert.equal(summary.deltaPercent, 25);
  assert.ok(summary.bars.some((b) => b.tone === "teal"));
});

test("buildAnalyticsSummary computes delta from real activity days", () => {
  const today = new Date("2025-05-07T00:00:00Z"); // Wednesday
  const summary = buildAnalyticsSummary(
    [
      { date: "2025-04-28", count: 2 },
      { date: "2025-04-29", count: 2 },
      { date: "2025-05-05", count: 3 },
      { date: "2025-05-06", count: 5 },
    ],
    "this_week",
    today,
  );
  assert.equal(summary.isFallback, false);
  assert.equal(summary.bars.length, 7);
  assert.equal(summary.bars[1]?.tone, "teal");
  assert.equal(summary.deltaPercent, 100);
});

test("buildCompletionSummary falls back to 60/30/10 when no courses exist", () => {
  const summary = buildCompletionSummary([], [], {});
  assert.equal(summary.isFallback, true);
  assert.equal(summary.completedPct, 60);
  assert.equal(summary.pendingPct, 30);
  assert.equal(summary.inactivePct, 10);
});

test("buildCompletionSummary buckets completed, pending, and inactive courses", () => {
  const courses: Course[] = [
    {
      id: "c1",
      title: "Completed",
      description: "",
      category: "CS",
      difficulty: "Beginner",
      totalChapters: 1,
      rewardXp: 100,
      icon: "book",
      creatorId: "u1",
      progress: 100,
      createdAt: "2025-05-01",
    },
    {
      id: "c2",
      title: "Pending",
      description: "",
      category: "CS",
      difficulty: "Beginner",
      totalChapters: 1,
      rewardXp: 100,
      icon: "book",
      creatorId: "u1",
      progress: 40,
      createdAt: "2025-05-01",
    },
    {
      id: "c3",
      title: "Inactive",
      description: "",
      category: "CS",
      difficulty: "Beginner",
      totalChapters: 1,
      rewardXp: 100,
      icon: "book",
      creatorId: "u1",
      progress: 0,
      createdAt: "2025-05-01",
    },
  ];
  const enrollments: CourseEnrollment[] = [
    {
      id: "e1",
      userId: "u1",
      courseId: "c1",
      currentChapter: 1,
      progress: 100,
      isCompleted: true,
      lastAccessedAt: "2025-05-01",
      createdAt: "2025-05-01",
    },
  ];
  const summary = buildCompletionSummary(courses, enrollments, {});
  assert.equal(summary.isFallback, false);
  assert.equal(summary.completedCount, 1);
  assert.equal(summary.pendingCount, 1);
  assert.equal(summary.inactiveCount, 1);
  assert.equal(summary.completedPct + summary.pendingPct + summary.inactivePct, 100);
});

test("buildWeeklyStreakView produces 7 Monday-Sunday pills and respects check-in date", () => {
  const view = buildWeeklyStreakView(
    [{ date: "2025-04-30", count: 4 }],
    0,
    "2025-05-01",
    new Date("2025-05-01T00:00:00Z"),
  );
  assert.equal(view.days.length, 7);
  assert.equal(view.days[0]?.label, "Mon");
  assert.equal(view.days[0]?.dateNumber, "28");
  assert.equal(view.days[6]?.label, "Sun");
  assert.equal(view.days[6]?.dateNumber, "4");
  assert.equal(view.days[2]?.isActive, true);
  assert.equal(view.days[3]?.isToday, true);
  assert.equal(view.days[3]?.isActive, true);
  assert.equal(view.monthLabel, "May 2025");
});
