export type VoiceInputMode = "quest_prompt" | "quiz_answer";

export interface VoiceInputResult {
  rawTranscript: string;
  refinedText: string;
}

/**
 * Fills an empty input or appends polished spoken text to existing input text
 * without leaving double or missing spaces.
 */
export function mergeVoiceTranscript(
  existing: string,
  transcript: string,
): string {
  const next = transcript.trim();
  if (!next) return existing;
  if (!existing.trim()) return next;
  if (/\s$/.test(existing)) return `${existing}${next}`;
  return `${existing} ${next}`;
}
