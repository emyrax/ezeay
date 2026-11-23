export const colors = {
  bg: "#070A10",
  bgSoft: "#0A101C",
  panel: "#0E1524",
  panelAlt: "#121B2C",
  panelRaised: "#162238",
  border: "rgba(255,255,255,0.10)",
  borderStrong: "rgba(255,255,255,0.18)",
  text: "#F8FAFC",
  textMuted: "#A7B4C7",
  textSubtle: "#64748B",
  blue: "#2F7CFF",
  blueSoft: "#7FB0FF",
  violet: "#7C6CFF",
  green: "#38D996",
  amber: "#FFB84D",
  pink: "#E879C0",
  danger: "#FF5C5C",
  white: "#FFFFFF",
} as const;

export const radii = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
  pill: 999,
} as const;

export const NAV = [
  { label: "Features", href: "features" },
  { label: "How it works", href: "how-it-works" },
  { label: "Across Africa", href: "africa" },
  { label: "FAQ", href: "faq" },
] as const;

export const FEATURES = [
  {
    icon: "compass-outline",
    title: "A path built around you",
    description:
      "Tell Yuinx what you study, where you learn, and what you want next. Your quests follow your answers.",
    accent: "blue",
  },
  {
    icon: "trophy-outline",
    title: "Progress that feels good",
    description:
      "Levels, XP, streaks, coins, and a trophy cabinet turn small consistent sessions into visible momentum.",
    accent: "amber",
  },
  {
    icon: "robot-outline",
    title: "An AI study partner",
    description:
      "Generate courses, quizzes, flashcards, and study notes. Ask follow-up questions when something does not click.",
    accent: "violet",
  },
  {
    icon: "wifi-off",
    title: "Keep learning offline",
    description:
      "Download an on-device model and keep notes, study chat, quizzes, and review available without a connection.",
    accent: "green",
  },
  {
    icon: "school-outline",
    title: "Made for your stage",
    description:
      "Middle school, high school, university, vocational training, or self-taught — the path meets you where you are.",
    accent: "pink",
  },
  {
    icon: "chart-timeline-variant",
    title: "See what is working",
    description:
      "Track courses completed, study time, streaks, and subject focus so your effort turns into a clear picture.",
    accent: "blue",
  },
] as const;

export const STEPS = [
  {
    number: "01",
    title: "Tell us how you learn",
    description:
      "Pick your country, learning stage, subjects, and goals. It takes a few minutes and you can change it later.",
  },
  {
    number: "02",
    title: "Get your first path",
    description:
      "Yuinx shapes a starting set of quests around your curiosity — not a generic feed or a random course list.",
  },
  {
    number: "03",
    title: "Show up and level up",
    description:
      "Finish a lesson, keep a streak, earn a trophy, and watch your camp fill with proof of progress.",
  },
] as const;

export const FAQS = [
  {
    question: "Is Yuinx free to start?",
    answer:
      "Yes. You can create an account and start learning without a paid plan. Some AI features and offline models may have usage limits.",
  },
  {
    question: "Which countries does Yuinx support?",
    answer:
      "Onboarding currently lists all 54 African countries, each with its flag. We use your country to make examples and recommendations feel more relevant.",
  },
  {
    question: "Do I need a fast connection?",
    answer:
      "Not always. Core study tools work online, and supported devices can download an on-device model for notes, study chat, quizzes, flashcards, and review offline.",
  },
  {
    question: "What if I am not in school?",
    answer:
      "Choose Self-taught on the learning stage question. Yuinx is built for independent learners as well as students in school, university, or vocational training.",
  },
  {
    question: "Can I change my answers later?",
    answer:
      "Yes. Your country, learning stage, school, year, subjects, and goals are editable from your profile.",
  },
] as const;

export const SUBJECT_CHIPS = [
  "Mathematics",
  "Biology",
  "Computer Science",
  "Economics",
  "History",
  "Physics",
  "Art & Design",
  "Languages",
  "AI & Data",
  "Business",
  "Engineering",
  "Psychology",
] as const;

export const METRICS = [
  { value: "54", label: "African countries" },
  { value: "24", label: "subjects to explore" },
  { value: "50", label: "levels to climb" },
  { value: "12", label: "trophies to unlock" },
] as const;

export const ACCENTS: Record<string, string> = {
  blue: colors.blue,
  violet: colors.violet,
  green: colors.green,
  amber: colors.amber,
  pink: colors.pink,
};

type Country = { code: string; name: string };

const COUNTRY_LIST: Country[] = [
  { code: "dz", name: "Algeria" },
  { code: "ao", name: "Angola" },
  { code: "bj", name: "Benin" },
  { code: "bw", name: "Botswana" },
  { code: "bf", name: "Burkina Faso" },
  { code: "bi", name: "Burundi" },
  { code: "cv", name: "Cabo Verde" },
  { code: "cm", name: "Cameroon" },
  { code: "cf", name: "Central African Republic" },
  { code: "td", name: "Chad" },
  { code: "km", name: "Comoros" },
  { code: "cg", name: "Congo" },
  { code: "cd", name: "DR Congo" },
  { code: "ci", name: "Côte d'Ivoire" },
  { code: "dj", name: "Djibouti" },
  { code: "eg", name: "Egypt" },
  { code: "gq", name: "Equatorial Guinea" },
  { code: "er", name: "Eritrea" },
  { code: "sz", name: "Eswatini" },
  { code: "et", name: "Ethiopia" },
  { code: "ga", name: "Gabon" },
  { code: "gm", name: "Gambia" },
  { code: "gh", name: "Ghana" },
  { code: "gn", name: "Guinea" },
  { code: "gw", name: "Guinea-Bissau" },
  { code: "ke", name: "Kenya" },
  { code: "ls", name: "Lesotho" },
  { code: "lr", name: "Liberia" },
  { code: "ly", name: "Libya" },
  { code: "mg", name: "Madagascar" },
  { code: "mw", name: "Malawi" },
  { code: "ml", name: "Mali" },
  { code: "mr", name: "Mauritania" },
  { code: "mu", name: "Mauritius" },
  { code: "ma", name: "Morocco" },
  { code: "mz", name: "Mozambique" },
  { code: "na", name: "Namibia" },
  { code: "ne", name: "Niger" },
  { code: "ng", name: "Nigeria" },
  { code: "rw", name: "Rwanda" },
  { code: "st", name: "São Tomé and Príncipe" },
  { code: "sn", name: "Senegal" },
  { code: "sc", name: "Seychelles" },
  { code: "sl", name: "Sierra Leone" },
  { code: "so", name: "Somalia" },
  { code: "za", name: "South Africa" },
  { code: "ss", name: "South Sudan" },
  { code: "sd", name: "Sudan" },
  { code: "tz", name: "Tanzania" },
  { code: "tg", name: "Togo" },
  { code: "tn", name: "Tunisia" },
  { code: "ug", name: "Uganda" },
  { code: "zm", name: "Zambia" },
  { code: "zw", name: "Zimbabwe" },
];

export const AFRICAN_COUNTRIES = COUNTRY_LIST.map((country) => ({
  ...country,
  flagUrl: `https://flagcdn.com/w80/${country.code}.png`,
}));