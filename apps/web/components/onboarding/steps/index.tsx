"use client";

import { useState } from "react";
import {
  AFRICAN_COUNTRIES,
} from "../../../data/countries";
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
} from "../../../types/onboarding";
import {
  Chip,
  CountNote,
  OptionCard,
  SelectField,
  TextField,
} from "../controls";
import { styles } from "../styles";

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

function WelcomeStep() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <div style={styles.optionGrid}>
        <div style={styles.option}>
          <div style={styles.optionTitle}>Personalized quests</div>
          <div style={styles.optionDesc}>Courses shaped around your curiosity.</div>
        </div>
        <div style={styles.option}>
          <div style={styles.optionTitle}>Streaks & trophies</div>
          <div style={styles.optionDesc}>Stay motivated as you learn.</div>
        </div>
        <div style={styles.option}>
          <div style={styles.optionTitle}>AI study tools</div>
          <div style={styles.optionDesc}>Tutor, notes, quizzes, and more.</div>
        </div>
      </div>
      <p style={styles.subtitle}>
        A few quick questions and your learning path is ready. You can change
        everything later in Settings.
      </p>
    </div>
  );
}

function LanguageStep({ answers, errors, setAnswer }: StepProps) {
  return (
    <div style={styles.optionGrid}>
      {APP_LANGUAGES.map((language) => (
        <OptionCard
          key={language.code}
          title={language.nativeName}
          description={language.englishName}
          selected={answers.appLanguage === language.code}
          onPress={() => setAnswer("appLanguage", language.code)}
        />
      ))}
      {errors.appLanguage ? <div style={styles.error}>{errors.appLanguage}</div> : null}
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
      <input
        style={styles.input}
        type="search"
        value={query}
        placeholder="Search countries"
        onChange={(event) => setQuery(event.target.value)}
      />
      <div style={{ ...styles.countryList, marginTop: 14 }}>
        {filtered.map((country) => (
          <button
            key={country.code}
            type="button"
            onClick={() => select(country.name)}
            style={{
              ...styles.countryItem,
              ...(answers.country === country.name ? styles.optionSelected : {}),
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={country.flagUrl} alt="" style={styles.countryFlag} />
            {country.name}
          </button>
        ))}
      </div>
      {errors.country ? <div style={styles.error}>{errors.country}</div> : null}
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
            selected={answers.schoolType === option.value}
            onPress={() => setAnswer("schoolType", option.value)}
          />
        ))}
      </div>
      {errors.schoolType ? <div style={styles.error}>{errors.schoolType}</div> : null}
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
    />
  );
}

function DegreeStep({ answers, setAnswer }: StepProps) {
  return (
    <div>
      <SelectField
        label="Degree level"
        value={answers.degree}
        onChange={(value) => setAnswer("degree", value)}
        options={DEGREE_OPTIONS.map((value) => ({ value, label: value }))}
        placeholder="Choose your degree level"
      />
      <TextField
        label="Field of study"
        value={answers.majorCourse}
        onChange={(value) => setAnswer("majorCourse", value)}
        placeholder="e.g. Computer Science"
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
            disabled={!selected.includes(subject) && selected.length >= MAX_SUBJECTS}
            onToggle={() => toggle(subject)}
          />
        ))}
      </div>
      <CountNote count={selected.length} max={MAX_SUBJECTS} />
      {errors.subjects ? <div style={styles.error}>{errors.subjects}</div> : null}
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
      {errors.learningGoals ? <div style={styles.error}>{errors.learningGoals}</div> : null}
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
      hint="Shown because you chose to learn a new language."
    />
  );
}

function ReadyStep({ answers }: StepProps) {
  const schoolType = SCHOOL_TYPES.find((item) => item.value === answers.schoolType);
  const rows: { label: string; value: string }[] = [
    { label: "Name", value: answers.displayName || "—" },
    { label: "Country", value: answers.country || "—" },
    { label: "Learning stage", value: schoolType?.label || "—" },
    { label: "Subjects", value: answers.subjects.join(", ") || "—" },
    { label: "Goals", value: answers.learningGoals.join(", ") || "—" },
  ];
  if (answers.learningGoals.includes(LEARN_LANGUAGE_GOAL) && answers.targetLanguage) {
    const language = LEARNING_LANGUAGES.find(
      (item) => item.code === answers.targetLanguage,
    );
    rows.push({ label: "Learning", value: language?.englishName || answers.targetLanguage });
  }
  return (
    <div>
      <div style={styles.summary}>
        {rows.map((row) => (
          <div key={row.label} style={styles.summaryRow}>
            <span style={styles.summaryLabel}>{row.label}</span>
            <span style={styles.summaryValue}>{row.value}</span>
          </div>
        ))}
      </div>
      <p style={{ ...styles.subtitle, marginTop: 18 }}>
        Your answers will be saved to your Yuinx profile. You can update them
        any time from Settings.
      </p>
    </div>
  );
}

export function OnboardingStepContent(props: StepProps) {
  switch (props.step.id) {
    case "welcome":
      return <WelcomeStep />;
    case "language":
      return <LanguageStep {...props} />;
    case "name":
      return <NameStep {...props} />;
    case "birthday":
      return <BirthdayStep {...props} />;
    case "country":
      return <CountryStep {...props} />;
    case "region":
      return <RegionStep {...props} />;
    case "schoolType":
      return <SchoolTypeStep {...props} />;
    case "school":
      return <SchoolStep {...props} />;
    case "grade":
      return <GradeStep {...props} />;
    case "degree":
      return <DegreeStep {...props} />;
    case "subjects":
      return <SubjectsStep {...props} />;
    case "goals":
      return <GoalsStep {...props} />;
    case "targetLanguage":
      return <TargetLanguageStep {...props} />;
    case "ready":
      return <ReadyStep {...props} />;
    default:
      return null;
  }
}
