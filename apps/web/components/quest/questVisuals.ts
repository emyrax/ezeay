import type { CSSProperties } from "react";
import type { ThemeColors } from "../../constants/themes";

/** Soft layered elevation that gives quest surfaces depth in both themes. */
export function cardDepth(theme: ThemeColors): CSSProperties {
  return {
    boxShadow: `0 18px 42px -26px ${theme.shadow}66, 0 6px 16px -12px rgba(2,8,20,0.3), inset 0 1px 0 rgba(255,255,255,0.08)`,
  };
}

/** Subtle glassy gradient layered over the surface color. */
export function glassSurface(theme: ThemeColors): CSSProperties {
  return {
    background: theme.surface,
    backgroundImage: `radial-gradient(130% 120% at 0% 0%, ${theme.primary}14 0%, transparent 55%), linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0))`,
  };
}

/** A raised 3D tile used behind glyphs. */
export function iconTile3D(
  from: string,
  to: string,
  size = 40,
  radius = 12,
): CSSProperties {
  return {
    width: size,
    height: size,
    borderRadius: radius,
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: `linear-gradient(145deg, ${from}, ${to})`,
    boxShadow: `0 8px 18px ${to}55, inset 0 1px 0 rgba(255,255,255,0.5), inset 0 -6px 12px rgba(0,0,0,0.18)`,
  };
}

/** Recessed track treatment shared by progress bars. */
export function insetTrack(): CSSProperties {
  return {
    boxShadow:
      "inset 0 1px 2px rgba(0,0,0,0.28), inset 0 -1px 0 rgba(255,255,255,0.08)",
  };
}
