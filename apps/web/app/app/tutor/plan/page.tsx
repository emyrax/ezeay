"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import TutorScreenHeader from "../../../../components/tutor/TutorScreenHeader";
import TutorToolsSheet from "../../../../components/tutor/TutorToolsSheet";
import TutorIconButton from "../../../../components/tutor/TutorIconButton";
import PlanForm from "../../../../components/tutor/PlanForm";
import PlanTimeline from "../../../../components/tutor/PlanTimeline";
import NavIcon from "../../../../components/app/NavIcon";
import { useThemeColors } from "../../../../hooks/useTheme";
import { useResponsive } from "../../../../hooks/useResponsive";
import { friendlyError, webApi } from "../../../../lib/api";
import { planSlotKey, planToIcs } from "../../../../lib/tutor/plan";
import { useTutorPlanStore } from "../../../../store/tutorPlanStore";
import type {
  TutorPlanFormInput,
  TutorPreferences,
} from "../../../../types/tutor";

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function TutorPlanPage() {
  const theme = useThemeColors();
  const { getToken } = useAuth();
  const { width } = useResponsive();
  const isDesktop = width >= 768;

  const plan = useTutorPlanStore((state) => state.plan);
  const input = useTutorPlanStore((state) => state.input);
  const savedKeys = useTutorPlanStore((state) => state.savedKeys);
  const load = useTutorPlanStore((state) => state.load);
  const setPlan = useTutorPlanStore((state) => state.setPlan);
  const markSaved = useTutorPlanStore((state) => state.markSaved);

  const [preferences, setPreferences] = useState<TutorPreferences | null>(null);
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [startTime, setStartTime] = useState("18:00");
  const [toast, setToast] = useState<string | null>(null);
  const [toolsOpen, setToolsOpen] = useState(false);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const token = await getToken();
      if (!token) {
        if (!cancelled) setPrefsLoaded(true);
        return;
      }
      try {
        const res = await webApi.tutor.preferences.get(token);
        if (!cancelled) setPreferences(res.preferences);
      } catch {
        return;
      } finally {
        if (!cancelled) setPrefsLoaded(true);
      }
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [getToken]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const initial: TutorPlanFormInput | null =
    input ??
    (preferences
      ? {
          examType: preferences.examType,
          examDate: preferences.examDate ?? "",
          subjects: [],
          daysPerWeek: 5,
          minutesPerDay: 45,
        }
      : null);

  const handleSubmit = async (values: TutorPlanFormInput) => {
    if (generating) return;
    setGenerating(true);
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error("Sign in to build a study plan.");
      const timezone =
        Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Lagos";
      const res = await webApi.tutor.plan({ ...values, timezone }, token);
      setPlan(res.plan, values);
      setEditing(false);
      setToast("Study plan ready.");
    } catch (err) {
      setError(friendlyError(err, "Couldn't build a study plan. Try again."));
    } finally {
      setGenerating(false);
    }
  };

  const handleAddToCalendar = () => {
    if (!plan) return;
    downloadFile(
      planToIcs(plan, startTime),
      "yuinx-study-plan.ics",
      "text/calendar;charset=utf-8",
    );
    markSaved(plan.slots.map(planSlotKey));
    setToast("Calendar file downloaded. Open it to add your sessions.");
  };

  const showForm = !plan || editing;
  const formReady = Boolean(input) || prefsLoaded;

  return (
    <div style={{ minHeight: "100dvh", background: theme.bg }}>
      <TutorScreenHeader
        title="Study plan"
        subtitle="A realistic schedule from today to exam day"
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
        {toast ? (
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
            {toast}
          </div>
        ) : null}

        {showForm ? (
          <>
            {!plan ? (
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
                    background: `${theme.primary}1A`,
                    color: theme.primary,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <NavIcon name="calendar" size={20} />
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
                    Plan backward from your exam
                  </h2>
                  <p
                    style={{
                      margin: "4px 0 0",
                      color: theme.textSecondary,
                      fontSize: 13,
                      lineHeight: 1.5,
                    }}
                  >
                    Pick your exam date and subjects. Yuinx spreads study
                    blocks across the days you have left and saves your exam
                    details to the tutor.
                  </p>
                </div>
              </div>
            ) : null}

            {formReady ? (
              <PlanForm
                initial={initial}
                loading={generating}
                error={error}
                onSubmit={handleSubmit}
              />
            ) : (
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
                Loading your exam details...
              </div>
            )}

            {plan && editing ? (
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setError(null);
                }}
                style={{
                  alignSelf: "flex-start",
                  height: 40,
                  padding: "0 14px",
                  borderRadius: 12,
                  border: `1px solid ${theme.border}`,
                  background: "transparent",
                  color: theme.textSecondary,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            ) : null}
          </>
        ) : null}

        {!showForm && plan ? (
          <>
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

            <PlanTimeline
              plan={plan}
              savedKeys={savedKeys}
              startTime={startTime}
              onStartTimeChange={setStartTime}
              onAddToCalendar={handleAddToCalendar}
              onEdit={() => setEditing(true)}
            />
          </>
        ) : null}
      </div>

      <TutorToolsSheet
        open={toolsOpen}
        current="plan"
        onClose={() => setToolsOpen(false)}
      />
    </div>
  );
}
