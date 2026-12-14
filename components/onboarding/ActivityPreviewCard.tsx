"use client";

import ContributionGraph from "../camp/ContributionGraph";
import { useCampPreview } from "../../hooks/useCampPreview";
import { ONBOARDING_COLORS, onboardingTheme } from "./theme";

interface ActivityPreviewCardProps {
  className?: string;
}

export default function ActivityPreviewCard({
  className,
}: ActivityPreviewCardProps) {
  const preview = useCampPreview();

  return (
    <section className={className}>
     zzz
      <p
        style={{
          margin: "10px 4px 0",
          fontSize: 11,
          lineHeight: 1.5,
          color: ONBOARDING_COLORS.textMuted,
        }}
      >
        Tap any day to see the date, its energy, and that week&apos;s activity.
        {preview.isPreview ? " Sample data — nothing is saved yet." : ""}
      </p>
    </section>
  );
}
