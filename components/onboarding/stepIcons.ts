import type { NavIconName } from "../app/NavIcon";
import type { OnboardingStepId } from "../../types/onboarding";

export const STEP_ICONS: Record<OnboardingStepId, NavIconName> = {
  welcome: "compass",
  language: "globe",
  name: "star",
  birthday: "cake",
  country: "pin",
  region: "map",
  schoolType: "school",
  school: "school",
  grade: "layers",
  degree: "certificate",
  subjects: "book",
  goals: "target",
  targetLanguage: "globe",
  ready: "rocket",
};
