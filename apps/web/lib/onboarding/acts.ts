import { ONBOARDING_STEPS } from "../../data/onboarding";
import type {
  OnboardingAct,
  OnboardingActId,
  OnboardingAnswers,
  OnboardingStep,
  OnboardingStepId,
} from "../../types/onboarding";
import { getVisibleSteps, isStepComplete } from "./steps";

export const ONBOARDING_ACTS: OnboardingAct[] = [
  {
    id: "origin",
    label: "Origin",
    title: "Begin the quest",
    description: "Meet your guide and see what is waiting in your camp.",
    icon: "compass",
  },
  {
    id: "identity",
    label: "Identity",
    title: "Make it yours",
    description: "Choose your language and the name your camp will greet you with.",
    icon: "star",
  },
  {
    id: "home",
    label: "Where you learn",
    title: "Pin your starting point",
    description: "Country, stage, and school shape the examples in your path.",
    icon: "map",
  },
  {
    id: "curiosity",
    label: "Curiosity",
    title: "Aim your path",
    description: "Pick the subjects and goals that fuel your first quests.",
    icon: "lightbulb",
  },
  {
    id: "launch",
    label: "Launch",
    title: "Claim your rewards",
    description: "Review your explorer card and start earning XP.",
    icon: "rocket",
  },
];

export function isOnboardingActId(value: string): value is OnboardingActId {
  return ONBOARDING_ACTS.some((act) => act.id === value);
}

export function getAct(actId: OnboardingActId): OnboardingAct {
  return ONBOARDING_ACTS.find((act) => act.id === actId) ?? ONBOARDING_ACTS[0];
}

export function getActForStep(stepId: OnboardingStepId): OnboardingActId {
  return ONBOARDING_STEPS.find((step) => step.id === stepId)?.act ?? "origin";
}

export function getActSteps(
  actId: OnboardingActId,
  answers: OnboardingAnswers,
): OnboardingStep[] {
  return getVisibleSteps(answers).filter((step) => step.act === actId);
}

export interface ActProgress {
  act: OnboardingAct;
  actId: OnboardingActId;
  current: number;
  total: number;
  ratio: number;
  steps: OnboardingStep[];
}

export function getActProgress(
  stepId: OnboardingStepId,
  answers: OnboardingAnswers,
): ActProgress {
  const actId = getActForStep(stepId);
  const steps = getActSteps(actId, answers);
  const index = steps.findIndex((step) => step.id === stepId);
  const total = Math.max(1, steps.length);
  const current = index >= 0 ? index + 1 : total;

  return {
    act: getAct(actId),
    actId,
    current,
    total,
    ratio: current / total,
    steps,
  };
}

export type ActState = "complete" | "current" | "upcoming";

export interface ActSummary {
  act: OnboardingAct;
  steps: OnboardingStep[];
  completed: number;
  total: number;
  state: ActState;
}

export function getActSummaries(
  answers: OnboardingAnswers,
  currentStepId: OnboardingStepId,
): ActSummary[] {
  const currentActId = getActForStep(currentStepId);

  return ONBOARDING_ACTS.map((act) => {
    const steps = getActSteps(act.id, answers);
    const total = steps.length;
    const completed = steps.filter((step) =>
      isStepComplete(step.id, answers),
    ).length;

    let state: ActState = "upcoming";
    if (act.id === currentActId) state = "current";
    else if (total > 0 && completed >= total) state = "complete";

    return { act, steps, completed, total, state };
  });
}

export function getCompletedStepCount(answers: OnboardingAnswers): number {
  return getVisibleSteps(answers).filter((step) =>
    isStepComplete(step.id, answers),
  ).length;
}
