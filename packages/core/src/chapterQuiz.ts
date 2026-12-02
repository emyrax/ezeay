export type MixedQuizQuestionType =
  | "multiple_choice"
  | "multi_select"
  | "subjective";

export interface MixedQuizQuestion {
  id: string;
  type: MixedQuizQuestionType;
  prompt: string;
  options?: string[];
  correctIndex?: number;
  correctIndices?: number[];
  sampleAnswer?: string;
  explanation?: string;
}

export interface MixedQuizAnswer {
  questionId: string;
  selectedIndex?: number;
  selectedIndices?: number[];
  textAnswer?: string;
}

export interface MixedQuizGradeItem {
  questionId: string;
  type: MixedQuizQuestionType;
  isCorrect: boolean;
  score: number;
  feedback: string;
  expectedAnswer?: string;
}

export interface MixedQuizGradeResult {
  correctCount: number;
  totalCount: number;
  scorePct: number;
  passed: boolean;
  summary: string;
  results: MixedQuizGradeItem[];
}

export interface ChapterKnowledgeQuizPayload {
  courseId: string;
  chapterIndex: number;
  chapterTitle: string;
  questions: MixedQuizQuestion[];
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function cleanString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item.length > 0);
}

function normalizeQuestionType(rawType: unknown): MixedQuizQuestionType {
  const val = cleanString(rawType).toLowerCase().replace(/[\s-]+/g, "_");
  if (
    val === "multi_select" ||
    val === "multiselect" ||
    val === "listing" ||
    val === "checkbox" ||
    val === "multiple_select"
  ) {
    return "multi_select";
  }
  if (
    val === "subjective" ||
    val === "open" ||
    val === "open_ended" ||
    val === "short_answer" ||
    val === "free_text" ||
    val === "essay"
  ) {
    return "subjective";
  }
  return "multiple_choice";
}

function clampIndex(idx: number, length: number): number {
  if (!Number.isFinite(idx) || length <= 0) return 0;
  return Math.max(0, Math.min(length - 1, Math.trunc(idx)));
}

/**
 * Normalizes LLM output into 3 to 5 valid mixed-type chapter quiz questions
 * supporting single-select multiple choice, multi-select listing, and subjective responses.
 */
export function normalizeMixedQuizQuestions(
  raw: unknown,
  options?: { minCount?: number; maxCount?: number },
): MixedQuizQuestion[] {
  const maxCount = options?.maxCount ?? 5;
  const obj = asRecord(raw);
  const candidateList = Array.isArray(raw)
    ? raw
    : Array.isArray(obj?.questions)
      ? obj.questions
      : [];

  const normalized: MixedQuizQuestion[] = [];

  for (let i = 0; i < candidateList.length && normalized.length < maxCount; i++) {
    const entry = asRecord(candidateList[i]);
    if (!entry) continue;

    const prompt =
      cleanString(entry.prompt) ||
      cleanString(entry.question) ||
      cleanString(entry.text);
    if (!prompt) continue;

    const type = normalizeQuestionType(entry.type ?? entry.questionType);
    const explanation = cleanString(entry.explanation) || undefined;
    const id = cleanString(entry.id) || `q_${normalized.length + 1}`;

    if (type === "subjective") {
      const sampleAnswer =
        cleanString(entry.sampleAnswer) ||
        cleanString(entry.expectedAnswer) ||
        cleanString(entry.rubric) ||
        explanation ||
        "Demonstrates clear understanding of the chapter concepts.";
      normalized.push({
        id,
        type: "subjective",
        prompt,
        sampleAnswer,
        explanation,
      });
      continue;
    }

    const opts = cleanStringArray(entry.options).slice(0, 6);
    if (opts.length < 2) continue;

    if (type === "multi_select") {
      const rawIndices = Array.isArray(entry.correctIndices)
        ? entry.correctIndices
        : Array.isArray(entry.correctAnswers)
          ? entry.correctAnswers
          : typeof entry.correctIndex === "number"
            ? [entry.correctIndex]
            : [];
      const indexSet = new Set<number>();
      for (const item of rawIndices) {
        if (typeof item === "number" && Number.isFinite(item)) {
          indexSet.add(clampIndex(item, opts.length));
        } else if (typeof item === "string") {
          const matched = opts.findIndex(
            (o) => o.toLowerCase() === item.trim().toLowerCase(),
          );
          if (matched >= 0) indexSet.add(matched);
        }
      }
      if (indexSet.size === 0) indexSet.add(0);
      const correctIndices = Array.from(indexSet).sort((a, b) => a - b);
      normalized.push({
        id,
        type: "multi_select",
        prompt,
        options: opts,
        correctIndices,
        explanation,
      });
      continue;
    }

    let correctIndex = 0;
    if (typeof entry.correctIndex === "number") {
      correctIndex = clampIndex(entry.correctIndex, opts.length);
    } else if (typeof entry.correctAnswer === "number") {
      correctIndex = clampIndex(entry.correctAnswer, opts.length);
    } else if (typeof entry.correctAnswer === "string") {
      const matched = opts.findIndex(
        (o) => o.toLowerCase() === entry.correctAnswer!.toString().trim().toLowerCase(),
      );
      if (matched >= 0) correctIndex = matched;
    }

    normalized.push({
      id,
      type: "multiple_choice",
      prompt,
      options: opts,
      correctIndex,
      explanation,
    });
  }

  return normalized;
}

/**
 * Deterministically grades single-select multiple choice and multi-select listing questions.
 */
export function gradeObjectiveQuizQuestion(
  question: MixedQuizQuestion,
  answer: MixedQuizAnswer | undefined,
): MixedQuizGradeItem {
  if (question.type === "multi_select") {
    const expected = [...(question.correctIndices ?? [0])].sort((a, b) => a - b);
    const picked = Array.from(
      new Set((answer?.selectedIndices ?? []).filter((n) => Number.isInteger(n))),
    ).sort((a, b) => a - b);
    const expectedSet = new Set(expected);
    const pickedSet = new Set(picked);
    const exact =
      expected.length === picked.length &&
      expected.every((idx, pos) => picked[pos] === idx);

    let hits = 0;
    for (const p of pickedSet) {
      if (expectedSet.has(p)) hits += 1;
    }
    const falsePositives = picked.filter((p) => !expectedSet.has(p)).length;
    const rawScore =
      expected.length > 0
        ? Math.max(0, (hits - falsePositives * 0.5) / expected.length)
        : 0;
    const score = exact ? 1 : Math.round(rawScore * 100) / 100;
    const expectedLabels = expected
      .map((i) => question.options?.[i])
      .filter((s): s is string => !!s)
      .join(", ");

    return {
      questionId: question.id,
      type: "multi_select",
      isCorrect: exact,
      score,
      feedback: exact
        ? question.explanation || "Spot on! You selected every matching option."
        : picked.length === 0
          ? `No options were selected. Expected: ${expectedLabels}.`
          : question.explanation ||
            `Expected selections: ${expectedLabels}.`,
      expectedAnswer: expectedLabels,
    };
  }

  const expectedIdx = question.correctIndex ?? 0;
  const pickedIdx = answer?.selectedIndex;
  const isCorrect = pickedIdx === expectedIdx;
  const expectedText = question.options?.[expectedIdx] ?? "";

  return {
    questionId: question.id,
    type: "multiple_choice",
    isCorrect,
    score: isCorrect ? 1 : 0,
    feedback: isCorrect
      ? question.explanation || "Correct!"
      : pickedIdx === undefined
        ? `No option selected. Correct answer: ${expectedText}.`
        : question.explanation || `Correct answer: ${expectedText}.`,
    expectedAnswer: expectedText,
  };
}

/**
 * Aggregates mixed quiz question scores into an overall grade summary.
 */
export function finalizeMixedQuizGrade(
  items: MixedQuizGradeItem[],
  summary?: string,
): MixedQuizGradeResult {
  const totalCount = items.length;
  if (totalCount === 0) {
    return {
      correctCount: 0,
      totalCount: 0,
      scorePct: 0,
      passed: false,
      summary: summary || "No quiz questions were graded.",
      results: [],
    };
  }

  const correctCount = items.filter((item) => item.isCorrect).length;
  const totalPoints = items.reduce(
    (sum, item) => sum + Math.max(0, Math.min(1, item.score)),
    0,
  );
  const scorePct = Math.round((totalPoints / totalCount) * 100);
  const passed = scorePct >= 70;

  return {
    correctCount,
    totalCount,
    scorePct,
    passed,
    summary:
      summary ||
      (passed
        ? `Great mastery! You scored ${scorePct}% (${correctCount}/${totalCount} full marks).`
        : `You scored ${scorePct}% (${correctCount}/${totalCount} full marks). Review the feedback below and try again!`),
    results: items,
  };
}
