import assert from "node:assert/strict";
import test from "node:test";
import {
  finalizeMixedQuizGrade,
  gradeObjectiveQuizQuestion,
  normalizeMixedQuizQuestions,
} from "./chapterQuiz";

test("normalizeMixedQuizQuestions supports multiple_choice, multi_select, and subjective", () => {
  const normalized = normalizeMixedQuizQuestions({
    questions: [
      {
        type: "multiple_choice",
        prompt: "What does HTTP 200 mean?",
        options: ["OK", "Not Found", "Server Error", "Unauthorized"],
        correctIndex: 0,
      },
      {
        type: "listing",
        prompt: "Select all stateless protocols or methods:",
        options: ["GET", "HEAD", "WebSocket session state", "OPTIONS"],
        correctIndices: [0, 1, 3],
      },
      {
        type: "subjective",
        prompt: "Explain why idempotency matters in API retries.",
        sampleAnswer: "Repeating the same request produces the same state without duplicates.",
      },
    ],
  });

  assert.equal(normalized.length, 3);
  assert.equal(normalized[0]?.type, "multiple_choice");
  assert.equal(normalized[1]?.type, "multi_select");
  assert.deepEqual(normalized[1]?.correctIndices, [0, 1, 3]);
  assert.equal(normalized[2]?.type, "subjective");
});

test("gradeObjectiveQuizQuestion and finalizeMixedQuizGrade score single and multi-select items", () => {
  const [mc, ms] = normalizeMixedQuizQuestions([
    {
      id: "q1",
      type: "multiple_choice",
      prompt: "Pick A",
      options: ["A", "B", "C", "D"],
      correctIndex: 0,
    },
    {
      id: "q2",
      type: "multi_select",
      prompt: "Pick B and D",
      options: ["A", "B", "C", "D"],
      correctIndices: [1, 3],
    },
  ]);

  const r1 = gradeObjectiveQuizQuestion(mc!, { questionId: "q1", selectedIndex: 0 });
  const r2 = gradeObjectiveQuizQuestion(ms!, {
    questionId: "q2",
    selectedIndices: [3, 1],
  });

  const final = finalizeMixedQuizGrade([r1, r2]);
  assert.equal(final.correctCount, 2);
  assert.equal(final.scorePct, 100);
  assert.equal(final.passed, true);
});
