import { readJSON, writeJSON } from "../storage";

export const SESSION_GUARD_PREFIX = "yuinx_session";

export function sessionGuardKey(uid: string, todayKey: string): string {
  return `${SESSION_GUARD_PREFIX}_${uid}_${todayKey}`;
}

export interface SessionDecisionInput {
  uid: string | null | undefined;
  todayKey: string;
  days: readonly { date: string; count: number }[];
  alreadyClaimed: boolean;
  inFlight: boolean;
}

export type SessionDecision = "skip" | "record";

/**
 * A free daily session is recorded at most once per UTC day per user.
 * Skips when there is no user, a record is already in flight/claimed, or
 * today already has activity from any source.
 */
export function shouldRecordTodaySession({
  uid,
  todayKey,
  days,
  alreadyClaimed,
  inFlight,
}: SessionDecisionInput): SessionDecision {
  if (!uid || !todayKey) return "skip";
  if (inFlight || alreadyClaimed) return "skip";
  if (days.some((d) => d.date === todayKey && d.count > 0)) return "skip";
  return "record";
}

export function hasSessionGuard(uid: string, todayKey: string): boolean {
  return readJSON(sessionGuardKey(uid, todayKey)) !== null;
}

export function writeSessionGuard(uid: string, todayKey: string): void {
  writeJSON(sessionGuardKey(uid, todayKey), {
    uid,
    date: todayKey,
    at: new Date().toISOString(),
  });
}
