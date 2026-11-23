import assert from "node:assert/strict";
import { test } from "node:test";
import { isBrowserNavigation } from "./isBrowserNavigation";

test("isBrowserNavigation true for document navigation", () => {
  const headers = new Headers({ "sec-fetch-dest": "document" });
  assert.equal(isBrowserNavigation(headers), true);
});

test("isBrowserNavigation true for iframe navigation", () => {
  const headers = new Headers({ "sec-fetch-dest": "iframe" });
  assert.equal(isBrowserNavigation(headers), true);
});

test("isBrowserNavigation true when accept includes text/html", () => {
  const headers = new Headers({ accept: "text/html,application/xhtml+xml" });
  assert.equal(isBrowserNavigation(headers), true);
});

test("isBrowserNavigation false for wildcard accept without browser hints", () => {
  const headers = new Headers({ accept: "*/*" });
  assert.equal(isBrowserNavigation(headers), false);
});

test("isBrowserNavigation false for empty headers", () => {
  const headers = new Headers();
  assert.equal(isBrowserNavigation(headers), false);
});
