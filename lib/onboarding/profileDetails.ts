import type {
  Availability,
  Certification,
  CollarType,
  Education,
  WorkExperience,
} from "../../types/user";
import { parseBirthdayDate } from "./steps";

export const MAX_INTERESTS = 6;
export const MAX_SKILLS = 8;
export const MAX_TRADE_SKILLS = 8;
export const MAX_LANGUAGES = 6;
export const MAX_TAG_LENGTH = 40;
export const MAX_EXPERIENCE_ENTRIES = 2;
export const MAX_HEADLINE_LENGTH = 80;
export const MAX_BIO_LENGTH = 500;
export const MAX_LOCATION_LENGTH = 80;
export const MAX_PROFILE_FIELD_LENGTH = 80;
export const MAX_URL_LENGTH = 300;
export const MAX_TRADE_EXPERIENCE_YEARS = 60;

export const EMPLOYMENT_TYPES: {
  id: WorkExperience["employmentType"];
  label: string;
}[] = [
  { id: "full-time", label: "Full-time" },
  { id: "part-time", label: "Part-time" },
  { id: "contract", label: "Contract" },
  { id: "internship", label: "Internship" },
  { id: "self-employed", label: "Self-employed" },
];

export const AVAILABILITY_VALUES: Availability[] = [
  "open_to_work",
  "open_to_learn",
  "open_to_mentor",
  "not_looking",
];

export const COLLAR_TYPE_VALUES: CollarType[] = ["white", "yellow", "both"];

export function isAvailability(value: unknown): value is Availability {
  return (
    typeof value === "string" &&
    AVAILABILITY_VALUES.includes(value as Availability)
  );
}

export function isCollarType(value: unknown): value is CollarType {
  return (
    typeof value === "string" &&
    COLLAR_TYPE_VALUES.includes(value as CollarType)
  );
}

export function isEmploymentType(
  value: unknown,
): value is WorkExperience["employmentType"] {
  return (
    typeof value === "string" &&
    EMPLOYMENT_TYPES.some((item) => item.id === value)
  );
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function clipText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function cleanTag(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/\s+/g, " ").trim();
}

export function normalizeTags(
  values: readonly unknown[],
  maxItems: number,
  maxLength = MAX_TAG_LENGTH,
): string[] {
  const result: string[] = [];
  const seen = new Set<string>();

  for (const value of values) {
    const cleaned = cleanTag(value).slice(0, maxLength);
    if (!cleaned) continue;
    const key = cleaned.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
    if (result.length >= maxItems) break;
  }

  return result;
}

export function validateTagList(
  values: readonly string[],
  maxItems: number,
  label: string,
): string | null {
  if (values.length > maxItems) {
    return `Choose up to ${maxItems} ${label}.`;
  }
  if (values.some((value) => cleanTag(value).length > MAX_TAG_LENGTH)) {
    return `Keep each ${label.replace(/s$/, "")} under ${MAX_TAG_LENGTH} characters.`;
  }
  return null;
}

export function parseTradeSkillsText(
  raw: string,
): { skills: string[]; error: string | null } {
  const parts = raw
    .split(",")
    .map((value) => cleanTag(value))
    .filter(Boolean);
  const seen = new Set<string>();
  let hasLongValue = false;
  let uniqueCount = 0;

  for (const part of parts) {
    if (part.length > MAX_TAG_LENGTH) hasLongValue = true;
    const key = part.toLocaleLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    uniqueCount += 1;
  }

  const skills = normalizeTags(parts, MAX_TRADE_SKILLS);
  if (hasLongValue) {
    return {
      skills,
      error: `Keep each trade skill under ${MAX_TAG_LENGTH} characters.`,
    };
  }
  if (uniqueCount > MAX_TRADE_SKILLS) {
    return {
      skills,
      error: `Add up to ${MAX_TRADE_SKILLS} trade skills.`,
    };
  }
  return { skills, error: null };
}

export function normalizeOptionalUrl(value: unknown): {
  value: string;
  valid: boolean;
} {
  if (typeof value !== "string") return { value: "", valid: true };
  const trimmed = value.trim();
  if (!trimmed) return { value: "", valid: true };
  if (trimmed.length > MAX_URL_LENGTH || /[\u0000-\u001f\u007f]/.test(trimmed)) {
    return { value: trimmed.slice(0, MAX_URL_LENGTH), valid: false };
  }
  if (trimmed.startsWith("//")) return { value: trimmed, valid: false };

  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (
      (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
      !parsed.hostname ||
      parsed.username ||
      parsed.password
    ) {
      return { value: trimmed, valid: false };
    }
    return { value: parsed.toString(), valid: true };
  } catch {
    return { value: trimmed, valid: false };
  }
}

export function isValidDateString(value: string): boolean {
  return parseBirthdayDate(value.trim()) !== null;
}

function optionalDate(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return isValidDateString(trimmed) ? trimmed : undefined;
}

function createEntryId(prefix: string): string {
  const random =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}-${random}`;
}

export function createEducationEntry(): Education {
  return {
    id: createEntryId("edu"),
    institution: "",
    degree: "",
    fieldOfStudy: "",
    startDate: "",
    isCurrent: false,
  };
}

export function createWorkExperienceEntry(): WorkExperience {
  return {
    id: createEntryId("work"),
    company: "",
    title: "",
    employmentType: "full-time",
    startDate: "",
    isCurrent: false,
  };
}

export function createCertificationEntry(): Certification {
  return {
    id: createEntryId("cert"),
    name: "",
    issuer: "",
    issueDate: "",
  };
}

export function normalizeEducationEntry(value: unknown): Education {
  const raw = asRecord(value);
  const isCurrent = raw.isCurrent === true;
  const description = clipText(raw.description, MAX_BIO_LENGTH);
  const endDate = !isCurrent ? optionalDate(raw.endDate) : undefined;
  return {
    id: clipText(raw.id, 100) || createEntryId("edu"),
    institution: clipText(raw.institution, MAX_PROFILE_FIELD_LENGTH),
    degree: clipText(raw.degree, MAX_PROFILE_FIELD_LENGTH),
    fieldOfStudy: clipText(raw.fieldOfStudy, MAX_PROFILE_FIELD_LENGTH),
    startDate: clipText(raw.startDate, 10),
    ...(endDate ? { endDate } : {}),
    isCurrent,
    ...(description ? { description } : {}),
  };
}

export function normalizeWorkExperienceEntry(value: unknown): WorkExperience {
  const raw = asRecord(value);
  const isCurrent = raw.isCurrent === true;
  const description = clipText(raw.description, MAX_BIO_LENGTH);
  const location = clipText(raw.location, MAX_LOCATION_LENGTH);
  const endDate = !isCurrent ? optionalDate(raw.endDate) : undefined;

  return {
    id: clipText(raw.id, 100) || createEntryId("work"),
    company: clipText(raw.company, MAX_PROFILE_FIELD_LENGTH),
    title: clipText(raw.title, MAX_PROFILE_FIELD_LENGTH),
    employmentType: isEmploymentType(raw.employmentType)
      ? raw.employmentType
      : "full-time",
    startDate: clipText(raw.startDate, 10),
    ...(endDate ? { endDate } : {}),
    isCurrent,
    ...(description ? { description } : {}),
    ...(location ? { location } : {}),
  };
}

export function normalizeCertificationEntry(value: unknown): Certification {
  const raw = asRecord(value);
  const expiryDate = optionalDate(raw.expiryDate);
  const credentialId = clipText(raw.credentialId, MAX_PROFILE_FIELD_LENGTH);
  const credentialUrl = normalizeOptionalUrl(raw.credentialUrl);

  return {
    id: clipText(raw.id, 100) || createEntryId("cert"),
    name: clipText(raw.name, MAX_PROFILE_FIELD_LENGTH),
    issuer: clipText(raw.issuer, MAX_PROFILE_FIELD_LENGTH),
    issueDate: clipText(raw.issueDate, 10),
    ...(expiryDate ? { expiryDate } : {}),
    ...(credentialId ? { credentialId } : {}),
    ...(credentialUrl.valid && credentialUrl.value
      ? { credentialUrl: credentialUrl.value }
      : {}),
  };
}

export function normalizeEducationList(value: unknown): Education[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, MAX_EXPERIENCE_ENTRIES)
    .map((entry) => normalizeEducationEntry(entry));
}

export function normalizeWorkExperienceList(value: unknown): WorkExperience[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, MAX_EXPERIENCE_ENTRIES)
    .map((entry) => normalizeWorkExperienceEntry(entry));
}

export function normalizeCertificationList(value: unknown): Certification[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(0, MAX_EXPERIENCE_ENTRIES)
    .map((entry) => normalizeCertificationEntry(entry));
}

export interface ExperienceInput {
  education: Education[];
  workExperience: WorkExperience[];
  certifications: Certification[];
}

export interface ExperienceValidationErrors {
  education: string[];
  workExperience: string[];
  certifications: string[];
}

function validateDateRange(
  startDate: string,
  endDate: string | undefined,
  isCurrent: boolean,
): string | null {
  if (!startDate.trim()) return "Start date is required.";
  if (!isValidDateString(startDate)) return "Use YYYY-MM-DD for the start date.";
  if (!isCurrent && endDate?.trim()) {
    if (!isValidDateString(endDate)) return "Use YYYY-MM-DD for the end date.";
    if (endDate.trim() < startDate.trim()) {
      return "End date cannot be before the start date.";
    }
  }
  return null;
}

function validateEducationEntry(entry: Education): string {
  if (!entry.institution.trim()) return "Institution is required.";
  if (entry.institution.trim().length > MAX_PROFILE_FIELD_LENGTH) {
    return "Keep the institution under 80 characters.";
  }
  return (
    validateDateRange(entry.startDate, entry.endDate, entry.isCurrent) ?? ""
  );
}

function validateWorkEntry(entry: WorkExperience): string {
  if (!entry.company.trim()) return "Company is required.";
  if (!entry.title.trim()) return "Job title is required.";
  if (!isEmploymentType(entry.employmentType)) {
    return "Choose an employment type.";
  }
  return (
    validateDateRange(entry.startDate, entry.endDate, entry.isCurrent) ?? ""
  );
}

function validateCertification(entry: Certification): string {
  if (!entry.name.trim()) return "Certification name is required.";
  if (!entry.issuer.trim()) return "Issuer is required.";
  if (!entry.issueDate.trim()) return "Issue date is required.";
  if (!isValidDateString(entry.issueDate)) {
    return "Use YYYY-MM-DD for the issue date.";
  }
  if (entry.expiryDate?.trim()) {
    if (!isValidDateString(entry.expiryDate)) {
      return "Use YYYY-MM-DD for the expiry date.";
    }
    if (entry.expiryDate.trim() < entry.issueDate.trim()) {
      return "Expiry date cannot be before the issue date.";
    }
  }
  if (entry.credentialUrl?.trim()) {
    const url = normalizeOptionalUrl(entry.credentialUrl);
    if (!url.valid) {
      return "Enter a valid credential URL, for example https://example.com.";
    }
  }
  return "";
}

export function validateExperienceDetails(
  input: Partial<ExperienceInput>,
): ExperienceValidationErrors {
  const educationEntries = input.education ?? [];
  const workEntries = input.workExperience ?? [];
  const certificationEntries = input.certifications ?? [];

  return {
    education:
      educationEntries.length > MAX_EXPERIENCE_ENTRIES
        ? [`Add up to ${MAX_EXPERIENCE_ENTRIES} education entries.`]
        : educationEntries.map(validateEducationEntry),
    workExperience:
      workEntries.length > MAX_EXPERIENCE_ENTRIES
        ? [`Add up to ${MAX_EXPERIENCE_ENTRIES} work experience entries.`]
        : workEntries.map(validateWorkEntry),
    certifications:
      certificationEntries.length > MAX_EXPERIENCE_ENTRIES
        ? [`Add up to ${MAX_EXPERIENCE_ENTRIES} certifications.`]
        : certificationEntries.map(validateCertification),
  };
}

export function hasExperienceErrors(
  errors: ExperienceValidationErrors,
): boolean {
  return (
    errors.education.some(Boolean) ||
    errors.workExperience.some(Boolean) ||
    errors.certifications.some(Boolean)
  );
}

export function parseYearsOfTradeExperience(
  raw: string,
  collarType?: CollarType | "",
): { value: number | null; error: string | null } {
  if (!collarType || (collarType !== "yellow" && collarType !== "both")) {
    return { value: null, error: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) return { value: null, error: null };
  if (!/^\d+$/.test(trimmed)) {
    return {
      value: null,
      error: `Enter a whole number from 0 to ${MAX_TRADE_EXPERIENCE_YEARS}.`,
    };
  }
  const value = Number(trimmed);
  if (
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > MAX_TRADE_EXPERIENCE_YEARS
  ) {
    return {
      value: null,
      error: `Enter a whole number from 0 to ${MAX_TRADE_EXPERIENCE_YEARS}.`,
    };
  }
  return { value, error: null };
}

export function validateAvailability(
  value: Availability | "" | undefined,
): string | null {
  if (!value) return null;
  return isAvailability(value) ? null : "Choose one of the listed options.";
}

export function validateCareerFieldLengths(input: {
  industry?: string;
  jobTitle?: string;
  company?: string;
  department?: string;
}): string | null {
  for (const value of Object.values(input)) {
    if (typeof value === "string" && value.trim().length > MAX_PROFILE_FIELD_LENGTH) {
      return "Keep each career detail under 80 characters.";
    }
  }
  return null;
}

export interface ProfileIntroInput {
  headline: string;
  bio: string;
  location: string;
  website: string;
  linkedInUrl: string;
}

export interface ProfileIntroValidation {
  errors: Partial<Record<keyof ProfileIntroInput, string>>;
  normalized: Pick<ProfileIntroInput, "website" | "linkedInUrl">;
}

export function validateProfileIntro(
  input: ProfileIntroInput,
): ProfileIntroValidation {
  const errors: Partial<Record<keyof ProfileIntroInput, string>> = {};
  if (input.headline.trim().length > MAX_HEADLINE_LENGTH) {
    errors.headline = `Keep your headline under ${MAX_HEADLINE_LENGTH} characters.`;
  }
  if (input.bio.trim().length > MAX_BIO_LENGTH) {
    errors.bio = `Keep your bio under ${MAX_BIO_LENGTH} characters.`;
  }
  if (input.location.trim().length > MAX_LOCATION_LENGTH) {
    errors.location = `Keep your location under ${MAX_LOCATION_LENGTH} characters.`;
  }

  const website = normalizeOptionalUrl(input.website);
  if (!website.valid) {
    errors.website = "Enter a valid URL, for example https://example.com.";
  }
  const linkedInUrl = normalizeOptionalUrl(input.linkedInUrl);
  if (!linkedInUrl.valid) {
    errors.linkedInUrl =
      "Enter a valid LinkedIn URL, for example https://linkedin.com/in/you.";
  }

  return {
    errors,
    normalized: {
      website: website.valid ? website.value : input.website.trim(),
      linkedInUrl: linkedInUrl.valid
        ? linkedInUrl.value
        : input.linkedInUrl.trim(),
    },
  };
}
