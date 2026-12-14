export type MascotSourceDecision = "animated" | "poster";

export interface MascotSourceContext {
  inView: boolean;
  reducedMotion: boolean;
  saveData: boolean;
  effectiveType?: string | null;
  animationFailed: boolean;
}

const SLOW_CONNECTIONS = new Set(["slow-2g", "2g", "3g"]);

export function isSlowConnection(
  effectiveType?: string | null,
): boolean {
  if (!effectiveType) return false;
  return SLOW_CONNECTIONS.has(effectiveType);
}

/**
 * Web onboarding never jumps straight to motion: the poster renders first and
 * the compact animation only swaps in when the mascot is visible, motion is
 * welcome, and the connection can afford it.
 */
export function pickMascotSrc(
  context: MascotSourceContext,
): MascotSourceDecision {
  if (!context.inView) return "poster";
  if (context.reducedMotion) return "poster";
  if (context.saveData) return "poster";
  if (context.animationFailed) return "poster";
  if (isSlowConnection(context.effectiveType)) return "poster";
  return "animated";
}
