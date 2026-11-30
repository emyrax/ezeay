import assert from "node:assert/strict";
import { test } from "node:test";
import { EMPTY_ONBOARDING_ANSWERS, ONBOARDING_STEPS } from "../../data/onboarding";
import type { OnboardingAnswers } from "../../types/onboarding";
import {
  getActForStep,
  getActProgress,
  getActSteps,
  getActSummaries,
  getCompletedStepCount,
  isOnboardingActId,
  ONBOARDING_ACTS,
} from "./acts";

function answers(overrides: Partial<OnboardingAnswers> = {}): OnboardingAnswers {
  return { ...EMPTY_ONBOARDING_ANSWERS, ...overrides };
}

const complete = answers({
  appLanguage: "en",
  displayName: "Ama",
  country: "Ghana",
  schoolType: "high_school",
  subjects: ["Mathematics"],
  learningGoals: ["Pass my exams"],
});

test("every onboarding step belongs to a known act", () => {
  for (const step of ONBOARDING_STEPS) {
    assert.equal(isOnboardingActId(step.act), true, step.id);
  }
});

test("onboarding exposes five acts in order", () => {
  assert.deepEqual(
    ONBOARDING_ACTS.map((act) => act.id),
    ["origin", "identity", "home", "curiosity", "launch"],
  );
});

test("act lookup covers conditional steps", () => {
  assert.equal(getActForStep("welcome"), "origin");
  assert.equal(getActForStep("name"), "identity");
  assert.equal(getActForStep("degree"), "home");
  assert.equal(getActForStep("targetLanguage"), "curiosity");
  assert.equal(getActForStep("ready"), "launch");
});

test("act steps respect visibility", () => {
  const highSchool = getActSteps("home", answers({ schoolType: "high_school" }));
  assert.equal(highSchool.some((step) => step.id === "degree"), false);
  assert.equal(highSchool.some((step) => step.id === "grade"), true);

  const university = getActSteps("home", answers({ schoolType: "university" }));
  assert.equal(university.some((step) => step.id === "degree"), true);

  const withLanguage = getActSteps(
    "curiosity",
    answers({ learningGoals: ["Learn a new language"] }),
  );
  assert.equal(
    withLanguage.some((step) => step.id === "targetLanguage"),
    true,
  );
});

test("act progress is scoped to the visible act", () => {
  const progress = getActProgress("name", complete);
  assert.equal(progress.actId, "identity");
  assert.equal(progress.current, 2);
  assert.equal(progress.total, 3);
});

test("act summaries mark the current and completed acts", () => {
  const summaries = getActSummaries(complete, "ready");
  const launch = summaries.find((item) => item.act.id === "launch");
  const origin = summaries.find((item) => item.act.id === "origin");
  assert.equal(launch?.state, "current");
  assert.equal(origin?.state, "complete");
});

test("completed step count reflects answered required steps", () => {
  assert.equal(getCompletedStepCount(answers()), 5);
  assert.equal(getCompletedStepCount(complete), 12);
});
