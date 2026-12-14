"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import NavIcon, { type NavIconName } from "../../app/NavIcon";
import { AFRICAN_COUNTRIES } from "../../../data/countries";
import {
  DEGREE_OPTIONS,
  GOALS,
  LEARN_LANGUAGE_GOAL,
  MAX_GOALS,
  MAX_SUBJECTS,
  SCHOOL_TYPES,
  SUBJECTS,
  getGradeOptions,
} from "../../../data/onboarding";
import {
  APP_LANGUAGES,
  LEARNING_LANGUAGES,
} from "../../../lib/i18n/languages";
import type {
  OnboardingAnswers,
  OnboardingErrors,
  OnboardingStep,
  OnboardingStepId,
} from "../../../types/onboarding";
import ActivityPreviewCard from "../ActivityPreviewCard";
import {
  Chip,
  CountNote,
  OptionCard,
  SelectField,
  TextField,
} from "../controls";
import { colors, styles } from "../styles";

export interface StepProps {
  step: OnboardingStep;
  answers: OnboardingAnswers;
  errors: OnboardingErrors;
  setAnswer: <K extends keyof OnboardingAnswers>(
    key: K,
    value: OnboardingAnswers[K],
  ) => void;
  setAnswers: (updates: Partial<OnboardingAnswers>) => void;
}

const SCHOOL_TYPE_ICONS: Record<string, NavIconName> = {
  middle_school: "book",
  high_school: "school",
  university: "certificate",
  other: "layers",
};

const WELCOME_PERKS: {
  icon: NavIconName;
  title: string;
  description: string;
  tint: string;
}[] = [
  {
    icon: "target",
    title: "Personalized quests",
    description: "Courses shaped around what you're curious about.",
    tint: "#38BDF8",
  },
  {
    icon: "fire",
    title: "Streaks & trophies",
    description: "Show up daily, earn energy, and collect rewards.",
    tint: "#FBBF24",
  },
  {
    icon: "tutor",
    title: "AI study tools",
    description: "Tutor, notes, quizzes, and flashcards on tap.",
    tint: "#A78BFA",
  },
];

function WelcomeStep() {
  return (
    <div style={{ display: "grid", gap: 14 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {[
          { icon: "clock" as const, label: "About 2 minutes" },
          { icon: "shield" as const, label: "Save any time" },
          { icon: "bolt" as const, label: "Start earning XP" },
        ].map((item) => (
          <span
            key={item.label}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              borderRadius: 99,
              border: `1px solid ${colors.border}`,
              background: colors.raised,
              color: colors.muted,
              fontSize: 10,
              fontWeight: 700,
              padding: "5px 9px",
            }}
          >
            <NavIcon name={item.icon} size={11} strokeWidth={2} />
            {item.label}
          </span>
        ))}
      </div>

      <div style={{ display: "grid", gap: 10 }}>
        {WELCOME_PERKS.map((perk) => (
          <div
            key={perk.title}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 12,
              borderRadius: 16,
              border: `1px solid ${colors.border}`,
              background: colors.raised,
              padding: "13px 14px",
            }}
          >
            <span
              aria-hidden
              style={{
                width: 34,
                height: 34,
                borderRadius: 11,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: `${perk.tint}1F`,
                color: perk.tint,
                flexShrink: 0,
              }}
            >
              <NavIcon name={perk.icon} size={16} />
            </span>
            <span style={{ minWidth: 0 }}>
              <span
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 700,
                  color: colors.text,
                }}
              >
                {perk.title}
              </span>
              <span
                style={{
                  display: "block",
                  fontSize: 11,
                  lineHeight: 1.5,
                  color: colors.muted,
                  marginTop: 2,
                }}
              >
                {perk.description}
              </span>
            </span>
          </div>
        ))}
      </div>

      <p style={{ ...styles.subtitle, margin: 0, fontSize: 12 }}>
        You can change every answer later in Settings — nothing is locked in.
      </p>
    </div>
  );
}

function LanguageStep({ answers, errors, setAnswer }: StepProps) {
  return (
    <div>
      <div style={styles.optionGrid}>
        {APP_LANGUAGES.map((language) => (
          <OptionCard
            key={language.code}
            title={language.nativeName}
            description={language.englishName}
            meta={language.code.toUpperCase()}
            icon="globe"
            selected={answers.appLanguage === language.code}
            onPress={() => setAnswer("appLanguage", language.code)}
          />
        ))}
      </div>
      {errors.appLanguage ? (
        <div style={styles.error} role="alert">
          {errors.appLanguage}
        </div>
      ) : null}
    </div>
  );
}

function NameStep({ answers, errors, setAnswer }: StepProps) {
  return (
    <TextField
      label="Your name"
      value={answers.displayName}
      onChange={(value) => setAnswer("displayName", value)}
      placeholder="e.g. Ama"
      error={errors.displayName}
      icon="profile"
      hint="This is how your camp and profile will greet you."
    />
  );
}

function BirthdayStep({ answers, errors, setAnswer }: StepProps) {
  return (
    <TextField
      label="Date of birth"
      type="date"
      value={answers.birthday}
      onChange={(value) => setAnswer("birthday", value)}
      error={errors.birthday}
      icon="cake"
      hint="Optional — we only use this to keep the experience age-appropriate."
    />
  );
}

function CountryStep({ answers, errors, setAnswer, setAnswers }: StepProps) {
  const [query, setQuery] = useState("");
  const filtered = AFRICAN_COUNTRIES.filter((country) =>
    country.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  function select(name: string) {
    if (name !== answers.country) {
      setAnswers({
        country: name,
        region: "",
        school: answers.schoolType === "university" ? "" : answers.school,
      });
    } else {
      setAnswer("country", name);
    }
  }

  return (
    <div>
      <div style={{ position: "relative" }}>
        <span
          aria-hidden
          style={{
            position: "absolute",
            left: 14,
            top: "50%",
            transform: "translateY(-50%)",
            color: colors.faint,
            display: "flex",
            pointerEvents: "none",
          }}
        >
          <NavIcon name="globe" size={16} />
        </span>
        <input
          style={{ ...styles.input, paddingLeft: 40 }}
          type="search"
          value={query}
          placeholder="Search countries"
          aria-label="Search countries"
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      <div style={{ ...styles.countryList, marginTop: 12 }}>
        {filtered.map((country) => {
          const selected = answers.country === country.name;
          return (
            <button
              key={country.code}
              type="button"
              onClick={() => select(country.name)}
              aria-pressed={selected}
              style={{
                ...styles.countryItem,
                ...(selected ? styles.optionSelected : {}),
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={country.flagUrl} alt="" style={styles.countryFlag} />
              <span style={{ flex: 1, minWidth: 0 }}>{country.name}</span>
              {selected ? (
                <NavIcon name="check" size={13} strokeWidth={2.6} />
              ) : null}
            </button>
          );
        })}
      </div>
      {filtered.length === 0 ? (
        <div style={{ ...styles.hint, marginTop: 10 }}>
          No countries match “{query}”. Try another spelling.
        </div>
      ) : null}
      {errors.country ? (
        <div style={styles.error} role="alert">
          {errors.country}
        </div>
      ) : null}
    </div>
  );
}

function RegionStep({ answers, setAnswer }: StepProps) {
  return (
    <TextField
      label="Region or city"
      value={answers.region}
      onChange={(value) => setAnswer("region", value)}
      placeholder="e.g. Greater Accra"
      icon="pin"
      hint="Optional — helps us make your path feel closer to home."
    />
  );
}

function SchoolTypeStep({ answers, errors, setAnswer }: StepProps) {
  return (
    <div>
      <div style={styles.optionGrid}>
        {SCHOOL_TYPES.map((option) => (
          <OptionCard
            key={option.value}
            title={option.label}
            description={option.description}
            icon={SCHOOL_TYPE_ICONS[option.value] ?? "school"}
            selected={answers.schoolType === option.value}
            onPress={() => setAnswer("schoolType", option.value)}
          />
        ))}
      </div>
      {errors.schoolType ? (
        <div style={styles.error} role="alert">
          {errors.schoolType}
        </div>
      ) : null}
    </div>
  );
}

function SchoolStep({ answers, setAnswer }: StepProps) {
  return (
    <TextField
      label="School or university"
      value={answers.school}
      onChange={(value) => setAnswer("school", value)}
      placeholder="School, university, or training centre"
      icon="school"
      hint="Optional — you can add this later."
    />
  );
}

function GradeStep({ answers, setAnswer }: StepProps) {
  const options = getGradeOptions(answers.schoolType).map((value) => ({
    value,
    label: value,
  }));
  return (
    <SelectField
      label="Your year or level"
      value={answers.grade}
      onChange={(value) => setAnswer("grade", value)}
      options={options}
      placeholder="Choose your level"
      icon="layers"
    />
  );
}

function DegreeStep({ answers, setAnswer }: StepProps) {
  return (
    <div style={{ display: "grid", gap: 4 }}>
      <SelectField
        label="Degree level"
        value={answers.degree}
        onChange={(value) => setAnswer("degree", value)}
        options={DEGREE_OPTIONS.map((value) => ({ value, label: value }))}
        placeholder="Choose your degree level"
        icon="certificate"
      />
      <TextField
        label="Field of study"
        value={answers.majorCourse}
        onChange={(value) => setAnswer("majorCourse", value)}
        placeholder="e.g. Computer Science"
        icon="book"
      />
    </div>
  );
}

function SubjectsStep({ answers, errors, setAnswers }: StepProps) {
  const selected = answers.subjects;
  function toggle(subject: string) {
    if (selected.includes(subject)) {
      setAnswers({ subjects: selected.filter((item) => item !== subject) });
    } else if (selected.length < MAX_SUBJECTS) {
      setAnswers({ subjects: [...selected, subject] });
    }
  }
  return (
    <div>
      <div style={styles.chipWrap}>
        {SUBJECTS.map((subject) => (
          <Chip
            key={subject}
            label={subject}
            selected={selected.includes(subject)}
            disabled={
              !selected.includes(subject) && selected.length >= MAX_SUBJECTS
            }
            onToggle={() => toggle(subject)}
          />
        ))}
      </div>
      <CountNote count={selected.length} max={MAX_SUBJECTS} />
      {errors.subjects ? (
        <div style={styles.error} role="alert">
          {errors.subjects}
        </div>
      ) : null}
    </div>
  );
}

function GoalsStep({ answers, errors, setAnswers }: StepProps) {
  const selected = answers.learningGoals;
  function toggle(goal: string) {
    if (selected.includes(goal)) {
      setAnswers({ learningGoals: selected.filter((item) => item !== goal) });
    } else if (selected.length < MAX_GOALS) {
      setAnswers({ learningGoals: [...selected, goal] });
    }
  }
  return (
    <div>
      <div style={styles.chipWrap}>
        {GOALS.map((goal) => (
          <Chip
            key={goal}
            label={goal}
            selected={selected.includes(goal)}
            disabled={!selected.includes(goal) && selected.length >= MAX_GOALS}
            onToggle={() => toggle(goal)}
          />
        ))}
      </div>
      <CountNote count={selected.length} max={MAX_GOALS} />
      {errors.learningGoals ? (
        <div style={styles.error} role="alert">
          {errors.learningGoals}
        </div>
      ) : null}
    </div>
  );
}

function TargetLanguageStep({ answers, errors, setAnswer }: StepProps) {
  return (
    <SelectField
      label="Language to learn"
      value={answers.targetLanguage}
      onChange={(value) => setAnswer("targetLanguage", value)}
      options={LEARNING_LANGUAGES.map((language) => ({
        value: language.code,
        label: `${language.nativeName} — ${language.englishName}`,
      }))}
      placeholder="Choose a language"
      error={errors.targetLanguage}
      icon="globe"
      hint="Shown because you chose to learn a new language."
    />
  );
}

function ReadyStep({ answers }: StepProps) {
  const schoolType = SCHOOL_TYPES.find(
    (item) => item.value === answers.schoolType,
  );
  const rows: { label: string; value: string }[] = [
    { label: "Name", value: answers.displayName || "—" },
    { label: "Country", value: answers.country || "—" },
    { label: "Learning stage", value: schoolType?.label || "—" },
    { label: "Subjects", value: answers.subjects.join(", ") || "—" },
    { label: "Goals", value: answers.learningGoals.join(", ") || "—" },
  ];
  if (
    answers.learningGoals.includes(LEARN_LANGUAGE_GOAL) &&
    answers.targetLanguage
  ) {
    const language = LEARNING_LANGUAGES.find(
      (item) => item.code === answers.targetLanguage,
    );
    rows.push({
      label: "Learning",
      value: language?.englishName || answers.targetLanguage,
    });
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={styles.summary}>
        {rows.map((row) => (
          <div key={row.label} style={styles.summaryRow}>
            <span style={styles.summaryLabel}>{row.label}</span>
            <span style={styles.summaryValue}>{row.value}</span>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {[
          { icon: "bolt" as const, label: "Level 1 ready" },
          { icon: "fire" as const, label: "Streak starter" },
          { icon: "trophy" as const, label: "Explorer badge" },
        ].map((reward) => (
          <span
            key={reward.label}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              borderRadius: 99,
              border: "1px solid rgba(251, 191, 36, 0.3)",
              background: "rgba(251, 191, 36, 0.08)",
              color: colors.gold,
              fontSize: 10,
              fontWeight: 700,
              padding: "5px 9px",
            }}
          >
            <NavIcon name={reward.icon} size={11} strokeWidth={2} />
            {reward.label}
          </span>
        ))}
      </div>

      <ActivityPreviewCard />

      <p style={{ ...styles.subtitle, margin: 0, fontSize: 12 }}>
        Your answers save to your Yuinx profile. You can update them any time
        from Settings.
      </p>
    </div>
  );
}

const STEP_CONTENT: Record<OnboardingStepId, ComponentType<StepProps>> = {
  welcome: WelcomeStep,
  language: LanguageStep,
  name: NameStep,
  birthday: BirthdayStep,
  country: CountryStep,
  region: RegionStep,
  schoolType: SchoolTypeStep,
  school: SchoolStep,
  grade: GradeStep,
  degree: DegreeStep,
  subjects: SubjectsStep,
  goals: GoalsStep,
  targetLanguage: TargetLanguageStep,
  ready: ReadyStep,
};

export function OnboardingStepContent(props: StepProps) {
  const Content = STEP_CONTENT[props.step.id];
  return Content ? <Content {...props} /> : null;
}
