"use client";

import { useState } from "react";
import NavIcon from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import {
  ALL_EXAMS_VALUE,
  EXAM_OPTIONS,
  OTHER_EXAM_VALUE,
  isPresetExam,
} from "../../data/exams";

interface ExamSelectProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  compact?: boolean;
}

export default function ExamSelect({
  value,
  onChange,
  label = "Exam",
  compact = false,
}: ExamSelectProps) {
  const theme = useThemeColors();
  const [customOpen, setCustomOpen] = useState(false);

  const presetValue = isPresetExam(value)
    ? value
    : value
      ? OTHER_EXAM_VALUE
      : ALL_EXAMS_VALUE;
  const showCustom = customOpen || presetValue === OTHER_EXAM_VALUE;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {!compact ? (
        <label
          style={{
            color: theme.textSecondary,
            fontSize: 12,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: 0.4,
          }}
        >
          {label}
        </label>
      ) : null}

      <div style={{ position: "relative" }}>
        <select
          aria-label={label}
          value={presetValue}
          onChange={(event) => {
            const next = event.target.value;
            if (next === OTHER_EXAM_VALUE) {
              setCustomOpen(true);
              if (!value || isPresetExam(value)) onChange("");
              return;
            }
            setCustomOpen(false);
            onChange(next);
          }}
          style={{
            width: "100%",
            height: compact ? 38 : 44,
            borderRadius: 12,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            color: theme.text,
            fontSize: 14,
            padding: "0 36px 0 12px",
            appearance: "none",
            cursor: "pointer",
          }}
        >
          {EXAM_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span
          style={{
            position: "absolute",
            right: 12,
            top: "50%",
            transform: "translateY(-50%)",
            color: theme.textMuted,
            pointerEvents: "none",
            display: "flex",
          }}
        >
          <NavIcon name="chevron-down" size={16} />
        </span>
      </div>

      {showCustom ? (
        <input
          type="text"
          value={isPresetExam(value) || value === ALL_EXAMS_VALUE ? "" : value}
          onChange={(event) => onChange(event.target.value.slice(0, 40))}
          placeholder="Name your exam"
          aria-label="Custom exam name"
          style={{
            height: 40,
            borderRadius: 12,
            border: `1px solid ${theme.border}`,
            background: theme.surfaceAlt,
            color: theme.text,
            fontSize: 14,
            padding: "0 12px",
          }}
        />
      ) : null}
    </div>
  );
}
