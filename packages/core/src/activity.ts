import {
  DAILY_ACTIVITY_GOAL,
  type DayActivityLike,
} from "./stats";

export const MONTH_LABELS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

/** Monday-first weekday labels used by the calendar grids. */
export const WEEKDAY_LABELS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

export interface MonthCell {
  /** UTC date key, `YYYY-MM-DD`. */
  key: string;
  /** Day of the month (1-31). */
  day: number;
  count: number;
  inMonth: boolean;
  isToday: boolean;
  isFuture: boolean;
}

export interface MonthGrid {
  year: number;
  /** Zero-based month index (0 = January). */
  month: number;
  label: string;
  /** Seven-column rows, Monday-first. */
  weeks: MonthCell[][];
  total: number;
  activeDays: number;
}

export interface YearMonth {
  year: number;
  month: number;
  label: string;
  shortLabel: string;
  total: number;
  activeDays: number;
  grid: MonthGrid;
}

export interface DayDetail {
  key: string;
  count: number;
  goal: number;
  energyPercent: number;
  weekTotal: number;
}

export interface CheckInRewardPreview {
  xp: number;
  coins: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function utcDate(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month, day));
}

/** Formats a date as the UTC calendar key used by the stats API. */
export function toDateKeyUTC(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Parses a `YYYY-MM-DD` key into a UTC midnight date. */
export function parseDateKeyUTC(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(Date.UTC(year, (month ?? 1) - 1, day ?? 1));
}

export function getMonthLabel(year: number, month: number): string {
  return `${MONTH_LABELS[((month % 12) + 12) % 12]} ${year}`;
}

export function getMonthShortLabel(month: number): string {
  return MONTH_LABELS[((month % 12) + 12) % 12].slice(0, 3);
}

export function shiftMonth(
  year: number,
  month: number,
  delta: number,
): { year: number; month: number } {
  const index = year * 12 + month + delta;
  return { year: Math.floor(index / 12), month: ((index % 12) + 12) % 12 };
}

function countsByDate(days: DayActivityLike[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const day of days) {
    if (!day || typeof day.date !== "string") continue;
    const count = Number.isFinite(day.count) ? day.count : 0;
    map.set(day.date, count);
  }
  return map;
}

/** Ratio-based activity tier: 0 = none, 4 = daily goal reached. */
export function getActivityLevel(count: number, goal = DAILY_ACTIVITY_GOAL): 0 | 1 | 2 | 3 | 4 {
  if (!Number.isFinite(count) || count <= 0) return 0;
  if (!Number.isFinite(goal) || goal <= 0) return 0;
  const ratio = count / goal;
  if (ratio >= 1) return 4;
  if (ratio >= 0.66) return 3;
  if (ratio >= 0.33) return 2;
  return 1;
}

/**
 * Builds a Monday-first calendar month keyed in UTC so it aligns with the
 * `YYYY-MM-DD` values stored by the activity API.
 */
export function buildMonthGrid(
  year: number,
  month: number,
  days: DayActivityLike[],
  today: Date = new Date(),
): MonthGrid {
  const counts = countsByDate(days);
  const todayKey = toDateKeyUTC(today);

  const first = utcDate(year, month, 1);
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const mondayOffset = (first.getUTCDay() + 6) % 7;
  const gridStart = utcDate(year, month, 1 - mondayOffset);
  const rows = Math.ceil((mondayOffset + daysInMonth) / 7);

  const weeks: MonthCell[][] = [];
  let total = 0;
  let activeDays = 0;

  for (let row = 0; row < rows; row += 1) {
    const week: MonthCell[] = [];
    for (let column = 0; column < 7; column += 1) {
      const date = new Date(
        gridStart.getTime() + (row * 7 + column) * DAY_MS,
      );
      const key = toDateKeyUTC(date);
      const inMonth = date.getUTCMonth() === month;
      const count = inMonth ? counts.get(key) ?? 0 : 0;

      if (inMonth) {
        total += count;
        if (count > 0) activeDays += 1;
      }

      week.push({
        key,
        day: date.getUTCDate(),
        count,
        inMonth,
        isToday: key === todayKey,
        isFuture: key > todayKey,
      });
    }
    weeks.push(week);
  }

  return {
    year,
    month,
    label: getMonthLabel(year, month),
    weeks,
    total,
    activeDays,
  };
}

/** Builds all twelve months for a year, reusing the month grid. */
export function buildYearActivity(
  year: number,
  days: DayActivityLike[],
  today: Date = new Date(),
): YearMonth[] {
  return MONTH_LABELS.map((label, month) => {
    const grid = buildMonthGrid(year, month, days, today);
    return {
      year,
      month,
      label,
      shortLabel: getMonthShortLabel(month),
      total: grid.total,
      activeDays: grid.activeDays,
      grid,
    };
  });
}

/** Sums activity for the Monday-Sunday week that contains `key`. */
export function getWeekTotal(days: DayActivityLike[], key: string): number {
  const date = parseDateKeyUTC(key);
  const mondayOffset = (date.getUTCDay() + 6) % 7;
  const start = new Date(date.getTime() - mondayOffset * DAY_MS);
  const counts = countsByDate(days);

  let total = 0;
  for (let index = 0; index < 7; index += 1) {
    const dayKey = toDateKeyUTC(new Date(start.getTime() + index * DAY_MS));
    total += counts.get(dayKey) ?? 0;
  }
  return total;
}

export function getDayDetail(
  key: string,
  days: DayActivityLike[],
  goal = DAILY_ACTIVITY_GOAL,
): DayDetail {
  const count = countsByDate(days).get(key) ?? 0;
  const safeGoal = Number.isFinite(goal) && goal > 0 ? goal : DAILY_ACTIVITY_GOAL;
  const energyPercent =
    count > 0 ? Math.round(Math.min(count / safeGoal, 1) * 100) : 0;

  return {
    key,
    count,
    goal: safeGoal,
    energyPercent,
    weekTotal: getWeekTotal(days, key),
  };
}

/** `Thursday, November 12, 2026` — locale-stable for SSR/hydration. */
export function formatDateKeyLabel(key: string): string {
  return parseDateKeyUTC(key).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function getCheckInRewardPreview(
  streak: number,
): CheckInRewardPreview {
  const nextStreak = Math.max(0, Math.floor(streak)) + 1;
  if (nextStreak <= 3) return { xp: 10, coins: 5 };
  if (nextStreak <= 7) return { xp: 25, coins: 10 };
  if (nextStreak <= 14) return { xp: 50, coins: 20 };
  return { xp: 100, coins: 50 };
}
