import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  WEEKDAY_LABELS,
  buildMonthGrid,
  buildYearActivity,
  formatDateKeyLabel,
  getActivityLevel,
  getCheckInRewardPreview,
  getDayDetail,
  getMonthLabel,
  getMonthShortLabel,
  getWeekTotal,
  parseDateKeyUTC,
  shiftMonth,
  toDateKeyUTC,
} from "./activity";

const TODAY = new Date(Date.UTC(2026, 10, 12));

describe("date keys", () => {
  it("round-trips UTC keys", () => {
    assert.equal(toDateKeyUTC(new Date(Date.UTC(2026, 0, 5))), "2026-01-05");
    assert.equal(
      toDateKeyUTC(parseDateKeyUTC("2026-11-12")),
      "2026-11-12",
    );
  });

  it("formats labels deterministically", () => {
    assert.equal(
      formatDateKeyLabel("2026-11-12"),
      "Thursday, November 12, 2026",
    );
  });
});

describe("month navigation", () => {
  it("shifts across year boundaries", () => {
    assert.deepEqual(shiftMonth(2026, 10, 1), { year: 2026, month: 11 });
    assert.deepEqual(shiftMonth(2026, 11, 1), { year: 2027, month: 0 });
    assert.deepEqual(shiftMonth(2026, 0, -1), { year: 2025, month: 11 });
  });

  it("labels months", () => {
    assert.equal(getMonthLabel(2026, 10), "November 2026");
    assert.equal(getMonthShortLabel(10), "Nov");
  });
});

describe("buildMonthGrid", () => {
  it("builds a Monday-first November 2026 grid", () => {
    const grid = buildMonthGrid(2026, 10, [], TODAY);

    assert.equal(grid.label, "November 2026");
    assert.equal(WEEKDAY_LABELS.length, 7);
    assert.equal(grid.weeks.length, 6);
    assert.ok(grid.weeks.every((week) => week.length === 7));
    assert.equal(grid.weeks[0][0].key, "2026-10-26");
    assert.equal(grid.weeks[0][0].inMonth, false);
    assert.equal(grid.weeks[0][6].key, "2026-11-01");
    assert.equal(grid.weeks[0][0].count, 0);
  });

  it("flags today and future days", () => {
    const grid = buildMonthGrid(2026, 10, [], TODAY);
    const cells = grid.weeks.flat();
    const today = cells.find((cell) => cell.isToday);
    const future = cells.find((cell) => cell.isFuture && cell.inMonth);

    assert.equal(today?.key, "2026-11-12");
    assert.equal(future?.key, "2026-11-13");
  });

  it("counts only in-month activity toward totals", () => {
    const grid = buildMonthGrid(
      2026,
      10,
      [
        { date: "2026-11-01", count: 2 },
        { date: "2026-11-12", count: 5 },
        { date: "2026-10-31", count: 9 },
      ],
      TODAY,
    );

    assert.equal(grid.total, 7);
    assert.equal(grid.activeDays, 2);
    const octoberCell = grid.weeks.flat().find((cell) => cell.key === "2026-10-31");
    assert.equal(octoberCell?.count, 0);
  });

  it("handles leap and non-leap Februaries", () => {
    const feb2028 = buildMonthGrid(2028, 1, [], TODAY);
    const feb2026 = buildMonthGrid(2026, 1, [], TODAY);
    const days2028 = feb2028.weeks.flat().filter((cell) => cell.inMonth).length;
    const days2026 = feb2026.weeks.flat().filter((cell) => cell.inMonth).length;

    assert.equal(days2028, 29);
    assert.equal(days2026, 28);
  });
});

describe("buildYearActivity", () => {
  it("returns twelve months and aggregates totals", () => {
    const days = [
      { date: "2026-01-10", count: 3 },
      { date: "2026-01-11", count: 2 },
      { date: "2026-11-12", count: 4 },
      { date: "2025-12-31", count: 7 },
    ];
    const months = buildYearActivity(2026, days, TODAY);

    assert.equal(months.length, 12);
    assert.equal(months[0].label, "January");
    assert.equal(months[0].shortLabel, "Jan");
    assert.equal(months[0].total, 5);
    assert.equal(months[0].activeDays, 2);
    assert.equal(months[10].total, 4);
    assert.equal(
      months.reduce((sum, month) => sum + month.total, 0),
      9,
    );
  });
});

describe("week totals and day details", () => {
  it("sums the Monday-Sunday week across month edges", () => {
    const days = [
      { date: "2026-11-09", count: 1 },
      { date: "2026-11-12", count: 2 },
      { date: "2026-11-15", count: 3 },
      { date: "2026-11-16", count: 10 },
    ];

    assert.equal(getWeekTotal(days, "2026-11-12"), 6);
  });

  it("derives energy and week totals", () => {
    const days = [{ date: "2026-11-12", count: 4 }];
    const detail = getDayDetail("2026-11-12", days, 10);

    assert.equal(detail.count, 4);
    assert.equal(detail.goal, 10);
    assert.equal(detail.energyPercent, 40);
    assert.equal(detail.weekTotal, 4);
  });

  it("caps energy at 100 and tolerates bad goals", () => {
    const days = [{ date: "2026-11-12", count: 50 }];
    assert.equal(getDayDetail("2026-11-12", days, 10).energyPercent, 100);
    assert.equal(getDayDetail("2026-11-12", days, 0).goal, 10);
    assert.equal(getDayDetail("2026-11-13", days, 10).energyPercent, 0);
  });
});

describe("activity levels", () => {
  it("maps counts to five ratio tiers", () => {
    assert.equal(getActivityLevel(0, 10), 0);
    assert.equal(getActivityLevel(2, 10), 1);
    assert.equal(getActivityLevel(4, 10), 2);
    assert.equal(getActivityLevel(7, 10), 3);
    assert.equal(getActivityLevel(10, 10), 4);
    assert.equal(getActivityLevel(25, 10), 4);
    assert.equal(getActivityLevel(5, 0), 0);
  });
});

describe("check-in rewards", () => {
  it("uses the streak buckets", () => {
    assert.deepEqual(getCheckInRewardPreview(0), { xp: 10, coins: 5 });
    assert.deepEqual(getCheckInRewardPreview(2), { xp: 10, coins: 5 });
    assert.deepEqual(getCheckInRewardPreview(3), { xp: 25, coins: 10 });
    assert.deepEqual(getCheckInRewardPreview(7), { xp: 50, coins: 20 });
    assert.deepEqual(getCheckInRewardPreview(14), { xp: 100, coins: 50 });
  });
});
