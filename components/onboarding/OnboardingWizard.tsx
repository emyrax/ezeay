"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EMPTY_ONBOARDING_ANSWERS } from "../../data/onboarding";
import { friendlyError } from "../../lib/api";
import { useProfile } from "../../lib/profile";
import type { PendingOnboarding } from "../../types/onboarding";
import type { Availability, CollarType } from "../../types/user";
import styles from "./OnboardingWizard.module.css";

type StepKey =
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
  | "profile_intro";

const STEP_ORDER: StepKey[] = [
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
  "profile_intro",
];

const DRAFT_KEY = "@yuinx_onboarding_draft_v1";
const PENDING_KEY = "@yuinx_pending_onboarding_v1";

const AVATAR_LOOKS = [
  { id: "mandarin", bg: "#FD580A", src: "/mascot/mascot-waving.jpg", label: "Mandarin Orange" },
  { id: "forest", bg: "#0B6C41", src: "/mascot/mascot-celebrating.jpg", label: "Forest Green" },
  { id: "crest", bg: "#EBFF54", src: "/brand/yuinx-mark.jpg", label: "Crest Yellow" },
] as const;

const FIRST_ACTIONS = [
  {
    id: "quick_answer",
    title: "Get a quick answer",
    description: "Ask our AI anything, with answers based on your school material.",
    goal: "Get quick AI answers",
  },
  {
    id: "study_material",
    title: "Turn notes into study material",
    description: "Upload notes and get summaries, flashcards and practice tests",
    goal: "Turn notes into study material",
  },
  {
    id: "practice_test",
    title: "Take a practice test",
    description: "Practice the real exam and get instant feedback",
    goal: "Take practice tests",
  },
] as const;

const CURIOSITY_TOPICS = [
  "AI & Robotics",
  "Space & Astronomy",
  "Entrepreneurship",
  "Climate & Energy",
  "Digital Design",
  "Finance & Investing",
  "Health & Biotech",
  "Music & Audio",
  "Software Engineering",
  "Storytelling",
  "Architecture",
  "History & Culture",
] as const;

const SKILL_SUGGESTIONS = [
  "Python",
  "Data Analysis",
  "Public Speaking",
  "UI/UX Design",
  "Technical Writing",
  "Mathematics",
  "Graphic Design",
  "Project Management",
  "Research",
  "Video Editing",
  "Web Development",
  "Problem Solving",
] as const;

const LANGUAGE_OPTIONS = [
  "English",
  "French",
  "Arabic",
  "Swahili",
  "Yoruba",
  "Igbo",
  "Hausa",
  "Amharic",
  "Portuguese",
  "Spanish",
  "German",
  "Mandarin",
] as const;

const AVAILABILITY_OPTIONS: {
  id: Availability;
  title: string;
  description: string;
  color: string;
}[] = [
  {
    id: "open_to_learn",
    title: "Open to learn & collaborate",
    description: "Join study groups, challenges, and peer projects.",
    color: "#EBFF54",
  },
  {
    id: "open_to_work",
    title: "Open to work & internships",
    description: "Discover roles, gigs, and career opportunities.",
    color: "#FD580A",
  },
  {
    id: "open_to_mentor",
    title: "Open to mentor others",
    description: "Share notes and guide learners in your strengths.",
    color: "#0B6C41",
  },
  {
    id: "not_looking",
    title: "Just focusing on my studies",
    description: "Keep things quiet and focus on exams and courses.",
    color: "#93b0a0",
  },
];

const COLLAR_OPTIONS: { id: CollarType; label: string }[] = [
  { id: "white", label: "White-collar" },
  { id: "yellow", label: "Skilled trade" },
  { id: "both", label: "Both" },
];

const WEEK_DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Su"] as const;

function safeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/app";
  return raw;
}

function toggleItem(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function ActionGlyph({ id }: { id: (typeof FIRST_ACTIONS)[number]["id"] }) {
  if (id === "quick_answer") {
    return (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#f472b6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" fill="rgba(244,114,182,0.16)" />
      </svg>
    );
  }
  if (id === "study_material") {
    return (
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#ff784f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" fill="rgba(255,120,79,0.16)" />
      </svg>
    );
  }
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="4" fill="rgba(96,165,250,0.16)" />
      <path d="M8.5 9.5h3M10 8v3M14 9.5h2M8.5 14.5l2 2M10.5 14.5l-2 2M14 15.5h2" />
    </svg>
  );
}

export default function OnboardingWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { profile, loading: profileLoading, save } = useProfile();

  const redirectTo = safeRedirectPath(searchParams.get("redirect"));
  const utmContent = searchParams.get("utm_content") ?? "";

  const [step, setStep] = useState<StepKey>("intro");
  const [firstName, setFirstName] = useState("");
  const [selectedLook, setSelectedLook] = useState<string>(AVATAR_LOOKS[0].id);
  const [selectedAction, setSelectedAction] = useState<string>("");

  const [interests, setInterests] = useState<string[]>([]);
  const [customInterest, setCustomInterest] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState("");
  const [tradeSkillsText, setTradeSkillsText] = useState("");
  const [languages, setLanguages] = useState<string[]>(["English"]);
  const [customLanguage, setCustomLanguage] = useState("");
  const [availability, setAvailability] = useState<Availability | "">("");

  const [collarType, setCollarType] = useState<CollarType | "">("");
  const [industry, setIndustry] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [company, setCompany] = useState("");
  const [department, setDepartment] = useState("");
  const [yearsOfTradeExperience, setYearsOfTradeExperience] = useState("");

  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [location, setLocation] = useState("");
  const [website, setWebsite] = useState("");
  const [linkedInUrl, setLinkedInUrl] = useState("");

  const [hydrated, setHydrated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profileLoading && profile?.onBoarded) {
      router.replace(redirectTo);
    }
  }, [profileLoading, profile?.onBoarded, redirectTo, router]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        if (typeof parsed.step === "string" && STEP_ORDER.includes(parsed.step as StepKey)) {
          setStep(parsed.step as StepKey);
        }
        if (typeof parsed.firstName === "string") setFirstName(parsed.firstName);
        if (typeof parsed.selectedLook === "string") setSelectedLook(parsed.selectedLook);
        if (typeof parsed.selectedAction === "string") setSelectedAction(parsed.selectedAction);
        if (Array.isArray(parsed.interests)) setInterests(parsed.interests.filter((x): x is string => typeof x === "string"));
        if (Array.isArray(parsed.skills)) setSkills(parsed.skills.filter((x): x is string => typeof x === "string"));
        if (typeof parsed.tradeSkillsText === "string") setTradeSkillsText(parsed.tradeSkillsText);
        if (Array.isArray(parsed.languages)) setLanguages(parsed.languages.filter((x): x is string => typeof x === "string"));
        if (typeof parsed.availability === "string") setAvailability(parsed.availability as Availability);
        if (typeof parsed.collarType === "string") setCollarType(parsed.collarType as CollarType);
        if (typeof parsed.industry === "string") setIndustry(parsed.industry);
        if (typeof parsed.jobTitle === "string") setJobTitle(parsed.jobTitle);
        if (typeof parsed.company === "string") setCompany(parsed.company);
        if (typeof parsed.department === "string") setDepartment(parsed.department);
        if (typeof parsed.yearsOfTradeExperience === "string") setYearsOfTradeExperience(parsed.yearsOfTradeExperience);
        if (typeof parsed.headline === "string") setHeadline(parsed.headline);
        if (typeof parsed.bio === "string") setBio(parsed.bio);
        if (typeof parsed.location === "string") setLocation(parsed.location);
        if (typeof parsed.website === "string") setWebsite(parsed.website);
        if (typeof parsed.linkedInUrl === "string") setLinkedInUrl(parsed.linkedInUrl);
      }
    } catch {
      // Ignore malformed draft
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          step,
          firstName,
          selectedLook,
          selectedAction,
          interests,
          skills,
          tradeSkillsText,
          languages,
          availability,
          collarType,
          industry,
          jobTitle,
          company,
          department,
          yearsOfTradeExperience,
          headline,
          bio,
          location,
          website,
          linkedInUrl,
          utmContent,
          redirectTo,
        }),
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    hydrated,
    step,
    firstName,
    selectedLook,
    selectedAction,
    interests,
    skills,
    tradeSkillsText,
    languages,
    availability,
    collarType,
    industry,
    jobTitle,
    company,
    department,
    yearsOfTradeExperience,
    headline,
    bio,
    location,
    website,
    linkedInUrl,
    utmContent,
    redirectTo,
  ]);

  const enterProfileIntro = () => {
    if (!headline.trim()) {
      const rolePart = jobTitle.trim()
        ? `${jobTitle.trim()}${company.trim() ? ` at ${company.trim()}` : ""}`
        : interests[0]
          ? `Curious about ${interests.slice(0, 2).join(" & ")}`
          : "Lifelong learner on Yuinx";
      setHeadline(rolePart);
    }
    if (!bio.trim()) {
      const skillPart = skills.length > 0 ? `Building skills in ${skills.slice(0, 3).join(", ")}.` : "";
      const interestPart = interests.length > 0 ? ` Exploring ${interests.slice(0, 3).join(", ")}.` : "";
      setBio(`${firstName.trim() || "Learner"} on Yuinx.${skillPart}${interestPart}`.trim());
    }
    setStep("profile_intro");
  };

  const cycleLook = () => {
    const idx = AVATAR_LOOKS.findIndex((item) => item.id === selectedLook);
    const next = AVATAR_LOOKS[(idx + 1) % AVATAR_LOOKS.length];
    setSelectedLook(next.id);
  };

  const goBack = () => {
    const idx = STEP_ORDER.indexOf(step);
    if (idx > 0) setStep(STEP_ORDER[idx - 1]);
  };

  const finishOnboarding = async (skipIntro = false) => {
    const trimmedName = firstName.trim();
    const chosen = FIRST_ACTIONS.find((a) => a.id === selectedAction);
    const goals = chosen ? [chosen.goal] : ["Explore Yuinx"];
    const parsedTradeSkills = tradeSkillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedYears =
      yearsOfTradeExperience.trim() !== "" && !Number.isNaN(Number(yearsOfTradeExperience))
        ? Math.max(0, Number(yearsOfTradeExperience))
        : undefined;

    const introFields = skipIntro
      ? {}
      : {
          ...(headline.trim() ? { headline: headline.trim() } : {}),
          ...(bio.trim() ? { bio: bio.trim() } : {}),
          ...(location.trim() ? { location: location.trim() } : {}),
          ...(website.trim() ? { website: website.trim() } : {}),
          ...(linkedInUrl.trim() ? { linkedInUrl: linkedInUrl.trim() } : {}),
        };

    const pending: PendingOnboarding = {
      version: 1,
      savedAt: new Date().toISOString(),
      answers: {
        ...EMPTY_ONBOARDING_ANSWERS,
        displayName: trimmedName,
        subjects: interests,
        learningGoals: goals,
        interests,
        skills,
        tradeSkills: parsedTradeSkills,
        languages,
        ...(availability ? { availability } : {}),
        ...(collarType ? { collarType } : {}),
        ...(industry.trim() ? { industry: industry.trim() } : {}),
        ...(jobTitle.trim() ? { jobTitle: jobTitle.trim() } : {}),
        ...(company.trim() ? { company: company.trim() } : {}),
        ...(department.trim() ? { department: department.trim() } : {}),
        ...(parsedYears !== undefined ? { yearsOfTradeExperience: parsedYears } : {}),
        ...introFields,
      },
    };

    try {
      window.localStorage.setItem(PENDING_KEY, JSON.stringify(pending));
    } catch {
      // Ignore storage errors
    }

    if (profile) {
      setSaving(true);
      setError(null);
      try {
        await save({
          ...(trimmedName ? { displayName: trimmedName } : {}),
          learningGoals: goals,
          interests,
          subjects: interests,
          ...(skills.length > 0 ? { skills } : {}),
          ...(parsedTradeSkills.length > 0 ? { tradeSkills: parsedTradeSkills } : {}),
          ...(languages.length > 0 ? { languages } : {}),
          ...(availability ? { availability } : {}),
          ...(collarType ? { collarType } : {}),
          ...(industry.trim() ? { industry: industry.trim() } : {}),
          ...(jobTitle.trim() ? { jobTitle: jobTitle.trim() } : {}),
          ...(company.trim() ? { company: company.trim() } : {}),
          ...(department.trim() ? { department: department.trim() } : {}),
          ...(parsedYears !== undefined ? { yearsOfTradeExperience: parsedYears } : {}),
          ...introFields,
          onBoarded: true,
        });
        window.localStorage.removeItem(DRAFT_KEY);
        window.localStorage.removeItem(PENDING_KEY);
        router.replace(redirectTo);
      } catch (err) {
        setError(friendlyError(err, "Could not save your setup. Please try again."));
        setSaving(false);
      }
      return;
    }

    router.push(`/signup?redirect_url=${encodeURIComponent(redirectTo)}`);
  };

  const stepIndex = STEP_ORDER.indexOf(step) + 1;

  return (
    <div className={styles.page}>
      <header className={styles.topBar}>
        {step === "intro" ? (
          <Link href="/" className={styles.brandLink} aria-label="Yuinx home">
            <span className={styles.brandBadge}>
              <Image
                src="/brand/yuinx-mark.jpg"
                alt="Yuinx"
                width={34}
                height={34}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </span>
            <span className={styles.brandName}>Yuinx</span>
          </Link>
        ) : step === "streak" ? (
          <span />
        ) : (
          <button
            type="button"
            className={styles.iconBtn}
            onClick={goBack}
            aria-label="Go back"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
        )}

        {step === "streak" ? (
          <button
            type="button"
            className={styles.closeBtn}
            onClick={() => setStep("first_action")}
            aria-label="Continue"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        ) : step !== "intro" ? (
          <span className={styles.progressText}>
            {stepIndex} / {STEP_ORDER.length}
          </span>
        ) : null}
      </header>

      {step === "intro" ? (
        <>
          <main key="intro" className={styles.centerStage}>
            <h1 className={styles.introHeadline}>
              <span className={`${styles.introAccent} ${styles.animFadeUp}`}>
                A few quick questions
              </span>
              <span className={`${styles.introWhite} ${styles.animFadeUp} ${styles.delay1}`}>
                first. Easy ones.
              </span>
            </h1>
          </main>
          <div className={`${styles.introBottom} ${styles.animPop} ${styles.delay2}`}>
            <button type="button" className={styles.pillCta} onClick={() => setStep("name")}>
              Let&apos;s go
            </button>
          </div>
        </>
      ) : null}

      {step === "name" ? (
        <>
          <main key="name" className={styles.centerStage}>
            <div className={`${styles.bubble} ${styles.animPop}`}>
              So, what should I call you?
            </div>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && firstName.trim().length >= 2) setStep("look");
              }}
              placeholder="Your first name"
              aria-label="Your first name"
              autoFocus
              className={`${styles.nameInput} ${styles.animFadeUp} ${styles.delay1}`}
            />
            <Link href="/login" className={`${styles.loginHint} ${styles.animFadeUp} ${styles.delay2}`}>
              Already have an account? Log in
            </Link>
          </main>
          <div className={`${styles.bottomRow} ${styles.animFadeUp} ${styles.delay2}`}>
            <button
              type="button"
              className={styles.continueBtn}
              disabled={firstName.trim().length < 2}
              onClick={() => setStep("look")}
            >
              Continue
            </button>
          </div>
        </>
      ) : null}

      {step === "look" ? (
        <>
          <main key="look" className={styles.centerStage}>
            <h1 className={`${styles.lookTitle} ${styles.animFadeUp}`}>Pick your profile look</h1>
            <p className={`${styles.lookSubtitle} ${styles.animFadeUp} ${styles.delay1}`}>
              Choose a Yuinx mascot and color for your profile picture.
            </p>
            <div className={styles.avatarGrid}>
              {AVATAR_LOOKS.map((look, idx) => {
                const isSelected = selectedLook === look.id;
                return (
                  <button
                    key={look.id}
                    type="button"
                    className={`${styles.avatarOption} ${styles.animPop}`}
                    style={{ animationDelay: `${120 + idx * 80}ms` }}
                    onClick={() => setSelectedLook(look.id)}
                    aria-pressed={isSelected}
                    aria-label={look.label}
                  >
                    <span className={`${styles.avatarRing} ${isSelected ? styles.avatarRingSelected : ""}`}>
                      <span className={styles.avatarCircle} style={{ background: look.bg }}>
                        <Image
                          src={look.src}
                          alt={look.label}
                          width={112}
                          height={112}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      </span>
                    </span>
                    <span className={`${styles.radioDot} ${isSelected ? styles.radioDotSelected : ""}`}>
                      {isSelected ? (
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
            <button type="button" className={`${styles.secondaryBtn} ${styles.animFadeUp} ${styles.delay3}`} onClick={cycleLook}>
              Personalize Yuinx
            </button>
          </main>
          <div className={`${styles.bottomRow} ${styles.animFadeUp} ${styles.delay4}`}>
            <button type="button" className={styles.continueBtn} onClick={() => setStep("streak")}>
              Continue
            </button>
          </div>
        </>
      ) : null}

      {step === "streak" ? (
        <>
          <main key="streak" className={styles.centerStage}>
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true" className={styles.flameAnimated}>
              <path
                d="M34 10c2 9-4 14-4 20 0 3.5 2.5 6 5.5 6 4 0 6.5-4.5 5-9.5 6.5 4.5 10.5 11.5 10.5 18.5C51 54.5 42.5 60 32 60s-19-5.5-19-15c0-9.5 6.5-17.5 13-22.5-1 5 2 8.5 5 8.5 2 0 3-1.5 3-3.5 0-4.5-3-10.5 0-17.5z"
                stroke="#ff784f"
                strokeWidth="3.5"
                strokeLinejoin="round"
                fill="rgba(255,120,79,0.2)"
              />
              <circle cx="22" cy="12" r="2" fill="#facc15" className={styles.sparkleAnimated} />
              <circle cx="43" cy="14" r="2" fill="#f472b6" className={styles.sparkleAnimated} style={{ animationDelay: "400ms" }} />
            </svg>
            <p className={`${styles.streakNumber} ${styles.animPop}`}>1</p>
            <p className={`${styles.streakLabel} ${styles.animFadeUp} ${styles.delay1}`}>Day Streak</p>
            <div className={styles.weekRow}>
              {WEEK_DAYS.map((day, idx) => {
                const active = idx === WEEK_DAYS.length - 1;
                return (
                  <div key={day} className={`${styles.dayCol} ${styles.animPop}`} style={{ animationDelay: `${140 + idx * 60}ms` }}>
                    <span className={styles.dayLabel}>{day}</span>
                    <span className={`${styles.dayCircle} ${active ? styles.dayCircleActive : ""}`}>
                      {active ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M5 13l4 4L19 7" />
                        </svg>
                      ) : null}
                    </span>
                  </div>
                );
              })}
            </div>
          </main>
          <div className={`${styles.bottomRow} ${styles.animFadeUp} ${styles.delay4}`}>
            <button type="button" className={styles.continueBtn} onClick={() => setStep("first_action")}>
              Continue
            </button>
          </div>
        </>
      ) : null}

      {step === "first_action" ? (
        <>
          <main key="first_action" className={styles.centerStage}>
            <div className={`${styles.bubble} ${styles.animPop}`}>What do you want to do first?</div>
            <div className={styles.actionList}>
              {FIRST_ACTIONS.map((action, idx) => {
                const isSelected = selectedAction === action.id;
                return (
                  <button
                    key={action.id}
                    type="button"
                    className={`${styles.actionCard} ${styles.animFadeUp} ${isSelected ? styles.actionCardSelected : ""}`}
                    style={{ animationDelay: `${90 + idx * 80}ms` }}
                    onClick={() => setSelectedAction(action.id)}
                    aria-pressed={isSelected}
                  >
                    <span className={styles.actionIconWrap}>
                      <ActionGlyph id={action.id} />
                    </span>
                    <div>
                      <p className={styles.actionTitle}>{action.title}</p>
                      <p className={styles.actionDesc}>{action.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </main>
          <div className={`${styles.bottomRow} ${styles.animFadeUp} ${styles.delay3}`}>
            <button type="button" className={styles.skipBtn} onClick={() => setStep("curiosity")}>
              Skip
            </button>
            <button type="button" className={styles.continueBtn} disabled={!selectedAction} onClick={() => setStep("curiosity")}>
              Continue
            </button>
          </div>
        </>
      ) : null}

      {step === "curiosity" ? (
        <>
          <main key="curiosity" className={styles.centerStage}>
            <div className={`${styles.bubble} ${styles.animPop}`}>What sparks your curiosity?</div>
            <p className={`${styles.lookSubtitle} ${styles.animFadeUp} ${styles.delay1}`}>
              Pick topics beyond school subjects so we can tailor your path.
            </p>
            <div className={`${styles.chipGrid} ${styles.animFadeUp} ${styles.delay2}`}>
              {Array.from(new Set([...CURIOSITY_TOPICS, ...interests])).map((topic) => {
                const active = interests.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    className={`${styles.chip} ${active ? styles.chipSelected : ""}`}
                    onClick={() => setInterests((prev) => toggleItem(prev, topic))}
                    aria-pressed={active}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
            <div className={`${styles.customRow} ${styles.animFadeUp} ${styles.delay3}`}>
              <input
                type="text"
                className={styles.fieldInput}
                placeholder="Add another curiosity topic..."
                value={customInterest}
                onChange={(e) => setCustomInterest(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && customInterest.trim()) {
                    const val = customInterest.trim();
                    setInterests((prev) => (prev.includes(val) ? prev : [...prev, val]));
                    setCustomInterest("");
                  }
                }}
              />
              <button
                type="button"
                className={styles.addBtn}
                onClick={() => {
                  const val = customInterest.trim();
                  if (!val) return;
                  setInterests((prev) => (prev.includes(val) ? prev : [...prev, val]));
                  setCustomInterest("");
                }}
              >
                Add
              </button>
            </div>
          </main>
          <div className={`${styles.bottomRow} ${styles.animFadeUp} ${styles.delay3}`}>
            <button
              type="button"
              className={styles.continueBtn}
              disabled={interests.length === 0}
              onClick={() => setStep("skills")}
            >
              Continue
            </button>
          </div>
        </>
      ) : null}

      {step === "skills" ? (
        <>
          <main key="skills" className={styles.centerStage}>
            <div className={`${styles.bubble} ${styles.animPop}`}>What skills do you already have?</div>
            <p className={`${styles.lookSubtitle} ${styles.animFadeUp} ${styles.delay1}`}>
              Select your current strengths and any vocational or trade skills.
            </p>
            <div className={`${styles.chipGrid} ${styles.animFadeUp} ${styles.delay2}`}>
              {Array.from(new Set([...SKILL_SUGGESTIONS, ...skills])).map((skill) => {
                const active = skills.includes(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    className={`${styles.chip} ${active ? styles.chipSelected : ""}`}
                    onClick={() => setSkills((prev) => toggleItem(prev, skill))}
                    aria-pressed={active}
                  >
                    {skill}
                  </button>
                );
              })}
            </div>
            <div className={`${styles.customRow} ${styles.animFadeUp} ${styles.delay3}`}>
              <input
                type="text"
                className={styles.fieldInput}
                placeholder="Add another skill..."
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
              />
              <button
                type="button"
                className={styles.addBtn}
                onClick={() => {
                  const val = customSkill.trim();
                  if (!val) return;
                  setSkills((prev) => (prev.includes(val) ? prev : [...prev, val]));
                  setCustomSkill("");
                }}
              >
                Add
              </button>
            </div>
            <div className={`${styles.customRow} ${styles.animFadeUp} ${styles.delay3}`}>
              <input
                type="text"
                className={styles.fieldInput}
                placeholder="Trade / vocational skills (optional, comma-separated)"
                value={tradeSkillsText}
                onChange={(e) => setTradeSkillsText(e.target.value)}
                aria-label="Trade or vocational skills"
              />
            </div>
          </main>
          <div className={`${styles.bottomRow} ${styles.animFadeUp} ${styles.delay3}`}>
            <button
              type="button"
              className={styles.continueBtn}
              disabled={skills.length === 0 && tradeSkillsText.trim().length === 0}
              onClick={() => setStep("languages")}
            >
              Continue
            </button>
          </div>
        </>
      ) : null}

      {step === "languages" ? (
        <>
          <main key="languages" className={styles.centerStage}>
            <div className={`${styles.bubble} ${styles.animPop}`}>Which languages do you know?</div>
            <p className={`${styles.lookSubtitle} ${styles.animFadeUp} ${styles.delay1}`}>
              Pick the languages you speak or are actively learning.
            </p>
            <div className={`${styles.chipGrid} ${styles.animFadeUp} ${styles.delay2}`}>
              {Array.from(new Set([...LANGUAGE_OPTIONS, ...languages])).map((lang) => {
                const active = languages.includes(lang);
                return (
                  <button
                    key={lang}
                    type="button"
                    className={`${styles.chip} ${active ? styles.chipSelected : ""}`}
                    onClick={() => setLanguages((prev) => toggleItem(prev, lang))}
                    aria-pressed={active}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
            <div className={`${styles.customRow} ${styles.animFadeUp} ${styles.delay3}`}>
              <input
                type="text"
                className={styles.fieldInput}
                placeholder="Add another language..."
                value={customLanguage}
                onChange={(e) => setCustomLanguage(e.target.value)}
              />
              <button
                type="button"
                className={styles.addBtn}
                onClick={() => {
                  const val = customLanguage.trim();
                  if (!val) return;
                  setLanguages((prev) => (prev.includes(val) ? prev : [...prev, val]));
                  setCustomLanguage("");
                }}
              >
                Add
              </button>
            </div>
          </main>
          <div className={`${styles.bottomRow} ${styles.animFadeUp} ${styles.delay3}`}>
            <button
              type="button"
              className={styles.continueBtn}
              disabled={languages.length === 0}
              onClick={() => setStep("availability")}
            >
              Continue
            </button>
          </div>
        </>
      ) : null}

      {step === "availability" ? (
        <>
          <main key="availability" className={styles.centerStage}>
            <div className={`${styles.bubble} ${styles.animPop}`}>What are you open to right now?</div>
            <div className={styles.actionList}>
              {AVAILABILITY_OPTIONS.map((opt, idx) => {
                const isSelected = availability === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`${styles.actionCard} ${styles.animFadeUp} ${
                      isSelected ? styles.actionCardSelected : ""
                    }`}
                    style={{ animationDelay: `${90 + idx * 70}ms` }}
                    onClick={() => setAvailability(opt.id)}
                    aria-pressed={isSelected}
                  >
                    <span
                      className={styles.actionIconWrap}
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 999,
                        background: opt.color,
                      }}
                    />
                    <div>
                      <p className={styles.actionTitle}>{opt.title}</p>
                      <p className={styles.actionDesc}>{opt.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </main>
          <div className={`${styles.bottomRow} ${styles.animFadeUp} ${styles.delay3}`}>
            <button
              type="button"
              className={styles.continueBtn}
              disabled={!availability}
              onClick={() => setStep("career")}
            >
              Continue
            </button>
          </div>
        </>
      ) : null}

      {step === "career" ? (
        <>
          <main key="career" className={styles.centerStage}>
            <div className={`${styles.bubble} ${styles.animPop}`}>Career snapshot (optional)</div>
            <p className={`${styles.lookSubtitle} ${styles.animFadeUp} ${styles.delay1}`}>
              Add your work or trade background if you&apos;re in a career or switching paths.
            </p>
            <div className={`${styles.chipGrid} ${styles.animFadeUp} ${styles.delay2}`}>
              {COLLAR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`${styles.chip} ${collarType === opt.id ? styles.chipSelected : ""}`}
                  onClick={() => setCollarType(opt.id)}
                  aria-pressed={collarType === opt.id}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className={`${styles.fieldGrid} ${styles.animFadeUp} ${styles.delay2}`}>
              <div>
                <label className={styles.fieldLabel} htmlFor="ob-job-title">Job title</label>
                <input id="ob-job-title" className={styles.fieldInput} value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="e.g. Software Engineer" />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="ob-company">Company</label>
                <input id="ob-company" className={styles.fieldInput} value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Paystack" />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="ob-industry">Industry</label>
                <input id="ob-industry" className={styles.fieldInput} value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g. Fintech" />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="ob-department">Department</label>
                <input id="ob-department" className={styles.fieldInput} value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Product" />
              </div>
              <div className={styles.fieldFull}>
                <label className={styles.fieldLabel} htmlFor="ob-years">Years of experience</label>
                <input id="ob-years" type="number" min={0} max={60} className={styles.fieldInput} value={yearsOfTradeExperience} onChange={(e) => setYearsOfTradeExperience(e.target.value)} placeholder="e.g. 2" />
              </div>
            </div>
          </main>
          <div className={`${styles.bottomRow} ${styles.animFadeUp} ${styles.delay3}`}>
            <button type="button" className={styles.skipBtn} onClick={enterProfileIntro}>
              Skip
            </button>
            <button type="button" className={styles.continueBtn} onClick={enterProfileIntro}>
              Continue
            </button>
          </div>
        </>
      ) : null}

      {step === "profile_intro" ? (
        <>
          <main key="profile_intro" className={styles.centerStage}>
            <div className={`${styles.bubble} ${styles.animPop}`}>Your profile intro</div>
            <p className={`${styles.lookSubtitle} ${styles.animFadeUp} ${styles.delay1}`}>
              We auto-filled your intro from your answers—tweak anything before finishing.
            </p>
            <div className={`${styles.fieldGrid} ${styles.animFadeUp} ${styles.delay2}`}>
              <div className={styles.fieldFull}>
                <label className={styles.fieldLabel} htmlFor="ob-headline">Headline</label>
                <input id="ob-headline" className={styles.fieldInput} value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. Aspiring AI Engineer" />
              </div>
              <div className={styles.fieldFull}>
                <label className={styles.fieldLabel} htmlFor="ob-bio">Bio</label>
                <textarea id="ob-bio" className={styles.fieldTextarea} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell learners a bit about what you're exploring" />
              </div>
              <div className={styles.fieldFull}>
                <label className={styles.fieldLabel} htmlFor="ob-location">Location</label>
                <input id="ob-location" className={styles.fieldInput} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Lagos, Nigeria" />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="ob-website">Website (optional)</label>
                <input id="ob-website" className={styles.fieldInput} value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." />
              </div>
              <div>
                <label className={styles.fieldLabel} htmlFor="ob-linkedin">LinkedIn (optional)</label>
                <input id="ob-linkedin" className={styles.fieldInput} value={linkedInUrl} onChange={(e) => setLinkedInUrl(e.target.value)} placeholder="https://linkedin.com/in/..." />
              </div>
            </div>
            {error ? (
              <p className={styles.errorText} role="alert">
                {error}
              </p>
            ) : null}
          </main>
          <div className={`${styles.bottomRow} ${styles.animFadeUp} ${styles.delay3}`}>
            <button
              type="button"
              className={styles.skipBtn}
              disabled={saving}
              onClick={() => finishOnboarding(true)}
            >
              Skip
            </button>
            <button
              type="button"
              className={styles.continueBtn}
              disabled={!headline.trim() || !location.trim() || saving}
              onClick={() => finishOnboarding(false)}
            >
              {saving ? "Saving…" : "Complete setup"}
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
