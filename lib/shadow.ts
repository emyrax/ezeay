import type { CSSProperties } from "react";
import { withAlpha } from "./color";

export function createShadow(
  color: string,
  offsetX: number,
  offsetY: number,
  radius: number,
  opacity: number,
): CSSProperties {
  return {
    boxShadow: `${offsetX}px ${offsetY}px ${radius}px ${withAlpha(color, opacity)}`,
  };
}

export function createTextShadow(
  color: string,
  offsetX: number,
  offsetY: number,
  radius: number,
): CSSProperties {
  return { textShadow: `${offsetX}px ${offsetY}px ${radius}px ${color}` };
}
