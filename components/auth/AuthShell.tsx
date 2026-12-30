"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "./AuthShell.module.css";

interface AuthSlide {
  id: string;
  headline: string;
  subtitle: string;
  mascot: string;
  glow: string;
}

const SLIDES: AuthSlide[] = [
  {
    id: "learn",
    headline: "Learn faster, remember longer",
    subtitle: "Personalized paths built around your curiosity and pace.",
    mascot: "/mascot/mascot_looking_through_binoculars.png",
    glow: "#38bdf8",
  },
  {
    id: "exam",
    headline: "Pass every exam, with ease",
    subtitle: "Mock exams, instant grading, and smart study plans.",
    mascot: "/mascot/mascot_holding_trophy_overhead.png",
    glow: "#2563eb",
  },
  {
    id: "ai",
    headline: "Your 24/7 AI study partner",
    subtitle: "Turn notes into flashcards, summaries, and practice quizzes.",
    mascot: "/mascot/mascot_tablet_high_five.png",
    glow: "#22d3ee",
  },
  {
    id: "offline",
    headline: "Keep learning anywhere, offline",
    subtitle: "Download study tools and review without a connection.",
    mascot: "/mascot/mascot_hiking_with_backpack.png",
    glow: "#60a5fa",
  },
];

export default function AuthShell({ children }: { children: React.ReactNode }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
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
              alt=""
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
            <div className={styles.mascotFrame}>
              <Image
                src={slide.mascot}
                alt="Yuinx mascot"
                fill
                sizes="(max-width: 920px) 112px, 176px"
                priority={activeIndex === 0}
                className={styles.mascotImg}
              />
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
