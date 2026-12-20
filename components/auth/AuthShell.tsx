"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "./AuthShell.module.css";

interface AuthSlide {
  id: string;
  headline: string;
  subtitle: string;
  glow: string;
}

const SLIDES: AuthSlide[] = [
  {
    id: "learn",
    headline: "Learn faster, remember longer",
    subtitle: "Personalized paths built around your curiosity and pace.",
    glow: "#27d436",
  },
  {
    id: "exam",
    headline: "Pass every exam, with ease",
    subtitle: "Mock exams, instant grading, and smart study plans.",
    glow: "#38bdf8",
  },
  {
    id: "ai",
    headline: "Your 24/7 AI study partner",
    subtitle: "Turn notes into flashcards, summaries, and practice quizzes.",
    glow: "#facc15",
  },
  {
    id: "offline",
    headline: "Keep learning anywhere, offline",
    subtitle: "Download study tools and review without a connection.",
    glow: "#a78bfa",
  },
];

function SlideIcon3D({ id }: { id: string }) {
  if (id === "learn") {
    return (
      <svg width="118" height="118" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="capTop" x1="16" y1="26" x2="104" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7eeea0" />
            <stop offset="100%" stopColor="#27d436" />
          </linearGradient>
          <linearGradient id="capSide" x1="34" y1="60" x2="86" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#16a34a" />
            <stop offset="100%" stopColor="#0f5132" />
          </linearGradient>
        </defs>
        <path d="M32 62v20c0 9 12.5 16 28 16s28-7 28-16V62H32z" fill="url(#capSide)" />
        <path d="M60 22 12 46l48 24 48-24-48-24z" fill="url(#capTop)" />
        <path d="M60 70 12 46v6l48 24 48-24v-6L60 70z" fill="#15803d" opacity="0.7" />
        <path d="M98 51v24" stroke="#facc15" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="98" cy="78" r="5" fill="#facc15" />
      </svg>
    );
  }
  if (id === "exam") {
    return (
      <svg width="118" height="118" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="sealBack" x1="20" y1="18" x2="100" y2="102" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7dd3fc" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <linearGradient id="sealFront" x1="24" y1="22" x2="96" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#2563eb" />
          </linearGradient>
        </defs>
        <circle cx="63" cy="64" r="42" fill="url(#sealBack)" opacity="0.55" />
        <circle cx="58" cy="58" r="42" fill="url(#sealFront)" />
        <path d="M40 59l12 12 26-26" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === "ai") {
    return (
      <svg width="118" height="118" viewBox="0 0 120 120" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="bolt3d" x1="34" y1="16" x2="88" y2="106" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="55%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>
        <path d="M68 18 32 66h27l-7 38 38-50H63l5-36z" fill="#9a3412" transform="translate(5 5)" opacity="0.65" />
        <path d="M68 18 32 66h27l-7 38 38-50H63l5-36z" fill="url(#bolt3d)" />
      </svg>
    );
  }
  return (
    <svg width="118" height="118" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="shield3d" x1="26" y1="18" x2="94" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c4b5fd" />
          <stop offset="100%" stopColor="#6d28d9" />
        </linearGradient>
      </defs>
      <path d="M60 16 24 31v27c0 24 15 41 36 47 21-6 36-23 36-47V31L60 16z" fill="#4c1d95" transform="translate(5 5)" opacity="0.65" />
      <path d="M60 16 24 31v27c0 24 15 41 36 47 21-6 36-23 36-47V31L60 16z" fill="url(#shield3d)" />
      <path d="M46 58l10 10 20-20" stroke="#7eeea0" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const clerkAuthAppearance = {
  variables: {
    colorPrimary: "#27d436",
    colorBackground: "#111520",
    colorInputBackground: "#181e2c",
    colorInputText: "#ffffff",
    colorText: "#ffffff",
    colorTextSecondary: "#94a3b8",
    borderRadius: "14px",
  },
  elements: {
    rootBox: { width: "100%" },
    cardBox: {
      width: "100%",
      boxShadow: "none",
      border: "none",
      backgroundColor: "transparent",
    },
    card: {
      backgroundColor: "transparent",
      boxShadow: "none",
      padding: "8px 4px",
    },
    headerTitle: { fontSize: "26px", fontWeight: "800" },
    formButtonPrimary: {
      color: "#081115",
      fontWeight: "800",
      borderRadius: "999px",
      padding: "12px 18px",
    },
    socialButtonsBlockButton: {
      backgroundColor: "#181e2c",
      borderColor: "rgba(255,255,255,0.1)",
      color: "#ffffff",
    },
    footerActionLink: { color: "#27d436", fontWeight: "700" },
  },
};

export default function AuthShell({ children }: { children: React.ReactNode }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  const slide = SLIDES[activeIndex];

  return (
    <div className={styles.page}>
      <section className={styles.leftStage} aria-label="Yuinx highlights">
        <Link href="/" className={styles.brandLink} aria-label="Yuinx home">
          <span className={styles.brandBadge}>
            <Image
              src="/brand/yuinx-mark.jpg"
              alt="Yuinx"
              width={38}
              height={38}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </span>
          <span className={styles.brandName}>Yuinx</span>
        </Link>

        <div key={slide.id} className={styles.showcase}>
          <div className={styles.visualStage}>
            <div className={styles.orbGlow} style={{ background: slide.glow }} />
            <div className={styles.icon3dWrap}>
              <SlideIcon3D id={slide.id} />
            </div>
          </div>

          <h1 className={styles.slideTitle}>{slide.headline}</h1>
          <p className={styles.slideSub}>{slide.subtitle}</p>
        </div>

        <div className={styles.dotsRow} aria-label="Highlight slides">
          {SLIDES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Show ${item.headline}`}
              aria-pressed={idx === activeIndex}
              className={`${styles.dotBtn} ${
                idx === activeIndex ? styles.dotBtnActive : ""
              }`}
              onClick={() => setActiveIndex(idx)}
            />
          ))}
        </div>
      </section>

      <main className={styles.rightPanel}>{children}</main>
    </div>
  );
}
