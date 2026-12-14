"use client";

import { useMemo, useState } from "react";
import NavIcon from "../app/NavIcon";
import ExamSelect from "./ExamSelect";
import { SUBJECTS } from "../../data/onboarding";
import { useThemeColors } from "../../hooks/useTheme";
import type { TutorPlanFormInput } from "../../types/tutor";

interface PlanFormProps {
  initial?: TutorPlanFormInput | null;
  loading: boolean;
  error: string | null;
  onSubmit: (input: TutorPlanFormInput) => void;
}

function defaultDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return date.toISOString().slice(0, 10);
}

function tomorrow(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

function Stepper({
  label,
  value,
  min,
  max,
  step,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  suffix: string;
  onChange: (value: number) => void;
}) {
  const theme = useThemeColors();
  const buttonStyle = {
    width: 34,
    height: 34,
    borderRadius: 10,
    border: `1px solid ${theme.border}`,
    background: theme.surfaceAlt,
    color: theme.text,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  } as const;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
      <span
        style={{
          color: theme.textSecondary,
          fontSize: 12,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: 0.4,
        }}
      >
        {label}
      </span>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          border: `1px solid ${theme.border}`,
          background: theme.surface,
          borderRadius: 12,
          padding: 5,
        }}
      >
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={() => onChange(Math.max(min, value - step))}
          style={buttonStyle}
        >
          <NavIcon name="minus" size={16} />
        </button>
        <span
          style={{
            color: theme.text,
            fontSize: 14,
            fontWeight: 700,
            whiteSpace: "nowrap",
          }}
        >
          {value} {suffix}
        </span>
        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={() => onChange(Math.min(max, value + step))}
          style={buttonStyle}
        >
          <NavIcon name="plus" size={16} />
        </button>
      </div>
    </div>
  );
}

export default function PlanForm({
  initial,
  loading,
  error,
  onSubmit,
}: PlanFormProps) {
  const theme = useThemeColors();

  const [examType, setExamType] = useState(initial?.examType ?? "");
  const [examDate, setExamDate] = useState(
    initial?.examDate || defaultDate(),
  );
  const [subjects, setSubjects] = useState<string[]>(initial?.subjects ?? []);
  const [daysPerWeek, setDaysPerWeek] = useState(initial?.daysPerWeek ?? 5);
  const [minutesPerDay, setMinutesPerDay] = useState(
    initial?.minutesPerDay ?? 45,
  );
  const [customSubject, setCustomSubject] = useState("");
  const [validation, setValidation] = useState<string | null>(null);

  const minDate = useMemo(tomorrow, []);
  const options = useMemo(() => {
    const extra = subjects.filter(
      (subject) => !SUBJECTS.includes(subject as (typeof SUBJECTS)[number]),
    );
    return [...SUBJECTS, ...extra];
  }, [subjects]);

  const toggleSubject = (subject: string) => {
    setValidation(null);
    setSubjects((current) => {
      if (current.includes(subject)) {
        return current.filter((item) => item !== subject);
      }
      if (current.length >= 12) return current;
      return [...current, subject];
    });
  };

  const addCustomSubject = () => {
    const value = customSubject.replace(/\s+/g, " ").trim();
    if (!value || subjects.length >= 12) return;
    if (!subjects.includes(value)) setSubjects([...subjects, value]);
    setCustomSubject("");
  };

  const handleSubmit = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(examDate)) {
      setValidation("Choose a valid exam date.");
      return;
    }
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (new Date(`${examDate}T00:00:00Z`).getTime() <= today.getTime()) {
      setValidation("Exam date must be in the future.");
      return;
    }
    setValidation(null);
    onSubmit({ examType, examDate, subjects, daysPerWeek, minutesPerDay });
  };

  const labelStyle = {
    color: theme.textSecondary,
    fontSize: 12,
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  } as const;

  const inputStyle = {
    width: "100%",
    height: 44,
    borderRadius: 12,
    border: `1px solid ${theme.border}`,
    background: theme.surface,
    color: theme.text,
    fontSize: 14,
    padding: "0 12px",
  } as const;

  const message = validation ?? error;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 18,
        border: `1px solid ${theme.border}`,
        borderRadius: 20,
        background: theme.surface,
        padding: 18,
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: 14,
        }}
      >
        <ExamSelect value={examType} onChange={setExamType} />
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label htmlFor="tutor-exam-date" style={labelStyle}>
            Exam date
          </label>
          <input
            id="tutor-exam-date"
            type="date"
            min={minDate}
            value={examDate}
            onChange={(event) => {
              setValidation(null);
              setExamDate(event.target.value);
            }}
            style={inputStyle}
          />
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={labelStyle}>Subjects</span>
          <span style={{ color: theme.textMuted, fontSize: 12 }}>
            {subjects.length}/12
          </span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {options.map((subject) => {
            const active = subjects.includes(subject);
            return (
              <button
                key={subject}
                type="button"
                aria-pressed={active}
                onClick={() => toggleSubject(subject)}
                style={{
                  padding: "7px 12px",
                  borderRadius: 999,
                  border: `1px solid ${active ? theme.primary : theme.border}`,
                  background: active ? `${theme.primary}22` : theme.surfaceAlt,
                  color: active ? theme.primary : theme.textSecondary,
                  fontSize: 13,
                  fontWeight: active ? 700 : 500,
                  cursor: "pointer",
                }}
              >
                {subject}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            type="text"
            value={customSubject}
            onChange={(event) => setCustomSubject(event.target.value.slice(0, 40))}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addCustomSubject();
              }
            }}
            placeholder="Add a subject"
            aria-label="Add a subject"
            style={{ ...inputStyle, flex: 1, height: 40 }}
          />
          <button
            type="button"
            onClick={addCustomSubject}
            disabled={!customSubject.trim() || subjects.length >= 12}
            style={{
              height: 40,
              padding: "0 14px",
              borderRadius: 12,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              color: theme.text,
              fontSize: 13,
              fontWeight: 700,
              cursor: "pointer",
              opacity:
                !customSubject.trim() || subjects.length >= 12 ? 0.5 : 1,
            }}
          >
            Add
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <Stepper
          label="Days / week"
          value={daysPerWeek}
          min={1}
          max={7}
          step={1}
          suffix="days"
          onChange={setDaysPerWeek}
        />
        <Stepper
          label="Minutes / day"
          value={minutesPerDay}
          min={10}
          max={240}
          step={5}
          suffix="min"
          onChange={setMinutesPerDay}
        />
      </div>

      {message ? (
        <div
          role="alert"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            color: theme.danger,
            fontSize: 13,
          }}
        >
          <NavIcon name="alert-circle" size={16} color={theme.danger} />
          {message}
        </div>
      ) : null}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={loading}
        style={{
          height: 48,
          borderRadius: 14,
          border: "none",
          background: theme.primary,
          color: "#FFFFFF",
          fontSize: 15,
          fontWeight: 800,
          cursor: loading ? "default" : "pointer",
          opacity: loading ? 0.7 : 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        <NavIcon name="calendar" size={18} color="#FFFFFF" />
        {loading ? "Building your plan..." : "Build study plan"}
      </button>
    </div>
  );
}
