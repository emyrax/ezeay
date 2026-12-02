"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import CampSidebar, { type CampNavEntry } from "./CampSidebar";
import CampHeader from "./CampHeader";
import CampAnalyticsCard from "./CampAnalyticsCard";
import CampCompletionCard from "./CampCompletionCard";
import CampChallengesCard from "./CampChallengesCard";
import CampScheduleCard from "./CampScheduleCard";
import CheckInDialog from "./CheckInDialog";
import NavIcon from "../app/NavIcon";
import { CampSearchIcon3D } from "./CampIcons3D";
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
  const [activeNav, setActiveNav] = useState("dashboard");
  const [headerTitle, setHeaderTitle] = useState("Profile");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [checkInOpen, setCheckInOpen] = useState(false);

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

  const handleSelectNav = (entry: CampNavEntry) => {
    setActiveNav(entry.id);
    if (entry.sectionTitle) setHeaderTitle(entry.sectionTitle);
  };

  return (
    <div className="camp-workspace-shell">
      <CampSidebar
        activeItem={activeNav}
        onSelectItem={handleSelectNav}
        onOpenNotifications={() => setNotificationsOpen(true)}
        unreadNotifications={canCheckInToday ? 1 : 0}
      />

      <main className="camp-main-area">
        <CampHeader
          title={headerTitle}
          profile={profile}
          onOpenSearch={() => {
            setSearchQuery("");
            setSearchOpen(true);
          }}
          onOpenCheckIn={() => setCheckInOpen(true)}
        />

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

      {notificationsOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Camp notifications"
          onClick={() => setNotificationsOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(6, 45, 48, 0.45)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 400,
              borderRadius: 22,
              background: "#FFFFFF",
              padding: 20,
              boxShadow: "0 24px 60px rgba(6, 45, 48, 0.25)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#111827" }}>
                Notifications
              </h3>
              <button
                type="button"
                aria-label="Close notifications"
                onClick={() => setNotificationsOpen(false)}
                style={{
                  border: "none",
                  background: "#F3F4F6",
                  width: 30,
                  height: 30,
                  borderRadius: 10,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <NavIcon name="close" size={14} color="#374151" />
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: "#F1F5F4",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>
                    {canCheckInToday ? "Daily check-in ready" : "Checked in today"}
                  </div>
                  <div style={{ fontSize: 11.5, color: "#6B7280", marginTop: 2 }}>
                    Current streak: {currentStreak} {currentStreak === 1 ? "day" : "days"}
                  </div>
                </div>
                {canCheckInToday ? (
                  <button
                    type="button"
                    onClick={() => {
                      setNotificationsOpen(false);
                      setCheckInOpen(true);
                    }}
                    style={{
                      border: "none",
                      borderRadius: 9999,
                      padding: "7px 12px",
                      background: "#062D30",
                      color: "#FFFFFF",
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Check in
                  </button>
                ) : null}
              </div>

              <div
                style={{
                  padding: 12,
                  borderRadius: 14,
                  background: "#F8FAF9",
                  border: "1px solid #E5E7EB",
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>
                  XP & Rewards
                </div>
                <div style={{ fontSize: 11.5, color: "#6B7280", marginTop: 2 }}>
                  Level {profile.gamingLevel} · {profile.xp.toLocaleString()} XP · {profile.coins} coins
                </div>
              </div>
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
