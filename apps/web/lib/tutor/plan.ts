import type { TutorPlan, TutorPlanSlot } from "../../types/tutor";

export interface PlanSummary {
  sessions: number;
  totalMinutes: number;
  subjects: string[];
  firstDate: string | null;
  lastDate: string | null;
}

export interface PlanWeek {
  key: string;
  label: string;
  slots: TutorPlanSlot[];
}

export function planSlotKey(slot: TutorPlanSlot): string {
  return `${slot.date}|${slot.title}`;
}

export function planTaskTitle(slot: TutorPlanSlot): string {
  return `${slot.title} (${slot.minutes} min)`;
}

export function planSummary(plan: TutorPlan): PlanSummary {
  const subjects = [...new Set(plan.slots.map((slot) => slot.subject || "Study"))];
  return {
    sessions: plan.slots.length,
    totalMinutes: plan.slots.reduce((sum, slot) => sum + slot.minutes, 0),
    subjects,
    firstDate: plan.slots[0]?.date ?? null,
    lastDate: plan.slots[plan.slots.length - 1]?.date ?? null,
  };
}

function startOfWeek(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  const day = parsed.getUTCDay();
  const offset = day === 0 ? 6 : day - 1;
  parsed.setUTCDate(parsed.getUTCDate() - offset);
  return parsed.toISOString().slice(0, 10);
}

function shortDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-NG", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function groupPlanByWeek(plan: TutorPlan): PlanWeek[] {
  const weeks = new Map<string, TutorPlanSlot[]>();
  for (const slot of plan.slots) {
    const key = startOfWeek(slot.date);
    const existing = weeks.get(key);
    if (existing) existing.push(slot);
    else weeks.set(key, [slot]);
  }

  return [...weeks.entries()].map(([key, slots]) => {
    const end = new Date(`${key}T00:00:00Z`);
    end.setUTCDate(end.getUTCDate() + 6);
    return {
      key,
      label: `${shortDate(key)} - ${shortDate(end.toISOString().slice(0, 10))}`,
      slots,
    };
  });
}

function icsDate(date: string, time: string): string {
  const [hours = "18", minutes = "00"] = time.split(":");
  return `${date.replace(/-/g, "")}T${hours.padStart(2, "0")}${minutes.padStart(2, "0")}00`;
}

function icsEscape(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

export function planToIcs(plan: TutorPlan, startTime = "18:00"): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Yuinx//Tutor Plan//EN",
    "CALSCALE:GREGORIAN",
    `X-WR-CALNAME:${icsEscape(`Yuinx ${plan.examType || "study"} plan`)}`,
  ];

  for (const slot of plan.slots) {
    lines.push(
      "BEGIN:VEVENT",
      `UID:${slot.date}-${icsEscape(slot.title).replace(/\s+/g, "-")}@yuinx`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsDate(slot.date, startTime)}`,
      `DURATION:PT${Math.max(5, slot.minutes)}M`,
      `SUMMARY:${icsEscape(planTaskTitle(slot))}`,
      `DESCRIPTION:${icsEscape(
        `${slot.subject ?? "Study"} session for ${plan.examType || "your exam"}`,
      )}`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
