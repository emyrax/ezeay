"use client";

import { useEffect, useState } from "react";
import type {
  MixedQuizAnswer,
  MixedQuizGradeResult,
  MixedQuizQuestion,
} from "@/lib/core";
import { useThemeColors } from "@/hooks/useTheme";
import { friendlyError, webApi } from "@/lib/api";
import { isDemoCourseId } from "@/lib/demo/demoMode";
import { getDemoQuizQuestions, gradeDemoQuiz } from "@/data/demoCourse";
import QuestGlyph3D from "@/components/quest/QuestGlyph3D";
import { cardDepth, glassSurface, iconTile3D } from "@/components/quest/questVisuals";
import Mascot from "@/components/onboarding/Mascot";
import { VoicePromptRecorder } from "@/components/app/VoicePromptRecorder";

interface ChapterKnowledgeQuizModalProps {
  open: boolean;
  courseId: string;
  chapterIndex: number;
  subtopicIndex: number;
  chapterTitle: string;
  getToken: () => Promise<string | null>;
  onClose: () => void;
  onQuizPassed?: (grade: MixedQuizGradeResult) => void;
}

const TYPE_LABEL: Record<MixedQuizQuestion["type"], string> = {
  multiple_choice: "Multiple Choice",
  multi_select: "Select All That Apply",
  subjective: "Written Answer (AI Validated)",
};

export function ChapterKnowledgeQuizModal({
  open,
  courseId,
  chapterIndex,
  subtopicIndex,
  chapterTitle,
  getToken,
  onClose,
  onQuizPassed,
}: ChapterKnowledgeQuizModalProps) {
  const theme = useThemeColors();
  const isDemo = isDemoCourseId(courseId);
  const [phase, setPhase] = useState<
    "generating" | "active" | "grading" | "results" | "error"
  >("generating");
  const [questions, setQuestions] = useState<MixedQuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, MixedQuizAnswer>>({});
  const [grade, setGrade] = useState<MixedQuizGradeResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [runNonce, setRunNonce] = useState(0);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setPhase("generating");
    setErrorMessage(null);
    setGrade(null);
    setAnswers({});

    if (isDemo) {
      const demoQuestions = getDemoQuizQuestions(chapterIndex);
      setQuestions(demoQuestions);
      setPhase("active");
      return () => {
        cancelled = true;
      };
    }

    (async () => {
      try {
        const token = await getToken();
        if (!token) throw new Error("Please sign in again to generate a quiz.");
        const res = await webApi.lessons.generateKnowledgeQuiz(
          courseId,
          chapterIndex,
          subtopicIndex,
          token,
        );
        if (cancelled) return;
        setQuestions(res.questions);
        setPhase("active");
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          friendlyError(err, "Could not generate chapter quiz. Please try again."),
        );
        setPhase("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, courseId, chapterIndex, subtopicIndex, getToken, runNonce]);

  if (!open) return null;

  const toggleMultiOption = (questionId: string, optIdx: number) => {
    setAnswers((prev) => {
      const current = prev[questionId]?.selectedIndices ?? [];
      const exists = current.includes(optIdx);
      const next = exists
        ? current.filter((i) => i !== optIdx)
        : [...current, optIdx];
      return {
        ...prev,
        [questionId]: { questionId, selectedIndices: next },
      };
    });
  };

  const handleSubmit = async () => {
    setPhase("grading");
    setErrorMessage(null);
    try {
      const payloadAnswers: MixedQuizAnswer[] = questions.map(
        (q) => answers[q.id] ?? { questionId: q.id },
      );

      if (isDemo) {
        const result = gradeDemoQuiz(questions, payloadAnswers);
        setGrade(result);
        setPhase("results");
        if (result.passed) {
          onQuizPassed?.(result);
        }
        return;
      }

      const token = await getToken();
      if (!token) throw new Error("Please sign in again to grade your quiz.");
      const result = await webApi.lessons.gradeKnowledgeQuiz(
        courseId,
        chapterIndex,
        { questions, answers: payloadAnswers },
        token,
      );
      setGrade(result);
      setPhase("results");
      if (result.passed) {
        onQuizPassed?.(result);
      }
    } catch (err) {
      setErrorMessage(
        friendlyError(err, "Could not validate answers. Please try again."),
      );
      setPhase("active");
    }
  };

  const gradeByQuestion = new Map(
    (grade?.results ?? []).map((item) => [item.questionId, item]),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Test Your Knowledge Quiz"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 70,
        background: "rgba(7, 13, 27, 0.72)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 680,
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          borderRadius: 24,
          border: `1px solid ${theme.border}`,
          ...glassSurface(theme),
          ...cardDepth(theme),
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "16px 20px",
            borderBottom: `1px solid ${theme.border}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <div style={iconTile3D("#FACC15", "#EA580C", 40, 12)}>
              <QuestGlyph3D name="spark" size={22} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  letterSpacing: 0.7,
                  textTransform: "uppercase",
                  color: theme.primary,
                }}
              >
                Test Your Knowledge · Chapter {chapterIndex + 1}
              </div>
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 800,
                  color: theme.text,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {chapterTitle || `Chapter ${chapterIndex + 1} Mastery Check`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz"
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              color: theme.textSecondary,
              fontWeight: 800,
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: 20 }}>
          {phase === "generating" && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                padding: "32px 16px",
                gap: 14,
              }}
            >
              <Mascot action="emitting_energy" size={76} />
              <div style={{ fontSize: 17, fontWeight: 800, color: theme.text }}>
                Crafting your chapter knowledge check…
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: theme.textSecondary,
                  maxWidth: 380,
                }}
              >
                Building 3–5 mixed questions across multiple choice, select-all
                lists, and AI-evaluated written responses.
              </div>
            </div>
          )}

          {phase === "error" && (
            <div
              style={{
                textAlign: "center",
                padding: "28px 16px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div style={{ fontSize: 15, fontWeight: 700, color: theme.danger }}>
                {errorMessage || "Could not create quiz."}
              </div>
              <button
                type="button"
                onClick={() => setRunNonce((n) => n + 1)}
                style={{
                  padding: "10px 20px",
                  borderRadius: 12,
                  border: "none",
                  background: theme.primary,
                  color: "#FFFFFF",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Try Again
              </button>
            </div>
          )}

          {(phase === "active" || phase === "grading" || phase === "results") && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {phase === "results" && grade && (
                <div
                  style={{
                    borderRadius: 18,
                    padding: 16,
                    background: grade.passed
                      ? `${theme.success}18`
                      : `${theme.warning}18`,
                    border: `1.5px solid ${
                      grade.passed ? `${theme.success}55` : `${theme.warning}55`
                    }`,
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    flexWrap: "wrap",
                  }}
                >
                  <div
                    style={iconTile3D(
                      grade.passed ? "#4ADE80" : "#FBBF24",
                      grade.passed ? "#16A34A" : "#D97706",
                      48,
                      14,
                    )}
                  >
                    <QuestGlyph3D
                      name={grade.passed ? "trophy" : "compass"}
                      size={26}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 800,
                        color: grade.passed ? theme.success : theme.text,
                      }}
                    >
                      {grade.scorePct}% ·{" "}
                      {grade.passed ? "Chapter Mastered!" : "Keep Practicing"}
                    </div>
                    <div
                      style={{
                        marginTop: 4,
                        fontSize: 13,
                        color: theme.textSecondary,
                      }}
                    >
                      {grade.summary}
                    </div>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div
                  style={{
                    padding: "10px 14px",
                    borderRadius: 12,
                    background: `${theme.danger}18`,
                    color: theme.danger,
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  {errorMessage}
                </div>
              )}

              {questions.map((q, qIdx) => {
                const ans = answers[q.id];
                const graded = gradeByQuestion.get(q.id);
                const locked = phase === "grading" || phase === "results";

                return (
                  <div
                    key={q.id}
                    style={{
                      borderRadius: 18,
                      padding: 16,
                      background: theme.surfaceAlt,
                      border: `1px solid ${
                        graded
                          ? graded.isCorrect
                            ? `${theme.success}66`
                            : `${theme.danger}55`
                          : theme.border
                      }`,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        marginBottom: 8,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          color: theme.primary,
                          textTransform: "uppercase",
                          letterSpacing: 0.4,
                        }}
                      >
                        Q{qIdx + 1} · {TYPE_LABEL[q.type]}
                      </span>
                      {graded && (
                        <span
                          style={{
                            fontSize: 11.5,
                            fontWeight: 800,
                            color: graded.isCorrect
                              ? theme.success
                              : graded.score > 0
                                ? theme.warning
                                : theme.danger,
                          }}
                        >
                          {graded.isCorrect
                            ? "✓ Correct"
                            : graded.score > 0
                              ? `${Math.round(graded.score * 100)}% Partial`
                              : "✕ Review"}
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        fontSize: 14.5,
                        fontWeight: 700,
                        color: theme.text,
                        lineHeight: 1.45,
                        marginBottom: 12,
                      }}
                    >
                      {q.prompt}
                    </div>

                    {q.type === "multiple_choice" && q.options && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {q.options.map((opt, optIdx) => {
                          const selected = ans?.selectedIndex === optIdx;
                          const isExpected =
                            phase === "results" && q.correctIndex === optIdx;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={locked}
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: { questionId: q.id, selectedIndex: optIdx },
                                }))
                              }
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 10,
                                textAlign: "left",
                                padding: "10px 12px",
                                borderRadius: 12,
                                border: `1.5px solid ${
                                  isExpected
                                    ? theme.success
                                    : selected
                                      ? theme.primary
                                      : theme.border
                                }`,
                                background: isExpected
                                  ? `${theme.success}16`
                                  : selected
                                    ? `${theme.primary}18`
                                    : theme.surface,
                                color: theme.text,
                                fontSize: 13.5,
                                fontWeight: selected ? 700 : 500,
                                cursor: locked ? "default" : "pointer",
                              }}
                            >
                              <span
                                style={{
                                  width: 18,
                                  height: 18,
                                  borderRadius: 9,
                                  border: `2px solid ${
                                    selected ? theme.primary : theme.textMuted
                                  }`,
                                  background: selected ? theme.primary : "transparent",
                                  flexShrink: 0,
                                }}
                              />
                              <span style={{ flex: 1 }}>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {q.type === "multi_select" && q.options && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        {q.options.map((opt, optIdx) => {
                          const selected =
                            ans?.selectedIndices?.includes(optIdx) ?? false;
                          const isExpected =
                            phase === "results" &&
                            (q.correctIndices ?? []).includes(optIdx);
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={locked}
                              onClick={() => toggleMultiOption(q.id, optIdx)}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 10,
                                textAlign: "left",
                                padding: "10px 12px",
                                borderRadius: 12,
                                border: `1.5px solid ${
                                  isExpected
                                    ? theme.success
                                    : selected
                                      ? theme.primary
                                      : theme.border
                                }`,
                                background: isExpected
                                  ? `${theme.success}16`
                                  : selected
                                    ? `${theme.primary}18`
                                    : theme.surface,
                                color: theme.text,
                                fontSize: 13.5,
                                fontWeight: selected ? 700 : 500,
                                cursor: locked ? "default" : "pointer",
                              }}
                            >
                              <span
                                style={{
                                  width: 18,
                                  height: 18,
                                  borderRadius: 5,
                                  border: `2px solid ${
                                    selected ? theme.primary : theme.textMuted
                                  }`,
                                  background: selected ? theme.primary : "transparent",
                                  color: "#FFFFFF",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  fontSize: 11,
                                  fontWeight: 900,
                                  flexShrink: 0,
                                }}
                              >
                                {selected ? "✓" : ""}
                              </span>
                              <span style={{ flex: 1 }}>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {q.type === "subjective" && (
                      <div
                        style={{
                          borderRadius: 14,
                          border: `1.5px solid ${theme.border}`,
                          background: theme.surface,
                          overflow: "hidden",
                        }}
                      >
                        <textarea
                          rows={3}
                          disabled={locked}
                          value={ans?.textAnswer ?? ""}
                          onChange={(e) =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: {
                                questionId: q.id,
                                textAnswer: e.target.value,
                              },
                            }))
                          }
                          placeholder="Write your explanation or record voice — AI will evaluate your reasoning…"
                          style={{
                            width: "100%",
                            boxSizing: "border-box",
                            border: "none",
                            background: "transparent",
                            color: theme.text,
                            padding: "11px 13px",
                            fontSize: 13.5,
                            lineHeight: 1.5,
                            resize: "vertical",
                            outline: "none",
                            display: "block",
                          }}
                        />
                        {!locked && !isDemo && (
                          <VoicePromptRecorder
                            variant="docked"
                            mode="quiz_answer"
                            existingText={ans?.textAnswer ?? ""}
                            questionPrompt={q.prompt}
                            disabled={locked}
                            getToken={getToken}
                            onApplyText={(nextText) =>
                              setAnswers((prev) => ({
                                ...prev,
                                [q.id]: {
                                  questionId: q.id,
                                  textAnswer: nextText,
                                },
                              }))
                            }
                          />
                        )}
                      </div>
                    )}

                    {graded && (
                      <div
                        style={{
                          marginTop: 10,
                          padding: "10px 12px",
                          borderRadius: 12,
                          background: theme.surface,
                          border: `1px solid ${theme.border}`,
                          fontSize: 12.5,
                          color: theme.textSecondary,
                          lineHeight: 1.5,
                        }}
                      >
                        <strong style={{ color: theme.text }}>AI Feedback: </strong>
                        {graded.feedback}
                        {graded.expectedAnswer && !graded.isCorrect && (
                          <div style={{ marginTop: 4, color: theme.textMuted }}>
                            <strong>Reference: </strong>
                            {graded.expectedAnswer}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            padding: "14px 20px",
            borderTop: `1px solid ${theme.border}`,
          }}
        >
          {phase === "results" ? (
            <>
              <button
                type="button"
                onClick={() => setRunNonce((n) => n + 1)}
                style={{
                  padding: "10px 16px",
                  borderRadius: 12,
                  border: `1px solid ${theme.border}`,
                  background: theme.surfaceAlt,
                  color: theme.text,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Generate New Quiz
              </button>
              <button
                type="button"
                onClick={onClose}
                style={{
                  padding: "10px 20px",
                  borderRadius: 12,
                  border: "none",
                  background: theme.primary,
                  color: "#FFFFFF",
                  fontSize: 13,
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Back to Lesson
              </button>
            </>
          ) : (
            <>
              <span style={{ fontSize: 12, color: theme.textMuted }}>
                {questions.length > 0
                  ? `${questions.length} mixed questions`
                  : ""}
              </span>
              <button
                type="button"
                disabled={phase !== "active"}
                onClick={() => void handleSubmit()}
                style={{
                  padding: "10px 20px",
                  borderRadius: 12,
                  border: "none",
                  background: theme.primary,
                  color: "#FFFFFF",
                  fontSize: 13.5,
                  fontWeight: 800,
                  cursor: phase === "active" ? "pointer" : "not-allowed",
                  opacity: phase === "active" ? 1 : 0.65,
                }}
              >
                {phase === "grading"
                  ? "AI Validating Answers…"
                  : "Validate Answers with AI"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
