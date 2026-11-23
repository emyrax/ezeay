"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import TutorScreenHeader from "../../../../components/tutor/TutorScreenHeader";
import TutorToolsSheet from "../../../../components/tutor/TutorToolsSheet";
import TutorIconButton from "../../../../components/tutor/TutorIconButton";
import ExamSelect from "../../../../components/tutor/ExamSelect";
import NavIcon, {
  type NavIconName,
} from "../../../../components/app/NavIcon";
import { useThemeColors } from "../../../../hooks/useTheme";
import { useResponsive } from "../../../../hooks/useResponsive";
import { friendlyError, webApi } from "../../../../lib/api";
import { TUTOR_PERSONA_OPTIONS } from "../../../../lib/tutor/prompt";
import type {
  TutorPersona,
  TutorPreferences,
} from "../../../../types/tutor";

const PERSONA_ICONS: Record<TutorPersona, NavIconName> = {
  patient_tutor: "heart",
  exam_examiner: "certificate",
  study_coach: "target",
  custom: "sparkles",
};

const PERSONA_LABELS: Record<TutorPersona, string> = {
  patient_tutor: "Patient tutor",
  exam_examiner: "Exam examiner",
  study_coach: "Study coach",
  custom: "Custom",
};

const LOCALES = [
  { value: "en-NG", label: "English (Nigeria)" },
  { value: "en-US", label: "English (US)" },
  { value: "en-GB", label: "English (UK)" },
  { value: "fr-FR", label: "French" },
  { value: "pt-PT", label: "Portuguese" },
  { value: "ar-EG", label: "Arabic" },
  { value: "sw-KE", label: "Swahili" },
  { value: "es-ES", label: "Spanish" },
];

export default function TutorSettingsPage() {
  const theme = useThemeColors();
  const { getToken } = useAuth();
  const { width } = useResponsive();
  const isDesktop = width >= 768;

  const [preferences, setPreferences] = useState<TutorPreferences | null>(null);
  const [persona, setPersona] = useState<TutorPersona>("patient_tutor");
  const [instructions, setInstructions] = useState("");
  const [examType, setExamType] = useState("");
  const [examDate, setExamDate] = useState("");
  const [locale, setLocale] = useState("en-NG");
  const [dailyLimit, setDailyLimit] = useState(30);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const token = await getToken();
      if (!token) {
        if (!cancelled) {
          setError("Sign in to manage tutor settings.");
          setLoading(false);
        }
        return;
      }
      try {
        const res = await webApi.tutor.preferences.get(token);
        if (cancelled) return;
        const prefs = res.preferences;
        setPreferences(prefs);
        setPersona(prefs.persona);
        setInstructions(prefs.instructions);
        setExamType(prefs.examType);
        setExamDate(prefs.examDate ?? "");
        setLocale(prefs.locale);
        setDailyLimit(prefs.dailyMessageLimit);
      } catch (err) {
        if (!cancelled) {
          setError(
            friendlyError(err, "Couldn't load your tutor settings."),
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [getToken]);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const token = await getToken();
      if (!token) throw new Error("Sign in to save tutor settings.");
      const res = await webApi.tutor.preferences.update(
        {
          persona,
          instructions: instructions.slice(0, 1500),
          examType,
          examDate: examDate || null,
          locale,
          dailyMessageLimit: Math.min(200, Math.max(5, dailyLimit)),
        },
        token,
      );
      setPreferences(res.preferences);
      setDailyLimit(res.preferences.dailyMessageLimit);
      setSaved(true);
    } catch (err) {
      setError(friendlyError(err, "Couldn't save your tutor settings."));
    } finally {
      setSaving(false);
    }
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
    background: theme.surfaceAlt,
    color: theme.text,
    fontSize: 14,
    padding: "0 12px",
  } as const;

  const personaOptions: TutorPersona[] = [
    ...TUTOR_PERSONA_OPTIONS.map((option) => option.value),
    "custom",
  ];

  return (
    <div style={{ minHeight: "100dvh", background: theme.bg }}>
      <TutorScreenHeader
        title="Tutor settings"
        subtitle="How your tutor teaches and answers"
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
          maxWidth: 760,
          margin: "0 auto",
          padding: isDesktop ? 24 : 16,
          paddingBottom: 48,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {loading ? (
          <div
            style={{
              padding: 24,
              borderRadius: 20,
              border: `1px solid ${theme.border}`,
              background: theme.surface,
              color: theme.textSecondary,
              fontSize: 13,
            }}
          >
            Loading your tutor settings...
          </div>
        ) : (
          <>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                border: `1px solid ${theme.border}`,
                borderRadius: 20,
                background: theme.surface,
                padding: 18,
              }}
            >
              <span style={labelStyle}>Teaching style</span>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {personaOptions.map((option) => {
                  const active = persona === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setPersona(option);
                        setSaved(false);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "9px 14px",
                        borderRadius: 999,
                        border: `1px solid ${
                          active ? theme.primary : theme.border
                        }`,
                        background: active
                          ? `${theme.primary}1A`
                          : theme.surfaceAlt,
                        color: active ? theme.primary : theme.textSecondary,
                        fontSize: 13,
                        fontWeight: active ? 700 : 500,
                        cursor: "pointer",
                      }}
                    >
                      <NavIcon name={PERSONA_ICONS[option]} size={14} />
                      {PERSONA_LABELS[option]}
                    </button>
                  );
                })}
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 6,
                  marginTop: 4,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 8,
                  }}
                >
                  <label htmlFor="tutor-instructions" style={labelStyle}>
                    Custom instructions
                  </label>
                  <span style={{ color: theme.textMuted, fontSize: 11 }}>
                    {instructions.length}/1500
                  </span>
                </div>
                <textarea
                  id="tutor-instructions"
                  value={instructions}
                  onChange={(event) => {
                    setInstructions(event.target.value.slice(0, 1500));
                    setSaved(false);
                  }}
                  placeholder="e.g. Use simple examples, then give me one practice question."
                  rows={4}
                  style={{
                    ...inputStyle,
                    height: "auto",
                    minHeight: 96,
                    padding: 12,
                    lineHeight: 1.5,
                    resize: "vertical",
                  }}
                />
                <span style={{ color: theme.textMuted, fontSize: 12 }}>
                  These instructions are sent with every tutor request.
                </span>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: isDesktop ? "1fr 1fr" : "1fr",
                gap: 14,
                border: `1px solid ${theme.border}`,
                borderRadius: 20,
                background: theme.surface,
                padding: 18,
              }}
            >
              <ExamSelect
                value={examType}
                onChange={(value) => {
                  setExamType(value);
                  setSaved(false);
                }}
              />

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label htmlFor="tutor-exam-date" style={labelStyle}>
                  Exam date
                </label>
                <input
                  id="tutor-exam-date"
                  type="date"
                  value={examDate}
                  onChange={(event) => {
                    setExamDate(event.target.value);
                    setSaved(false);
                  }}
                  style={inputStyle}
                />
                {examDate ? (
                  <button
                    type="button"
                    onClick={() => {
                      setExamDate("");
                      setSaved(false);
                    }}
                    style={{
                      alignSelf: "flex-start",
                      border: "none",
                      background: "transparent",
                      color: theme.textMuted,
                      fontSize: 12,
                      cursor: "pointer",
                      padding: 0,
                    }}
                  >
                    Clear date
                  </button>
                ) : null}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label htmlFor="tutor-locale" style={labelStyle}>
                  Language
                </label>
                <select
                  id="tutor-locale"
                  value={locale}
                  onChange={(event) => {
                    setLocale(event.target.value);
                    setSaved(false);
                  }}
                  style={inputStyle}
                >
                  {LOCALES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label htmlFor="tutor-daily-limit" style={labelStyle}>
                  Daily message limit
                </label>
                <input
                  id="tutor-daily-limit"
                  type="number"
                  min={5}
                  max={200}
                  value={dailyLimit}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    setDailyLimit(
                      Number.isFinite(value)
                        ? Math.min(200, Math.max(5, Math.round(value)))
                        : 5,
                    );
                    setSaved(false);
                  }}
                  style={inputStyle}
                />
                <span style={{ color: theme.textMuted, fontSize: 12 }}>
                  Between 5 and 200 messages per day.
                </span>
              </div>
            </div>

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

            {saved ? (
              <div
                role="status"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: `1px solid ${theme.success}44`,
                  background: `${theme.success}14`,
                  color: theme.success,
                  fontSize: 13,
                }}
              >
                <NavIcon name="check-circle" size={16} color={theme.success} />
                Tutor settings saved.
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => void handleSave()}
              disabled={saving}
              style={{
                height: 48,
                borderRadius: 14,
                border: "none",
                background: theme.primary,
                color: "#FFFFFF",
                fontSize: 15,
                fontWeight: 800,
                cursor: saving ? "default" : "pointer",
                opacity: saving ? 0.7 : 1,
              }}
            >
              {saving ? "Saving..." : "Save settings"}
            </button>

            {preferences ? (
              <p
                style={{
                  margin: 0,
                  color: theme.textMuted,
                  fontSize: 12,
                  textAlign: "center",
                }}
              >
                These preferences are saved to your account and used by the
                tutor on every device.
              </p>
            ) : null}
          </>
        )}
      </div>

      <TutorToolsSheet
        open={toolsOpen}
        current="settings"
        onClose={() => setToolsOpen(false)}
      />
    </div>
  );
}
