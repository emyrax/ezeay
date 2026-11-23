"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { OnboardingStep } from "../../types/onboarding";
import { styles } from "./styles";

export function OnboardingShell({
  step,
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
  return (
    <main style={styles.page}>
      <Link href="/" style={styles.brand}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/yuinx-mark.webp" alt="" style={styles.brandMark} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/yuinx-wordmark.webp" alt="Yuinx" style={styles.brandWord} />
      </Link>

      <section style={styles.card}>
        <div style={styles.progressRow}>
          <span style={styles.progressLabel}>Step {progress.current}</span>
          <div style={styles.progressTrack}>
            <div style={{ ...styles.progressFill, width: `${progress.ratio * 100}%` }} />
          </div>
          <span style={styles.progressLabel}>of {progress.total}</span>
        </div>

        <div>
          <div style={styles.eyebrow}>{step.eyebrow}</div>
          <h1 style={styles.title}>{step.title}</h1>
          <p style={styles.subtitle}>{step.subtitle}</p>
        </div>

        <div style={styles.content}>{children}</div>

        {error ? <div style={styles.banner}>{error}</div> : null}

        <div style={styles.actions}>
          <button
            type="button"
            onClick={onBack}
            disabled={saving}
            style={{ ...styles.button, ...styles.secondary, ...(saving ? styles.disabled : {}) }}
          >
            {isFirst ? "Exit" : "Back"}
          </button>
          {step.optional && !isLast ? (
            <button
              type="button"
              onClick={onSkip}
              disabled={saving}
              style={{ ...styles.skip, ...(saving ? styles.disabled : {}) }}
            >
              Skip
            </button>
          ) : null}
          <button
            type="button"
            onClick={onNext}
            disabled={saving}
            style={{
              ...styles.button,
              ...styles.primary,
              ...(saving ? styles.disabled : {}),
              marginLeft: "auto",
            }}
          >
            {saving ? "Saving..." : isLast ? "Create my account" : "Continue"}
          </button>
        </div>
      </section>
    </main>
  );
}
