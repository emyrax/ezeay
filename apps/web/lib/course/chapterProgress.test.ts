import assert from "node:assert/strict";
import { test } from "node:test";

import {
  SAVANNAH_NODE_KEYS,
  buildChapterNodeMetrics,
  getCompletedSubtopicCount,
  getProgressDetails,
  parseEnrollmentProgressDetails,
  resolveCourseProgress,
  savannahNodeForChapter,
} from "./chapterProgress";

const mockEnrollment = {
  courseId: "course-1",
  progressDetails: JSON.stringify({
    passedSubtopics: ["chapter_1_0", "chapter_1_1"],
  }),
  chapterTotal: 3,
};

test("getCompletedSubtopicCount counts passed subtopics before given chapter index", () => {
  const result = getCompletedSubtopicCount("course-1", 2, [mockEnrollment]);
  assert.strictEqual(result, 2);
});

test("getCompletedSubtopicCount returns 0 when no enrollment exists", () => {
  const result = getCompletedSubtopicCount("course-99", 1, []);
  assert.strictEqual(result, 0);
});

test("getCompletedSubtopicCount handles undefined progressDetails", () => {
  const result = getCompletedSubtopicCount("course-x", 3, [
    { courseId: "course-x", progressDetails: undefined, chapterTotal: 5 },
  ]);
  assert.strictEqual(result, 0);
});

test("getProgressDetails returns completed/total/passed from enrollment", () => {
  const result = getProgressDetails("course-1", 2, [mockEnrollment]);
  assert.strictEqual(result.completed, 2);
  assert.strictEqual(result.total, 3);
  assert.deepStrictEqual(result.passed, ["chapter_1_0", "chapter_1_1"]);
});

test("getProgressDetails returns zeros when no enrollment", () => {
  const result = getProgressDetails("course-99", 1, []);
  assert.deepStrictEqual(result, { completed: 0, total: 0, passed: [] });
});

test("parseEnrollmentProgressDetails supports canonical mobile passedQuizzes and legacy passedSubtopics", () => {
  const canonical = parseEnrollmentProgressDetails(
    "c1",
    JSON.stringify({
      passedQuizzes: { c1_0_0: true, c1_0_1: true },
      quizScores: { c1_0_0: 100, c1_0_1: 80 },
    }),
  );
  assert.deepStrictEqual(canonical.passedQuizzes, {
    c1_0_0: true,
    c1_0_1: true,
  });
  assert.strictEqual(canonical.quizScores.c1_0_0, 100);

  const legacy = parseEnrollmentProgressDetails(
    "c1",
    JSON.stringify({ passedSubtopics: ["chapter_0_0", "chapter_1_2"] }),
  );
  assert.deepStrictEqual(legacy.passedQuizzes, {
    c1_0_0: true,
    c1_1_2: true,
  });
});

test("SAVANNAH_NODE_KEYS has at least 12 distinct icons and maps final chapter to kilimanjaro_summit", () => {
  assert.ok(SAVANNAH_NODE_KEYS.length >= 12);
  assert.strictEqual(new Set(SAVANNAH_NODE_KEYS).size, SAVANNAH_NODE_KEYS.length);

  const keys = Array.from({ length: 11 }, (_, i) => savannahNodeForChapter(i, 12));
  assert.strictEqual(new Set(keys).size, 11);
  assert.strictEqual(savannahNodeForChapter(11, 12), "kilimanjaro_summit");
});

test("buildChapterNodeMetrics derives passed, current, unlocked, locked states and 3-star mastery", () => {
  const chapters = [0, 1, 2, 3].map((i) => ({
    title: `Chapter ${i + 1}`,
    description: "",
    order: i,
    subtopics: [
      { title: "S1", content: "", order: 0 },
      { title: "S2", content: "", order: 1 },
    ],
  }));

  const { nodes, completedChapters, firstIncompleteIndex } =
    buildChapterNodeMetrics({
      courseId: "c1",
      chapters,
      passedQuizzes: {
        c1_0_0: true,
        c1_0_1: true,
        c1_1_0: true,
      },
      quizScores: {
        c1_0_0: 100,
        c1_0_1: 95,
      },
    });

  assert.strictEqual(completedChapters, 1);
  assert.strictEqual(firstIncompleteIndex, 1);
  assert.strictEqual(nodes[0].state, "passed");
  assert.strictEqual(nodes[0].stars, 3);
  assert.strictEqual(nodes[1].state, "current");
  assert.strictEqual(nodes[1].passedCount, 1);
  assert.strictEqual(nodes[1].progressFraction, 0.5);
  assert.strictEqual(nodes[2].state, "locked");
  assert.strictEqual(nodes[3].state, "locked");
  assert.strictEqual(nodes[3].isFinalBoss, true);
});

test("resolveCourseProgress syncs enrollment progressDetails, local passedQuizzes, and completion", () => {
  const course = {
    id: "c1",
    progress: 0,
    chapters: [
      {
        title: "Ch 1",
        description: "",
        order: 0,
        subtopics: [
          { title: "S1", content: "", order: 0 },
          { title: "S2", content: "", order: 1 },
        ],
      },
      {
        title: "Ch 2",
        description: "",
        order: 1,
        subtopics: [
          { title: "S1", content: "", order: 0 },
          { title: "S2", content: "", order: 1 },
        ],
      },
    ],
  };

  assert.strictEqual(resolveCourseProgress(course), 0);
  assert.strictEqual(
    resolveCourseProgress(course, undefined, { c1_0_0: true }),
    0.25,
  );
  assert.strictEqual(
    resolveCourseProgress(course, {
      progress: 0,
      progressDetails: JSON.stringify({
        passedQuizzes: { c1_0_0: true, c1_0_1: true },
      }),
    }),
    0.5,
  );
  assert.strictEqual(
    resolveCourseProgress(course, { isCompleted: true, progress: 50 }),
    1,
  );
});
