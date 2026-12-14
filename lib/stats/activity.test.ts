import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getCurrentStreak,
  getDailyEnergyScore,
  getWeekActivity,
} from "./activity";

describe("getDailyEnergyScore", () => {
  it("returns 0 when there is no activity today", () => {
    const today = new Date("2026-11-22T12:00:00Z");
    assert.equal(getDailyEnergyScore([], 10, today), 0);
    assert.equal(
      getDailyEnergyScore([{ date: "2026-11-21", count: 9 }], 10, today),
      0,
    );
  });

  it("scales activity against the daily goal", () => {
    const today = new Date("2026-11-22T12:00:00Z");
    assert.equal(
      getDailyEnergyScore([{ date: "2026-11-22", count: 5 }], 10, today),
      50,
    );
    assert.equal(
      getDailyEnergyScore([{ date: "2026-11-22", count: 50 }], 10, today),
      100,
    );
  });

  it("guards against invalid goals", () => {
    const today = new Date("2026-11-22T12:00:00Z");
    assert.equal(
      getDailyEnergyScore([{ date: "2026-11-22", count: 5 }], 0, today),
      0,
    );
  });
});

describe("getCurrentStreak", () => {
  it("counts consecutive active days ending today", () => {
    const today = new Date("2026-11-22T12:00:00Z");
    const days = [
      { date: "2026-11-20", count: 3 },
      { date: "2026-11-21", count: 1 },
      { date: "2026-11-22", count: 2 },
    ];
    assert.equal(getCurrentStreak(days, today), 3);
  });

  it("breaks when today is inactive", () => {
    const today = new Date("2026-11-22T12:00:00Z");
    assert.equal(
      getCurrentStreak([{ date: "2026-11-21", count: 4 }], today),
      0,
    );
  });
});

describe("getWeekActivity", () => {
  it("returns seven days ending today", () => {
    const today = new Date("2026-11-22T12:00:00Z");
    const week = getWeekActivity(
      [{ date: "2026-11-22", count: 4 }],
      today,
    );
    assert.equal(week.length, 7);
    assert.equal(week[6].key, "2026-11-22");
    assert.equal(week[6].count, 4);
    assert.equal(week[0].count, 0);
  });
});
