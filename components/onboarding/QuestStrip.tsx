"use client";

import LiquidBattery from "../camp/LiquidBattery";
import NavIcon from "../app/NavIcon";
import { useCampPreview } from "../../hooks/useCampPreview";
import type {
  OnboardingAnswers,
  OnboardingStepId,
} from "../../types/onboarding";
import ActMap from "./ActMap";
import { ONBOARDING_COLORS } from "./theme";

interface QuestStripProps {
  answers: OnboardingAnswers;
  currentStepId: OnboardingStepId;
}

export default function QuestStrip({
  answers,
  currentStepId,
}: QuestStripProps) {
  const preview = useCampPreview();

  return (
    <section
      style={{
        borderRadius: 20,
        border: `1px solid ${ONBOARDING_COLORS.border}`,
        background: ONBOARDING_COLORS.surface,
        padding: 14,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 12,
        }}
      >
        <span
          aria-hidden
          style={{
            width: 34,
            height: 34,
            borderRadius: 12,
            background: "linear-gradient(135deg, #2F7CFF, #38BDF8)",
            color: "#04101F",
            fontSize: 12,
            fontWeight: 800,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {preview.level}
        </span>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: ONBOARDING_COLORS.text,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {preview.displayName} · {preview.rank}
          </div>
          <div
            style={{
              fontSize: 10,
              fontWeight: 600,
              color: ONBOARDING_COLORS.textMuted,
            }}
          >
            {preview.isPreview ? "Explorer preview" : "Your explorer card"}
          </div>
        </div>

        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 4,
            borderRadius: 99,
            border: "1px solid rgba(251, 191, 36, 0.3)",
            background: "rgba(251, 191, 36, 0.1)",
            color: ONBOARDING_COLORS.warning,
            fontSize: 10,
            fontWeight: 700,
            padding: "4px 8px",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          <NavIcon name="fire" size={11} strokeWidth={2.2} />
          {preview.streak}
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 12,
        }}
      >
        <LiquidBattery
          progress={preview.xpPercent}
          tint="#0B1730"
          color={ONBOARDING_COLORS.accent}
          textColor="#BBD7FF"
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              height: 6,
              borderRadius: 99,
              background: ONBOARDING_COLORS.surfaceAlt,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${preview.xpPercent}%`,
                height: "100%",
                borderRadius: 99,
                background:
                  "linear-gradient(90deg, #2F7CFF 0%, #38BDF8 100%)",
                transition: "width 320ms ease",
              }}
            />
          </div>
          <div
            style={{
              marginTop: 4,
              fontSize: 9,
              fontWeight: 600,
              color: ONBOARDING_COLORS.textMuted,
            }}
          >
            {preview.xpPercent}% to level {preview.level + 1}
          </div>
        </div>
      </div>

      <ActMap answers={answers} currentStepId={currentStepId} />
    </section>
  );
}
