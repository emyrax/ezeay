import assert from "node:assert/strict";
import test from "node:test";
import { paginateQuestCourses } from "./coursePagination";

test("paginateQuestCourses shows 4 courses by default when no filter is active", () => {
  const list = Array.from({ length: 10 }, (_, idx) => ({ id: `c-${idx + 1}` }));
  const page1 = paginateQuestCourses(list, { page: 1, hasActiveFilter: false });
  assert.equal(page1.items.length, 4);
  assert.equal(page1.items[0]?.id, "c-1");
  assert.equal(page1.items[3]?.id, "c-4");
  assert.equal(page1.totalPages, 3);
  assert.equal(page1.startIndex, 1);
  assert.equal(page1.endIndex, 4);
  assert.equal(page1.isPaginated, true);

  const page3 = paginateQuestCourses(list, { page: 3, hasActiveFilter: false });
  assert.equal(page3.items.length, 2);
  assert.equal(page3.items[0]?.id, "c-9");
  assert.equal(page3.startIndex, 9);
  assert.equal(page3.endIndex, 10);
});

test("paginateQuestCourses clamps out-of-range page numbers", () => {
  const list = Array.from({ length: 6 }, (_, idx) => idx);
  const clamped = paginateQuestCourses(list, { page: 99, hasActiveFilter: false });
  assert.equal(clamped.page, 2);
  assert.equal(clamped.items.length, 2);
});

test("paginateQuestCourses shows all matching items when a filter is active", () => {
  const list = Array.from({ length: 9 }, (_, idx) => idx);
  const filtered = paginateQuestCourses(list, { page: 2, hasActiveFilter: true });
  assert.equal(filtered.items.length, 9);
  assert.equal(filtered.page, 1);
  assert.equal(filtered.totalPages, 1);
  assert.equal(filtered.isPaginated, false);
});
