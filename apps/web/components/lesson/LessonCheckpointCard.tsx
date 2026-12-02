"use client";

import React, { useState } from "react";
import type { LessonCheckpoint } from "@/types/lesson";

type LessonCheckpointCardProps = {
  checkpoint: LessonCheckpoint;
  onSolved: () => void;
  onContinue: () => void;
  initiallySolved?: boolean;
  continueLabel?: string;
};

export const LessonCheckpointCard = ({
  checkpoint,
  onSolved,
  onContinue,
  initiallySolved = false,
  continueLabel = "Continue",
}: LessonCheckpointCardProps) => {
  const [selected, setSelected] = useState<number | null>(
    initiallySolved ? (checkpoint.correct ?? checkpoint.correctAnswer ?? 0) : null,
  );
  const expectedIndex = checkpoint.correct ?? checkpoint.correctAnswer ?? 0;
  const isCorrect = selected === expectedIndex;

  const normalizedOptions = checkpoint.options.map((opt, idx) =>
    typeof opt === "string" ? { id: idx, text: opt } : opt,
  );

  return (
    <div
      style={{
        background: "#F5F5F5",
        borderRadius: 16,
        padding: 24,
        marginTop: 24,
      }}
    >
      <h4
        style={{
          margin: "0 0 16px",
          fontSize: 18,
          fontWeight: 600,
          color: "#1A1F3A",
        }}
      >
        {checkpoint.question}
      </h4>

      {normalizedOptions.map((opt) => (
        <button
          key={opt.id}
          type="button"
          style={{
            display: "block",
            width: "100%",
            textAlign: "left",
            margin: "8px 0",
            padding: "12px",
            borderRadius: 12,
            background: selected === opt.id ? "#E8F5E9" : "#FFFFFF",
            border: `1px solid ${selected === opt.id ? "#27D436" : "#E0E0E0"}`,
            cursor: "pointer",
          }}
          onClick={() => {
            setSelected(opt.id);
            if (opt.id === expectedIndex) {
              onSolved();
            }
          }}
        >
          <span
            style={{
              display: "inline-block",
              marginRight: 8,
              fontWeight: 700,
              color: "#1A1F3A",
            }}
          >
            {opt.text}
          </span>
        </button>
      ))}

      {selected !== null && (
        <div
          style={{
            marginTop: 16,
            fontSize: 14,
            color: isCorrect ? "#27D436" : "#D32F2F",
          }}
        >
          {isCorrect ? "Correct!" : "Try again."}
        </div>
      )}

      {selected !== null && (
        <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-end" }}>
          <button
            type="button"
            onClick={onContinue}
            style={{
              padding: "8px 16px",
              border: "1px solid #1A1F3A",
              borderRadius: 12,
              background: "#1A1F3A",
              color: "#FFFFFF",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {continueLabel}
          </button>
        </div>
      )}
    </div>
  );
};
