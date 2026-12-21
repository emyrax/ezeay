import type { Availability } from "../../types/user";
import {
  MAX_BIO_LENGTH,
  MAX_HEADLINE_LENGTH,
  cleanTag,
} from "./profileDetails";

export interface ProfileIntroSeed {
  firstName: string;
  interests: readonly string[];
  skills: readonly string[];
  jobTitle?: string;
  company?: string;
  availability?: Availability | "";
}

export interface ProfileIntroSuggestion {
  headline: string;
  bio: string;
}

function fit(value: string, maxLength: number): string {
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1).trimEnd()}\u2026`;
}

export function suggestProfileIntro(
  seed: ProfileIntroSeed,
): ProfileIntroSuggestion {
  const name = cleanTag(seed.firstName);
  const jobTitle = cleanTag(seed.jobTitle ?? "");
  const company = cleanTag(seed.company ?? "");
  const interests = seed.interests.map(cleanTag).filter(Boolean);
  const skills = seed.skills.map(cleanTag).filter(Boolean);

  let headline: string;
  if (jobTitle) {
    headline = `${jobTitle}${company ? ` at ${company}` : ""}`;
  } else if (seed.availability === "open_to_work") {
    headline = name ? `${name} · Open to work` : "Open to work";
  } else if (seed.availability === "open_to_mentor") {
    headline = name ? `${name} · Open to mentor` : "Open to mentor";
  } else if (interests.length > 0) {
    headline = `Curious about ${interests.slice(0, 2).join(" & ")}`;
  } else {
    headline = "Lifelong learner on Yuinx";
  }

  const sentences: string[] = [
    name ? `I'm ${name} on Yuinx.` : "I'm a curious learner on Yuinx.",
  ];
  if (seed.availability === "open_to_work") {
    sentences.push("Open to work, internships, and collaborations.");
  } else if (seed.availability === "open_to_mentor") {
    sentences.push("Open to mentoring and sharing notes.");
  } else if (seed.availability === "open_to_learn") {
    sentences.push("Open to learning and collaborating.");
  }
  if (skills.length > 0) {
    sentences.push(`Building skills in ${skills.slice(0, 3).join(", ")}.`);
  }
  if (interests.length > 0) {
    sentences.push(`Exploring ${interests.slice(0, 3).join(", ")}.`);
  }
  if (skills.length === 0 && interests.length === 0) {
    sentences.push("Exploring new ideas and building a learning path.");
  }

  return {
    headline: fit(headline, MAX_HEADLINE_LENGTH),
    bio: fit(sentences.join(" "), MAX_BIO_LENGTH),
  };
}
