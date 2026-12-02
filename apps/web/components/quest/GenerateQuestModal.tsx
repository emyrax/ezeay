"use client";

import { useEffect, useMemo, useState } from "react";
import { VoicePromptRecorder } from "../app/VoicePromptRecorder";
import {
  Close3DCircleButton,
  FolderTabHeaderCutout,
  QuestModal3DDefs,
  Rocket3DGenerateIcon,
} from "./QuestModal3DSvg";

const DEFAULT_CATEGORIES = [
  "Math",
  "Computer Science",
  "Engineering",
  "History",
  "Chemistry",
] as const;

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const;
export type QuestDifficulty = (typeof DIFFICULTIES)[number];

interface GenerateQuestModalProps {
  open: boolean;
  onClose: () => void;
  userSubjects?: string[];
  userInterests?: string[];
  initialPrompt?: string;
  initialCategory?: string;
  submitting?: boolean;
  error?: string | null;
  getToken: () => Promise<string | null>;
  onSubmit: (payload: {
    prompt: string;
    category: string;
    difficulty: QuestDifficulty;
    personalised: boolean;
  }) => void | Promise<void>;
}

export default function GenerateQuestModal({
  open,
  onClose,
  userSubjects = [],
  userInterests = [],
  initialPrompt = "",
  initialCategory = "",
  submitting = false,
  error: externalError = null,
  getToken,
  onSubmit,
}: GenerateQuestModalProps) {
  const categories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const raw of [...userInterests, ...userSubjects, ...DEFAULT_CATEGORIES]) {
      const cleaned = raw.trim();
      if (!cleaned) continue;
      const key = cleaned.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      list.push(cleaned);
    }
    return list.slice(0, 8);
  }, [userInterests, userSubjects]);

  const [goalPrompt, setGoalPrompt] = useState(initialPrompt);
  const [selectedCategory, setSelectedCategory] = useState(
    initialCategory || categories[0] || "Math",
  );
  const [customCategory, setCustomCategory] = useState("");
  const [difficulty, setDifficulty] = useState<QuestDifficulty>("Beginner");
  const [personalised, setPersonalised] = useState(true);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLocalError(null);
    if (initialPrompt) setGoalPrompt(initialPrompt);
    setSelectedCategory(initialCategory || categories[0] || "Math");
  }, [open, initialPrompt, initialCategory, categories]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isCustom = selectedCategory === "__custom__";
  const resolvedCategory = isCustom ? customCategory.trim() : selectedCategory.trim();

  const handleSubmit = async () => {
    const trimmed = goalPrompt.trim();
    if (trimmed.length < 10) {
      setLocalError("Describe what you want to learn in at least 10 characters.");
      return;
    }
    if (!resolvedCategory) {
      setLocalError("Choose or enter a category for your quest.");
      return;
    }
    setLocalError(null);
    await onSubmit({
      prompt: trimmed,
      category: resolvedCategory,
      difficulty,
      personalised,
    });
  };

  const displayError = localError || externalError;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="generate-quest-modal-title"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 95,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(12, 34, 38, 0.42)",
        backdropFilter: "blur(3px)",
        WebkitBackdropFilter: "blur(3px)",
        padding: 16,
      }}
    >
      <QuestModal3DDefs />

      <div
        onClick={(e) => e.stopPropagation()}
        className="dialog-pop"
        style={{
          position: "relative",
          width: "min(94vw, 680px)",
          maxHeight: "90vh",
          overflowY: "auto",
          borderRadius: 24,
          background: "#EEF2F1",
          boxShadow: "0 24px 60px rgba(6, 28, 32, 0.45)",
        }}
      >
        <FolderTabHeaderCutout />

        <div style={{ padding: "10px 28px 28px", position: "relative" }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <h2
                id="generate-quest-modal-title"
                style={{
                  margin: 0,
                  fontSize: 26,
                  fontWeight: 800,
                  letterSpacing: -0.6,
                  color: "#102024",
                  lineHeight: 1.2,
                }}
              >
                Generate a quest
              </h2>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: 13.5,
                  color: "#3E5054",
                  lineHeight: 1.45,
                }}
              >
                Describe your goal. The AI builds the chapters and lessons for you.
              </p>
            </div>

            <Close3DCircleButton onClick={onClose} />
          </div>

          <div style={{ marginTop: 20 }}>
            <label
              htmlFor="quest-goal-textarea"
              style={{
                display: "block",
                fontSize: 13.5,
                fontWeight: 700,
                color: "#102024",
                marginBottom: 8,
              }}
            >
              What do you want to learn?
            </label>

            <div
              style={{
                position: "relative",
                borderRadius: 14,
                background: "linear-gradient(180deg, #E1E7E6 0%, #F6F9F8 100%)",
                border: "1px solid #BFCBC9",
                boxShadow: "inset 0 2px 6px rgba(16, 32, 36, 0.14)",
                padding: 14,
              }}
            >
              <textarea
                id="quest-goal-textarea"
                rows={3}
                value={goalPrompt}
                onChange={(e) => {
                  setGoalPrompt(e.target.value);
                  if (localError) setLocalError(null);
                }}
                placeholder="e.g., Understand how neural networks learn, from perceptrons to backpropagation"
                style={{
                  width: "100%",
                  background: "transparent",
                  resize: "vertical",
                  border: "none",
                  outline: "none",
                  fontFamily:
                    'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
                  fontSize: 13.5,
                  lineHeight: 1.55,
                  color: "#102024",
                  boxSizing: "border-box",
                  display: "block",
                }}
              />

              <VoicePromptRecorder
                variant="quest3d"
                mode="quest_prompt"
                existingText={goalPrompt}
                disabled={submitting}
                getToken={getToken}
                onApplyText={(next) => {
                  setGoalPrompt(next);
                  if (localError) setLocalError(null);
                }}
              />
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <label
              htmlFor="quest-category-select"
              style={{
                display: "block",
                fontSize: 13.5,
                fontWeight: 700,
                color: "#102024",
                marginBottom: 8,
              }}
            >
              Category
            </label>

            <select
              id="quest-category-select"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                if (localError) setLocalError(null);
              }}
              style={{
                width: "100%",
                borderRadius: 12,
                background: "#EEF2F1",
                border: "1px solid #2C3E42",
                padding: "10px 14px",
                fontSize: 14,
                fontWeight: 500,
                color: "#102024",
                outline: "none",
              }}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value="__custom__">Other (custom topic)…</option>
            </select>

            {isCustom ? (
              <input
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Enter custom category (e.g. Robotics)"
                style={{
                  width: "100%",
                  marginTop: 8,
                  borderRadius: 12,
                  background: "#FFFFFF",
                  border: "1px solid #3EB8B0",
                  padding: "9px 13px",
                  fontSize: 13.5,
                  color: "#102024",
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            ) : null}

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 8,
                marginTop: 11,
              }}
            >
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      if (localError) setLocalError(null);
                    }}
                    style={{
                      padding: "6px 15px",
                      borderRadius: 9999,
                      border: isActive
                        ? "1px solid #3EB8B0"
                        : "1px solid #2C3E42",
                      background: isActive ? "#3EB8B0" : "transparent",
                      color: isActive ? "#FFFFFF" : "#102024",
                      fontSize: 12,
                      fontWeight: isActive ? 600 : 500,
                      cursor: "pointer",
                      boxShadow: isActive
                        ? "0 2px 8px rgba(62, 184, 176, 0.28)"
                        : "none",
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <label
              style={{
                display: "block",
                fontSize: 13.5,
                fontWeight: 700,
                color: "#102024",
                marginBottom: 8,
              }}
            >
              Difficulty
            </label>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                {DIFFICULTIES.map((level) => {
                  const isSelected = difficulty === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDifficulty(level)}
                      style={{
                        padding: "8px 18px",
                        borderRadius: 9999,
                        border: isSelected
                          ? "1px solid #88C0E4"
                          : "1px solid #8A9B99",
                        borderTopColor: isSelected ? "#FFFFFF" : "#8A9B99",
                        background: isSelected
                          ? "linear-gradient(180deg, #DCF0FC 0%, #98C9EA 100%)"
                          : "#EEF2F1",
                        color: isSelected ? "#102024" : "#1E2E31",
                        fontSize: 12.5,
                        fontWeight: isSelected ? 600 : 500,
                        cursor: "pointer",
                        boxShadow: isSelected
                          ? "0 4px 10px rgba(105, 172, 212, 0.4)"
                          : "none",
                      }}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 22px",
                  borderRadius: 9999,
                  border: "none",
                  borderTop: "1px solid rgba(255, 255, 255, 0.4)",
                  background: "linear-gradient(180deg, #206870 0%, #083036 100%)",
                  color: "#FFFFFF",
                  fontSize: 13.5,
                  fontWeight: 600,
                  cursor: submitting ? "default" : "pointer",
                  opacity: submitting ? 0.65 : 1,
                  boxShadow: "0 6px 16px rgba(8, 48, 54, 0.35)",
                }}
              >
                <span>{submitting ? "Generating..." : "Generate Quest"}</span>
                <Rocket3DGenerateIcon size={20} />
              </button>
            </div>
          </div>

          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              marginTop: 14,
              cursor: "pointer",
              fontSize: 12,
              color: "#3E5054",
            }}
          >
            <input
              type="checkbox"
              checked={personalised}
              onChange={(e) => setPersonalised(e.target.checked)}
              style={{ width: 15, height: 15, accentColor: "#206870" }}
            />
            <span>Personalise using my profile, subjects, and learning goals</span>
          </label>

          {displayError ? (
            <div
              role="alert"
              style={{
                marginTop: 10,
                padding: "8px 12px",
                borderRadius: 10,
                background: "#FEE2E2",
                border: "1px solid #FCA5A5",
                color: "#991B1B",
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              {displayError}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
