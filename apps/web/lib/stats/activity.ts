import { DAILY_ACTIVITY_GOAL } from "../../data/stats";

export interface DayActivityLike {
  date: string;
  count: number;
}

export interface WeekActivityDay {
  key: string;
  label: string;
  count: number;
}

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function getDailyEnergyScore(
  days: DayActivityLike[],
  goal = DAILY_ACTIVITY_GOAL,
  today = new Date(),
): number {
  if (!Number.isFinite(goal) || goal <= 0) return 0;
  const count = days.find((day) => day.date === dateKey(today))?.count ?? 0;
  if (!Number.isFinite(count) || count <= 0) return 0;
  return Math.round(Math.min(count / goal, 1) * 100);
}

export function getCurrentStreak(
  days: DayActivityLike[],
  today = new Date(),
): number {
  const active = new Set(
    days.filter((day) => day.count > 0).map((day) => day.date),
  );
  const cursor = new Date(today);
  let streak = 0;

  for (let index = 0; index < 366; index += 1) {
    if (!active.has(dateKey(cursor))) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function getWeekActivity(
  days: DayActivityLike[],
  today = new Date(),
): WeekActivityDay[] {
  const byDate = new Map(days.map((day) => [day.date, day.count]));
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    const key = dateKey(date);
    return {
      key,
      label: date.toLocaleDateString(undefined, { weekday: "narrow" }),
      count: byDate.get(key) ?? 0,
    };
  });
}
