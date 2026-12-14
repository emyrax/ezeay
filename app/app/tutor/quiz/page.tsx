"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import TutorScreenHeader from "../../../../components/tutor/TutorScreenHeader";
import TutorToolsSheet from "../../../../components/tutor/TutorToolsSheet";
import TutorIconButton from "../../../../components/tutor/TutorIconButton";
import ExamSelect from "../../../../components/tutor/ExamSelect";
import AiQuizView from "../../../../components/tutor/AiQuizView";
import NavIcon from "../../../../components/app/NavIcon";
import { useThemeColors } from "../../../../hooks/useTheme";
import { useResponsive } from "../../../../hooks/useResponsive";
import { webApi } from "../../../../lib/api";
import { generateTutorQuiz } from "../../../../lib/tutor/quiz";
import type {
  TutorPersona,
  TutorQuiz,
} from "../../../../types/tutor";

export default function TutorQuizPage() {
  const theme = useThemeColors();
  const router = useRouter();
  const { getToken } = useAuth();
  const { width } = useResponsive();
  const isDesktop = width >= 768;

  const [topic, setTopic] = useState("");
  const [examType, setExamType] = useState("");
  const [persona, setPersona] = useState<TutorPersona>("patient_tutor");
  const [quiz, setQuiz] = useState<TutorQuiz | null>(null);
  const [quizKey, setQuizKey] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toolsOpen, setToolsOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const token = await getToken();
      if (!token) return;
      try {
        const res = await webApi.tutor.preferences.get(token);
        if (cancelled) return;
        setExamType(res.preferences.examType);
        setPersona(res.preferences.persona);
      } catch {
        return;
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [getToken]);

  const handleGenerate = async () => {
    const clean = topic.replace(/\s+/g, " ").trim();
    if (clean.length < 3) {
      setError("Enter a topic with at least 3 characters.");
      return;
    }
    if (generating) return;

    setGenerating(true);
    setError(null);
    try {
      const result = await generateTutorQuiz(
        { topic: clean, mode: "general", persona, examType },
        getToken,
      );
      setQuiz(result);
      setQuizKey((value) => value + 1);
    } catch (err) {
      setError(
        err instanceof Error && err.message
          ? err.message
          : "Couldn't generate a quiz. Try again.",
      );
    } finally {
      setGenerating(false);
    }
  };

  const askTutor = (quizTopic: string) => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(
        "yuinx_tutor_prefill",
        `Quiz me on ${quizTopic}`,
      );
    }
    router.push("/app/tutor");
  };

  return (
    <div style={{ minHeight: "100dvh", background: theme.bg }}>
      <TutorScreenHeader
        title="Practice quiz"
        subtitle="AI questions with instant explanations"
        backHref="/app/tutor"
        actions={
          <TutorIconButton
            label="Tutor tools"
            icon="tools"
            onClick={() => setToolsOpen(true)}
          />
        }
      />

      <div
        style={{
          width: "100%",
          maxWidth: 820,
          margin: "0 auto",
          padding: isDesktop ? 24 : 16,
          paddingBottom: 48,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {!quiz ? (
          <>
            <div
              style={{
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                padding: 16,
                borderRadius: 16,
                border: `1px solid ${theme.border}`,
                background: theme.surface,
              }}
            >
              <span
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: `${theme.accent}1A`,
                  color: theme.accent,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <NavIcon name="help-circle" size={20} />
              </span>
              <div>
                <h2
                  style={{
                    margin: 0,
                    color: theme.text,
                    fontSize: 16,
                    fontWeight: 800,
                  }}
                >
                  Test what you know
                </h2>
                <p
                  style={{
                    margin: "4px 0 0",
                    color: theme.textSecondary,
                    fontSize: 13,
                    lineHeight: 1.5,
                  }}
                >
                  Name any topic. The tutor writes five exam-style questions
                  and explains every answer.
                </p>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 14,
                border: `1px solid ${theme.border}`,
                borderRadius: 20,
                background: theme.surface,
                padding: 18,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label
                  htmlFor="quiz-topic"
                  style={{
                    color: theme.textSecondary,
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: 0.4,
                  }}
                >
                  Topic
                </label>
                <input
                  id="quiz-topic"
                  type="text"
                  value={topic}
                  onChange={(event) => {
                    setError(null);
                    setTopic(event.target.value.slice(0, 200));
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void handleGenerate();
                    }
                  }}
                  placeholder="e.g. Quadratic equations"
                  style={{
                    height: 44,
                    borderRadius: 12,
                    border: `1px solid ${theme.border}`,
                    background: theme.surfaceAlt,
                    color: theme.text,
                    fontSize: 14,
                    padding: "0 12px",
                  }}
                />
              </div>

              <ExamSelect value={examType} onChange={setExamType} />

              {error ? (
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
                  {error}
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => void handleGenerate()}
                disabled={generating}
                style={{
                  height: 48,
                  borderRadius: 14,
                  border: "none",
                  background: theme.primary,
                  color: "#FFFFFF",
                  fontSize: 15,
                  fontWeight: 800,
                  cursor: generating ? "default" : "pointer",
                  opacity: generating ? 0.7 : 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <NavIcon name="sparkles" size={18} color="#FFFFFF" />
                {generating ? "Writing your questions..." : "Generate quiz"}
              </button>
            </div>
          </>
        ) : (
          <>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div style={{ flex: 1, minWidth: 180 }}>
                <span
                  style={{
                    color: theme.textMuted,
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: 0.4,
                  }}
                >
                  Quiz topic
                </span>
                <h2
                  style={{
                    margin: "2px 0 0",
                    color: theme.text,
                    fontSize: 20,
                    fontWeight: 800,
                  }}
                >
                  {quiz.topic}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuiz(null);
                  setError(null);
                }}
                style={{
                  height: 40,
                  padding: "0 14px",
                  borderRadius: 12,
                  border: `1px solid ${theme.border}`,
                  background: "transparent",
                  color: theme.textSecondary,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <NavIcon name="refresh" size={15} />
                New quiz
              </button>
            </div>

            <AiQuizView
              key={quizKey}
              quiz={quiz}
              onAskTutor={askTutor}
            />
          </>
        )}
      </div>

      <TutorToolsSheet
        open={toolsOpen}
        current="quiz"
        onClose={() => setToolsOpen(false)}
      />
    </div>
  );
}
