"use client";

import type { CSSProperties } from "react";

interface RewardBurstProps {
  active: boolean;
  color?: string;
  count?: number;
  className?: string;
}

/**
 * Decorative confetti used when a quest step lands. CSS owns the motion, so
 * reduced-motion users simply see nothing.
 */
export default function RewardBurst({
  active,
  color = "#38BDF8",
  count = 10,
  className,
}: RewardBurstProps) {
  if (!active) return null;

  return (
    <div className={className} aria-hidden style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, index) => {
        const angle = (360 / count) * index;
        const distance = 26 + (index % 4) * 7;
        return (
          <span
            key={index}
            className="ob-burst-particle"
            style={
              {
                background: index % 3 === 0 ? "#FDE68A" : color,
                "--ob-burst-angle": `${angle}deg`,
                "--ob-burst-distance": `${distance}px`,
                animationDelay: `${(index % 5) * 24}ms`,
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
