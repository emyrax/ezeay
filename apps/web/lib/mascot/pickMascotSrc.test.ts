import assert from "node:assert/strict";
import { test } from "node:test";
import { isSlowConnection, pickMascotSrc } from "./pickMascotSrc";

const base = {
  inView: true,
  reducedMotion: false,
  saveData: false,
  effectiveType: "4g",
  animationFailed: false,
} as const;

test("plays the compact animation only when visible and fast", () => {
  assert.equal(pickMascotSrc(base), "animated");
});

test("stays on the poster when offscreen", () => {
  assert.equal(pickMascotSrc({ ...base, inView: false }), "poster");
});

test("respects reduced motion and save-data", () => {
  assert.equal(pickMascotSrc({ ...base, reducedMotion: true }), "poster");
  assert.equal(pickMascotSrc({ ...base, saveData: true }), "poster");
});

test("stays on the poster on slow connections and after a decode failure", () => {
  assert.equal(pickMascotSrc({ ...base, effectiveType: "3g" }), "poster");
  assert.equal(pickMascotSrc({ ...base, animationFailed: true }), "poster");
});

test("isSlowConnection recognises slow effective types", () => {
  assert.equal(isSlowConnection("slow-2g"), true);
  assert.equal(isSlowConnection("3g"), true);
  assert.equal(isSlowConnection("4g"), false);
  assert.equal(isSlowConnection(undefined), false);
});
