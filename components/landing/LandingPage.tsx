"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useState, type CSSProperties } from "react";
import { useViewport, contentWidth, columnsFor } from "../../lib/useViewport";
import {
  ACCENTS,
  AFRICAN_COUNTRIES,
  colors,
  FAQS,
  FEATURES,
  METRICS,
  NAV,
  radii,
  STEPS,
  SUBJECT_CHIPS,
} from "./data";
import { LandingIcon, type LandingIconName } from "./LandingIcon";

function scrollToSection(id: string) {
  if (typeof document === "undefined") return;
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

export default function LandingPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAuth();
  const { width, isWide, isCompact } = useViewport();
  const glowScale = Math.max(0.42, Math.min(1, width / 1180));
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      router.replace("/app");
    }
  }, [isLoaded, isSignedIn, router]);

  const start = () => router.push("/signup");
  const signIn = () => router.push("/login");

  return (
    <div style={styles.page}>
      <div style={styles.bgGradient} />
      <div
        style={{
          ...styles.heroGlowOne,
          width: 620 * glowScale,
          height: 620 * glowScale,
          borderRadius: 310 * glowScale,
          top: -220 * glowScale,
          right: -160 * glowScale,
        }}
      />
      <div
        style={{
          ...styles.heroGlowTwo,
          width: 520 * glowScale,
          height: 520 * glowScale,
          borderRadius: 260 * glowScale,
          top: 520 * glowScale,
          left: -220 * glowScale,
        }}
      />

      <div style={styles.content}>
        <div style={styles.navWrap}>
          <div style={styles.nav}>
            <button
              type="button"
              onClick={() => scrollToSection("top")}
              style={styles.brand}
              aria-label="Yuinx home"
            >
              <Image
                src="/brand/yuinx-mark.jpg"
                alt="Yuinx"
                width={44}
                height={44}
                style={{ ...styles.brandMark, borderRadius: 12 }}
                priority
              />
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  letterSpacing: -0.6,
                  color: colors.text,
                }}
              >
                Yuinx
              </span>
            </button>

            {!isCompact ? (
              <nav style={styles.navLinks}>
                {NAV.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => scrollToSection(item.href)}
                    onMouseEnter={() => setHovered(item.label)}
                    onMouseLeave={() => setHovered(null)}
                    style={styles.navLink}
                  >
                    <span
                      style={{
                        ...styles.navLinkText,
                        color:
                          hovered === item.label
                            ? colors.text
                            : colors.textMuted,
                      }}
                    >
                      {item.label}
                    </span>
                  </button>
                ))}
              </nav>
            ) : null}

            <div style={styles.navActions}>
              {!isCompact ? (
                <button type="button" onClick={signIn} style={styles.signInButton}>
                  <span style={styles.signInText}>Sign in</span>
                </button>
              ) : null}
              <button type="button" onClick={start} style={styles.navCta}>
                <span style={styles.navCtaText}>Get started</span>
                <LandingIcon name="arrow-right" size={16} color="#FFFFFF" />
              </button>
            </div>
          </div>
        </div>

        <section style={styles.hero} id="top">
          <div
            style={{
              ...styles.heroInner,
              ...(isWide ? styles.heroInnerWide : null),
            }}
          >
            <div
              style={{
                ...styles.heroCopy,
                ...(isWide ? styles.heroCopyWide : null),
              }}
            >
              <div style={styles.heroPill}>
                <div style={styles.heroPillDots}>
                  {[AFRICAN_COUNTRIES[25], AFRICAN_COUNTRIES[38], AFRICAN_COUNTRIES[45]]
                    .filter(Boolean)
                    .map((country) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={country.code}
                        src={country.flagUrl}
                        alt=""
                        width={16}
                        height={16}
                        style={styles.pillFlag}
                      />
                    ))}
                </div>
                <span style={styles.heroPillText}>
                  Now onboarding across all 54 African countries
                </span>
              </div>

              <h1
                style={{
                  ...styles.heroTitle,
                  ...(isWide ? styles.heroTitleWide : null),
                }}
              >
                Turn your curiosity into a{" "}
                <span style={styles.heroHighlight}>path you finish.</span>
              </h1>

              <p style={styles.heroSub}>
                Yuinx is an AI-powered adaptive learning platform that builds a
                path around what you want to learn — then helps you show up long
                enough to master it.
              </p>

              <div style={styles.heroActions}>
                <button type="button" onClick={start} style={styles.heroPrimary}>
                  <span style={styles.heroPrimaryText}>Start your path</span>
                  <LandingIcon name="arrow-right" size={18} color="#FFFFFF" />
                </button>
                <button type="button" onClick={signIn} style={styles.heroSecondary}>
                  <span style={styles.heroSecondaryText}>
                    I already have an account
                  </span>
                </button>
              </div>

              <div style={styles.trustRow}>
                <TrustItem icon="check-circle" text="Free to start" />
                <TrustItem icon="devices" text="Mobile + web" />
                <TrustItem icon="wifi-off" text="Offline study tools" />
              </div>
            </div>

            <div style={styles.heroVisualWrap}>
              <HeroVisual compact={!isWide} />
            </div>
          </div>

          <div style={styles.subjectWrap}>
            {SUBJECT_CHIPS.map((subject) => (
              <div key={subject} style={styles.subjectChip}>
                <span style={styles.subjectText}>{subject}</span>
              </div>
            ))}
          </div>
        </section>

        <MetricStrip />
        <FeaturesSection width={width} />
        <HowItWorksSection width={width} />
        <AfricaSection width={width} />
        <FaqSection />
        <FinalCta onStart={start} onSignIn={signIn} width={width} />

        <footer style={styles.footer}>
          <div style={styles.footerInner}>
            <div style={styles.footerBrand}>
              <div style={styles.footerBrandRow}>
                <Image
                  src="/mascot/mascot-waving.jpg"
                  alt=""
                  width={46}
                  height={52}
                  style={{ objectFit: "contain" }}
                />
                <span style={styles.footerBrandText}>Yuinx</span>
              </div>
              <p style={styles.footerTagline}>
                An AI-powered adaptive learning platform built around your
                curiosity.
              </p>
              <div style={styles.footerAfrica}>
                <LandingIcon name="earth" size={14} color={colors.textSubtle} />
                <span style={styles.footerNote}>
                  Built for learners across Africa
                </span>
              </div>
            </div>

            <div style={styles.footerColumns}>
              <FooterColumn
                title="Product"
                links={[
                  { label: "Features", action: () => scrollToSection("features") },
                  {
                    label: "How it works",
                    action: () => scrollToSection("how-it-works"),
                  },
                  { label: "FAQ", action: () => scrollToSection("faq") },
                ]}
              />
              <FooterColumn
                title="Start"
                links={[
                  { label: "Create an account", action: start },
                  { label: "Sign in", action: signIn },
                ]}
              />
              <FooterColumn
                title="Explore"
                links={[
                  { label: "Subjects", action: () => scrollToSection("features") },
                  {
                    label: "Across Africa",
                    action: () => scrollToSection("africa"),
                  },
                ]}
              />
            </div>
          </div>
          <div style={styles.footerBottom}>
            <span style={styles.footerCopyright}>
              © 2026 Yuinx. Learn with intent.
            </span>
            <span style={styles.footerCopyright}>Made for curious minds.</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

function TrustItem({ icon, text }: { icon: LandingIconName; text: string }) {
  return (
    <div style={styles.trustItem}>
      <LandingIcon name={icon} size={14} color={colors.green} />
      <span style={styles.trustText}>{text}</span>
    </div>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; action: () => void }[];
}) {
  return (
    <div style={styles.footerColumn}>
      <span style={styles.footerColumnTitle}>{title}</span>
      {links.map((link) => (
        <button
          key={link.label}
          type="button"
          onClick={link.action}
          style={styles.footerLinkButton}
        >
          <span style={styles.footerLink}>{link.label}</span>
        </button>
      ))}
    </div>
  );
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
}) {
  return (
    <div
      style={{
        ...styles.heading,
        ...(align === "left" ? styles.headingLeft : null),
      }}
    >
      <span style={styles.eyebrow}>{eyebrow}</span>
      <h2
        style={{
          ...styles.headingTitle,
          ...(align === "left" ? styles.headingTitleLeft : null),
        }}
      >
        {title}
      </h2>
      {subtitle ? (
        <p
          style={{
            ...styles.headingSub,
            ...(align === "left" ? styles.headingSubLeft : null),
          }}
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

function MetricStrip() {
  return (
    <div style={styles.metricSection} id="metrics">
      <div style={styles.metricRow}>
        {METRICS.map((metric) => (
          <div key={metric.label} style={styles.metricCard}>
            <span style={styles.metricValue}>{metric.value}</span>
            <span style={styles.metricLabel}>{metric.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FeaturesSection({ width }: { width: number }) {
  const columns = columnsFor(width, 1, 2, 3);
  const gap = 16;
  const inner = contentWidth(width);
  const cardWidth = (inner - gap * (columns - 1)) / columns;

  return (
    <section style={styles.section} id="features">
      {width >= 1080 ? (
        <div style={styles.featureMascot} aria-hidden="true">
          <Image
            src="/mascot/mascot-waving.jpg"
            alt=""
            width={120}
            height={144}
            style={{ objectFit: "contain" }}
          />
        </div>
      ) : null}
      <SectionHeading
        eyebrow="WHY YUINX"
        title="Not another course library. A path with momentum."
        subtitle="Every part of the app is designed to turn a curious moment into a habit you can keep."
      />
      <div style={{ ...styles.grid, width: inner, gap }}>
        {FEATURES.map((feature) => {
          const accent = ACCENTS[feature.accent] ?? colors.blue;
          return (
            <div
              key={feature.title}
              style={{ ...styles.featureCard, width: cardWidth }}
            >
              <div
                style={{
                  ...styles.featureIcon,
                  backgroundColor: `${accent}1F`,
                }}
              >
                <LandingIcon
                  name={feature.icon}
                  size={22}
                  color={accent}
                />
              </div>
              <h3 style={styles.featureTitle}>{feature.title}</h3>
              <p style={styles.featureDescription}>{feature.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function HowItWorksSection({ width }: { width: number }) {
  const columns = columnsFor(width, 1, 3, 3);
  const gap = 16;
  const inner = contentWidth(width);
  const cardWidth = (inner - gap * (columns - 1)) / columns;

  return (
    <section style={styles.section} id="how-it-works">
      <SectionHeading
        eyebrow="HOW IT WORKS"
        title="Three steps from curiosity to momentum."
        subtitle="No placement exam. No overwhelming catalogue. Just a clear starting point."
      />
      <div style={{ ...styles.grid, width: inner, gap }}>
        {STEPS.map((step, index) => (
          <div key={step.number} style={{ ...styles.stepCard, width: cardWidth }}>
            <div style={styles.stepTop}>
              <span style={styles.stepNumber}>{step.number}</span>
              {index < STEPS.length - 1 ? (
                <LandingIcon
                  name="arrow-right"
                  size={18}
                  color={colors.textSubtle}
                />
              ) : (
                <LandingIcon
                  name="check-circle-outline"
                  size={18}
                  color={colors.green}
                />
              )}
            </div>
            <h3 style={styles.stepTitle}>{step.title}</h3>
            <p style={styles.stepDescription}>{step.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function AfricaSection({ width }: { width: number }) {
  const columns = columnsFor(width, 2, 4, 6);
  const gap = 10;
  const inner = contentWidth(width);
  const cardWidth = (inner - gap * (columns - 1)) / columns;

  return (
    <section style={styles.africaSection} id="africa">
      <div style={{ ...styles.africaInner, width: inner }}>
        <SectionHeading
          eyebrow="BUILT ACROSS AFRICA"
          title="All 54 countries. One place to start."
          subtitle="Country selection is live for every African country, each with its flag. Your context should shape your path."
        />
        <div style={{ ...styles.africaGrid, gap }}>
          {AFRICAN_COUNTRIES.map((country) => (
            <div
              key={country.code}
              style={{ ...styles.countryChip, width: cardWidth }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={country.flagUrl}
                alt=""
                width={28}
                height={20}
                loading="lazy"
                style={styles.countryFlag}
              />
              <span style={styles.countryName}>{country.name}</span>
            </div>
          ))}
        </div>
        <p style={styles.africaNote}>
          Missing your country? The list is intentionally focused on Africa for
          now. More regions can be added without losing your profile.
        </p>
      </div>
    </section>
  );
}

function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section style={styles.section} id="faq">
      <SectionHeading
        eyebrow="QUESTIONS"
        title="A few things worth knowing."
        subtitle="Straight answers, no fine-print theatre."
      />
      <div style={styles.faqList}>
        {FAQS.map((faq, index) => {
          const open = openIndex === index;
          return (
            <button
              key={faq.question}
              type="button"
              onClick={() => setOpenIndex(open ? null : index)}
              aria-expanded={open}
              style={{
                ...styles.faqItem,
                ...(open ? styles.faqItemOpen : null),
              }}
            >
              <div style={styles.faqQuestionRow}>
                <span style={styles.faqQuestion}>{faq.question}</span>
                <LandingIcon
                  name={open ? "minus" : "plus"}
                  size={20}
                  color={open ? colors.blueSoft : colors.textSubtle}
                />
              </div>
              {open ? <p style={styles.faqAnswer}>{faq.answer}</p> : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function FinalCta({
  onStart,
  onSignIn,
  width,
}: {
  onStart: () => void;
  onSignIn: () => void;
  width: number;
}) {
  return (
    <section style={styles.finalSection}>
      <div style={styles.finalCard}>
        <div style={styles.finalGlow} />
        {width >= 1024 ? (
          <div style={styles.finalMascot} aria-hidden="true">
            <Image
              src="/mascot/mascot-celebrating.jpg"
              alt=""
              width={104}
              height={104}
              style={{ objectFit: "contain" }}
            />
          </div>
        ) : null}
        <span style={styles.finalEyebrow}>YOUR NEXT LEVEL</span>
        <h2 style={styles.finalTitle}>
          Start with one subject.
          <br />
          Keep going with a path.
        </h2>
        <p style={styles.finalSub}>
          Build a learning habit that knows where you are and where you want to
          go.
        </p>
        <div style={styles.finalActions}>
          <button type="button" onClick={onStart} style={styles.primaryButton}>
            <span style={styles.primaryButtonText}>Start your path</span>
            <LandingIcon name="arrow-right" size={18} color="#FFFFFF" />
          </button>
          <button
            type="button"
            onClick={onSignIn}
            style={styles.secondaryButton}
          >
            <span style={styles.secondaryButtonText}>I have an account</span>
          </button>
        </div>
      </div>
    </section>
  );
}

function HeroVisual({ compact }: { compact: boolean }) {
  const rows = [
    { icon: "compass-outline" as LandingIconName, label: "Biology basics", xp: "+40 XP" },
    { icon: "robot-outline" as LandingIconName, label: "Ask the AI tutor", xp: "Live" },
    { icon: "trophy-outline" as LandingIconName, label: "Trophy unlocked", xp: "New" },
  ];

  return (
    <div
      style={{
        ...styles.heroCard,
        width: compact ? "100%" : 400,
        maxWidth: 420,
      }}
    >
      <div style={styles.heroCardHeader}>
        <div>
          <span style={styles.heroCardEyebrow}>YOUR PATH</span>
          <span style={styles.heroCardTitle}>Level 12 · Explorer</span>
        </div>
        <div style={styles.streakPill}>
          <LandingIcon name="fire" size={14} color={colors.amber} />
          <span style={styles.streakText}>14 day streak</span>
        </div>
      </div>

      <div style={styles.progressTrack}>
        <div style={styles.progressFill} />
      </div>
      <span style={styles.progressLabel}>720 / 1,000 XP to next level</span>

      <div style={styles.heroRows}>
        {rows.map((row) => (
          <div key={row.label} style={styles.heroRow}>
            <div style={styles.heroRowIcon}>
              <LandingIcon name={row.icon} size={18} color={colors.blueSoft} />
            </div>
            <span style={styles.heroRowLabel}>{row.label}</span>
            <span style={styles.heroRowXp}>{row.xp}</span>
          </div>
        ))}
      </div>

      <div style={styles.heroMascot} aria-hidden="true">
        <Image
          src="/mascot/mascot-waving.jpg"
          alt=""
          width={104}
          height={124}
          style={{ objectFit: "contain" }}
        />
      </div>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    position: "relative",
    minHeight: "100vh",
    backgroundColor: colors.bg,
    overflow: "hidden",
  },
  bgGradient: {
    position: "fixed",
    inset: 0,
    background: `linear-gradient(180deg, #07111F 0%, ${colors.bg} 50%, #05070C 100%)`,
    zIndex: 0,
  },
  heroGlowOne: {
    position: "absolute",
    backgroundColor: "rgba(47,124,255,0.13)",
    filter: "blur(40px)",
    zIndex: 0,
  },
  heroGlowTwo: {
    position: "absolute",
    backgroundColor: "rgba(124,108,255,0.08)",
    filter: "blur(40px)",
    zIndex: 0,
  },
  content: {
    position: "relative",
    zIndex: 1,
  },
  navWrap: {
    paddingInline: 24,
    paddingTop: 18,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  nav: {
    width: "100%",
    maxWidth: 1180,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 18,
  },
  brand: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    background: "transparent",
    border: "none",
    padding: 0,
    cursor: "pointer",
  },
  brandMark: { width: 50, height: 50, objectFit: "contain" },
  navLinks: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 26,
  },
  navLink: {
    paddingBlock: 8,
    background: "transparent",
    border: "none",
    cursor: "pointer",
  },
  navLinkText: {
    fontWeight: 500,
    fontSize: 13,
    transition: "color 0.15s ease",
  },
  navActions: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  signInButton: {
    paddingInline: 14,
    paddingBlock: 9,
    background: "transparent",
    border: "none",
    cursor: "pointer",
  },
  signInText: { color: colors.textMuted, fontWeight: 500, fontSize: 13 },
  navCta: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingInline: 16,
    height: 40,
    borderRadius: radii.pill,
    backgroundColor: colors.blue,
    border: "none",
    cursor: "pointer",
  },
  navCtaText: { color: "#FFFFFF", fontWeight: 600, fontSize: 13 },
  hero: {
    paddingInline: 24,
    paddingTop: 72,
    paddingBottom: 26,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  heroInner: {
    width: "100%",
    maxWidth: 1180,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 42,
  },
  heroInnerWide: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 54,
    paddingTop: 24,
  },
  heroCopy: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    maxWidth: 650,
    gap: 20,
  },
  heroCopyWide: {
    flex: 1,
    alignItems: "flex-start",
    maxWidth: 600,
  },
  heroPill: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingInline: 11,
    paddingBlock: 7,
    borderRadius: radii.pill,
    border: `1px solid ${colors.border}`,
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  heroPillDots: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  pillFlag: { width: 16, height: 16, borderRadius: 999, objectFit: "cover" },
  heroPillText: { color: colors.textMuted, fontWeight: 500, fontSize: 11 },
  heroTitle: {
    margin: 0,
    color: colors.text,
    fontWeight: 700,
    fontSize: 46,
    lineHeight: "52px",
    letterSpacing: -1.8,
    textAlign: "center",
  },
  heroTitleWide: {
    fontSize: 62,
    lineHeight: "66px",
    letterSpacing: -2.6,
    textAlign: "left",
  },
  heroHighlight: { color: colors.blueSoft },
  heroSub: {
    margin: 0,
    color: colors.textMuted,
    fontWeight: 400,
    fontSize: 16,
    lineHeight: "25px",
    textAlign: "center",
    maxWidth: 560,
  },
  heroActions: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 2,
  },
  heroPrimary: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingInline: 24,
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.blue,
    border: "none",
    cursor: "pointer",
    boxShadow: "0 8px 22px rgba(47,124,255,0.30)",
  },
  heroPrimaryText: { color: "#FFFFFF", fontWeight: 600, fontSize: 15 },
  heroSecondary: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    paddingInline: 18,
    height: 52,
    borderRadius: radii.pill,
    border: `1px solid ${colors.borderStrong}`,
    background: "transparent",
    cursor: "pointer",
  },
  heroSecondaryText: { color: colors.textMuted, fontWeight: 500, fontSize: 13 },
  trustRow: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    marginTop: 4,
  },
  trustItem: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  trustText: { color: colors.textSubtle, fontWeight: 400, fontSize: 11 },
  heroVisualWrap: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  subjectWrap: {
    width: "100%",
    maxWidth: 1040,
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginTop: 58,
  },
  subjectChip: {
    paddingInline: 12,
    paddingBlock: 7,
    borderRadius: radii.pill,
    border: `1px solid ${colors.border}`,
    backgroundColor: "rgba(255,255,255,0.025)",
  },
  subjectText: { color: colors.textSubtle, fontWeight: 400, fontSize: 11 },
  section: {
    position: "relative",
    paddingBlock: 86,
    paddingInline: 24,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 36,
  },
  featureMascot: {
    position: "absolute",
    top: 44,
    right: 28,
    opacity: 0.9,
    pointerEvents: "none",
  },
  heading: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
    maxWidth: 780,
    textAlign: "center",
  },
  headingLeft: { alignItems: "flex-start" },
  eyebrow: {
    color: colors.blueSoft,
    fontWeight: 600,
    fontSize: 11,
    letterSpacing: 2.4,
  },
  headingTitle: {
    margin: 0,
    color: colors.text,
    fontWeight: 700,
    fontSize: 40,
    lineHeight: "47px",
    letterSpacing: -1.4,
    textAlign: "center",
  },
  headingTitleLeft: { textAlign: "left" },
  headingSub: {
    margin: 0,
    color: colors.textMuted,
    fontWeight: 400,
    fontSize: 15,
    lineHeight: "23px",
    textAlign: "center",
    maxWidth: 620,
  },
  headingSubLeft: { textAlign: "left" },
  metricSection: {
    paddingInline: 24,
    paddingBottom: 22,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  metricRow: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
    maxWidth: 1180,
    width: "100%",
  },
  metricCard: {
    flex: "1 1 180px",
    paddingBlock: 16,
    paddingInline: 14,
    borderRadius: radii.md,
    border: `1px solid ${colors.border}`,
    backgroundColor: "rgba(255,255,255,0.03)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
  },
  metricValue: {
    color: colors.text,
    fontWeight: 600,
    fontSize: 22,
    letterSpacing: -0.5,
  },
  metricLabel: {
    color: colors.textSubtle,
    fontWeight: 400,
    fontSize: 10,
    textAlign: "center",
  },
  grid: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  featureCard: {
    minHeight: 190,
    padding: 22,
    borderRadius: radii.lg,
    border: `1px solid ${colors.border}`,
    backgroundColor: "rgba(14,21,36,0.72)",
    display: "flex",
    flexDirection: "column",
    gap: 13,
  },
  featureIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  featureTitle: {
    margin: 0,
    color: colors.text,
    fontWeight: 600,
    fontSize: 18,
    lineHeight: "23px",
  },
  featureDescription: {
    margin: 0,
    color: colors.textMuted,
    fontWeight: 400,
    fontSize: 13,
    lineHeight: "20px",
  },
  stepCard: {
    padding: 22,
    borderRadius: radii.lg,
    border: `1px solid ${colors.border}`,
    backgroundColor: "rgba(255,255,255,0.025)",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  stepTop: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepNumber: {
    color: colors.blueSoft,
    fontWeight: 700,
    fontSize: 30,
    letterSpacing: -1,
  },
  stepTitle: {
    margin: 0,
    color: colors.text,
    fontWeight: 600,
    fontSize: 19,
  },
  stepDescription: {
    margin: 0,
    color: colors.textMuted,
    fontWeight: 400,
    fontSize: 13,
    lineHeight: "20px",
  },
  africaSection: {
    paddingBlock: 86,
    paddingInline: 24,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    backgroundColor: "rgba(13,20,34,0.6)",
    borderTop: `1px solid ${colors.border}`,
    borderBottom: `1px solid ${colors.border}`,
  },
  africaInner: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 32,
  },
  africaGrid: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  countryChip: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingInline: 8,
    paddingBlock: 8,
    borderRadius: radii.sm,
    border: `1px solid ${colors.border}`,
    backgroundColor: colors.panel,
  },
  countryFlag: {
    width: 28,
    height: 20,
    borderRadius: 5,
    objectFit: "cover",
  },
  countryName: {
    flex: 1,
    color: colors.textMuted,
    fontWeight: 400,
    fontSize: 10,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  africaNote: {
    margin: 0,
    color: colors.textSubtle,
    fontWeight: 400,
    fontSize: 11,
    lineHeight: "17px",
    textAlign: "center",
    maxWidth: 520,
  },
  faqList: {
    width: "100%",
    maxWidth: 820,
    display: "flex",
    flexDirection: "column",
    gap: 9,
  },
  faqItem: {
    paddingInline: 18,
    paddingBlock: 16,
    borderRadius: radii.md,
    border: `1px solid ${colors.border}`,
    backgroundColor: "rgba(255,255,255,0.025)",
    display: "flex",
    flexDirection: "column",
    gap: 10,
    cursor: "pointer",
    textAlign: "left",
  },
  faqItemOpen: {
    border: "1px solid rgba(47,124,255,0.3)",
    backgroundColor: "rgba(47,124,255,0.06)",
  },
  faqQuestionRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  faqQuestion: {
    flex: 1,
    color: colors.text,
    fontWeight: 500,
    fontSize: 15,
    lineHeight: "21px",
  },
  faqAnswer: {
    margin: 0,
    color: colors.textMuted,
    fontWeight: 400,
    fontSize: 13,
    lineHeight: "21px",
    maxWidth: 700,
  },
  finalSection: {
    paddingInline: 24,
    paddingBlock: 90,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  finalCard: {
    position: "relative",
    width: "100%",
    maxWidth: 1100,
    borderRadius: 32,
    border: "1px solid rgba(47,124,255,0.28)",
    backgroundColor: colors.panel,
    paddingInline: 28,
    paddingBlock: 54,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    overflow: "hidden",
    gap: 14,
  },
  finalGlow: {
    position: "absolute",
    top: -180,
    width: 520,
    height: 380,
    borderRadius: 260,
    backgroundColor: "rgba(47,124,255,0.18)",
    filter: "blur(30px)",
  },
  finalMascot: {
    position: "absolute",
    right: 18,
    bottom: -14,
    opacity: 0.92,
    pointerEvents: "none",
  },
  finalEyebrow: {
    color: colors.blueSoft,
    fontWeight: 600,
    fontSize: 10,
    letterSpacing: 2.2,
  },
  finalTitle: {
    margin: 0,
    color: colors.text,
    fontWeight: 700,
    fontSize: 38,
    lineHeight: "44px",
    letterSpacing: -1.2,
    textAlign: "center",
  },
  finalSub: {
    margin: 0,
    color: colors.textMuted,
    fontWeight: 400,
    fontSize: 15,
    lineHeight: "23px",
    textAlign: "center",
    maxWidth: 560,
  },
  finalActions: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
    marginTop: 10,
  },
  primaryButton: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingInline: 24,
    height: 52,
    borderRadius: radii.pill,
    backgroundColor: colors.blue,
    border: "none",
    cursor: "pointer",
  },
  primaryButtonText: { color: "#FFFFFF", fontWeight: 600, fontSize: 15 },
  secondaryButton: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    paddingInline: 20,
    height: 52,
    borderRadius: radii.pill,
    border: `1px solid ${colors.borderStrong}`,
    background: "transparent",
    cursor: "pointer",
  },
  secondaryButtonText: { color: colors.textMuted, fontWeight: 500, fontSize: 14 },
  footer: {
    borderTop: `1px solid ${colors.border}`,
    backgroundColor: "rgba(5,8,14,0.8)",
    paddingInline: 24,
    paddingTop: 54,
  },
  footerInner: {
    width: "100%",
    maxWidth: 1180,
    margin: "0 auto",
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 36,
  },
  footerBrand: { maxWidth: 350, display: "flex", flexDirection: "column", gap: 12 },
  footerBrandRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  footerBrandText: { color: colors.text, fontWeight: 600, fontSize: 18 },
  footerTagline: {
    margin: 0,
    color: colors.textSubtle,
    fontWeight: 400,
    fontSize: 12,
    lineHeight: "19px",
  },
  footerAfrica: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  footerNote: { color: colors.textSubtle, fontWeight: 400, fontSize: 10 },
  footerColumns: {
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 54,
  },
  footerColumn: { display: "flex", flexDirection: "column", gap: 9 },
  footerColumnTitle: {
    color: colors.textMuted,
    fontWeight: 600,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  footerLinkButton: {
    background: "transparent",
    border: "none",
    padding: 0,
    cursor: "pointer",
    textAlign: "left",
  },
  footerLink: { color: colors.textSubtle, fontWeight: 400, fontSize: 12 },
  footerBottom: {
    width: "100%",
    maxWidth: 1180,
    margin: "0 auto",
    display: "flex",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
    paddingBlock: 22,
    marginTop: 34,
    borderTop: "1px solid rgba(255,255,255,0.06)",
  },
  footerCopyright: { color: colors.textSubtle, fontWeight: 400, fontSize: 10 },
  heroCard: {
    position: "relative",
    padding: 22,
    borderRadius: radii.xl,
    border: `1px solid ${colors.borderStrong}`,
    background:
      "linear-gradient(160deg, rgba(24,52,84,0.95) 0%, rgba(14,21,36,0.98) 100%)",
    boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    overflow: "hidden",
  },
  heroCardHeader: {
    display: "flex",
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  heroCardEyebrow: {
    display: "block",
    color: colors.blueSoft,
    fontWeight: 600,
    fontSize: 10,
    letterSpacing: 1.6,
    marginBottom: 4,
  },
  heroCardTitle: {
    display: "block",
    color: colors.text,
    fontWeight: 600,
    fontSize: 17,
  },
  streakPill: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingInline: 9,
    paddingBlock: 5,
    borderRadius: radii.pill,
    backgroundColor: "rgba(255,184,77,0.14)",
  },
  streakText: { color: colors.amber, fontWeight: 600, fontSize: 10 },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.08)",
    overflow: "hidden",
  },
  progressFill: {
    width: "72%",
    height: "100%",
    borderRadius: 999,
    background: `linear-gradient(90deg, ${colors.blue}, ${colors.violet})`,
  },
  progressLabel: { color: colors.textSubtle, fontWeight: 400, fontSize: 10 },
  heroRows: { display: "flex", flexDirection: "column", gap: 8, marginTop: 4 },
  heroRow: {
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: radii.sm,
    backgroundColor: "rgba(255,255,255,0.04)",
    border: `1px solid ${colors.border}`,
  },
  heroRowIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(47,124,255,0.14)",
  },
  heroRowLabel: {
    flex: 1,
    color: colors.text,
    fontWeight: 500,
    fontSize: 13,
  },
  heroRowXp: { color: colors.green, fontWeight: 600, fontSize: 11 },
  heroMascot: {
    position: "absolute",
    right: -6,
    bottom: -18,
    opacity: 0.95,
    pointerEvents: "none",
  },
};