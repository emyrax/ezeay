import type {
  Availability,
  Certification,
  CollarType,
  Education,
  WorkExperience,
} from "./user";

export type OnboardingStepId =
  | "welcome"
  | "language"
  | "name"
  | "birthday"
  | "country"
  | "region"
  | "schoolType"
  | "school"
  | "grade"
  | "degree"
  | "subjects"
  | "goals"
  | "targetLanguage"
  | "ready";

export interface OnboardingAnswers {
  appLanguage: string;
  targetLanguage: string;
  displayName: string;
  birthday: string;
  country: string;
  region: string;
  schoolType: string;
  school: string;
  grade: string;
  degree: string;
  majorCourse: string;
  subjects: string[];
  learningGoals: string[];
  interests?: string[];
  skills?: string[];
  tradeSkills?: string[];
  languages?: string[];
  availability?: Availability;
  collarType?: CollarType;
  industry?: string;
  jobTitle?: string;
  company?: string;
  department?: string;
  yearsOfTradeExperience?: number;
  headline?: string;
  bio?: string;
  location?: string;
  website?: string;
  linkedInUrl?: string;
  professionalInfoEnabled?: boolean;
  education?: Education[];
  workExperience?: WorkExperience[];
  certifications?: Certification[];
}

export type OnboardingErrorKey =
  | "appLanguage"
  | "targetLanguage"
  | "displayName"
  | "birthday"
  | "country"
  | "schoolType"
  | "subjects"
  | "learningGoals"
  | "form";

export type OnboardingErrors = Partial<Record<OnboardingErrorKey, string>>;

export type OnboardingActId =
  | "origin"
  | "identity"
  | "home"
  | "curiosity"
  | "launch";

export interface OnboardingAct {
  id: OnboardingActId;
  label: string;
  title: string;
  description: string;
  icon: string;
}

export interface OnboardingStep {
  id: OnboardingStepId;
  act: OnboardingActId;
  eyebrow: string;
  title: string;
  subtitle: string;
  optional?: boolean;
}

export interface PendingOnboarding {
  version: 1;
  answers: OnboardingAnswers;
  savedAt: string;
}
