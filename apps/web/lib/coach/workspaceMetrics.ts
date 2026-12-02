import type { TutorConversation } from "../../types/tutor";

export type CoachWorkspaceMode =
  | "default"
  | "think"
  | "research"
  | "image"
  | "compare";

export type CoachDocKind =
  | "docx"
  | "xls"
  | "fig"
  | "sketch"
  | "pdf"
  | "generic";

export interface ConversationGroup {
  label: "TODAY" | "YESTERDAY" | "EARLIER";
  items: {
    conversation: TutorConversation;
    timeLabel: string;
  }[];
}

export function detectDocKind(
  fileName?: string | null,
  mimeType?: string | null,
): CoachDocKind {
  const lowerName = (fileName ?? "").trim().toLowerCase();
  const lowerMime = (mimeType ?? "").trim().toLowerCase();

  if (
    lowerName.endsWith(".docx") ||
    lowerName.endsWith(".doc") ||
    lowerMime.includes("wordprocessingml") ||
    lowerMime.includes("msword")
  ) {
    return "docx";
  }

  if (
    lowerName.endsWith(".xls") ||
    lowerName.endsWith(".xlsx") ||
    lowerName.endsWith(".csv") ||
    lowerMime.includes("spreadsheet") ||
    lowerMime.includes("excel")
  ) {
    return "xls";
  }

  if (lowerName.endsWith(".fig") || lowerMime.includes("figma")) {
    return "fig";
  }

  if (lowerName.endsWith(".sketch")) {
    return "sketch";
  }

  if (lowerName.endsWith(".pdf") || lowerMime === "application/pdf") {
    return "pdf";
  }

  return "generic";
}

function formatClock(date: Date): string {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const period = hours >= 12 ? "pm" : "am";
  const h12 = hours % 12 || 12;
  return `${h12}:${minutes} ${period}`;
}

export function groupConversationsByRecency(
  conversations: readonly TutorConversation[],
  now = new Date(),
): ConversationGroup[] {
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const startOfYesterday = startOfToday - 24 * 60 * 60 * 1000;

  const today: ConversationGroup["items"] = [];
  const yesterday: ConversationGroup["items"] = [];
  const earlier: ConversationGroup["items"] = [];

  const sorted = [...conversations].sort((a, b) => {
    const tA = new Date(a.updatedAt || a.createdAt).getTime() || 0;
    const tB = new Date(b.updatedAt || b.createdAt).getTime() || 0;
    return tB - tA;
  });

  for (const conversation of sorted) {
    const stamp = new Date(conversation.updatedAt || conversation.createdAt);
    const ms = stamp.getTime();
    if (!Number.isFinite(ms)) {
      earlier.push({ conversation, timeLabel: "Recent" });
      continue;
    }

    if (ms >= startOfToday) {
      today.push({ conversation, timeLabel: `Today, ${formatClock(stamp)}` });
    } else if (ms >= startOfYesterday) {
      yesterday.push({
        conversation,
        timeLabel: `Yesterday, ${formatClock(stamp)}`,
      });
    } else {
      const month = stamp.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      earlier.push({ conversation, timeLabel: `${month}, ${formatClock(stamp)}` });
    }
  }

  const groups: ConversationGroup[] = [];
  if (today.length > 0) groups.push({ label: "TODAY", items: today });
  if (yesterday.length > 0) groups.push({ label: "YESTERDAY", items: yesterday });
  if (earlier.length > 0) groups.push({ label: "EARLIER", items: earlier });
  return groups;
}

export interface DailyCreditsSummary {
  used: number;
  total: number;
  percent: number;
}

export function computeDailyLimits(
  todayActivityCount: number,
  todayConversationCount: number,
  isPro = false,
): DailyCreditsSummary {
  const total = isPro ? 500 : 100;
  const rawUsed =
    Math.max(0, Math.round(todayActivityCount)) +
    Math.max(0, Math.round(todayConversationCount)) * 4;
  const used = Math.min(total, rawUsed);
  const percent = Math.max(0, Math.min(100, Math.round((used / total) * 100)));
  return { used, total, percent };
}

export function applyCoachModeToPrompt(
  rawPrompt: string,
  mode: CoachWorkspaceMode,
): string {
  const trimmed = rawPrompt.trim();
  if (!trimmed) return "";
  switch (mode) {
    case "think":
      return `[Think step-by-step carefully and explain the reasoning clearly]\n${trimmed}`;
    case "research":
      return `[Deep research mode: break this down thoroughly with structured evidence and key sources]\n${trimmed}`;
    case "image":
      return `[Visual explanation / diagram design]\n${trimmed}`;
    case "compare":
      return `[Code & Concept Compare: compare approaches side-by-side with tradeoffs]\n${trimmed}`;
    default:
      return trimmed;
  }
}
