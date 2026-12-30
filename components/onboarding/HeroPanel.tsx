"use client";

import { useMemo } from "react";
import NavIcon from "../app/NavIcon";
import EnergyScoreGauge from "../camp/EnergyScoreGauge";
import { useCampPreview } from "../../hooks/useCampPreview";
import { getActProgress } from "../../lib/onboarding/acts";
import type {
  OnboardingAnswers,
  OnboardingActId,
  OnboardingStepId,
} from "../../types/onboarding";
import ActivityPreviewCard from "./ActivityPreviewCard";
import Mascot, { type MascotAction } from "./Mascot";
import QuestStrip from "./QuestStrip";
import RewardBurst from "./RewardBurst";
import { ONBOARDING_COLORS } from "./theme";

const ACT_MASCOT: Record<OnboardingActId, MascotAction> = {
  origin: "waving",
  identity: "posing",
  home: "jumping",
  curiosity: "emitting_energy",
  launch: "celebrating",
};

interface HeroPanelProps {
  answers: OnboardingAnswers;
  currentStepId: OnboardingStepId;
}

export default function HeroPanel({
  answers,
  currentStepId,
}: HeroPanelProps) {
  const preview = useCampPreview();
  const progress = getActProgress(currentStepId, answers);
  const actNumber = useMemo(() => {
    const order: OnboardingActId[] = [
      "origin",
      "identity",
      "home",
      "curiosity",
      "launch",
    ];
    return order.indexOf(progress.actId) + 1;
  }, [progress.actId]);

  return (
    <aside className="ob-hero" style={{ display: "grid", gap: 14 }}>
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 28,
          border: `1px solid ${ONBOARDING_COLORS.border}`,
          background:
            "radial-gradient(120% 110% at 8% 0%, #172D57 0%, #0C1526 55%, #080D17 100%)",
          padding: 20,
          boxShadow: `0 26px 60px -32px ${ONBOARDING_COLORS.shadow}`,
        }}
      >
        <div
          aria-hidden
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(60% 50% at 85% 20%, rgba(56, 189, 248, 0.16) 0%, rgba(56, 189, 248, 0) 70%)",
            pointerEvents: "none",
          }}
        />

        <div style={{ position: "relative" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              marginBottom: 16,
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/yuinx-mark.jpg"
                alt=""
                width={22}
                height={22}
                style={{ width: 22, height: 22, borderRadius: 6, objectFit: "cover", display: "block" }}
              />
              <span style={{ fontSize: 15, fontWeight: 800, letterSpacing: -0.3, color: ONBOARDING_COLORS.text }}>
                Yuinx
              </span>
            </span>
            <span
              style={{
                fontSize: 9,
                fontWeight: 800,
                letterSpacing: 0.8,
                textTransform: "uppercase",
                color: preview.isPreview
                  ? ONBOARDING_COLORS.warning
                  : ONBOARDING_COLORS.success,
                border: `1px solid ${
                  preview.isPreview
                    ? "rgba(251, 191, 36, 0.35)"
                    : "rgba(52, 211, 153, 0.35)"
                }`,
                background: preview.isPreview
                  ? "rgba(251, 191, 36, 0.1)"
                  : "rgba(52, 211, 153, 0.1)",
                borderRadius: 99,
                padding: "4px 9px",
                whiteSpace: "nowrap",
              }}
            >
              {preview.isPreview ? "Preview" : "Live"}
            </span>
          </div>

          <div
            style={{
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: 1,
              textTransform: "uppercase",
              color: ONBOARDING_COLORS.accent,
            }}
          >
            Act {actNumber} · {progress.act.label}
          </div>
          <h2
            style={{
              margin: "6px 0 4px",
              fontSize: 22,
              lineHeight: 1.2,
              letterSpacing: -0.5,
              fontWeight: 800,
              color: ONBOARDING_COLORS.text,
            }}
          >
            {progress.act.title}
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: 12,
              lineHeight: 1.55,
              color: ONBOARDING_COLORS.textSecondary,
              maxWidth: 360,
            }}
          >
            {progress.act.description}
          </p>

          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "6px 0 2px",
              minHeight: 190,
            }}
          >
            <RewardBurst active={currentStepId === "ready"} />
            <Mascot
              action={ACT_MASCOT[progress.actId]}
              alt="Yuinx mascot cheering you on"
              size={196}
              motion={currentStepId === "welcome" ? "defer" : "auto"}
              className="ob-float"
            />
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 12,
              borderRadius: 18,
              border: `1px solid ${ONBOARDING_COLORS.border}`,
              background: "rgba(7, 12, 22, 0.55)",
              padding: "10px 12px",
            }}
          >
            <div style={{ flex: "1 1 190px", minWidth: 0 }}>
              <EnergyScoreGauge
                score={preview.energyScore}
                label="Daily energy"
                trackColor="#1E2C45"
                progressColor={ONBOARDING_COLORS.accent}
                valueColor={ONBOARDING_COLORS.text}
                mutedColor={ONBOARDING_COLORS.textMuted}
              />
            </div>

            <div
              style={{
                display: "grid",
                gap: 8,
                paddingBottom: 6,
                flex: "0 1 130px",
                minWidth: 116,
              }}
            >
              {[
                {
                  icon: "fire" as const,
                  label: "Streak",
                  value: `${preview.streak} ${preview.streak === 1 ? "day" : "days"}`,
                  color: ONBOARDING_COLORS.warning,
                },
                {
                  icon: "bolt" as const,
                  label: "Level",
                  value: `${preview.level} · ${preview.rank}`,
                  color: ONBOARDING_COLORS.accent,
                },
                {
                  icon: "star" as const,
                  label: "This act",
                  value: `${progress.current}/${progress.total}`,
                  color: ONBOARDING_COLORS.gold,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 7,
                  }}
                >
                  <span style={{ color: stat.color, display: "flex" }}>
                    <NavIcon name={stat.icon} size={13} strokeWidth={2.1} />
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span
                      style={{
                        display: "block",
                        fontSize: 8,
                        fontWeight: 700,
                        textTransform: "uppercase",
                        letterSpacing: 0.6,
                        color: ONBOARDING_COLORS.textMuted,
                      }}
                    >
                      {stat.label}
                    </span>
                    <span
                      style={{
                        display: "block",
                        fontSize: 11,
                        fontWeight: 700,
                        color: ONBOARDING_COLORS.text,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {stat.value}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: 9,
                fontWeight: 700,
                color: ONBOARDING_COLORS.textMuted,
                marginBottom: 5,
              }}
            >
              <span>Act progress</span>
              <span>
                {Math.round(progress.current * (100 / progress.total))}%
              </span>
            </div>
            <div
              style={{
                height: 5,
                borderRadius: 99,
                background: ONBOARDING_COLORS.surfaceAlt,
                overflow: "hidden",
              }}
            >
              <div
                className="ob-shimmer"
                style={{
                  width: `${(progress.current / progress.total) * 100}%`,
                  height: "100%",
                  borderRadius: 99,
                  background:
                    "linear-gradient(90deg, #2F7CFF 0%, #38BDF8 100%)",
                  transition: "width 320ms ease",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <QuestStrip answers={answers} currentStepId={currentStepId} />
      <ActivityPreviewCard className="ob-hero-extra" />
    </aside>
  );
}
