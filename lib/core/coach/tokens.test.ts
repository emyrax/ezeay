import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  COACH_LAYOUT,
  COACH_QUICK_ACTIONS,
  COACH_TOPICS,
  coachDark,
  coachLight,
  coachPaletteFor,
} from "./tokens";

describe("coach tokens", () => {
  it("maps resolved themes to palettes", () => {
    assert.equal(coachPaletteFor("dark"), coachDark);
    assert.equal(coachPaletteFor("light"), coachLight);
    assert.equal(coachLight.canvas, "#F5F7FB");
    assert.equal(coachDark.canvas, "#1E1E1E");
  });

  it("keeps the approved layout values", () => {
    assert.equal(COACH_LAYOUT.historyWidth, 240);
    assert.equal(COACH_LAYOUT.historyBreakpoint, 1180);
    assert.equal(COACH_LAYOUT.composerMaxWidth, 680);
    assert.equal(COACH_LAYOUT.topicsMaxWidth, 960);
  });

  it("exposes unique topics and quick actions", () => {
    assert.equal(COACH_TOPICS.length, 8);
    assert.equal(COACH_QUICK_ACTIONS.length, 2);
    assert.equal(new Set(COACH_TOPICS.map((topic) => topic.id)).size, 8);
    assert.equal(
      new Set(COACH_TOPICS.map((topic) => topic.title)).size,
      8,
    );
  });
});
