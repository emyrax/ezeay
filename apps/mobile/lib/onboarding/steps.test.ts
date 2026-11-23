import assert from "node:assert/strict";
import { test } from "node:test";
import {
  EMPTY_ONBOARDING_ANSWERS,
  MAX_SUBJECTS,
  MIN_AGE,
} from "../../data/onboarding";
import type { OnboardingAnswers } from "../../types/onboarding";
import {
  getFirstIncompleteStepId,
  getNextStepId,
  getPreviousStepId,
  getProgress,
  getVisibleSteps,
  isOnboardingStepId,
  parseBirthdayDate,
  resolveStepParam,
  uniqueStrings,
  validateStep,
} from "./steps";

function answers(overrides: Partial<OnboardingAnswers> = {}): OnboardingAnswers {
  return { ...EMPTY_ONBOARDING_ANSWERS, ...overrides };
}

function dateString(year: number, month: number, day: number): string {
  return [
    String(year).padStart(4, "0"),
    String(month).padStart(2, "0"),
    String(day).padStart(2, "0"),
  ].join("-");
}

function birthdayYearsAgo(years: number): string {
  const now = new Date();
  const date = new Date(now.getFullYear() - years, now.getMonth(), now.getDate());
  return dateString(date.getFullYear(), date.getMonth() + 1, date.getDate());
}

test("isOnboardingStepId accepts known steps only", () => {
  assert.equal(isOnboardingStepId("country"), true);
  assert.equal(isOnboardingStepId("not-a-step"), false);
});

test("visibility hides degree outside university and grade for other", () => {
  const highSchool = getVisibleSteps(answers({ schoolType: "high_school" }));
  const university = getVisibleSteps(answers({ schoolType: "university" }));
  const other = getVisibleSteps(answers({ schoolType: "other" }));

  assert.equal(highSchool.some((step) => step.id === "degree"), false);
  assert.equal(highSchool.some((step) => step.id === "grade"), true);
  assert.equal(university.some((step) => step.id === "degree"), true);
  assert.equal(other.some((step) => step.id === "grade"), false);
  assert.equal(other.some((step) => step.id === "degree"), false);
});

test("navigation skips hidden steps", () => {
  const highSchool = answers({ schoolType: "high_school" });
  assert.equal(getNextStepId("school", highSchool), "grade");
  assert.equal(getNextStepId("grade", highSchool), "subjects");
  assert.equal(getPreviousStepId("subjects", highSchool), "grade");

  const other = answers({ schoolType: "other" });
  assert.equal(getNextStepId("school", other), "subjects");
  assert.equal(getPreviousStepId("subjects", other), "school");
});

test("progress uses the visible step count", () => {
  assert.deepEqual(getProgress("welcome", answers({ schoolType: "university" })), {
    current: 1,
    total: 13,
    ratio: 1 / 13,
  });
  assert.equal(getProgress("ready", answers({ schoolType: "other" })).total, 11);
});

test("parseBirthdayDate rejects malformed and impossible dates", () => {
  assert.equal(parseBirthdayDate("2001-05-12")?.getDate(), 12);
  assert.equal(parseBirthdayDate("12/05/2001"), null);
  assert.equal(parseBirthdayDate("2001-13-01"), null);
  assert.equal(parseBirthdayDate("2001-02-29"), null);
  assert.equal(parseBirthdayDate("2000-02-29")?.getMonth(), 1);
});

test("name validation requires 2 to 40 characters", () => {
  assert.equal(
    validateStep("name", answers({ displayName: "A" })).displayName,
    "onboarding.errors.nameMin",
  );
  assert.equal(validateStep("name", answers({ displayName: "Ama" })).displayName, undefined);
  assert.equal(
    validateStep("name", answers({ displayName: "a".repeat(41) })).displayName,
    "onboarding.errors.nameTooLong",
  );
});

test("birthday is optional and enforces the age floor", () => {
  assert.deepEqual(validateStep("birthday", answers()), {});
  assert.equal(
    validateStep("birthday", answers({ birthday: "not-a-date" })).birthday,
    "onboarding.errors.birthdayInvalid",
  );
  assert.equal(
    validateStep("birthday", answers({ birthday: birthdayYearsAgo(MIN_AGE - 1) })).birthday,
    "onboarding.errors.ageTooYoung",
  );
  assert.equal(
    validateStep("birthday", answers({ birthday: birthdayYearsAgo(MIN_AGE) })).birthday,
    undefined,
  );
  assert.equal(
    validateStep("birthday", answers({ birthday: "1900-01-01" })).birthday,
    "onboarding.errors.birthdayCheck",
  );
});

test("country must be one of the supported African countries", () => {
  assert.equal(
    validateStep("country", answers()).country,
    "onboarding.errors.chooseCountry",
  );
  assert.equal(
    validateStep("country", answers({ country: "Atlantis" })).country,
    "onboarding.errors.countryFromList",
  );
  assert.equal(validateStep("country", answers({ country: "Ghana" })).country, undefined);
});

test("subjects and goals require a non-empty capped selection", () => {
  assert.equal(
    validateStep("subjects", answers()).subjects,
    "onboarding.errors.chooseSubjects",
  );
  assert.equal(
    validateStep("subjects", answers({ subjects: [" ", ""] })).subjects,
    "onboarding.errors.chooseSubjects",
  );
  assert.equal(
    validateStep(
      "subjects",
      answers({ subjects: Array.from({ length: MAX_SUBJECTS + 1 }, (_, i) => `S${i}`) }),
    ).subjects,
    "onboarding.errors.tooManySubjects",
  );
  assert.equal(validateStep("subjects", answers({ subjects: ["Mathematics"] })).subjects, undefined);
  assert.equal(
    validateStep("goals", answers()).learningGoals,
    "onboarding.errors.chooseGoal",
  );
});

test("uniqueStrings trims and removes duplicates", () => {
  assert.deepEqual(uniqueStrings([" Math ", "Math", "", "Art"]), ["Math", "Art"]);
});

test("first incomplete step starts at language and completes at ready", () => {
  assert.equal(getFirstIncompleteStepId(answers()), "language");

  const complete = answers({
    appLanguage: "en",
    displayName: "Ama",
    country: "Ghana",
    schoolType: "high_school",
    subjects: ["Mathematics"],
    learningGoals: ["Pass my exams"],
  });
  assert.equal(getFirstIncompleteStepId(complete), "ready");
});

test("resolveStepParam ignores hidden steps", () => {
  assert.equal(
    resolveStepParam("degree", answers({ schoolType: "high_school" })),
    "language",
  );
  assert.equal(
    resolveStepParam("degree", answers({ schoolType: "university" })),
    "degree",
  );
  assert.equal(resolveStepParam("bogus", answers()), "language");
});
