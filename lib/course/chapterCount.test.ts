import assert from "node:assert/strict";
import test from "node:test";
import { chapterCountOf } from "./chapterCount";

test("chapterCountOf uses an array of chapters", () => {
  assert.equal(
    chapterCountOf({ totalChapters: 10, chapters: [{}, {}, {}] }),
    3,
  );
});

test("chapterCountOf parses a JSON string of chapters", () => {
  const raw = JSON.stringify([{ title: "One" }, { title: "Two" }]);
  assert.equal(chapterCountOf({ totalChapters: 99, chapters: raw }), 2);
});

test("chapterCountOf falls back to totalChapters", () => {
  assert.equal(chapterCountOf({ totalChapters: 7, chapters: undefined }), 7);
  assert.equal(chapterCountOf({ totalChapters: 7, chapters: "not json" }), 7);
  assert.equal(chapterCountOf({ totalChapters: 7, chapters: [] }), 7);
});

test("chapterCountOf never returns a negative count", () => {
  assert.equal(chapterCountOf({ totalChapters: -4, chapters: undefined }), 0);
});
