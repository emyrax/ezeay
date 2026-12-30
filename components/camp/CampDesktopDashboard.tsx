"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CampHeader from "./CampHeader";
import CampAnalyticsCard from "./CampAnalyticsCard";
import CampCompletionCard from "./CampCompletionCard";
import CampChallengesCard from "./CampChallengesCard";
import CampScheduleCard from "./CampScheduleCard";
import CheckInDialog from "./CheckInDialog";
import NavIcon from "../app/NavIcon";
import { CampSearchIcon3D } from "./CampIcons3D";
import { useRegisterSidebarSubNav } from "./SidebarSubNavContext";
import { CampSubNavPanel } from "./SidebarSubNavPanels";
import type { ApiUserProfile } from "../../lib/api";
import type { DayActivity } from "../../data/stats";
import type { Course } from "../../types/course";
import type { CourseEnrollment } from "../../types/courseEnrollment";

interface CampDesktopDashboardProps {
  profile: ApiUserProfile;
  days: DayActivity[];
  courses: Course[];
  enrollments: CourseEnrollment[];
  passedQuizzes: Record<string, boolean>;
  lastCheckInDate?: string | null;
  currentStreak: number;
  completedMissionCount: number;
  canCheckInToday: boolean;
  getToken: () => Promise<string | null>;
}

const QUICK_ROUTES = [
  { label: "My Courses & Quests", subtitle: "Browse or generate a learning path", href: "/app/quests" },
  { label: "Explore Community", subtitle: "Threads, reels, and peer challenges", href: "/app/explore" },
  { label: "AI Coach", subtitle: "Chat with your personal learning coach", href: "/app/coach" },
  { label: "AI Tutor", subtitle: "Interactive practice, plans, and quizzes", href: "/app/tutor" },
  { label: "Profile & Trophies", subtitle: "Manage skills, bio, and achievements", href: "/app/profile" },
  { label: "Tutor Settings", subtitle: "Customize teaching style and exam goals", href: "/app/tutor/settings" },
];

export default function CampDesktopDashboard({
  profile,
  days,
  courses,
  enrollments,
  passedQuizzes,
  lastCheckInDate,
  currentStreak,
  completedMissionCount,
  canCheckInToday,
  getToken,
}: CampDesktopDashboardProps) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [checkInOpen, setCheckInOpen] = useState(false);

  useRegisterSidebarSubNav(
    () => (
      <CampSubNavPanel
        onOpenSearch={() => {
          setSearchQuery("");
          setSearchOpen(true);
        }}
        onOpenCheckIn={() => setCheckInOpen(true)}
        onNavigate={(href) => router.push(href)}
      />
    ),
    [router],
    { variant: "dark" },
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const courseMatches = courses
      .filter((c) => !c.id.startsWith("generating_"))
      .filter(
        (c) =>
          !q ||
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q),
      )
      .slice(0, 5)
      .map((c) => ({
        id: `course-${c.id}`,
        label: c.title,
        subtitle: `${c.category} · ${c.difficulty}`,
        href: `/app/course/${c.id}`,
      }));

    const routeMatches = QUICK_ROUTES.filter(
      (r) =>
        !q ||
        r.label.toLowerCase().includes(q) ||
        r.subtitle.toLowerCase().includes(q),
    ).map((r) => ({
      id: `route-${r.href}`,
      label: r.label,
      subtitle: r.subtitle,
      href: r.href,
    }));

    return [...courseMatches, ...routeMatches].slice(0, 8);
  }, [courses, searchQuery]);

  return (
    <div className="camp-workspace-shell">
      <main className="camp-main-area">
        <CampHeader
          title="Camp"
          profile={profile}
          onOpenSearch={() => {
            setSearchQuery("");
            setSearchOpen(true);
          }}
          onOpenCheckIn={() => setCheckInOpen(true)}
        />

        <section
          aria-label="Daily streak status"
          style={{
            marginBottom: 16,
            padding: "12px 16px",
            borderRadius: 18,
            background: canCheckInToday
              ? "linear-gradient(135deg, #0D343B 0%, #115D63 100%)"
              : "#FFFFFF",
            border: canCheckInToday
              ? "1px solid rgba(75, 225, 200, 0.3)"
              : "1px solid rgba(17, 24, 39, 0.08)",
            boxShadow: canCheckInToday
              ? "0 10px 24px rgba(6, 45, 48, 0.16)"
              : "0 4px 14px rgba(6, 45, 48, 0.05)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
            <span
              aria-hidden="true"
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                background: canCheckInToday
                  ? "rgba(251, 191, 36, 0.2)"
                  : "#ECFDF5",
                border: canCheckInToday
                  ? "1px solid rgba(251, 191, 36, 0.45)"
                  : "1px solid #A7F3D0",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <NavIcon
                name={canCheckInToday ? "fire" : "check-circle"}
                size={19}
                color={canCheckInToday ? "#FBBF24" : "#059669"}
              />
            </span>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: canCheckInToday ? "#FFFFFF" : "#111827",
                  lineHeight: 1.25,
                }}
              >
                {currentStreak > 0
                  ? `${currentStreak}-day learning streak`
                  : "Start your learning streak today"}
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  color: canCheckInToday
                    ? "rgba(255, 255, 255, 0.8)"
                    : "#6B7280",
                  marginTop: 2,
                }}
              >
                {canCheckInToday
                  ? "Check in now to lock in today’s XP and keep your momentum alive."
                  : "You’re checked in for today. Come back tomorrow to extend your streak."}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCheckInOpen(true)}
            style={{
              border: canCheckInToday ? "none" : "1px solid #D1FAE5",
              borderRadius: 12,
              padding: "9px 15px",
              background: canCheckInToday ? "#35B5A2" : "#ECFDF5",
              color: canCheckInToday ? "#052E2B" : "#047857",
              fontSize: 13,
              fontWeight: 800,
              cursor: "pointer",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {canCheckInToday ? "Check in today" : "View streak"}
          </button>
        </section>

        <div className="camp-bento-grid">
          <div className="camp-bento-main">
            <div className="camp-top-cards">
              <CampAnalyticsCard days={days} />
              <CampCompletionCard
                courses={courses}
                enrollments={enrollments}
                passedQuizzes={passedQuizzes}
              />
            </div>

            <CampChallengesCard
              courses={courses}
              enrollments={enrollments}
              passedQuizzes={passedQuizzes}
              userName={profile.displayName || "Scholar"}
            />
          </div>

          <div className="camp-bento-side">
            <CampScheduleCard
              days={days}
              lastCheckInDate={lastCheckInDate}
              completedMissionCount={completedMissionCount}
            />
          </div>
        </div>
      </main>

      {searchOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global search"
          onClick={() => setSearchOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(6, 45, 48, 0.45)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "center",
            padding: "88px 16px 24px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 520,
              borderRadius: 20,
              background: "#FFFFFF",
              border: "1px solid rgba(17, 24, 39, 0.08)",
              boxShadow: "0 24px 60px rgba(6, 45, 48, 0.25)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "14px 16px",
                borderBottom: "1px solid #E5E7EB",
              }}
            >
              <CampSearchIcon3D size={18} />
              <input
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses, challenges, or tools..."
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  fontSize: 14,
                  color: "#111827",
                  background: "transparent",
                }}
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                style={{
                  border: "none",
                  background: "#F3F4F6",
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <NavIcon name="close" size={14} color="#374151" />
              </button>
            </div>

            <div style={{ maxHeight: 340, overflowY: "auto", padding: 8 }}>
              {searchResults.length === 0 ? (
                <div
                  style={{
                    padding: "24px 12px",
                    textAlign: "center",
                    color: "#6B7280",
                    fontSize: 13,
                  }}
                >
                  No matching courses or tools found.
                </div>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      router.push(item.href);
                    }}
                    style={{
                      width: "100%",
                      border: "none",
                      background: "transparent",
                      padding: "10px 12px",
                      borderRadius: 12,
                      textAlign: "left",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13.5,
                          fontWeight: 600,
                          color: "#111827",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.label}
                      </div>
                      <div style={{ fontSize: 11.5, color: "#6B7280", marginTop: 2 }}>
                        {item.subtitle}
                      </div>
                    </div>
                    <NavIcon name="chevron-right" size={14} color="#9CA3AF" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}

      <CheckInDialog
        visible={checkInOpen}
        onClose={() => setCheckInOpen(false)}
        getToken={getToken}
      />
    </div>
  );
}
