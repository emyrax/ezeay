"use client";

import NavIcon, { type NavIconName } from "../app/NavIcon";
import type {
  OnboardingAnswers,
  OnboardingStepId,
} from "../../types/onboarding";
import { getActSummaries } from "../../lib/onboarding/acts";
import { ONBOARDING_COLORS } from "./theme";

interface ActMapProps {
  answers: OnboardingAnswers;
  currentStepId: OnboardingStepId;
}

export default function ActMap({ answers, currentStepId }: ActMapProps) {
  const summaries = getActSummaries(answers, currentStepId);

  return (
    <div
      className="ob-quest-rail"
      role="list"
      aria-label="Onboarding quest progress"
    >
      {summaries.map(({ act, completed, total, state }) => {
        const isCurrent = state === "current";
        const isComplete = state === "complete";
        return (
          <div
            key={act.id}
            role="listitem"
            aria-current={isCurrent ? "step" : undefined}
            style={{
              flex: "1 0 auto",
              minWidth: 92,
              borderRadius: 14,
              border: `1px solid ${
                isCurrent
                  ? ONBOARDING_COLORS.primary
                  : isComplete
                    ? "rgba(52, 211, 153, 0.4)"
                    : ONBOARDING_COLORS.border
              }`,
              background: isCurrent
                ? ONBOARDING_COLORS.primarySoft
                : ONBOARDING_COLORS.surfaceAlt,
              padding: "9px 10px",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span
              aria-hidden
              style={{
                width: 24,
                height: 24,
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: isComplete
                  ? "rgba(52, 211, 153, 0.16)"
                  : isCurrent
                    ? "rgba(47, 124, 255, 0.22)"
                    : ONBOARDING_COLORS.surface,
                color: isComplete
                  ? ONBOARDING_COLORS.success
                  : isCurrent
                    ? ONBOARDING_COLORS.accent
                    : ONBOARDING_COLORS.textMuted,
                flexShrink: 0,
              }}
            >
              <NavIcon
                name={(isComplete ? "check" : act.icon) as NavIconName}
                size={13}
                strokeWidth={2}
              />
            </span>
            <span style={{ minWidth: 0 }}>
              <span
                style={{
                  display: "block",
                  fontSize: 11,
                  fontWeight: 700,
                  color: isCurrent
                    ? ONBOARDING_COLORS.text
                    : ONBOARDING_COLORS.textSecondary,
                  whiteSpace: "nowrap",
                }}
              >
                {act.label}
              </span>
              <span
                style={{
                  display: "block",
                  fontSize: 9,
                  fontWeight: 600,
                  color: ONBOARDING_COLORS.textMuted,
                  whiteSpace: "nowrap",
                }}
              >
                {completed}/{total}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
