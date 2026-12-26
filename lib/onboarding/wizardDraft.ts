import {
  EMPTY_ONBOARDING_ANSWERS,
  MAX_GOALS,
  MAX_SUBJECTS,
} from "../../data/onboarding";
import type {
  OnboardingAnswers,
  PendingOnboarding,
} from "../../types/onboarding";
import type {
  Availability,
  Certification,
  CollarType,
  Education,
  WorkExperience,
} from "../../types/user";
import {
  MAX_BIO_LENGTH,
  MAX_EXPERIENCE_ENTRIES,
  MAX_HEADLINE_LENGTH,
  MAX_INTERESTS,
  MAX_LANGUAGES,
  MAX_LOCATION_LENGTH,
  MAX_PROFILE_FIELD_LENGTH,
  MAX_SKILLS,
  MAX_TAG_LENGTH,
  MAX_TRADE_EXPERIENCE_YEARS,
  MAX_TRADE_SKILLS,
  MAX_URL_LENGTH,
  clipText,
  isAvailability,
  isCollarType,
  normalizeCertificationList,
  normalizeEducationList,
  normalizeOptionalUrl,
  normalizeTags,
  normalizeWorkExperienceList,
} from "./profileDetails";
import {
  UTM_KEYS,
  type UtmParams,
  sanitizeRedirectPath,
  sanitizeUtmParams,
} from "./returnUrl";
import {
  resolveWizardStep,
  type WizardStepId,
} from "./wizardFlow";

export const DRAFT_VERSION = 2;
export const DRAFT_STORAGE_KEY = "@yuinx_onboarding_draft_v1";
export const PENDING_STORAGE_KEY = "@yuinx_pending_onboarding_v1";
export const PENDING_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const DEFAULT_KNOWN_LANGUAGES = ["English"];

export interface WizardDraft {
  version: typeof DRAFT_VERSION;
  step: WizardStepId;
  firstName: string;
  selectedLook: string;
  selectedAction: string;
  interests: string[];
  skills: string[];
  tradeSkillsText: string;
  languages: string[];
  availability: Availability | "";
  collarType: CollarType | "";
  industry: string;
  jobTitle: string;
  company: string;
  department: string;
  yearsOfTradeExperience: string;
  professionalInfoEnabled: boolean | null;
  headline: string;
  bio: string;
  location: string;
  website: string;
  linkedInUrl: string;
  education: Education[];
  workExperience: WorkExperience[];
  certifications: Certification[];
  redirectTo: string;
  utmParams: UtmParams;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function arrayOrUndefined(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.filter((item): item is string => typeof item === "string");
}

function stringOrUndefined(value: unknown): string | undefined {
  return typeof value === "string" ? value : undefined;
}

function normalizeDraftUrl(value: unknown): string {
  const raw = clipText(value, MAX_URL_LENGTH);
  const normalized = normalizeOptionalUrl(raw);
  return normalized.valid ? normalized.value : raw;
}

function sanitizeUtmRecord(value: unknown): UtmParams {
  const raw = asRecord(value);
  const params = new URLSearchParams();
  for (const key of UTM_KEYS) {
    const entry = raw[key];
    if (typeof entry === "string") params.set(key, entry);
  }
  return sanitizeUtmParams(params);
}

function formatYearsInput(value: unknown): string {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "string") return clipText(value, 12);
  return "";
}

export function normalizeWizardDraft(
  input: Partial<WizardDraft> = {},
): WizardDraft {
  const availability = isAvailability(input.availability)
    ? input.availability
    : "";
  const collarType = isCollarType(input.collarType) ? input.collarType : "";
  const languages = arrayOrUndefined(input.languages);

  return {
    version: DRAFT_VERSION,
    step: resolveWizardStep(input.step, availability),
    firstName: clipText(input.firstName, 60),
    selectedLook: clipText(input.selectedLook, 40) || "emerald",
    selectedAction: clipText(input.selectedAction, 60),
    interests: normalizeTags(
      arrayOrUndefined(input.interests) ?? [],
      MAX_INTERESTS,
    ),
    skills: normalizeTags(arrayOrUndefined(input.skills) ?? [], MAX_SKILLS),
    tradeSkillsText: clipText(input.tradeSkillsText, 500),
    languages: normalizeTags(
      languages === undefined ? DEFAULT_KNOWN_LANGUAGES : languages,
      MAX_LANGUAGES,
    ),
    availability,
    collarType,
    industry: clipText(input.industry, MAX_PROFILE_FIELD_LENGTH),
    jobTitle: clipText(input.jobTitle, MAX_PROFILE_FIELD_LENGTH),
    company: clipText(input.company, MAX_PROFILE_FIELD_LENGTH),
    department: clipText(input.department, MAX_PROFILE_FIELD_LENGTH),
    yearsOfTradeExperience: formatYearsInput(input.yearsOfTradeExperience),
    professionalInfoEnabled:
      typeof input.professionalInfoEnabled === "boolean"
        ? input.professionalInfoEnabled
        : null,
    headline: clipText(input.headline, MAX_HEADLINE_LENGTH),
    bio: clipText(input.bio, MAX_BIO_LENGTH),
    location: clipText(input.location, MAX_LOCATION_LENGTH),
    website: normalizeDraftUrl(input.website),
    linkedInUrl: normalizeDraftUrl(input.linkedInUrl),
    education: normalizeEducationList(input.education),
    workExperience: normalizeWorkExperienceList(input.workExperience),
    certifications: normalizeCertificationList(input.certifications),
    redirectTo: sanitizeRedirectPath(input.redirectTo),
    utmParams: sanitizeUtmRecord(input.utmParams),
  };
}

export function parseWizardDraft(raw: string | null): WizardDraft | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }
  const record = parsed as Record<string, unknown>;
  if (record.version !== undefined && record.version !== DRAFT_VERSION) {
    return null;
  }

  const legacyUtmContent = stringOrUndefined(record.utmContent);
  const utmParams = sanitizeUtmRecord(record.utmParams);
  if (!utmParams.utm_content && legacyUtmContent) {
    utmParams.utm_content = clipText(legacyUtmContent, 200);
  }

  return normalizeWizardDraft({
    step: record.step as WizardStepId,
    firstName: stringOrUndefined(record.firstName),
    selectedLook: stringOrUndefined(record.selectedLook),
    selectedAction: stringOrUndefined(record.selectedAction),
    interests: arrayOrUndefined(record.interests),
    skills: arrayOrUndefined(record.skills),
    tradeSkillsText: stringOrUndefined(record.tradeSkillsText),
    languages: arrayOrUndefined(record.languages),
    availability: record.availability as Availability | "",
    collarType: record.collarType as CollarType | "",
    industry: stringOrUndefined(record.industry),
    jobTitle: stringOrUndefined(record.jobTitle),
    company: stringOrUndefined(record.company),
    department: stringOrUndefined(record.department),
    yearsOfTradeExperience: formatYearsInput(record.yearsOfTradeExperience),
    professionalInfoEnabled:
      typeof record.professionalInfoEnabled === "boolean"
        ? record.professionalInfoEnabled
        : null,
    headline: stringOrUndefined(record.headline),
    bio: stringOrUndefined(record.bio),
    location: stringOrUndefined(record.location),
    website: stringOrUndefined(record.website),
    linkedInUrl: stringOrUndefined(record.linkedInUrl),
    education: normalizeEducationList(record.education),
    workExperience: normalizeWorkExperienceList(record.workExperience),
    certifications: normalizeCertificationList(record.certifications),
    redirectTo: stringOrUndefined(record.redirectTo),
    utmParams,
  });
}

export function serializeWizardDraft(draft: Partial<WizardDraft>): string {
  return JSON.stringify(normalizeWizardDraft(draft));
}

function optionalString(value: unknown, maxLength: number): string | undefined {
  const cleaned = clipText(value, maxLength);
  return cleaned || undefined;
}

function optionalUrl(value: unknown): string | undefined {
  const url = normalizeOptionalUrl(value);
  return url.valid && url.value ? url.value : undefined;
}

function optionalNumber(value: unknown): number | undefined {
  if (typeof value === "number") {
    return Number.isInteger(value) &&
      value >= 0 &&
      value <= MAX_TRADE_EXPERIENCE_YEARS
      ? value
      : undefined;
  }
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) && parsed <= MAX_TRADE_EXPERIENCE_YEARS
      ? parsed
      : undefined;
  }
  return undefined;
}

export function normalizePendingAnswers(
  value: unknown,
): OnboardingAnswers {
  const raw = asRecord(value);
  const interests = normalizeTags(
    Array.isArray(raw.interests) ? raw.interests : [],
    MAX_INTERESTS,
  );
  const skills = normalizeTags(
    Array.isArray(raw.skills) ? raw.skills : [],
    MAX_SKILLS,
  );
  const tradeSkills = normalizeTags(
    Array.isArray(raw.tradeSkills) ? raw.tradeSkills : [],
    MAX_TRADE_SKILLS,
  );
  const languages = normalizeTags(
    Array.isArray(raw.languages) ? raw.languages : [],
    MAX_LANGUAGES,
  );
  const education = normalizeEducationList(raw.education);
  const workExperience = normalizeWorkExperienceList(raw.workExperience);
  const certifications = normalizeCertificationList(raw.certifications);
  const headline = optionalString(raw.headline, MAX_HEADLINE_LENGTH);
  const bio = optionalString(raw.bio, MAX_BIO_LENGTH);
  const location = optionalString(raw.location, MAX_LOCATION_LENGTH);
  const industry = optionalString(raw.industry, MAX_PROFILE_FIELD_LENGTH);
  const jobTitle = optionalString(raw.jobTitle, MAX_PROFILE_FIELD_LENGTH);
  const company = optionalString(raw.company, MAX_PROFILE_FIELD_LENGTH);
  const department = optionalString(raw.department, MAX_PROFILE_FIELD_LENGTH);
  const website = optionalUrl(raw.website);
  const linkedInUrl = optionalUrl(raw.linkedInUrl);
  const years = optionalNumber(raw.yearsOfTradeExperience);

  return {
    ...EMPTY_ONBOARDING_ANSWERS,
    appLanguage: clipText(raw.appLanguage, 20),
    targetLanguage: clipText(raw.targetLanguage, 20),
    displayName: clipText(raw.displayName, 60),
    birthday: clipText(raw.birthday, 10),
    country: clipText(raw.country, 80),
    region: clipText(raw.region, 80),
    schoolType: clipText(raw.schoolType, 40),
    school: clipText(raw.school, 120),
    grade: clipText(raw.grade, 80),
    degree: clipText(raw.degree, 80),
    majorCourse: clipText(raw.majorCourse, 80),
    subjects: normalizeTags(
      Array.isArray(raw.subjects) ? raw.subjects : [],
      MAX_SUBJECTS,
      60,
    ),
    learningGoals: normalizeTags(
      Array.isArray(raw.learningGoals) ? raw.learningGoals : [],
      MAX_GOALS,
      80,
    ),
    ...(interests.length > 0 ? { interests } : {}),
    ...(skills.length > 0 ? { skills } : {}),
    ...(tradeSkills.length > 0 ? { tradeSkills } : {}),
    ...(languages.length > 0 ? { languages } : {}),
    ...(isAvailability(raw.availability)
      ? { availability: raw.availability }
      : {}),
    ...(isCollarType(raw.collarType) ? { collarType: raw.collarType } : {}),
    ...(industry ? { industry } : {}),
    ...(jobTitle ? { jobTitle } : {}),
    ...(company ? { company } : {}),
    ...(department ? { department } : {}),
    ...(years !== undefined ? { yearsOfTradeExperience: years } : {}),
    ...(headline ? { headline } : {}),
    ...(bio ? { bio } : {}),
    ...(location ? { location } : {}),
    ...(website ? { website } : {}),
    ...(linkedInUrl ? { linkedInUrl } : {}),
    ...(typeof raw.professionalInfoEnabled === "boolean"
      ? { professionalInfoEnabled: raw.professionalInfoEnabled }
      : {}),
    ...(education.length > 0
      ? { education: education.slice(0, MAX_EXPERIENCE_ENTRIES) }
      : {}),
    ...(workExperience.length > 0
      ? { workExperience: workExperience.slice(0, MAX_EXPERIENCE_ENTRIES) }
      : {}),
    ...(certifications.length > 0
      ? { certifications: certifications.slice(0, MAX_EXPERIENCE_ENTRIES) }
      : {}),
  };
}

export function createPendingOnboarding(
  answers: OnboardingAnswers,
  savedAt = new Date().toISOString(),
): PendingOnboarding {
  return {
    version: 1,
    savedAt,
    answers: normalizePendingAnswers(answers),
  };
}

export function parsePendingOnboarding(
  raw: string | null,
  now = Date.now(),
): PendingOnboarding | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return null;
  }
  const record = parsed as Record<string, unknown>;
  if (record.version !== 1) return null;
  if (typeof record.savedAt !== "string") return null;
  const savedAtMs = Date.parse(record.savedAt);
  if (!Number.isFinite(savedAtMs)) return null;
  if (savedAtMs - now > 5 * 60 * 1000) return null;
  if (now - savedAtMs > PENDING_MAX_AGE_MS) return null;
  if (
    !record.answers ||
    typeof record.answers !== "object" ||
    Array.isArray(record.answers)
  ) {
    return null;
  }
  return {
    version: 1,
    savedAt: new Date(savedAtMs).toISOString(),
    answers: normalizePendingAnswers(record.answers),
  };
}
