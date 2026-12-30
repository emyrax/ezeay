"use client";

import React, { useState } from "react";
import { useThemeColors } from "@/hooks/useTheme";
import type { LessonCheckpoint } from "@/types/lesson";

type LessonCheckpointCardProps = {
  checkpoint: LessonCheckpoint;
  onSolved: () => void;
  onContinue: () => void;
  initiallySolved?: boolean;
  continueLabel?: string;
};

const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];

export const LessonCheckpointCard = ({
  checkpoint,
  onSolved,
  onContinue,
  initiallySolved = false,
  continueLabel = "Continue",
}: LessonCheckpointCardProps) => {
  const theme = useThemeColors();
  const expectedIndex = checkpoint.correct ?? checkpoint.correctAnswer ?? 0;
  const [selected, setSelected] = useState<number | null>(
    initiallySolved ? expectedIndex : null,
  );
  const isCorrect = selected === expectedIndex;

  const normalizedOptions = checkpoint.options.map((opt, idx) =>
    typeof opt === "string" ? { id: idx, text: opt } : opt,
  );

  return (
    <div
      style={{
        background: theme.surface,
        border: `1.5px solid ${
          selected === null
            ? theme.primary + "44"
            : isCorrect
              ? theme.success + "66"
              : theme.danger + "55"
        }`,
        borderRadius: 20,
        padding: 22,
        marginTop: 20,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          padding: "4px 10px",
          borderRadius: 999,
          background: `${theme.primary}18`,
          border: `1px solid ${theme.primary}38`,
          color: theme.primary,
          fontSize: 10.5,
          fontWeight: 800,
          letterSpacing: 0.65,
          textTransform: "uppercase",
          marginBottom: 10,
        }}
      >
        Quick Check
      </div>

      <h4
        style={{
          margin: "0 0 14px",
          fontSize: 17,
          lineHeight: 1.4,
          fontWeight: 700,
          color: theme.text,
        }}
      >
        {checkpoint.question}
      </h4>

      <div style={{ display: "grid", gap: 9 }}>
        {normalizedOptions.map((opt, idx) => {
          const isPicked = selected === opt.id;
          const isPickedCorrect = isPicked && opt.id === expectedIndex;
          const isPickedWrong = isPicked && opt.id !== expectedIndex;

          const borderColor = isPickedCorrect
            ? theme.success
            : isPickedWrong
              ? theme.danger
              : theme.border;
          const background = isPickedCorrect
            ? `${theme.success}16`
            : isPickedWrong
              ? `${theme.danger}14`
              : theme.surfaceAlt;
          const badgeBg = isPickedCorrect
            ? theme.success
            : isPickedWrong
              ? theme.danger
              : `${theme.primary}18`;
          const badgeColor = isPicked ? "#FFFFFF" : theme.primary;

          return (
            <button
              key={opt.id}
              type="button"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                width: "100%",
                textAlign: "left",
                padding: "12px 14px",
                borderRadius: 14,
                background,
                border: `1.5px solid ${borderColor}`,
                color: theme.text,
                cursor: "pointer",
                transition: "border-color 160ms ease, background 160ms ease",
              }}
              onClick={() => {
                setSelected(opt.id);
                if (opt.id === expectedIndex) {
                  onSolved();
                }
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  background: badgeBg,
                  color: badgeColor,
                  fontSize: 12,
                  fontWeight: 800,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {isPickedCorrect
                  ? "✓"
                  : isPickedWrong
                    ? "✕"
                    : OPTION_LETTERS[idx] ?? idx + 1}
              </span>
              <span
                style={{
                  fontSize: 14,
                  lineHeight: 1.45,
                  fontWeight: isPicked ? 700 : 500,
                  color: theme.text,
                }}
              >
                {opt.text}
              </span>
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div
          role="status"
          style={{
            marginTop: 14,
            padding: "12px 14px",
            borderRadius: 14,
            background: isCorrect ? `${theme.success}14` : `${theme.danger}12`,
            border: `1px solid ${isCorrect ? theme.success + "44" : theme.danger + "40"}`,
          }}
        >
          <div
            style={{
              fontSize: 13.5,
              fontWeight: 800,
              color: isCorrect ? theme.success : theme.danger,
            }}
          >
            {isCorrect
              ? "Spot on! You nailed this checkpoint."
              : "Not quite — give another option a try."}
          </div>
          {isCorrect && checkpoint.explanation && (
            <p
              style={{
                margin: "6px 0 0",
                fontSize: 13,
                lineHeight: 1.5,
                color: theme.textSecondary,
              }}
            >
              {checkpoint.explanation}
            </p>
          )}
        </div>
      )}

      {selected !== null && (
        <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={onContinue}
            style={{
              padding: "10px 18px",
              border: "none",
              borderRadius: 12,
              background: isCorrect ? theme.success : theme.primary,
              color: "#FFFFFF",
              fontSize: 13.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {continueLabel} →
          </button>
        </div>
      )}
    </div>
  );
};
