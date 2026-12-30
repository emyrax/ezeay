"use client";

import { useState } from "react";
import NavIcon from "../app/NavIcon";
import { MASCOT_IMAGES } from "../../lib/mascot/catalog";
import { useThemeColors } from "../../hooks/useTheme";
import type { TutorQuiz } from "../../types/tutor";

interface AiQuizViewProps {
  quiz: TutorQuiz;
  onAskTutor: (topic: string) => void;
}

export default function AiQuizView({ quiz, onAskTutor }: AiQuizViewProps) {
  const theme = useThemeColors();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    quiz.questions.map(() => null),
  );
  const [showResults, setShowResults] = useState(false);

  const total = quiz.questions.length;
  const question = quiz.questions[index];
  const selected = answers[index] ?? null;
  const answered = selected !== null;
  const correctCount = quiz.questions.reduce(
    (sum, item, position) =>
      answers[position] === item.correctAnswer ? sum + 1 : sum,
    0,
  );

  const reset = () => {
    setIndex(0);
    setAnswers(quiz.questions.map(() => null));
    setShowResults(false);
  };

  if (showResults) {
    const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const strong = percent >= 70;
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          border: `1px solid ${theme.border}`,
          borderRadius: 20,
          background: theme.surface,
          padding: 24,
          textAlign: "center",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={
            strong
              ? MASCOT_IMAGES.holdingTrophyOverhead
              : MASCOT_IMAGES.determinedFlexingFists
          }
          alt={strong ? "Great score!" : "Keep going!"}
          width={112}
          height={112}
          style={{
            width: 112,
            height: 112,
            objectFit: "contain",
            borderRadius: 24,
            background: "#FFFFFF",
          }}
        />
        <div>
          <h2 style={{ margin: 0, color: theme.text, fontSize: 22, fontWeight: 800 }}>
            {percent}% correct
          </h2>
          <p style={{ margin: "6px 0 0", color: theme.textSecondary, fontSize: 14 }}>
            You got {correctCount} of {total} questions right on {quiz.topic}.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          <button
            type="button"
            onClick={reset}
            style={{
              height: 44,
              padding: "0 18px",
              borderRadius: 12,
              border: "none",
              background: theme.primary,
              color: "#FFFFFF",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Retake quiz
          </button>
          <button
            type="button"
            onClick={() => onAskTutor(quiz.topic)}
            style={{
              height: 44,
              padding: "0 18px",
              borderRadius: 12,
              border: `1px solid ${theme.border}`,
              background: "transparent",
              color: theme.text,
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <NavIcon name="tutor" size={16} />
            Ask the tutor
          </button>
        </div>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            flex: 1,
            height: 6,
            borderRadius: 3,
            background: theme.surfaceAlt,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${((index + 1) / total) * 100}%`,
              height: "100%",
              background: theme.primary,
              transition: "width 200ms ease",
            }}
          />
        </div>
        <span style={{ color: theme.textMuted, fontSize: 12, fontWeight: 700 }}>
          {index + 1}/{total}
        </span>
      </div>

      <div
        style={{
          border: `1px solid ${theme.border}`,
          borderRadius: 20,
          background: theme.surface,
          padding: 18,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <h2
          style={{
            margin: 0,
            color: theme.text,
            fontSize: 18,
            fontWeight: 700,
            lineHeight: 1.4,
          }}
        >
          {question.question}
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {question.options.map((option, optionIndex) => {
            const isCorrect = optionIndex === question.correctAnswer;
            const isSelected = optionIndex === selected;
            const showCorrect = answered && isCorrect;
            const showWrong = answered && isSelected && !isCorrect;

            return (
              <button
                key={`${question.id}-${optionIndex}`}
                type="button"
                disabled={answered}
                onClick={() =>
                  setAnswers((current) =>
                    current.map((value, position) =>
                      position === index ? optionIndex : value,
                    ),
                  )
                }
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  textAlign: "left",
                  padding: "12px 14px",
                  borderRadius: 12,
                  border: `1px solid ${
                    showCorrect
                      ? theme.success
                      : showWrong
                        ? theme.danger
                        : theme.border
                  }`,
                  background: showCorrect
                    ? `${theme.success}18`
                    : showWrong
                      ? `${theme.danger}18`
                      : theme.surfaceAlt,
                  color: theme.text,
                  fontSize: 14,
                  cursor: answered ? "default" : "pointer",
                }}
              >
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 12,
                    border: `1px solid ${theme.border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    fontWeight: 800,
                    flexShrink: 0,
                    color: showCorrect
                      ? theme.success
                      : showWrong
                        ? theme.danger
                        : theme.textMuted,
                  }}
                >
                  {showCorrect ? (
                    <NavIcon name="check" size={14} color={theme.success} />
                  ) : showWrong ? (
                    <NavIcon name="close" size={14} color={theme.danger} />
                  ) : (
                    String.fromCharCode(65 + optionIndex)
                  )}
                </span>
                <span style={{ flex: 1 }}>{option}</span>
              </button>
            );
          })}
        </div>

        {answered && question.explanation ? (
          <div
            style={{
              display: "flex",
              gap: 8,
              padding: 12,
              borderRadius: 12,
              background: theme.surfaceAlt,
              border: `1px solid ${theme.border}`,
              color: theme.textSecondary,
              fontSize: 13,
              lineHeight: 1.55,
            }}
          >
            <span style={{ color: theme.primary, display: "flex", flexShrink: 0 }}>
              <NavIcon name="lightbulb" size={16} />
            </span>
            {question.explanation}
          </div>
        ) : null}

        {answered ? (
          <button
            type="button"
            onClick={() => {
              if (index + 1 >= total) setShowResults(true);
              else setIndex(index + 1);
            }}
            style={{
              alignSelf: "flex-end",
              height: 44,
              padding: "0 18px",
              borderRadius: 12,
              border: "none",
              background: theme.primary,
              color: "#FFFFFF",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            {index + 1 >= total ? "See results" : "Next question"}
            <NavIcon name="chevron-right" size={16} color="#FFFFFF" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
