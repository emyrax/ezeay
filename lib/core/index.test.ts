import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DAILY_ACTIVITY_GOAL,
  LEVELS,
  MAX_LEVEL,
  MISSION_DEFS,
  MISSION_ORDER,
  SPIN_SEGMENTS,
  SLOT_ICONS,
  appTheme,
  computeCycleKey,
  emptyPeriodSummary,
  getCurrentStreak,
  getCycleLabel,
  getDailyEnergyScore,
  getHighestLevel,
  getLevel,
  getLevelProgress,
  getNextLevel,
  getRandomOutcome,
  getRankName,
  getWeekActivity,
  getWeekCount,
  lightTheme,
  resolveThemeMode,
  themeFor,
  trophyData,
} from "./index";

describe("theme", () => {
  it("resolves explicit modes over the system scheme", () => {
    assert.equal(resolveThemeMode("dark", "light"), "dark");
    assert.equal(resolveThemeMode("light", "dark"), "light");
    assert.equal(resolveThemeMode("system", "light"), "light");
    assert.equal(resolveThemeMode("system", undefined), "dark");
  });

  it("maps resolved themes to palettes", () => {
    assert.equal(themeFor("dark"), appTheme);
    assert.equal(themeFor("light"), lightTheme);
    assert.equal(appTheme.bg, "#152A4D");
    assert.equal(lightTheme.primary, "#2563EB");
  });
});

describe("levels", () => {
  it("exposes a contiguous level ladder", () => {
    assert.equal(LEVELS.length, MAX_LEVEL);
    assert.equal(LEVELS[0].rankName, "Spark");
    assert.equal(getHighestLevel().levelNumber, MAX_LEVEL);
    assert.equal(getNextLevel(MAX_LEVEL), undefined);
    assert.equal(getRankName(MAX_LEVEL), "Primeval");
    assert.equal(getRankName(999), "Spark");
  });

  it("reports progress and level-ups", () => {
    assert.equal(getLevelProgress(50, 1).xpPercent, 50);
    assert.equal(getLevelProgress(50, 1).leveledUp, false);
    const up = getLevelProgress(100, 1);
    assert.equal(up.leveledUp, true);
    assert.equal(up.newLevel, 2);
    assert.equal(up.coinReward, 10);
    const capped = getLevelProgress(900000, MAX_LEVEL);
    assert.equal(capped.xpPercent, 100);
    assert.equal(capped.xpForNext, 0);
    assert.equal(getLevel(MAX_LEVEL)?.levelNumber, MAX_LEVEL);
  });
});

describe("missions", () => {
  it("buckets the day into morning and evening cycles", () => {
    assert.equal(computeCycleKey(new Date(2026, 10, 22, 10, 0, 0)), "2026-11-22:AM");
    assert.equal(computeCycleKey(new Date(2026, 10, 22, 20, 0, 0)), "2026-11-22:PM");
    assert.equal(computeCycleKey(new Date(2026, 10, 22, 3, 0, 0)), "2026-11-21:PM");
    assert.equal(getCycleLabel("2026-11-22:AM"), "Morning");
    assert.equal(getCycleLabel("2026-11-22:PM"), "Evening");
    assert.equal(getCycleLabel(null), "");
  });

  it("keeps mission defs aligned with the mission order", () => {
    assert.deepEqual(
      MISSION_DEFS.map((def) => def.key),
      [...MISSION_ORDER],
    );
  });
});

describe("stats", () => {
  it("scores energy against the daily goal", () => {
    const today = new Date("2026-11-22T12:00:00Z");
    assert.equal(getDailyEnergyScore([], DAILY_ACTIVITY_GOAL, today), 0);
    assert.equal(
      getDailyEnergyScore([{ date: "2026-11-22", count: 5 }], 10, today),
      50,
    );
    assert.equal(
      getDailyEnergyScore([{ date: "2026-11-22", count: 50 }], 10, today),
      100,
    );
    assert.equal(
      getDailyEnergyScore([{ date: "2026-11-22", count: 5 }], 0, today),
      0,
    );
  });

  it("counts consecutive active days and builds a week", () => {
    const today = new Date("2026-11-22T12:00:00Z");
    const days = [
      { date: "2026-11-20", count: 3 },
      { date: "2026-11-21", count: 1 },
      { date: "2026-11-22", count: 2 },
    ];
    assert.equal(getCurrentStreak(days, today), 3);
    assert.equal(getCurrentStreak([{ date: "2026-11-21", count: 4 }], today), 0);

    const week = getWeekActivity([{ date: "2026-11-22", count: 4 }], today);
    assert.equal(week.length, 7);
    assert.equal(week[6].key, "2026-11-22");
    assert.equal(week[6].count, 4);
    assert.equal(week[0].count, 0);
  });

  it("sums a week and month", () => {
    const days = [
      { date: "2026-11-02", count: 2 },
      { date: "2026-11-04", count: 3 },
      { date: "2026-11-10", count: 5 },
    ];
    assert.equal(getWeekCount(days, "2026-11-01"), 5);
    assert.equal(getWeekCount(days, "2026-11-08"), 5);
    assert.equal(emptyPeriodSummary().xpEarned, 0);
  });
});

describe("spin and trophies", () => {
  it("keeps spin segments and slot icons in sync", () => {
    assert.equal(SPIN_SEGMENTS.length, 8);
    assert.equal(SLOT_ICONS.length, SPIN_SEGMENTS.length);
    assert.ok(SPIN_SEGMENTS.includes(getRandomOutcome()));
  });

  it("lists trophies with unique ids", () => {
    assert.equal(trophyData.length, 12);
    assert.equal(
      new Set(trophyData.map((trophy) => trophy.id)).size,
      trophyData.length,
    );
  });
});
