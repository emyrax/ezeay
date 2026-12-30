"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import NavIcon from "../app/NavIcon";
import { getAct, getActForStep } from "../../lib/onboarding/acts";
import type {
  OnboardingAnswers,
  OnboardingStep,
} from "../../types/onboarding";
import ActMap from "./ActMap";
import HeroPanel from "./HeroPanel";
import { STEP_ICONS } from "./stepIcons";
import { ONBOARDING_COLORS } from "./theme";

export function OnboardingShell({
  step,
  answers,
  progress,
  isFirst,
  isLast,
  saving,
  error,
  onBack,
  onNext,
  onSkip,
  children,
}: {
  step: OnboardingStep;
  answers: OnboardingAnswers;
  progress: { current: number; total: number; ratio: number };
  isFirst: boolean;
  isLast: boolean;
  saving: boolean;
  error: string | null;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
  children: ReactNode;
}) {
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const act = getAct(getActForStep(step.id));

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, [step.id]);

  return (
    <main
      className="ob-page"
      style={{
        background: ONBOARDING_COLORS.bg,
        color: ONBOARDING_COLORS.text,
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
      }}
    >
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(60% 50% at 12% -10%, rgba(47, 124, 255, 0.18) 0%, rgba(7, 10, 16, 0) 60%), radial-gradient(50% 40% at 100% 0%, rgba(56, 189, 248, 0.12) 0%, rgba(7, 10, 16, 0) 55%)",
        }}
      />

      <div style={{ position: "relative" }}>
        <div
          style={{
            width: "100%",
            maxWidth: 1240,
            margin: "0 auto",
            padding: "18px 18px 0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <Link
            href="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              textDecoration: "none",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/yuinx-mark.jpg"
              alt=""
              width={24}
              height={24}
              style={{ width: 24, height: 24, borderRadius: 6, objectFit: "cover", display: "block" }}
            />
            <span
              style={{
                fontSize: 16,
                fontWeight: 800,
                letterSpacing: -0.3,
                color: ONBOARDING_COLORS.text,
              }}
            >
              Yuinx
            </span>
          </Link>

          <Link
            href="/"
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: ONBOARDING_COLORS.textSecondary,
              textDecoration: "none",
              border: `1px solid ${ONBOARDING_COLORS.border}`,
              background: ONBOARDING_COLORS.surface,
              borderRadius: 99,
              padding: "7px 12px",
            }}
          >
            Save &amp; exit
          </Link>
        </div>

        <div className="ob-container">
          <div className="ob-layout">
            <HeroPanel answers={answers} currentStepId={step.id} />

            <section
              className="ob-form"
              style={{
                borderRadius: 26,
                border: `1px solid ${ONBOARDING_COLORS.border}`,
                background: ONBOARDING_COLORS.surface,
                boxShadow: `0 30px 70px -46px ${ONBOARDING_COLORS.shadow}`,
                padding: "20px 18px",
                minWidth: 0,
              }}
            >
              <div className="ob-mobile-rail" style={{ marginBottom: 14 }}>
                <ActMap answers={answers} currentStepId={step.id} />
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  marginBottom: 12,
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: 0.9,
                    textTransform: "uppercase",
                    color: ONBOARDING_COLORS.accent,
                  }}
                >
                  <span
                    aria-hidden
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 7,
                      background: ONBOARDING_COLORS.primarySoft,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <NavIcon name={STEP_ICONS[step.id]} size={13} />
                  </span>
                  {step.eyebrow}
                </span>

                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: ONBOARDING_COLORS.textMuted,
                    whiteSpace: "nowrap",
                  }}
                >
                  {act.label} · Step {progress.current} of {progress.total}
                </span>
              </div>

              <h1
                ref={titleRef}
                tabIndex={-1}
                style={{
                  margin: 0,
                  fontSize: "clamp(22px, 4.6vw, 30px)",
                  lineHeight: 1.14,
                  letterSpacing: -0.7,
                  fontWeight: 800,
                  outline: "none",
                }}
              >
                {step.title}
              </h1>
              <p
                style={{
                  margin: "8px 0 0",
                  fontSize: 13,
                  lineHeight: 1.6,
                  color: ONBOARDING_COLORS.textSecondary,
                }}
              >
                {step.subtitle}
              </p>

              <div
                style={{
                  height: 4,
                  borderRadius: 99,
                  background: ONBOARDING_COLORS.surfaceAlt,
                  overflow: "hidden",
                  margin: "14px 0 20px",
                }}
                role="progressbar"
                aria-valuemin={1}
                aria-valuemax={progress.total}
                aria-valuenow={progress.current}
                aria-label="Onboarding progress"
              >
                <div
                  style={{
                    width: `${progress.ratio * 100}%`,
                    height: "100%",
                    borderRadius: 99,
                    background:
                      "linear-gradient(90deg, #2F7CFF 0%, #38BDF8 100%)",
                    transition: "width 280ms ease",
                  }}
                />
              </div>

              <div className="ob-fade-up" key={step.id}>
                {children}
              </div>

              <div
                role="alert"
                aria-live="assertive"
                style={
                  error
                    ? {
                        marginTop: 14,
                        borderRadius: 12,
                        border: "1px solid rgba(248, 113, 113, 0.4)",
                        background: "rgba(248, 113, 113, 0.12)",
                        color: "#FCA5A5",
                        fontSize: 12,
                        fontWeight: 600,
                        padding: "10px 12px",
                      }
                    : undefined
                }
              >
                {error}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginTop: 22,
                  paddingTop: 16,
                  borderTop: `1px solid ${ONBOARDING_COLORS.borderLight}`,
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  onClick={onBack}
                  disabled={saving}
                  style={{
                    borderRadius: 12,
                    border: `1px solid ${ONBOARDING_COLORS.border}`,
                    background: "transparent",
                    color: ONBOARDING_COLORS.textSecondary,
                    fontSize: 12,
                    fontWeight: 700,
                    padding: "11px 16px",
                    cursor: saving ? "not-allowed" : "pointer",
                    opacity: saving ? 0.5 : 1,
                  }}
                >
                  {isFirst ? "Exit" : "Back"}
                </button>

                {step.optional && !isLast ? (
                  <button
                    type="button"
                    onClick={onSkip}
                    disabled={saving}
                    style={{
                      border: "none",
                      background: "transparent",
                      color: ONBOARDING_COLORS.textMuted,
                      fontSize: 12,
                      fontWeight: 700,
                      padding: "11px 4px",
                      cursor: saving ? "not-allowed" : "pointer",
                      opacity: saving ? 0.5 : 1,
                      textDecoration: "underline",
                      textUnderlineOffset: 3,
                    }}
                  >
                    Skip
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={onNext}
                  disabled={saving}
                  style={{
                    marginLeft: "auto",
                    borderRadius: 12,
                    border: "none",
                    background:
                      "linear-gradient(135deg, #2F7CFF 0%, #38BDF8 100%)",
                    color: "#04101F",
                    fontSize: 12,
                    fontWeight: 800,
                    padding: "11px 20px",
                    cursor: saving ? "not-allowed" : "pointer",
                    opacity: saving ? 0.7 : 1,
                    boxShadow: "0 12px 26px -14px rgba(56, 189, 248, 0.8)",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {saving ? "Saving..." : isLast ? "Create my account" : "Continue"}
                  {!saving ? (
                    <NavIcon
                      name={isLast ? "check" : "chevron-right"}
                      size={14}
                      strokeWidth={2.4}
                    />
                  ) : null}
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
