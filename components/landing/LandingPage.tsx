"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useRef, useState } from "react";
import { AFRICAN_COUNTRIES, METRICS } from "./data";
import VenomCursorCanvas from "../effects/VenomCursorCanvas";
import styles from "./LandingPage.module.css";

type PillItem = {
  label: string;
  color: string;
  bg: string;
  symbol: "math" | "bio" | "chem" | "phys" | "lang" | "code" | "econ" | "hist" | "exam";
};

const SUBJECT_PILLS: PillItem[] = [
  { label: "Mathematics", color: "#FD580A", bg: "rgba(253,88,10,0.18)", symbol: "math" },
  { label: "Biology", color: "#EBFF54", bg: "rgba(235,255,84,0.16)", symbol: "bio" },
  { label: "Chemistry", color: "#22C55E", bg: "rgba(11,108,65,0.32)", symbol: "chem" },
  { label: "Physics", color: "#FD580A", bg: "rgba(253,88,10,0.18)", symbol: "phys" },
  { label: "English", color: "#EBFF54", bg: "rgba(235,255,84,0.16)", symbol: "lang" },
  { label: "Computer Science", color: "#22C55E", bg: "rgba(11,108,65,0.32)", symbol: "code" },
  { label: "Economics", color: "#FD580A", bg: "rgba(253,88,10,0.18)", symbol: "econ" },
  { label: "History", color: "#EBFF54", bg: "rgba(235,255,84,0.16)", symbol: "hist" },
];

const EXAM_PILLS: PillItem[] = [
  { label: "WAEC · Mathematics", color: "#FD580A", bg: "rgba(253,88,10,0.2)", symbol: "exam" },
  { label: "JAMB · Physics", color: "#EBFF54", bg: "rgba(235,255,84,0.16)", symbol: "exam" },
  { label: "NECO · Biology", color: "#22C55E", bg: "rgba(11,108,65,0.32)", symbol: "exam" },
  { label: "IGCSE · Chemistry", color: "#FD580A", bg: "rgba(253,88,10,0.2)", symbol: "exam" },
  { label: "SAT · Practice", color: "#EBFF54", bg: "rgba(235,255,84,0.16)", symbol: "math" },
  { label: "University · Computer Science", color: "#22C55E", bg: "rgba(11,108,65,0.32)", symbol: "code" },
];

const FOOTER_COLUMNS = [
  {
    heading: "Yuinx",
    links: [
      { label: "Homepage", action: "top" },
      { label: "Features", action: "features" },
      { label: "Study plans", action: "exams" },
      { label: "Community", action: "community" },
      { label: "Login", action: "/login" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", action: "top" },
      { label: "Across Africa", action: "community" },
      { label: "Safety", action: "/signup" },
      { label: "Support", action: "/login" },
    ],
  },
  {
    heading: "Features",
    links: [
      { label: "AI Tutor", action: "/signup" },
      { label: "AI Flashcards", action: "/signup" },
      { label: "AI Quizzes", action: "/signup" },
      { label: "Study Plans", action: "exams" },
      { label: "Mock Exams", action: "exams" },
      { label: "Offline Learning", action: "features" },
    ],
  },
] as const;

const LEGAL_LINKS = [
  "Privacy Policy",
  "Guidelines",
  "Terms of Use",
  "Safety",
  "Contact",
  "Cookie Settings",
] as const;

function PillGlyph({ symbol, color }: { symbol: PillItem["symbol"]; color: string }) {
  switch (symbol) {
    case "math":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="4" />
          <path d="M8 10h4M10 8v4M14 15h2M8 15h4" />
        </svg>
      );
    case "bio":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M7 20h10M12 16v4M9 4h6l-1 8a2 2 0 0 1-4 0L9 4z" />
        </svg>
      );
    case "chem":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6A2 2 0 0 0 19 18l-5-9V3" />
        </svg>
      );
    case "phys":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="2.2" fill={color} stroke="none" />
          <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(35 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-35 12 12)" />
        </svg>
      );
    case "code":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m8 9-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />
        </svg>
      );
    case "econ":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 17l6-6 4 4 6-7M15 8h5v5" />
        </svg>
      );
    case "hist":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M4 6h16M4 12h10M4 18h14" />
        </svg>
      );
    case "exam":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="5" y="4" width="14" height="16" rx="3" />
          <path d="M9 9h6M9 13h6M9 17h4" />
        </svg>
      );
    default:
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z" />
        </svg>
      );
  }
}

export default function LandingPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(
    AFRICAN_COUNTRIES.find((c) => c.code === "ng") ?? AFRICAN_COUNTRIES[0],
  );
  const flagStripRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    scrollLeft: 0,
  });
  const [isDraggingFlags, setIsDraggingFlags] = useState(false);

  const handleFlagMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = flagStripRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
    };
    setIsDraggingFlags(true);
  };

  const handleFlagMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = flagStripRef.current;
    if (!el || !dragStateRef.current.active) return;
    const deltaX = e.clientX - dragStateRef.current.startX;
    if (Math.abs(deltaX) > 4) {
      dragStateRef.current.moved = true;
    }
    el.scrollLeft = dragStateRef.current.scrollLeft - deltaX;
  };

  const endFlagDrag = () => {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDraggingFlags(false);
  };

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace("/app");
    }
  }, [isLoaded, isSignedIn, router]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const navigateOrScroll = (target: string) => {
    setMenuOpen(false);
    if (target.startsWith("/")) {
      router.push(target);
      return;
    }
    if (target === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.getElementById(target)?.scrollIntoView({ behavior: "smooth" });
  };

  const handleCardMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--hx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--hy", `${e.clientY - rect.top}px`);
  };

  return (
    <div className={styles.page}>
      <VenomCursorCanvas intensity="bold" />
      {/* Floating Top Navigation */}
      <header className={styles.topNav}>
        <button
          type="button"
          className={styles.navBrand}
          onClick={() => navigateOrScroll("top")}
          aria-label="Yuinx home"
        >
          <span className={styles.navLogoBadge}>
            <Image
              src="/brand/yuinx-mark.jpg"
              alt="Yuinx"
              width={44}
              height={44}
              priority
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </span>
          <span
            className={`${styles.navWordmark} ${
              scrolled || menuOpen ? styles.navWordmarkHidden : ""
            }`}
          >
            Yuinx
          </span>
        </button>

        <div className={styles.navActions}>
          <button
            type="button"
            className={`${styles.navGetStarted} ${
              scrolled || menuOpen ? "" : styles.navGetStartedHidden
            }`}
            onClick={() => {
              setMenuOpen(false);
              router.push("/onboarding?utm_content=homepage-header&redirect=%2Fapp");
            }}
          >
            Get started
          </button>
          <button
            type="button"
            className={styles.menuBtn}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </header>

      {menuOpen ? (
        <div
          className={styles.menuOverlay}
          role="dialog"
          aria-modal="true"
          aria-label="Main navigation"
        >
          <div className={styles.menuLeftStage}>
            <div className={styles.menuAppShowcase}>
              <div className={styles.menuQrWrap}>
                <svg
                  width="164"
                  height="164"
                  viewBox="0 0 33 33"
                  fill="#081115"
                  aria-label="Yuinx mobile app QR code"
                >
                  {/* Top-left finder */}
                  <path d="M1 1h9v9H1V1zm2 2v5h5V3H3zm2 2h1v1H5V5z" />
                  {/* Top-right finder */}
                  <path d="M23 1h9v9h-9V1zm2 2v5h5V3h-5zm2 2h1v1h-1V5z" />
                  {/* Bottom-left finder */}
                  <path d="M1 23h9v9H1v-9zm2 2v5h5v-5H3zm2 2h1v1H5v-1z" />
                  {/* Data modules */}
                  <rect x="12" y="1" width="2" height="2" />
                  <rect x="16" y="1" width="3" height="2" />
                  <rect x="13" y="4" width="4" height="2" />
                  <rect x="19" y="4" width="2" height="3" />
                  <rect x="12" y="7" width="3" height="2" />
                  <rect x="16" y="8" width="2" height="2" />
                  <rect x="1" y="12" width="3" height="2" />
                  <rect x="6" y="12" width="2" height="3" />
                  <rect x="10" y="12" width="4" height="2" />
                  <rect x="16" y="12" width="3" height="3" />
                  <rect x="21" y="12" width="2" height="2" />
                  <rect x="25" y="12" width="4" height="2" />
                  <rect x="30" y="13" width="2" height="3" />
                  <rect x="2" y="16" width="3" height="2" />
                  <rect x="8" y="16" width="4" height="2" />
                  <rect x="14" y="16" width="2" height="4" />
                  <rect x="18" y="16" width="5" height="2" />
                  <rect x="25" y="16" width="3" height="3" />
                  <rect x="1" y="19" width="4" height="2" />
                  <rect x="7" y="19" width="2" height="2" />
                  <rect x="11" y="19" width="2" height="3" />
                  <rect x="17" y="20" width="3" height="2" />
                  <rect x="22" y="20" width="2" height="4" />
                  <rect x="28" y="20" width="4" height="2" />
                  <rect x="12" y="24" width="3" height="2" />
                  <rect x="17" y="24" width="2" height="3" />
                  <rect x="21" y="25" width="4" height="2" />
                  <rect x="27" y="24" width="3" height="3" />
                  <rect x="12" y="28" width="2" height="4" />
                  <rect x="16" y="29" width="4" height="3" />
                  <rect x="22" y="29" width="3" height="2" />
                  <rect x="27" y="29" width="5" height="3" />
                </svg>

                <div className={styles.menuQrMascot}>
                  <Image
                    src="/mascot/mascot-waving.jpg"
                    alt="Yuinx mascot"
                    width={72}
                    height={72}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
              </div>

              <div className={styles.menuAppCopy}>
                <h2 className={styles.menuAppTitle}>
                  Get the mobile
                  <br />
                  app
                </h2>
                <div className={styles.menuStoreRow}>
                  <button
                    type="button"
                    className={styles.menuStoreBtn}
                    onClick={() => navigateOrScroll("/signup")}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
                    </svg>
                    App Store
                  </button>
                  <button
                    type="button"
                    className={styles.menuStoreBtn}
                    onClick={() => navigateOrScroll("/signup")}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M3.6 2.3A1.4 1.4 0 0 0 3 3.5v17a1.4 1.4 0 0 0 .6 1.2l10.1-9.7L3.6 2.3zm11.4 11-2.5 2.4 5.9 3.4c.9.5 1.8-.1 1.8-1.1v-.2l-5.2-4.5zm2.5-2.6-2.5 2.4 5.2 4.5c0-.1.1-.3.1-.5V6.9c0-1-.9-1.6-1.8-1.1l-5.9 3.4 4.9 1.5z" />
                    </svg>
                    Google Play
                  </button>
                </div>
              </div>
            </div>
          </div>

          <nav className={styles.menuDrawer} aria-label="Menu links">
            <div>
              <p className={styles.menuSectionLabel}>Quick links</p>
              <div className={styles.menuNavList}>
                <button
                  type="button"
                  className={styles.menuNavLink}
                  onClick={() => navigateOrScroll("/signup")}
                >
                  Yuinx Pro
                </button>
                <button
                  type="button"
                  className={styles.menuNavLink}
                  onClick={() => navigateOrScroll("exams")}
                >
                  Study plans
                </button>
                <button
                  type="button"
                  className={styles.menuNavLink}
                  onClick={() => navigateOrScroll("features")}
                >
                  <span>Features</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                </button>
                <button
                  type="button"
                  className={styles.menuNavLink}
                  onClick={() => navigateOrScroll("community")}
                >
                  Across Africa
                </button>
                <button
                  type="button"
                  className={styles.menuNavLink}
                  onClick={() => navigateOrScroll("/login")}
                >
                  Log in
                </button>
                <button
                  type="button"
                  className={styles.menuNavLink}
                  onClick={() => navigateOrScroll("/signup")}
                >
                  Start learning
                </button>
                <button
                  type="button"
                  className={styles.menuNavLink}
                  onClick={() => navigateOrScroll("/login")}
                >
                  Support
                </button>
              </div>
            </div>

            <div>
              <p className={styles.menuSectionLabel}>Popular</p>
              <div className={styles.menuNavList}>
                <button
                  type="button"
                  className={styles.menuPopularLink}
                  onClick={() => navigateOrScroll("exams")}
                >
                  WAEC · Mathematics
                </button>
                <button
                  type="button"
                  className={styles.menuPopularLink}
                  onClick={() => navigateOrScroll("exams")}
                >
                  JAMB · Physics
                </button>
                <button
                  type="button"
                  className={styles.menuPopularLink}
                  onClick={() => navigateOrScroll("exams")}
                >
                  NECO · Biology
                </button>
              </div>
            </div>
          </nav>
        </div>
      ) : null}

      <main>
        {/* Hero Block */}
        <section className={styles.heroWrap}>
          <div className={styles.heroCard} onMouseMove={handleHeroMouseMove}>
            <div className={styles.heroSpotlight} aria-hidden="true" />
            <div className={styles.heroInner}>
              <h1 className={styles.heroTitle}>
                THE NEW
                <br />
                WAY TO
                <br />
                LEARN
              </h1>
              
              <button
                type="button"
                className={styles.heroCta}
                onClick={() =>
                  router.push("/onboarding?utm_content=homepage-hero&redirect=%2Fapp")
                }
              >
                Start learning
              </button>
            </div>

            <div className={styles.heroMascot}>
              <Image
                src="/mascot/mascot-waving.jpg"
                alt="Yuinx mascot"
                width={440}
                height={440}
                priority
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </div>
        </section>

        {/* Subject Pill Strip */}
        <section className={styles.subjectStrip} aria-label="Subjects">
          <span className={styles.subjectLabel}>Get help in:</span>
          <div className={styles.pillRow}>
            {SUBJECT_PILLS.map((item) => (
              <button
                key={item.label}
                type="button"
                className={styles.pill}
                onClick={() => router.push("/signup")}
              >
                <span className={styles.pillIcon} style={{ background: item.bg }}>
                  <PillGlyph symbol={item.symbol} color={item.color} />
                </span>
                {item.label}
              </button>
            ))}
          </div>
        </section>

        {/* Feature Showcase */}
        <section id="features" className={styles.section}>
          <span className={styles.sectionGlyph} aria-hidden="true">
            <svg width="72" height="72" viewBox="0 0 64 64" fill="none">
              <path
                d="M36 10l3.2 13.8L53 27l-13.8 3.2L36 44l-3.2-13.8L19 27l13.8-3.2L36 10z"
                stroke="#FD580A"
                strokeWidth="4"
                strokeLinejoin="round"
                fill="rgba(253,88,10,0.18)"
              />
              <path d="M16 10v10M11 15h10M16 42v10M11 47h10" stroke="#EBFF54" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </span>

          <h2 className={styles.sectionTitle}>
            A cool 24/7, free tutor. All you need for your exams &amp; better grades
          </h2>
          <p className={styles.sectionSubtitle}>
            All you need to solve your homework &amp; prep your exams
          </p>

          <div className={styles.featureTrack}>
            <article
              className={`${styles.featureCard} ${styles.cardGreen}`}
              onMouseMove={handleCardMouseMove}
            >
              <h3 className={styles.featureCardTitle}>Yuinx - 24/7 tutor</h3>
              <div className={styles.featureMockup}>
                <div className={styles.mockupMascot}>
                  <Image
                    src="/mascot/mascot-waving.jpg"
                    alt="Yuinx AI tutor"
                    width={68}
                    height={68}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
                <div className={styles.waveRow} aria-hidden="true">
                  <span className={styles.waveBar} style={{ animationDelay: "0ms" }} />
                  <span className={styles.waveBar} style={{ animationDelay: "140ms" }} />
                  <span className={styles.waveBar} style={{ animationDelay: "280ms" }} />
                  <span className={styles.waveBar} style={{ animationDelay: "420ms" }} />
                  <span className={styles.waveBar} style={{ animationDelay: "180ms" }} />
                </div>
                <div className={styles.mockupLine} />
                <div className={styles.mockupLineShort} />
              </div>
            </article>

            <article
              className={`${styles.featureCard} ${styles.cardMint}`}
              onMouseMove={handleCardMouseMove}
            >
              <h3 className={styles.featureCardTitle}>Study plans</h3>
              <div className={styles.featureMockup}>
                <div className={styles.mockupChecklist}>
                  <div className={styles.mockupCheckItem}>
                    <span style={{ color: "#15803d" }}>✓</span> Quadratic equations
                  </div>
                  <div className={styles.mockupCheckItem}>
                    <span style={{ color: "#15803d" }}>✓</span> Cell biology review
                  </div>
                  <div className={styles.mockupCheckItem}>
                    <span style={{ color: "#64748b" }}>○</span> Practice quiz · 10 min
                  </div>
                </div>
              </div>
            </article>

            <article
              className={`${styles.featureCard} ${styles.cardSky}`}
              onMouseMove={handleCardMouseMove}
            >
              <h3 className={styles.featureCardTitle}>Mock Exams</h3>
              <div className={`${styles.featureMockup} ${styles.featureMockupTilt}`}>
                <span className={styles.mockupBadge}>2026</span>
                <div className={styles.mockupLine} />
                <div className={styles.mockupLineShort} />
                <div className={styles.mockupLine} />
              </div>
            </article>
          </div>
        </section>

        {/* Ready for Exam Day */}
        <section id="exams" className={styles.section}>
          <span className={styles.sectionGlyph} aria-hidden="true">
            <svg width="72" height="72" viewBox="0 0 64 64" fill="none">
              <rect x="10" y="14" width="44" height="38" rx="10" stroke="#EBFF54" strokeWidth="4.5" />
              <path d="M22 8v10M42 8v10M10 26h44" stroke="#EBFF54" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M24 39l6 6 12-12" stroke="#FD580A" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>

          <h2 className={styles.sectionTitle}>Ready for exam day</h2>
          <p className={styles.sectionSubtitle}>
            Study plans by subject and exam. Explore the topics and try the first activity.
          </p>

          <div className={styles.examGrid}>
            {EXAM_PILLS.map((exam) => (
              <button
                key={exam.label}
                type="button"
                className={styles.pill}
                onClick={() => router.push("/signup")}
              >
                <span className={styles.pillIcon} style={{ background: exam.bg }}>
                  <PillGlyph symbol={exam.symbol} color={exam.color} />
                </span>
                {exam.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={styles.examCta}
            onClick={() => router.push("/signup")}
          >
            View all
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </section>

        {/* Social Proof Section */}
        <section id="community" className={styles.socialSection}>
          <div
            ref={flagStripRef}
            className={`${styles.socialBgScroll} ${
              isDraggingFlags ? styles.socialBgScrollDragging : ""
            }`}
            aria-label="Scrollable country flags"
            onMouseDown={handleFlagMouseDown}
            onMouseMove={handleFlagMouseMove}
            onMouseUp={endFlagDrag}
            onMouseLeave={endFlagDrag}
          >
            {AFRICAN_COUNTRIES.map((country) => {
              const isSelected = selectedCountry.code === country.code;
              return (
                <button
                  key={country.code}
                  type="button"
                  className={`${styles.socialCard} ${
                    isSelected ? styles.socialCardActive : ""
                  }`}
                  onClick={() => {
                    if (!dragStateRef.current.moved) {
                      setSelectedCountry(country);
                    }
                  }}
                >
                  <Image
                    src={`https://flagcdn.com/w320/${country.code}.png`}
                    alt={`${country.name} flag`}
                    width={185}
                    height={290}
                    draggable={false}
                    className={styles.socialCardImg}
                  />
                  <span className={styles.socialCardShade}>{country.name}</span>
                </button>
              );
            })}
          </div>
          <div className={styles.socialOverlay} aria-hidden="true" />

          <div className={styles.socialContent}>
            <span className={styles.sectionGlyph} aria-hidden="true">
              <svg width="72" height="72" viewBox="0 0 64 64" fill="none">
                <path
                  d="M26 44s-14-8.4-14-18a8 8 0 0 1 14-5.2A8 8 0 0 1 40 26c0 9.6-14 18-14 18z"
                  stroke="#FD580A"
                  strokeWidth="4.5"
                  strokeLinejoin="round"
                  fill="rgba(253,88,10,0.2)"
                />
                <path
                  d="M38 48s-10-6-10-13a5.8 5.8 0 0 1 10-3.8A5.8 5.8 0 0 1 48 35c0 7-10 13-10 13z"
                  stroke="#EBFF54"
                  strokeWidth="4"
                  strokeLinejoin="round"
                />
              </svg>
            </span>

            <h2 className={styles.sectionTitle}>Millions of learners love us</h2>
            <p className={styles.sectionSubtitle}>
              Built by curious learners, for curious learners.
            </p>

            <div className={styles.statsGrid}>
              {METRICS.map((metric) => (
                <div key={metric.label} className={styles.statItem}>
                  <span className={styles.statValue}>{metric.value}</span>
                  <span className={styles.statLabel}>{metric.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Massive Rounded Footer */}
      <footer className={styles.footerWrap}>
        <div className={styles.footerCard}>
          <div className={styles.footerTop}>
            <div>
              <div className={styles.countryWrap}>
                <button
                  type="button"
                  className={styles.countryBtn}
                  onClick={() => setCountryOpen((open) => !open)}
                  aria-expanded={countryOpen}
                  aria-label="Select country"
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                    <Image
                      src={selectedCountry.flagUrl}
                      alt=""
                      width={24}
                      height={16}
                      style={{ borderRadius: 3, objectFit: "cover" }}
                    />
                    {selectedCountry.name}
                  </span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </button>

                {countryOpen ? (
                  <div className={styles.countryDropdown}>
                    {AFRICAN_COUNTRIES.map((country) => (
                      <button
                        key={country.code}
                        type="button"
                        className={styles.countryOption}
                        onClick={() => {
                          setSelectedCountry(country);
                          setCountryOpen(false);
                        }}
                      >
                        <Image
                          src={country.flagUrl}
                          alt=""
                          width={20}
                          height={14}
                          style={{ borderRadius: 2, objectFit: "cover" }}
                        />
                        {country.name}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className={styles.socials} aria-label="Social links">
                <Link href="/signup" className={styles.socialLink} aria-label="Instagram">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </Link>
                <Link href="/signup" className={styles.socialLink} aria-label="LinkedIn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M6.5 8.5A1.5 1.5 0 1 1 6.5 5.5a1.5 1.5 0 0 1 0 3zM5 10h3v9H5v-9zm5 0h2.8v1.3h.1c.4-.8 1.5-1.6 3-1.6 3.1 0 3.7 2 3.7 4.7V19h-3v-4c0-1 0-2.3-1.5-2.3s-1.7 1.1-1.7 2.2V19H10v-9z" />
                  </svg>
                </Link>
                <Link href="/signup" className={styles.socialLink} aria-label="TikTok">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M14 4h2.5c.3 2 1.7 3.4 3.5 3.7v2.6a6.3 6.3 0 0 1-3.5-1.1v5.6a5.3 5.3 0 1 1-4.5-5.2v2.7a2.6 2.6 0 1 0 2 2.5V4z" />
                  </svg>
                </Link>
              </div>
            </div>

            {FOOTER_COLUMNS.map((col) => (
              <div key={col.heading}>
                <h3 className={styles.footerColTitle}>{col.heading}</h3>
                <ul className={styles.footerList}>
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <button
                        type="button"
                        className={styles.footerLink}
                        onClick={() => navigateOrScroll(link.action)}
                      >
                        {link.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className={styles.footerBrandStage}>
            <p className={styles.footerWordmark} aria-hidden="true">
              Yuinx
            </p>
            <div className={styles.footerMascot}>
              <Image
                src="/mascot/mascot-celebrating.jpg"
                alt="Yuinx mascot"
                width={200}
                height={200}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>

        <div className={styles.legalBar}>
          <p className={styles.copyright}>© 2026 Yuinx | All rights reserved</p>
          <div className={styles.legalLinks}>
            {LEGAL_LINKS.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
