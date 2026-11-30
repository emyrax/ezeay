import { DAILY_ACTIVITY_GOAL, toDateKeyUTC } from "@yuinx/core";
import type { DayActivity } from "../../data/stats";

const DAY_MS = 24 * 60 * 60 * 1000;

function hash(input: string): number {
  let value = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    value ^= input.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

export function hasRealActivity(days: DayActivity[]): boolean {
  return days.some((day) => Number.isFinite(day.count) && day.count > 0);
}

/**
 * Builds a deterministic sample history so onboarding can preview the activity
 * map before the learner has any real sessions. The same seed always produces
 * the same map, and the last few days always carry activity so the energy gauge
 * and streak have something honest to preview.
 */
export function buildPreviewActivity(
  seed: string,
  today: Date = new Date(),
  spanDays = 84,
): DayActivity[] {
  const safeSeed = seed.trim() || "guest";
  const safeSpan = Math.max(1, Math.min(730, Math.floor(spanDays)));
  const base = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  );
  const days: DayActivity[] = [];

  for (let offset = safeSpan - 1; offset >= 0; offset -= 1) {
    const date = new Date(base - offset * DAY_MS);
    const key = toDateKeyUTC(date);
    const weekday = date.getUTCDay();
    const roll = hash(`${safeSeed}|${key}`) % 100;

    let count: number;
    if (roll < 20) {
      count = 0;
    } else if (roll < 50) {
      count = 1 + (hash(`${safeSeed}|${key}|s`) % 3);
    } else if (roll < 78) {
      count = 4 + (hash(`${safeSeed}|${key}|m`) % 4);
    } else {
      count = Math.min(
        DAILY_ACTIVITY_GOAL,
        8 + (hash(`${safeSeed}|${key}|l`) % 5),
      );
    }

    if (weekday === 0 || weekday === 6) {
      count = Math.max(0, count - 3);
    }

    days.push({ date: key, count });
  }

  const streak = 5;
  for (let offset = 0; offset < streak; offset += 1) {
    const key = toDateKeyUTC(new Date(base - offset * DAY_MS));
    const entry = days.find((day) => day.date === key);
    if (!entry) continue;
    const boost =
      4 + (hash(`${safeSeed}|streak|${offset}`) % (DAILY_ACTIVITY_GOAL - 3));
    entry.count = Math.max(
      entry.count,
      Math.min(DAILY_ACTIVITY_GOAL, boost),
    );
  }

  return days;
}
