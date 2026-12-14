import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getLevelProgress } from "./LevelService";

describe("getLevelProgress", () => {
  it("reports progress inside level 1", () => {
    const result = getLevelProgress(50, 1);
    assert.equal(result.leveledUp, false);
    assert.equal(result.newLevel, 1);
    assert.equal(result.xpForNext, 100);
    assert.equal(result.xpPercent, 50);
  });

  it("levels up when the next threshold is reached", () => {
    const result = getLevelProgress(100, 1);
    assert.equal(result.leveledUp, true);
    assert.equal(result.newLevel, 2);
    assert.equal(result.newRank, "Curious");
    assert.equal(result.coinReward, 10);
  });

  it("caps at the highest level", () => {
    const result = getLevelProgress(900000, 50);
    assert.equal(result.leveledUp, false);
    assert.equal(result.newLevel, 50);
    assert.equal(result.xpPercent, 100);
    assert.equal(result.xpForNext, 0);
  });
});
