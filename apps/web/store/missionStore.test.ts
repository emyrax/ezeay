import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeCycleKey, getCycleLabel } from "./missionStore";

describe("computeCycleKey", () => {
  it("uses the morning cycle before 18:00", () => {
    const morning = new Date(2026, 10, 22, 10, 0, 0);
    assert.equal(computeCycleKey(morning), "2026-11-22:AM");
  });

  it("uses the evening cycle from 18:00", () => {
    const evening = new Date(2026, 10, 22, 20, 0, 0);
    assert.equal(computeCycleKey(evening), "2026-11-22:PM");
  });

  it("rolls pre-dawn hours into the previous evening", () => {
    const dawn = new Date(2026, 10, 22, 3, 0, 0);
    assert.equal(computeCycleKey(dawn), "2026-11-21:PM");
  });
});

describe("getCycleLabel", () => {
  it("labels morning and evening cycles", () => {
    assert.equal(getCycleLabel("2026-11-22:AM"), "Morning");
    assert.equal(getCycleLabel("2026-11-22:PM"), "Evening");
    assert.equal(getCycleLabel(null), "");
  });
});
