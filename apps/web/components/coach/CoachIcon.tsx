"use client";

import type { CoachIconKey } from "@yuinx/core";
import NavIcon, { type NavIconName } from "../app/NavIcon";

const ICONS: Record<CoachIconKey, NavIconName> = {
  notebook: "notebook",
  sparkles: "sparkles",
  lightbulb: "lightbulb",
  target: "target",
  book: "book",
  layers: "layers",
  pencil: "pencil",
  heart: "heart",
  briefcase: "briefcase",
  bolt: "bolt",
};

export default function CoachIcon({
  name,
  size = 18,
  color,
}: {
  name: CoachIconKey;
  size?: number;
  color?: string;
}) {
  return <NavIcon name={ICONS[name]} size={size} color={color} />;
}
