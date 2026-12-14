import assert from "node:assert/strict";
import test from "node:test";
import {
  buildReadyChapterJob,
  buildUpcomingPrefetchTargets,
  chapterJobKey,
  lessonHasCompleteAudio,
  runChapterProduction,
  type ChapterProductionJob,
  type LessonLike,
} from "./chapterProduction";

test("lessonHasCompleteAudio detects audio_ready and slide audio urls", () => {
  assert.equal(lessonHasCompleteAudio({ id: "l1", status: "audio_ready" }), true);
  assert.equal(
    lessonHasCompleteAudio({
      id: "l2",
      status: "script_ready",
      slides: [{ id: "s1" }, { id: "s2" }],
      audio: [
        { slideId: "s1", url: "https://cdn/a1.mp3" },
        { slideId: "s2", url: "https://cdn/a2.mp3" },
      ],
    }),
    true,
  );
  assert.equal(
    lessonHasCompleteAudio({
      id: "l3",
      status: "script_ready",
      slides: [{ id: "s1" }, { id: "s2" }],
      audio: [{ slideId: "s1", url: "https://cdn/a1.mp3" }],
    }),
    false,
  );
});

test("runChapterProduction generates missing slides and audio then reaches ready", async () => {
  const updates: ChapterProductionJob[] = [];
  const generatedLessons: number[] = [];
  const audioCalls: string[] = [];

  const finalJob = await runChapterProduction<LessonLike>(
    {
      courseId: "c1",
      chapterIndex: 0,
      chapterTitle: "Savannah Basics",
      subtopicTitles: ["Intro", "Deep Dive"],
    },
    {
      getLesson: async (_c, _ch, sub) => {
        if (sub === 0) {
          return {
            id: "lsn_0",
            status: "audio_ready",
            slides: [{ id: "s1" }],
            audio: [{ slideId: "s1", url: "https://cdn/0.mp3" }],
          };
        }
        throw { code: "lesson_missing" };
      },
      generateLesson: async (_c, _ch, sub) => {
        generatedLessons.push(sub);
        return {
          id: `lsn_${sub}`,
          status: "script_ready",
          slides: [{ id: "s1" }],
          audio: [],
        };
      },
      generateAudio: async (lessonId) => {
        audioCalls.push(lessonId);
        return {
          id: lessonId,
          status: "audio_ready",
          slides: [{ id: "s1" }],
          audio: [{ slideId: "s1", url: "https://cdn/1.mp3" }],
        };
      },
      isMissingLessonError: (err) =>
        Boolean(
          err &&
            typeof err === "object" &&
            "code" in err &&
            (err as { code?: string }).code === "lesson_missing",
        ),
      formatError: (_err, fallback) => fallback,
      onUpdate: (job) => updates.push(job),
    },
  );

  assert.equal(chapterJobKey("c1", 0), "c1:0");
  assert.deepEqual(generatedLessons, [1]);
  assert.deepEqual(audioCalls, ["lsn_1"]);
  assert.equal(finalJob.stage, "ready");
  assert.equal(finalJob.progressPercent, 100);
  assert.equal(finalJob.completedUnits, 2);
  assert.ok(updates.some((u) => u.stage === "slides"));
  assert.ok(updates.some((u) => u.stage === "audio"));
});

test("runChapterProduction keeps slides ready if audio fails non-fatally", async () => {
  const finalJob = await runChapterProduction<LessonLike>(
    {
      courseId: "c2",
      chapterIndex: 1,
      chapterTitle: "Resilience",
      subtopicTitles: ["Only Topic"],
    },
    {
      getLesson: async () => {
        throw { code: "lesson_missing" };
      },
      generateLesson: async () => ({
        id: "lsn_x",
        status: "script_ready",
        slides: [{ id: "s1" }],
        audio: [],
      }),
      generateAudio: async () => {
        throw new Error("TTS quota");
      },
      isMissingLessonError: () => true,
      formatError: (err) => (err instanceof Error ? err.message : "fail"),
      onUpdate: () => {},
    },
  );

  assert.equal(finalJob.stage, "ready");
  assert.equal(finalJob.audioWarning, "TTS quota");
});

test("buildReadyChapterJob and buildUpcomingPrefetchTargets handle saved & upcoming lessons", () => {
  const ready = buildReadyChapterJob({
    courseId: "c1",
    chapterIndex: 0,
    chapterTitle: "Ch 1",
    subtopicTitles: ["A", "B"],
    lessonIds: ["lsn_a", "lsn_b"],
  });
  assert.equal(ready.stage, "ready");
  assert.equal(ready.progressPercent, 100);
  assert.equal(ready.subtopics[1]?.lessonId, "lsn_b");

  const targets = buildUpcomingPrefetchTargets({
    chapters: [
      { subtopics: [{ title: "0.0" }, { title: "0.1" }, { title: "0.2" }] },
      { subtopics: [{ title: "1.0" }, { title: "1.1" }] },
    ],
    lessons: [
      {
        chapterIndex: 0,
        subtopicIndex: 1,
        lessonId: "lsn_01",
        status: "audio_ready",
        hasScript: true,
        hasAudio: true,
        slideCount: 6,
        audioCount: 6,
      },
      {
        chapterIndex: 0,
        subtopicIndex: 2,
        lessonId: "lsn_02",
        status: "script_ready",
        hasScript: true,
        hasAudio: false,
        slideCount: 6,
        audioCount: 0,
      },
    ],
    currentChapterIndex: 0,
    currentSubtopicIndex: 0,
    limit: 3,
  });

  assert.deepEqual(targets, [
    { chapterIndex: 0, subtopicIndex: 2, hasScript: true, hasAudio: false, lessonId: "lsn_02" },
    { chapterIndex: 1, subtopicIndex: 0, hasScript: false, hasAudio: false, lessonId: undefined },
    { chapterIndex: 1, subtopicIndex: 1, hasScript: false, hasAudio: false, lessonId: undefined },
  ]);
});

test("runChapterProduction keeps ready subtopics openable when another subtopic fails", async () => {
  const job = await runChapterProduction<LessonLike>(
    {
      courseId: "c3",
      chapterIndex: 0,
      chapterTitle: "Resilient Flow",
      subtopicTitles: ["First", "Flaky", "Third"],
    },
    {
      getLesson: async () => {
        throw { code: "lesson_missing" };
      },
      generateLesson: async (_c, _ch, sub) => {
        if (sub === 1) throw new Error("Rate limit hit");
        return {
          id: `lsn_${sub}`,
          status: "audio_ready",
          slides: [{ id: "s1" }],
          audio: [{ slideId: "s1", url: "https://cdn/ok.mp3" }],
        };
      },
      generateAudio: async (id) => ({
        id,
        status: "audio_ready",
        slides: [{ id: "s1" }],
        audio: [{ slideId: "s1", url: "https://cdn/ok.mp3" }],
      }),
      isMissingLessonError: () => true,
      formatError: (err, fallback) => (err instanceof Error ? err.message : fallback),
      onUpdate: () => {},
    },
  );

  assert.equal(job.stage, "ready");
  assert.equal(job.firstLessonReady, true);
  assert.equal(job.hasFailures, true);
  assert.equal(job.completedUnits, 2);
  assert.equal(job.subtopics[0]?.status, "ready");
  assert.equal(job.subtopics[1]?.status, "error");
  assert.equal(job.subtopics[2]?.status, "ready");
});
