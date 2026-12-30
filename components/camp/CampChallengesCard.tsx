"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import FolderCard from "./FolderCard";
import { CampHeaderIcon3D } from "./CampIcons3D";
import NavIcon from "../app/NavIcon";
import { CHALLENGE_ARTWORK_MASCOTS } from "../../lib/mascot/catalog";
import {
  courseRating,
  courseReviewCount,
  courseTimeLeft,
  normalizeProgress,
} from "../../lib/quest/courseCardMetrics";
import { resolveCourseProgress } from "../../lib/course/chapterProgress";
import type { Course } from "../../types/course";
import type { CourseEnrollment } from "../../types/courseEnrollment";

interface CampChallengesCardProps {
  courses: Course[];
  enrollments: CourseEnrollment[];
  passedQuizzes: Record<string, boolean>;
  userName?: string;
}

interface ChallengeCardItem {
  id: string;
  title: string;
  progressPct: number;
  rating: number;
  reviews: number;
  timeLeft: string;
  thumbnailUrl?: string;
  href: string;
  accent: [string, string];
  isFallback: boolean;
}

const FALLBACK_CHALLENGES: ChallengeCardItem[] = [
  {
    id: "uiux-mock-interview",
    title: "UI/UX Mock Interview",
    progressPct: 55,
    rating: 4.8,
    reviews: 1023,
    timeLeft: "2 hours left",
    href: "/app/quests",
    accent: ["#F59E0B", "#062D30"],
    isFallback: true,
  },
  {
    id: "aptitude-questions",
    title: "Aptitude Questions",
    progressPct: 55,
    rating: 4.8,
    reviews: 1023,
    timeLeft: "2 hours left",
    href: "/app/quests",
    accent: ["#35B5A2", "#115D63"],
    isFallback: true,
  },
];

function HatchedTealProgress({ pct }: { pct: number }) {
  const safePct = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <div style={{ position: "relative", width: "100%", height: 22 }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 5,
          height: 12,
          borderRadius: 9999,
          overflow: "hidden",
          background: "#EEF1F0",
          backgroundImage:
            "repeating-linear-gradient(-55deg, rgba(156, 163, 175, 0.35) 0 3px, transparent 3px 6px)",
          boxShadow: "inset 0 1px 2px rgba(0, 0, 0, 0.08)",
        }}
      >
        <div
          style={{
            width: `${safePct}%`,
            height: "100%",
            borderRadius: 9999,
            background: "#35B5A2",
            backgroundImage:
              "linear-gradient(180deg, rgba(255,255,255,0.28), rgba(255,255,255,0) 60%), repeating-linear-gradient(-55deg, #279A89 0 3px, #35B5A2 3px 6px)",
            transition: "width 240ms ease",
          }}
        />
      </div>

      <span
        style={{
          position: "absolute",
          top: 1,
          left: `clamp(0px, calc(${safePct}% - 20px), calc(100% - 42px))`,
          minWidth: 42,
          height: 20,
          padding: "0 7px",
          borderRadius: 9999,
          background: "#FFFFFF",
          border: "1.5px solid #35B5A2",
          color: "#111827",
          fontSize: 10,
          fontWeight: 700,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 2px 6px rgba(6, 45, 48, 0.14)",
        }}
      >
        {safePct}%
      </span>
    </div>
  );
}

function ChallengeArtwork({
  title,
  accent,
  index,
}: {
  title: string;
  accent: [string, string];
  index: number;
}) {
  const mascotSrc = CHALLENGE_ARTWORK_MASCOTS[index % CHALLENGE_ARTWORK_MASCOTS.length];
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: `linear-gradient(145deg, ${accent[0]} 0%, ${accent[1]} 100%)`,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 10,
        color: "#FFFFFF",
      }}
    >
      <span
        style={{
          alignSelf: "flex-start",
          padding: "2px 6px",
          borderRadius: 9999,
          background: "rgba(255, 255, 255, 0.22)",
          fontSize: 9,
          fontWeight: 700,
          letterSpacing: 0.4,
          textTransform: "uppercase",
        }}
      >
        Quest
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={mascotSrc}
        alt=""
        width={68}
        height={68}
        style={{
          alignSelf: "center",
          width: 68,
          height: 68,
          objectFit: "contain",
          borderRadius: 14,
          background: "rgba(255,255,255,0.94)",
          padding: 3,
          boxShadow: "0 4px 10px rgba(0,0,0,0.16)",
        }}
      />
      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          opacity: 0.9,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </span>
    </div>
  );
}

export default function CampChallengesCard({
  courses,
  enrollments,
  passedQuizzes,
  userName = "Scholar",
}: CampChallengesCardProps) {
  const router = useRouter();

  const items = useMemo<ChallengeCardItem[]>(() => {
    const active = courses.filter((c) => !c.id.startsWith("generating_"));
    if (active.length === 0) return FALLBACK_CHALLENGES;

    const accents: [string, string][] = [
      ["#35B5A2", "#062D30"],
      ["#F59E0B", "#115D63"],
      ["#38BDF8", "#062D30"],
      ["#10B981", "#062D30"],
    ];

    return active.slice(0, 6).map((course, idx) => {
      const enrollment = enrollments.find((e) => e.courseId === course.id);
      const progress = resolveCourseProgress(course, enrollment, passedQuizzes);
      const progressPct = Math.round(normalizeProgress(progress) * 100);
      return {
        id: course.id,
        title: course.title,
        progressPct,
        rating: courseRating(course),
        reviews: courseReviewCount(course),
        timeLeft: courseTimeLeft(course, progress),
        thumbnailUrl: course.thumbnailUrl,
        href: `/app/course/${course.id}`,
        accent: accents[idx % accents.length],
        isFallback: false,
      };
    });
  }, [courses, enrollments, passedQuizzes]);

  const totalCount =
    courses.filter((c) => !c.id.startsWith("generating_")).length || 10;
  const visibleItems = items.slice(0, 2);

  const handleDownload = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      learner: userName,
      totalChallenges: totalCount,
      challenges: items.map((item) => ({
        title: item.title,
        progressPct: item.progressPct,
        timeLeft: item.timeLeft,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "yuinx-challenges-progress.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <FolderCard
      className="camp-card-lift"
      notchWidth={168}
      notchHeight={50}
      notchAction={
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            onClick={handleDownload}
            style={{
              height: 40,
              padding: "0 18px",
              borderRadius: 9999,
              border: "none",
              background: "#DDE1DF",
              color: "#111827",
              fontSize: 12.5,
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(6, 45, 48, 0.06)",
            }}
          >
            Download
          </button>
          <button
            type="button"
            onClick={() => router.push("/app/tutor/plan")}
            aria-label="Open study schedule planner"
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              border: "none",
              background: "#DDE1DF",
              color: "#111827",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(6, 45, 48, 0.06)",
            }}
          >
            <NavIcon name="clock" size={18} color="#111827" strokeWidth={1.9} />
          </button>
        </div>
      }
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          paddingRight: 162,
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            background: "#062D30",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            boxShadow: "0 6px 14px rgba(6, 45, 48, 0.24)",
          }}
        >
          <CampHeaderIcon3D name="challenges" size={20} />
        </div>
        <div style={{ minWidth: 0 }}>
          <h2
            style={{
              margin: 0,
              fontSize: 16.5,
              fontWeight: 700,
              color: "#111827",
              lineHeight: 1.2,
            }}
          >
            Your Challenges
          </h2>
          <p style={{ margin: "3px 0 0", fontSize: 12, color: "#6B7280" }}>
            {totalCount} {totalCount === 1 ? "Challenge" : "Challenges"}
          </p>
        </div>
      </div>

      <p
        style={{
          margin: "16px 0 14px",
          fontSize: 12.5,
          color: "#4B5563",
          fontWeight: 500,
        }}
      >
        You can resume your progress on the following active challenges
      </p>

      <div className="camp-challenges-grid">
        {visibleItems.map((item, idx) => (
          <article
            key={item.id}
            style={{
              background: "#FFFFFF",
              borderRadius: 18,
              padding: 12,
              display: "flex",
              gap: 14,
              boxShadow: "0 4px 16px rgba(6, 45, 48, 0.05)",
              minWidth: 0,
            }}
          >
            <button
              type="button"
              onClick={() => router.push(item.href)}
              aria-label={`Open ${item.title}`}
              style={{
                width: 102,
                height: 128,
                borderRadius: 14,
                overflow: "hidden",
                border: "none",
                padding: 0,
                flexShrink: 0,
                cursor: "pointer",
                background: "#F3F4F6",
              }}
            >
              {item.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.thumbnailUrl}
                  alt={item.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                <ChallengeArtwork title={item.title} accent={item.accent} index={idx} />
              )}
            </button>

            <div
              style={{
                flex: 1,
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
                paddingTop: 2,
                paddingBottom: 2,
              }}
            >
              <h3
                style={{
                  margin: 0,
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#111827",
                  lineHeight: 1.3,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {item.title}
              </h3>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 6,
                  marginTop: 10,
                  fontSize: 11,
                }}
              >
                <span style={{ color: "#6B7280", fontWeight: 500 }}>
                  Your Progress
                </span>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                    fontWeight: 700,
                    color: "#111827",
                  }}
                >
                  <span style={{ color: "#F59E0B", fontSize: 12 }}>★</span>
                  {item.rating.toFixed(1)}{" "}
                  <span style={{ color: "#6B7280", fontWeight: 500 }}>
                    ({item.reviews})
                  </span>
                </span>
              </div>

              <div style={{ marginTop: 6 }}>
                <HatchedTealProgress pct={item.progressPct} />
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                  marginTop: 8,
                  fontSize: 11,
                  color: "#6B7280",
                  fontWeight: 500,
                }}
              >
                <NavIcon name="clock" size={12} color="#6B7280" />
                <span>{item.timeLeft}</span>
              </div>

              <div
                style={{
                  marginTop: "auto",
                  paddingTop: 10,
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                <button
                  type="button"
                  onClick={() => router.push(item.href)}
                  style={{
                    border: "none",
                    background: "transparent",
                    padding: 0,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#111827",
                    cursor: "pointer",
                  }}
                >
                  <span>Resume course</span>
                  <span
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 9,
                      border: "1.4px solid #111827",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <NavIcon name="chevron-right" size={11} color="#111827" strokeWidth={2.2} />
                  </span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </FolderCard>
  );
}
