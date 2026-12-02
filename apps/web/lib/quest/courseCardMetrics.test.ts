import assert from "node:assert/strict";
import test from "node:test";
import {
  courseCtaLabel,
  courseRating,
  courseReviewCount,
  courseTimeLeft,
  normalizeProgress,
} from "./courseCardMetrics";

test("courseCtaLabel shows Start Now at 0, Resume while in progress, Review course at 100%", () => {
  assert.equal(courseCtaLabel(undefined), "Start Now");
  assert.equal(courseCtaLabel(0), "Start Now");
  assert.equal(courseCtaLabel(0.25), "Resume");
  assert.equal(courseCtaLabel(45), "Resume");
  assert.equal(courseCtaLabel(1), "Review course");
  assert.equal(courseCtaLabel(100), "Review course");
});

test("normalizeProgress handles 0-1 and 0-100 scales", () => {
  assert.equal(normalizeProgress(undefined), 0);
  assert.equal(normalizeProgress(0), 0);
  assert.equal(normalizeProgress(0.55), 0.55);
  assert.equal(normalizeProgress(1), 1);
  assert.equal(normalizeProgress(55), 0.55);
  assert.equal(normalizeProgress(100), 1);
  assert.equal(normalizeProgress(-5), 0);
  assert.equal(normalizeProgress(250), 1);
});

test("courseRating is stable and within range", () => {
  const course = { id: "course-abc" };
  const rating = courseRating(course);
  assert.equal(rating, courseRating(course));
  assert.ok(rating >= 4.3 && rating <= 5.0, `rating ${rating} out of range`);
  assert.equal(Math.round(rating * 10), rating * 10);
});

test("courseReviewCount is stable and within range", () => {
  const course = { id: "course-abc" };
  const count = courseReviewCount(course);
  assert.equal(count, courseReviewCount(course));
  assert.ok(count >= 100 && count <= 1500, `count ${count} out of range`);
  assert.equal(Number.isInteger(count), true);
});

test("courseTimeLeft estimates from remaining chapters", () => {
  const course = { id: "c1", totalChapters: 10, chapters: undefined };
  assert.equal(courseTimeLeft(course, 0), "3.3 hours left");
  assert.equal(courseTimeLeft(course, 0.5), "1.7 hours left");
  assert.equal(courseTimeLeft(course, 1), "Completed");
});

test("courseTimeLeft formats short durations and empty courses", () => {
  const shortCourse = { id: "c2", totalChapters: 2, chapters: undefined };
  assert.equal(courseTimeLeft(shortCourse, 0.5), "20 min left");
  assert.equal(
    courseTimeLeft({ id: "c3", totalChapters: 0, chapters: undefined }, 0),
    "Ready to begin",
  );
});

test("courseTimeLeft ignores raw JSON-string chapters from the API", () => {
  const jsonChapters = JSON.stringify([
    { title: "One" },
    { title: "Two" },
    { title: "Three" },
    { title: "Four" },
  ]);
  const course = { id: "c4", totalChapters: 10, chapters: jsonChapters };
  assert.equal(courseTimeLeft(course, 0), "1.3 hours left");
});

test("courseTimeLeft prefers an array of chapters over totalChapters", () => {
  const course = {
    id: "c5",
    totalChapters: 10,
    chapters: [{ title: "One" }, { title: "Two" }, { title: "Three" }],
  };
  assert.equal(courseTimeLeft(course, 0), "1 hour left");
});

test("courseTimeLeft falls back to totalChapters for an empty chapters array", () => {
  const course = { id: "c6", totalChapters: 3, chapters: [] };
  assert.equal(courseTimeLeft(course, 0), "1 hour left");
});
