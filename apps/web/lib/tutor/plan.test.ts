import assert from "node:assert/strict";
import test from "node:test";
import {
  groupPlanByWeek,
  planSlotKey,
  planSummary,
  planToIcs,
} from "./plan";
import type { TutorPlan } from "../../types/tutor";

const plan: TutorPlan = {
  examType: "WAEC",
  examDate: "2026-02-01",
  timezone: "Africa/Lagos",
  slots: [
    { date: "2026-01-05", title: "Maths study block", minutes: 45, subject: "Maths" },
    { date: "2026-01-06", title: "Biology study block", minutes: 30, subject: "Biology" },
    { date: "2026-01-12", title: "Maths study block", minutes: 45, subject: "Maths" },
  ],
};

test("planSummary totals sessions, minutes, and subjects", () => {
  const summary = planSummary(plan);

  assert.equal(summary.sessions, 3);
  assert.equal(summary.totalMinutes, 120);
  assert.deepEqual(summary.subjects, ["Maths", "Biology"]);
  assert.equal(summary.firstDate, "2026-01-05");
  assert.equal(summary.lastDate, "2026-01-12");
});

test("groupPlanByWeek groups Monday-start weeks", () => {
  const weeks = groupPlanByWeek(plan);

  assert.equal(weeks.length, 2);
  assert.equal(weeks[0].key, "2026-01-05");
  assert.equal(weeks[0].slots.length, 2);
  assert.equal(weeks[1].key, "2026-01-12");
  assert.equal(weeks[1].slots.length, 1);
});

test("planSlotKey combines date and title", () => {
  assert.equal(planSlotKey(plan.slots[0]), "2026-01-05|Maths study block");
});

test("planToIcs emits one event per slot with duration", () => {
  const ics = planToIcs(plan, "19:30");

  assert.equal((ics.match(/BEGIN:VEVENT/g) ?? []).length, 3);
  assert.match(ics, /DTSTART:20260105T193000/);
  assert.match(ics, /DURATION:PT45M/);
  assert.match(ics, /DURATION:PT30M/);
  assert.match(ics, /SUMMARY:Maths study block \(45 min\)/);
  assert.match(ics, /X-WR-CALNAME:Yuinx WAEC plan/);
});

test("planToIcs escapes commas and semicolons", () => {
  const ics = planToIcs(
    {
      ...plan,
      slots: [
        {
          date: "2026-01-05",
          title: "Maths, Biology; review",
          minutes: 20,
          subject: "Maths",
        },
      ],
    },
    "18:00",
  );

  assert.match(ics, /SUMMARY:Maths\\, Biology\\; review \(20 min\)/);
});
