"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getStep } from "../../data/onboarding";
import { friendlyError } from "../../lib/api";
import { useProfile } from "../../lib/profile";
import {
  getNextStepId,
  getPreviousStepId,
  getProgress,
  getVisibleSteps,
  isOnboardingStepId,
  resolveStepParam,
  validateStep,
} from "../../lib/onboarding/steps";
import { answersToProfileUpdates } from "../../lib/onboarding/merge";
import type {
  OnboardingAnswers,
  OnboardingErrors,
  OnboardingStepId,
} from "../../types/onboarding";
import { EMPTY_ONBOARDING_ANSWERS } from "../../data/onboarding";
import { OnboardingShell } from "./OnboardingShell";
import { OnboardingStepContent } from "./steps";

export default function OnboardingWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { profile, loading: profileLoading, save } = useProfile();

  useEffect(() => {
    if (!profileLoading && profile?.onBoarded) {
      router.replace("/app");
    }
  }, [profileLoading, profile?.onBoarded, router]);

  const [answers, setAnswersState] = useState<OnboardingAnswers>({
    ...EMPTY_ONBOARDING_ANSWERS,
    subjects: [],
    learningGoals: [],
  });
  const [currentStepId, setCurrentStepId] =
    useState<OnboardingStepId>("welcome");
  const [errors, setErrors] = useState<OnboardingErrors>({});
  const [finishError, setFinishError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const initializedRef = useRef(false);
  const lastUrlStepRef = useRef<string | null>(null);

  const requestedStep = searchParams.get("step") ?? undefined;

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const initial = resolveStepParam(requestedStep, answers);
    setCurrentStepId(initial);
    lastUrlStepRef.current = initial;
    if (requestedStep !== initial) {
      router.replace(`/onboarding?step=${initial}`, { scroll: false });
    }
  }, [answers, requestedStep, router]);

  useEffect(() => {
    if (!initializedRef.current) return;
    if (!requestedStep || !isOnboardingStepId(requestedStep)) return;
    if (requestedStep === lastUrlStepRef.current) return;
    if (!getVisibleSteps(answers).some((step) => step.id === requestedStep)) return;
    lastUrlStepRef.current = requestedStep;
    setCurrentStepId(requestedStep);
  }, [answers, requestedStep]);

  function setAnswer<K extends keyof OnboardingAnswers>(
    key: K,
    value: OnboardingAnswers[K],
  ) {
    setAnswersState((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setFinishError(null);
  }

  function setAnswers(updates: Partial<OnboardingAnswers>) {
    setAnswersState((current) => ({ ...current, ...updates }));
    setErrors({});
    setFinishError(null);
  }

  function goToStep(next: OnboardingStepId) {
    setErrors({});
    setFinishError(null);
    setCurrentStepId(next);
    lastUrlStepRef.current = next;
    router.push(`/onboarding?step=${next}`, { scroll: false });
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches
    ) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function finish() {
    setSaving(true);
    setFinishError(null);
    try {
      await save(
        answersToProfileUpdates(answers) as unknown as Record<string, unknown>,
      );
      router.replace("/app");
    } catch (err) {
      setFinishError(friendlyError(err));
      setSaving(false);
    }
  }

  function handleNext() {
    if (currentStepId === "ready") {
      void finish();
      return;
    }

    const stepErrors = validateStep(currentStepId, answers);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }

    const next = getNextStepId(currentStepId, answers);
    if (!next) {
      void finish();
      return;
    }
    goToStep(next);
  }

  function handleBack() {
    if (currentStepId === "welcome") {
      router.replace("/");
      return;
    }
    const previous = getPreviousStepId(currentStepId, answers);
    if (previous) goToStep(previous);
  }

  function handleSkip() {
    if (currentStepId === "birthday") setAnswer("birthday", "");
    const next = getNextStepId(currentStepId, answers);
    if (next) goToStep(next);
  }

  const visible = getVisibleSteps(answers);
  const step = getStep(currentStepId);
  const progress = getProgress(currentStepId, answers);
  const isFirst = visible[0]?.id === currentStepId;
  const isLast = visible[visible.length - 1]?.id === currentStepId;

  return (
    <OnboardingShell
      step={step}
      answers={answers}
      progress={progress}
      isFirst={isFirst}
      isLast={isLast}
      saving={saving}
      error={finishError}
      onBack={handleBack}
      onNext={handleNext}
      onSkip={handleSkip}
    >
      <OnboardingStepContent
        step={step}
        answers={answers}
        errors={errors}
        setAnswer={setAnswer}
        setAnswers={setAnswers}
      />
    </OnboardingShell>
  );
}
