import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DAILY_ACTIVITY_GOAL,
  getDailyEnergyScore,
  getDayDetail,
  toDateKeyUTC,
} from "@yuinx/core";
import type { DayActivity } from "../../data/stats";

const today = new Date("2026-11-22T12:00:00Z");

function days(counts: number[]): DayActivity[] {
  return counts.map((count, index) => ({
    date: toDateKeyUTC(
      new Date(Date.UTC(2026, 10, 20 + index)),
    ),
    count,
  }));
}

test("today's daily energy matches the activity day detail", () => {
  const samples = [
    days([0, 0, 0]),
    days([2, 4, 5]),
    days([10, 12, 7]),
    days([0, 3, 25]),
  ];

  for (const sample of samples) {
    const detail = getDayDetail(toDateKeyUTC(today), sample, DAILY_ACTIVITY_GOAL);
    const score = getDailyEnergyScore(sample, DAILY_ACTIVITY_GOAL, today);
    assert.equal(score, detail.energyPercent);
    assert.equal(detail.goal, DAILY_ACTIVITY_GOAL);
  }
});
