import assert from "node:assert/strict";
import { test } from "node:test";
import { DAILY_ACTIVITY_GOAL } from "@yuinx/core";
import { buildPreviewActivity, hasRealActivity } from "./previewActivity";

const today = new Date("2026-11-22T12:00:00Z");

test("preview data is deterministic for a seed", () => {
  const first = buildPreviewActivity("user-1", today);
  const second = buildPreviewActivity("user-1", today);
  assert.deepEqual(first, second);

  const other = buildPreviewActivity("user-2", today);
  assert.notDeepEqual(first, other);
});

test("preview data spans the requested history without future days", () => {
  const days = buildPreviewActivity("user-1", today, 30);
  assert.equal(days.length, 30);
  assert.equal(days[days.length - 1].date, "2026-11-22");
  for (const day of days) {
    assert.match(day.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(day.date <= "2026-11-22", day.date);
    assert.ok(Number.isFinite(day.count));
    assert.ok(day.count >= 0);
    assert.ok(day.count <= DAILY_ACTIVITY_GOAL);
  }
});

test("preview keeps a recent streak so energy is visible", () => {
  const days = buildPreviewActivity("user-1", today);
  const byDate = new Map(days.map((day) => [day.date, day.count]));
  assert.ok((byDate.get("2026-11-22") ?? 0) > 0);
  assert.ok((byDate.get("2026-11-21") ?? 0) > 0);
  assert.ok((byDate.get("2026-11-20") ?? 0) > 0);
});

test("hasRealActivity only reacts to positive counts", () => {
  assert.equal(hasRealActivity([]), false);
  assert.equal(hasRealActivity([{ date: "2026-11-22", count: 0 }]), false);
  assert.equal(hasRealActivity([{ date: "2026-11-22", count: 2 }]), true);
});
