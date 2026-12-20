"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useRef, useState } from "react";
import { AFRICAN_COUNTRIES, METRICS } from "./data";
import styles from "./LandingPage.module.css";

type PillItem = {
  label: string;
  color: string;
  bg: string;
  symbol: "math" | "bio" | "chem" | "phys" | "lang" | "code" | "econ" | "hist" | "exam";
};

const SUBJECT_PILLS: PillItem[] = [
  { label: "Mathematics", color: "#27d436", bg: "rgba(39,212,54,0.16)", symbol: "math" },
  { label: "Biology", color: "#22c55e", bg: "rgba(34,197,94,0.16)", symbol: "bio" },
  { label: "Chemistry", color: "#10b981", bg: "rgba(16,185,129,0.16)", symbol: "chem" },
  { label: "Physics", color: "#34d399", bg: "rgba(52,211,153,0.16)", symbol: "phys" },
  { label: "English", color: "#60a5fa", bg: "rgba(96,165,250,0.16)", symbol: "lang" },
  { label: "Computer Science", color: "#38bdf8", bg: "rgba(56,189,248,0.16)", symbol: "code" },
  { label: "Economics", color: "#4ade80", bg: "rgba(74,222,128,0.16)", symbol: "econ" },
  { label: "History", color: "#a3e635", bg: "rgba(163,230,53,0.16)", symbol: "hist" },
];

const EXAM_PILLS: PillItem[] = [
  { label: "WAEC · Mathematics", color: "#27d436", bg: "rgba(39,212,54,0.18)", symbol: "exam" },
  { label: "JAMB · Physics", color: "#38bdf8", bg: "rgba(56,189,248,0.18)", symbol: "exam" },
  { label: "NECO · Biology", color: "#4ade80", bg: "rgba(74,222,128,0.18)", symbol: "exam" },
  { label: "IGCSE · Chemistry", color: "#34d399", bg: "rgba(52,211,153,0.18)", symbol: "exam" },
  { label: "SAT · Practice", color: "#60a5fa", bg: "rgba(96,165,250,0.18)", symbol: "math" },
  { label: "University · Computer Science", color: "#22c55e", bg: "rgba(34,197,94,0.18)", symbol: "code" },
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

  return (
    <div className={styles.page}>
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
              scrolled ? styles.navWordmarkHidden : ""
            }`}
          >
            Yuinx
          </span>
        </button>

        <div className={styles.navActions}>
          <button
            type="button"
            className={`${styles.navGetStarted} ${
              scrolled ? "" : styles.navGetStartedHidden
            }`}
            onClick={() => router.push("/signup")}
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
        <nav className={styles.menuDropdown} aria-label="Main navigation">
          <button
            type="button"
            className={styles.menuLink}
            onClick={() => navigateOrScroll("features")}
          >
            Features
          </button>
          <button
            type="button"
            className={styles.menuLink}
            onClick={() => navigateOrScroll("exams")}
          >
            Study plans
          </button>
          <button
            type="button"
            className={styles.menuLink}
            onClick={() => navigateOrScroll("community")}
          >
            Community
          </button>
          <div className={styles.menuDivider} />
          <button
            type="button"
            className={styles.menuLink}
            onClick={() => navigateOrScroll("/login")}
          >
            Log in
          </button>
          <button
            type="button"
            className={styles.menuLink}
            onClick={() => navigateOrScroll("/signup")}
          >
            Start learning
          </button>
        </nav>
      ) : null}

      <main>
        {/* Hero Block */}
        <section className={styles.heroWrap}>
          <div className={styles.heroCard}>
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
                onClick={() => router.push("/signup")}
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
                stroke="#27d436"
                strokeWidth="4"
                strokeLinejoin="round"
                fill="rgba(39,212,54,0.16)"
              />
              <path d="M16 10v10M11 15h10M16 42v10M11 47h10" stroke="#38bdf8" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </span>

          <h2 className={styles.sectionTitle}>
            A cool 24/7, free tutor. All you need for your exams &amp; better grades
          </h2>
          <p className={styles.sectionSubtitle}>
            All you need to solve your homework &amp; prep your exams
          </p>

          <div className={styles.featureTrack}>
            <article className={`${styles.featureCard} ${styles.cardGreen}`}>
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
                <div className={styles.mockupLine} />
                <div className={styles.mockupLineShort} />
              </div>
            </article>

            <article className={`${styles.featureCard} ${styles.cardMint}`}>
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

            <article className={`${styles.featureCard} ${styles.cardSky}`}>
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
              <rect x="10" y="14" width="44" height="38" rx="10" stroke="#38bdf8" strokeWidth="4.5" />
              <path d="M22 8v10M42 8v10M10 26h44" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
              <path d="M24 39l6 6 12-12" stroke="#27d436" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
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
                  stroke="#27d436"
                  strokeWidth="4.5"
                  strokeLinejoin="round"
                  fill="rgba(39,212,54,0.16)"
                />
                <path
                  d="M38 48s-10-6-10-13a5.8 5.8 0 0 1 10-3.8A5.8 5.8 0 0 1 48 35c0 7-10 13-10 13z"
                  stroke="#7eeea0"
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
