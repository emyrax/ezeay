import type { ResolvedTheme } from "../theme";

export const COACH_NAME = "Yui";
export const COACH_GREETING_LEAD = "Yui is here";
export const COACH_GREETING_QUESTION = "What are we learning today?";
export const COACH_INPUT_PLACEHOLDER = "Ask Yui anything...";
export const COACH_HISTORY_TITLE = "History";
export const COACH_NEW_CHAT_LABEL = "New chat";

export const COACH_LAYOUT = {
  historyWidth: 240,
  historyDrawerWidth: 304,
  historyBreakpoint: 1180,
  composerMaxWidth: 680,
  topicsMaxWidth: 960,
  contentMaxWidth: 880,
  topBarHeight: 64,
} as const;

export interface CoachPalette {
  canvas: string;
  surface: string;
  surfaceAlt: string;
  surfaceHover: string;
  border: string;
  borderStrong: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentSoft: string;
  pillBg: string;
  pillText: string;
  sendBg: string;
  sendIcon: string;
  userBubble: string;
  userText: string;
  aiBubble: string;
  aiText: string;
  gradientStart: string;
  gradientMid: string;
  gradientEnd: string;
  glow: string;
  haloBg: string;
  haloBorder: string;
  shadow: string;
  dangerBg: string;
  dangerText: string;
  overlay: string;
}

export const coachDark: CoachPalette = {
  canvas: "#1E1E1E",
  surface: "#242424",
  surfaceAlt: "#2A2A2A",
  surfaceHover: "#2E2E2E",
  border: "#333333",
  borderStrong: "#404040",
  text: "#F5F5F5",
  textSecondary: "#A3A3A3",
  textMuted: "#737373",
  accent: "#B4A0F8",
  accentSoft: "rgba(180, 160, 248, 0.14)",
  pillBg: "#B4A0F8",
  pillText: "#1A1A1A",
  sendBg: "#F98B45",
  sendIcon: "#FFFFFF",
  userBubble: "#2C2C2C",
  userText: "#F5F5F5",
  aiBubble: "#242424",
  aiText: "#F5F5F5",
  gradientStart: "#9D7BFF",
  gradientMid: "#D98A9C",
  gradientEnd: "#FB923C",
  glow: "rgba(180, 160, 248, 0.22)",
  haloBg: "#1A1A1A",
  haloBorder: "rgba(180, 160, 248, 0.40)",
  shadow: "rgba(0, 0, 0, 0.35)",
  dangerBg: "#3A2A12",
  dangerText: "#FBBF24",
  overlay: "rgba(0, 0, 0, 0.55)",
};

export const coachLight: CoachPalette = {
  canvas: "#F5F7FB",
  surface: "#FFFFFF",
  surfaceAlt: "#EEF2F9",
  surfaceHover: "#F1F4FA",
  border: "#E3E8F1",
  borderStrong: "#D5DDEA",
  text: "#0F172A",
  textSecondary: "#475569",
  textMuted: "#64748B",
  accent: "#7C3AED",
  accentSoft: "#EDE9FE",
  pillBg: "#B4A0F8",
  pillText: "#1A1A1A",
  sendBg: "#F98B45",
  sendIcon: "#FFFFFF",
  userBubble: "#EDE9FE",
  userText: "#1F2937",
  aiBubble: "#FFFFFF",
  aiText: "#0F172A",
  gradientStart: "#9D7BFF",
  gradientMid: "#D98A9C",
  gradientEnd: "#FB923C",
  glow: "rgba(157, 123, 255, 0.18)",
  haloBg: "#FFFFFF",
  haloBorder: "rgba(157, 123, 255, 0.35)",
  shadow: "rgba(15, 23, 42, 0.10)",
  dangerBg: "#FEF3C7",
  dangerText: "#92400E",
  overlay: "rgba(15, 23, 42, 0.35)",
};

export function coachPaletteFor(resolved: ResolvedTheme): CoachPalette {
  return resolved === "light" ? coachLight : coachDark;
}

export type CoachIconKey =
  | "notebook"
  | "sparkles"
  | "lightbulb"
  | "target"
  | "book"
  | "layers"
  | "pencil"
  | "heart"
  | "briefcase"
  | "bolt";

export interface CoachQuickAction {
  id: string;
  label: string;
  prompt: string;
  icon: CoachIconKey;
}

export const COACH_QUICK_ACTIONS: readonly CoachQuickAction[] = [
  {
    id: "homework",
    label: "Homework review",
    prompt: "Help me review my homework. I'll share what I'm working on.",
    icon: "notebook",
  },
  {
    id: "class",
    label: "Prepare for next class",
    prompt: "Help me prepare for my next class so I walk in confident.",
    icon: "sparkles",
  },
] as const;

export interface CoachTopic {
  id: string;
  title: string;
  description: string;
  prompt: string;
  icon: CoachIconKey;
  color: string;
  tint: string;
}

export const COACH_TOPICS: readonly CoachTopic[] = [
  {
    id: "study-skills",
    title: "Study Skills",
    description: "Learn how you learn best.",
    prompt: "Help me build better study habits.",
    icon: "lightbulb",
    color: "#8B7EF8",
    tint: "rgba(139, 126, 248, 0.14)",
  },
  {
    id: "exam-prep",
    title: "Exam Prep",
    description: "Turn pressure into a plan.",
    prompt: "Help me prepare for an upcoming exam.",
    icon: "target",
    color: "#E879A6",
    tint: "rgba(232, 121, 166, 0.14)",
  },
  {
    id: "science",
    title: "Science",
    description: "Make the invisible click.",
    prompt: "Explain a science concept I'm stuck on.",
    icon: "layers",
    color: "#5BA7F7",
    tint: "rgba(91, 167, 247, 0.14)",
  },
  {
    id: "math",
    title: "Math",
    description: "Break problems into steps.",
    prompt: "Walk me through a math problem step by step.",
    icon: "book",
    color: "#F0A35E",
    tint: "rgba(240, 163, 94, 0.16)",
  },
  {
    id: "writing",
    title: "Writing",
    description: "Find your clearest voice.",
    prompt: "Help me improve my writing.",
    icon: "pencil",
    color: "#7BC7A3",
    tint: "rgba(123, 199, 163, 0.16)",
  },
  {
    id: "wellness",
    title: "Wellness",
    description: "Focus without burning out.",
    prompt: "Help me balance focus and wellbeing.",
    icon: "heart",
    color: "#F08A8A",
    tint: "rgba(240, 138, 138, 0.16)",
  },
  {
    id: "career",
    title: "Career",
    description: "Connect interests to paths.",
    prompt: "Help me explore career directions.",
    icon: "briefcase",
    color: "#B9A0F2",
    tint: "rgba(185, 160, 242, 0.16)",
  },
  {
    id: "coding",
    title: "Coding",
    description: "Build something real.",
    prompt: "Help me learn to code.",
    icon: "bolt",
    color: "#7ED0D8",
    tint: "rgba(126, 208, 216, 0.16)",
  },
] as const;
