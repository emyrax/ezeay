import assert from "node:assert/strict";
import test from "node:test";
import { resolveThemeMode } from "./resolve";

test("explicit modes win over the system scheme", () => {
  assert.equal(resolveThemeMode("dark", "light"), "dark");
  assert.equal(resolveThemeMode("light", "dark"), "light");
});

test("system mode follows the OS scheme", () => {
  assert.equal(resolveThemeMode("system", "light"), "light");
  assert.equal(resolveThemeMode("system", "dark"), "dark");
});

test("system mode defaults to dark when unknown", () => {
  assert.equal(resolveThemeMode("system", "unspecified"), "dark");
  assert.equal(resolveThemeMode("system", undefined), "dark");
  assert.equal(resolveThemeMode("system", null), "dark");
});
