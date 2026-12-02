import assert from "node:assert/strict";
import test from "node:test";
import {
  isCampRoute,
  isCoachRoute,
  isExploreRoute,
  isTabActive,
  isTabBarHidden,
} from "./navigation";

test("camp is only active on the exact home path", () => {
  assert.equal(isCampRoute("/app"), true);
  assert.equal(isCampRoute("/app/quests"), false);
  assert.equal(isExploreRoute("/app/explore"), true);
  assert.equal(isExploreRoute("/app/explore/rooms"), true);
  assert.equal(isExploreRoute("/app"), false);
  assert.equal(isTabActive("/app", "/app"), true);
  assert.equal(isTabActive("/app/quests", "/app"), false);
});

test("nested routes keep their section active", () => {
  assert.equal(isTabActive("/app/quests", "/app/quests"), true);
  assert.equal(isTabActive("/app/quests/abc", "/app/quests"), true);
  assert.equal(isTabActive("/app/questx", "/app/quests"), false);
});

test("the tab bar hides on tutor routes", () => {
  assert.equal(isTabBarHidden("/app/tutor"), true);
  assert.equal(isTabBarHidden("/app/tutor/settings"), true);
  assert.equal(isTabBarHidden("/app/quests"), false);
});

test("the tab bar hides on coach routes", () => {
  assert.equal(isTabBarHidden("/app/coach"), true);
  assert.equal(isTabBarHidden("/app/coach/chat"), true);
  assert.equal(isTabBarHidden("/app/tutor"), true);
});

test("coach route detection ignores lookalike prefixes", () => {
  assert.equal(isCoachRoute("/app/coach"), true);
  assert.equal(isCoachRoute("/app/coach/123"), true);
  assert.equal(isCoachRoute("/app/coaches"), false);
  assert.equal(isCoachRoute("/app"), false);
});
