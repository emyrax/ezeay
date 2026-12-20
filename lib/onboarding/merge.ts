import {
  LEARN_LANGUAGE_GOAL,
  MAX_SUBJECTS,
  getSchoolTypeOption,
} from "../../data/onboarding";
import type { OnboardingAnswers } from "../../types/onboarding";
import type { UserProfile } from "../../types/user";
import { uniqueStrings } from "./steps";

export function answersToProfileUpdates(
  answers: OnboardingAnswers,
): Partial<UserProfile> & Record<string, unknown> {
  const subjects = uniqueStrings(answers.subjects).slice(0, MAX_SUBJECTS);
  const interests = uniqueStrings(answers.interests ?? []);
  const skills = uniqueStrings(answers.skills ?? []);
  const tradeSkills = uniqueStrings(answers.tradeSkills ?? []);
  const languages = uniqueStrings(answers.languages ?? []);
  const school = answers.school.trim();
  const grade = answers.grade.trim();
  const degree = answers.degree.trim();
  const majorCourse = answers.majorCourse.trim() || subjects[0] || "";
  const schoolType = getSchoolTypeOption(answers.schoolType);
  const learningGoals = uniqueStrings(answers.learningGoals);

  return {
    appLanguage: answers.appLanguage || undefined,
    targetLanguage: learningGoals.includes(LEARN_LANGUAGE_GOAL)
      ? answers.targetLanguage || undefined
      : undefined,
    displayName: answers.displayName.trim() || undefined,
    birthday: answers.birthday.trim() || undefined,
    country: answers.country || undefined,
    region: answers.region.trim() || undefined,
    schoolType: answers.schoolType || undefined,
    school: school || undefined,
    grade: grade || undefined,
    degree: degree || undefined,
    majorCourse: majorCourse || undefined,
    subjects,
    interests: interests.length > 0 ? interests : subjects,
    learningGoals,
    ...(skills.length > 0 ? { skills } : {}),
    ...(tradeSkills.length > 0 ? { tradeSkills } : {}),
    ...(languages.length > 0 ? { languages } : {}),
    ...(answers.availability ? { availability: answers.availability } : {}),
    ...(answers.collarType ? { collarType: answers.collarType } : {}),
    ...(answers.industry?.trim() ? { industry: answers.industry.trim() } : {}),
    ...(answers.jobTitle?.trim() ? { jobTitle: answers.jobTitle.trim() } : {}),
    ...(answers.company?.trim() ? { company: answers.company.trim() } : {}),
    ...(answers.department?.trim()
      ? { department: answers.department.trim() }
      : {}),
    ...(typeof answers.yearsOfTradeExperience === "number" &&
    answers.yearsOfTradeExperience >= 0
      ? { yearsOfTradeExperience: answers.yearsOfTradeExperience }
      : {}),
    ...(answers.headline?.trim() ? { headline: answers.headline.trim() } : {}),
    ...(answers.bio?.trim() ? { bio: answers.bio.trim() } : {}),
    ...(answers.location?.trim() ? { location: answers.location.trim() } : {}),
    ...(answers.website?.trim() ? { website: answers.website.trim() } : {}),
    ...(answers.linkedInUrl?.trim()
      ? { linkedInUrl: answers.linkedInUrl.trim() }
      : {}),
    educationLevel: degree || schoolType?.educationLevel || undefined,
    level: grade || undefined,
    university:
      answers.schoolType === "university" ? school || undefined : undefined,
    onBoarded: true,
  };
}

export function mergeOnboardingIntoProfile(
  current: UserProfile,
  answers: OnboardingAnswers,
): UserProfile {
  const updates = answersToProfileUpdates(answers);
  const subjects = uniqueStrings([
    ...(current.subjects ?? []),
    ...(updates.subjects ?? []),
  ]);
  const interests = uniqueStrings([
    ...(current.interests ?? []),
    ...(updates.interests ?? []),
  ]);
  const school = updates.school ?? current.school;
  const university =
    updates.schoolType === "university" && updates.school
      ? updates.school
      : current.university;

  return {
    ...current,
    ...updates,
    appLanguage: updates.appLanguage ?? current.appLanguage,
    targetLanguage: updates.targetLanguage,
    displayName: updates.displayName ?? current.displayName,
    birthday: updates.birthday ?? current.birthday,
    country: updates.country ?? current.country,
    region: updates.region ?? current.region,
    schoolType: updates.schoolType ?? current.schoolType,
    school,
    grade: updates.grade ?? current.grade,
    degree: updates.degree ?? current.degree,
    majorCourse: updates.majorCourse ?? current.majorCourse,
    subjects,
    interests,
    learningGoals:
      updates.learningGoals && updates.learningGoals.length > 0
        ? updates.learningGoals
        : current.learningGoals,
    educationLevel: updates.educationLevel ?? current.educationLevel,
    level: updates.level ?? current.level,
    university,
    onBoarded: true,
  };
}
