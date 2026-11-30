import test from "node:test";
import assert from "node:assert/strict";
import {
  sessionGuardKey,
  shouldRecordTodaySession,
} from "./session";

test("sessionGuardKey scopes by user and day", () => {
  assert.equal(
    sessionGuardKey("user_1", "2026-11-23"),
    "yuinx_session_user_1_2026-11-23",
  );
});

test("records when today has no activity yet", () => {
  assert.equal(
    shouldRecordTodaySession({
      uid: "user_1",
      todayKey: "2026-11-23",
      days: [{ date: "2026-11-22", count: 4 }],
      alreadyClaimed: false,
      inFlight: false,
    }),
    "record",
  );
});

test("skips without a user", () => {
  for (const uid of [null, undefined, ""]) {
    assert.equal(
      shouldRecordTodaySession({
        uid,
        todayKey: "2026-11-23",
        days: [],
        alreadyClaimed: false,
        inFlight: false,
      }),
      "skip",
    );
  }
});

test("skips when already claimed or in flight", () => {
  const base = {
    uid: "user_1",
    todayKey: "2026-11-23",
    days: [] as const,
    alreadyClaimed: false,
    inFlight: false,
  };
  assert.equal(
    shouldRecordTodaySession({ ...base, alreadyClaimed: true }),
    "skip",
  );
  assert.equal(shouldRecordTodaySession({ ...base, inFlight: true }), "skip");
});

test("skips when today already has a positive count", () => {
  assert.equal(
    shouldRecordTodaySession({
      uid: "user_1",
      todayKey: "2026-11-23",
      days: [{ date: "2026-11-23", count: 2 }],
      alreadyClaimed: false,
      inFlight: false,
    }),
    "skip",
  );
});

test("allows a retry when today's count is still zero", () => {
  assert.equal(
    shouldRecordTodaySession({
      uid: "user_1",
      todayKey: "2026-11-23",
      days: [{ date: "2026-11-23", count: 0 }],
      alreadyClaimed: false,
      inFlight: false,
    }),
    "record",
  );
});
