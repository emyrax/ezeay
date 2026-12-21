import type { Availability } from "../../types/user";

export type WizardStepId =
  | "intro"
  | "name"
  | "look"
  | "streak"
  | "first_action"
  | "curiosity"
  | "skills"
  | "languages"
  | "availability"
  | "career"
  | "experience"
  | "profile_intro";

export const WIZARD_ALL_STEPS: WizardStepId[] = [
  "intro",
  "name",
  "look",
  "streak",
  "first_action",
  "curiosity",
  "skills",
  "languages",
  "availability",
  "career",
  "experience",
  "profile_intro",
];

export function isWizardStepId(value: unknown): value is WizardStepId {
  return (
    typeof value === "string" &&
    WIZARD_ALL_STEPS.includes(value as WizardStepId)
  );
}

export function showsCareerDetails(
  availability?: Availability | "" | null,
): boolean {
  return availability === "open_to_work" || availability === "open_to_mentor";
}

export function getVisibleWizardSteps(
  availability?: Availability | "" | null,
): WizardStepId[] {
  const beforeProfile: WizardStepId[] = [
    "intro",
    "name",
    "look",
    "streak",
    "first_action",
    "curiosity",
    "skills",
    "languages",
    "availability",
  ];
  const careerSteps: WizardStepId[] = showsCareerDetails(availability)
    ? ["career", "experience"]
    : [];
  return [...beforeProfile, ...careerSteps, "profile_intro"];
}

export function resolveWizardStep(
  value: unknown,
  availability?: Availability | "" | null,
): WizardStepId {
  const visible = getVisibleWizardSteps(availability);
  if (isWizardStepId(value) && visible.includes(value)) return value;

  if (isWizardStepId(value)) {
    const targetIndex = WIZARD_ALL_STEPS.indexOf(value);
    for (let index = targetIndex; index >= 0; index -= 1) {
      const candidate = WIZARD_ALL_STEPS[index];
      if (visible.includes(candidate)) return candidate;
    }
  }

  return "intro";
}

export function getWizardProgress(
  step: WizardStepId,
  availability?: Availability | "" | null,
): { current: number; total: number } {
  const visible = getVisibleWizardSteps(availability);
  const resolved = resolveWizardStep(step, availability);
  const index = visible.indexOf(resolved);
  return {
    current: Math.max(0, index) + 1,
    total: visible.length,
  };
}

export function getPreviousWizardStep(
  step: WizardStepId,
  availability?: Availability | "" | null,
): WizardStepId | null {
  const visible = getVisibleWizardSteps(availability);
  const resolved = resolveWizardStep(step, availability);
  const index = visible.indexOf(resolved);
  return index > 0 ? visible[index - 1] : null;
}

export function getNextWizardStep(
  step: WizardStepId,
  availability?: Availability | "" | null,
): WizardStepId | null {
  const visible = getVisibleWizardSteps(availability);
  const resolved = resolveWizardStep(step, availability);
  const index = visible.indexOf(resolved);
  return index >= 0 && index < visible.length - 1
    ? visible[index + 1]
    : null;
}
