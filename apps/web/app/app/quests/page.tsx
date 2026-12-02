"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import NavIcon from "../../../components/app/NavIcon";
import { Svg3DDefs, Search3DIcon } from "../../../components/quest/ThreeDSvgAssets";
import CenterQuestCanvas from "../../../components/quest/CenterQuestCanvas";
import RightTelemetryRail from "../../../components/quest/RightTelemetryRail";
import type { QuestSubSection } from "../../../components/quest/DesktopDualNav";
import GenerateQuestModal, {
  type QuestDifficulty,
} from "../../../components/quest/GenerateQuestModal";
import { useRegisterSidebarSubNav } from "../../../components/camp/SidebarSubNavContext";
import { QuestSubNavPanel } from "../../../components/camp/SidebarSubNavPanels";
import type { HackathonItem } from "../../../components/quest/questData";
import { useProfile } from "../../../lib/profile";
import { friendlyError, webApi, type ApiUserProfile } from "../../../lib/api";
import { resolveCourseProgress } from "../../../lib/course/chapterProgress";
import { useCourseStore } from "../../../store/courseStore";
import { useEnrollmentStore } from "../../../store/courseEnrollmentStore";
import { useProgressStore } from "../../../store/courseProgressStore";
import { useStatsStore } from "../../../store/statsStore";
import { useCheckInStore } from "../../../store/checkInStore";
import { useCommunityStore } from "../../../store/communityStore";
import type { Course } from "../../../types/course";
import type { GenerateCourseInput } from "../../../types/courseGeneration";

function normalizeCategory(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function formatOrdinal(rank: number): string {
  const mod100 = rank % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${rank}th`;
  switch (rank % 10) {
    case 1:
      return `${rank}st`;
    case 2:
      return `${rank}nd`;
    case 3:
      return `${rank}rd`;
    default:
      return `${rank}th`;
  }
}

function buildLearnerContext(profile: ApiUserProfile): string | undefined {
  const parts: string[] = [];
  if (profile.schoolType) parts.push(`Stage: ${profile.schoolType}`);
  if (profile.school) parts.push(`School: ${profile.school}`);
  if (profile.majorCourse) parts.push(`Field: ${profile.majorCourse}`);
  const subjects = profile.subjects.slice(0, 6);
  if (subjects.length > 0) parts.push(`Subjects: ${subjects.join(", ")}`);
  const interests = profile.interests.slice(0, 6);
  if (interests.length > 0) parts.push(`Interests: ${interests.join(", ")}`);
  const goals = profile.learningGoals.slice(0, 6);
  if (goals.length > 0) parts.push(`Learning goals: ${goals.join(", ")}`);
  return parts.length > 0 ? parts.join(". ") : undefined;
}

export default function QuestsPage() {
  const { getToken } = useAuth();
  const router = useRouter();
  const { profile, save } = useProfile();

  const courses = useCourseStore((s) => s.courses);
  const courseError = useCourseStore((s) => s.error);
  const fetchCourses = useCourseStore((s) => s.fetchCourses);
  const generateCourse = useCourseStore((s) => s.generateCourse);
  const togglePin = useCourseStore((s) => s.togglePin);
  const toggleFavorite = useCourseStore((s) => s.toggleFavorite);
  const deleteCourse = useCourseStore((s) => s.deleteCourse);
  const upsertCourse = useCourseStore((s) => s.upsertCourse);

  const enrollments = useEnrollmentStore((s) => s.enrollments);
  const fetchEnrollments = useEnrollmentStore((s) => s.fetchEnrollments);
  const getEnrollmentForCourse = useEnrollmentStore(
    (s) => s.getEnrollmentForCourse,
  );
  const progressLoaded = useProgressStore((s) => s.loaded);
  const loadProgress = useProgressStore((s) => s.loadProgress);
  const loadProgressFromDetails = useProgressStore(
    (s) => s.loadProgressFromDetails,
  );
  const passedQuizzes = useProgressStore((s) => s.passedQuizzes);

  const days = useStatsStore((s) => s.days);
  const loadDays = useStatsStore((s) => s.loadDays);
  const currentStreak = useCheckInStore((s) => s.currentStreak);
  const lastCheckInDate = useCheckInStore((s) => s.lastCheckInDate);
  const loadCheckIn = useCheckInStore((s) => s.load);
  const communityOverview = useCommunityStore((s) => s.overview);
  const fetchCommunity = useCommunityStore((s) => s.fetch);

  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeSubSection, setActiveSubSection] =
    useState<QuestSubSection>("My Overview");
  const [createOpen, setCreateOpen] = useState(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState("");
  const [questLogOpen, setQuestLogOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [activeHackathon, setActiveHackathon] = useState<HackathonItem | null>(
    null,
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const attemptedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!progressLoaded) loadProgress();
  }, [progressLoaded, loadProgress]);

  useEffect(() => {
    for (const enrollment of enrollments) {
      if (enrollment.progressDetails) {
        loadProgressFromDetails(enrollment.courseId, enrollment.progressDetails);
      }
    }
  }, [enrollments, loadProgressFromDetails]);

  useEffect(() => {
    if (!profile) return;
    fetchCourses(profile.uid, getToken);
    fetchEnrollments(profile.uid, getToken);
    loadDays(profile.uid, getToken);
    loadCheckIn(profile.uid, getToken);
    fetchCommunity(getToken).catch(() => {});
  }, [
    profile,
    getToken,
    fetchCourses,
    fetchEnrollments,
    loadDays,
    loadCheckIn,
    fetchCommunity,
  ]);

  useEffect(() => {
    if (!profile || enrollments.length === 0) return;
    let cancelled = false;
    (async () => {
      const token = await getToken();
      if (!token || cancelled) return;
      const missing = enrollments.filter(
        (e) =>
          !attemptedRef.current.has(e.courseId) &&
          !courses.some((c) => c.id === e.courseId),
      );
      for (const enrollment of missing) {
        attemptedRef.current.add(enrollment.courseId);
        try {
          const course = await webApi.getCourse(enrollment.courseId, token);
          if (cancelled) return;
          await upsertCourse(course);
        } catch {
          // course may have been removed; skip
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [profile, enrollments, courses, getToken, upsertCourse]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "f") {
        if (typeof window !== "undefined" && window.innerWidth >= 1024) {
          event.preventDefault();
          setGlobalQuery("");
          setGlobalSearchOpen(true);
        }
      } else if (event.key === "Escape") {
        setGlobalSearchOpen(false);
        setQuestLogOpen(false);
        setUpgradeOpen(false);
        setActiveHackathon(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const userId = profile?.uid ?? "";
  const interests = useMemo(() => profile?.interests ?? [], [profile]);

  const userCourses = useMemo(
    () =>
      courses
        .filter(
          (c) => c.creatorId === userId || c.id.startsWith("generating_"),
        )
        .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)),
    [courses, userId],
  );

  const enrolledCourses = useMemo(() => {
    const seen = new Set<string>();
    const result: Course[] = [];
    for (const enrollment of enrollments) {
      if (seen.has(enrollment.courseId)) continue;
      seen.add(enrollment.courseId);
      const course = courses.find((c) => c.id === enrollment.courseId);
      if (course && course.creatorId !== userId) result.push(course);
    }
    return result;
  }, [enrollments, courses, userId]);

  const questStats = useMemo(() => {
    const owned = userCourses.filter((c) => !c.id.startsWith("generating_"));
    const all = [...owned, ...enrolledCourses];
    let inProgress = 0;
    let completed = 0;
    for (const course of all) {
      const enrollment = getEnrollmentForCourse(course.id);
      const progress = resolveCourseProgress(course, enrollment, passedQuizzes);
      if (enrollment?.isCompleted || progress >= 1) {
        completed += 1;
        continue;
      }
      if (progress > 0) inProgress += 1;
    }
    return {
      total: all.length,
      inProgress,
      completed,
      gems: profile?.coins ?? 0,
    };
  }, [
    userCourses,
    enrolledCourses,
    getEnrollmentForCourse,
    passedQuizzes,
    profile?.coins,
  ]);

  const filterOptions = useMemo(
    () => [
      { label: "All interests", value: "all" },
      { label: "Enrolled", value: "enrolled" },
      { label: "Favourites", value: "favourites" },
      ...interests.map((interest) => ({ label: interest, value: interest })),
    ],
    [interests],
  );

  const filteredCourses = useMemo(() => {
    const term = searchText.trim().toLowerCase();
    return userCourses.filter((course) => {
      const matchesSearch =
        !term ||
        course.title.toLowerCase().includes(term) ||
        course.description.toLowerCase().includes(term) ||
        course.category.toLowerCase().includes(term);
      const matchesFavourite =
        activeFilter !== "favourites" || course.favorite === true;
      const matchesEnrolled =
        activeFilter !== "enrolled" || !!getEnrollmentForCourse(course.id);
      const matchesInterest =
        activeFilter === "all" ||
        activeFilter === "enrolled" ||
        activeFilter === "favourites" ||
        normalizeCategory(course.category) === normalizeCategory(activeFilter);
      return (
        matchesSearch && matchesFavourite && matchesEnrolled && matchesInterest
      );
    });
  }, [userCourses, searchText, activeFilter, getEnrollmentForCourse]);

  const desktopCourses = useMemo(() => {
    const term = searchText.trim().toLowerCase();
    const filteredEnrolled = enrolledCourses.filter((course) => {
      const matchesSearch =
        !term ||
        course.title.toLowerCase().includes(term) ||
        course.description.toLowerCase().includes(term) ||
        course.category.toLowerCase().includes(term);
      const matchesFavourite =
        activeFilter !== "favourites" || course.favorite === true;
      const matchesInterest =
        activeFilter === "all" ||
        activeFilter === "enrolled" ||
        activeFilter === "favourites" ||
        normalizeCategory(course.category) === normalizeCategory(activeFilter);
      return matchesSearch && matchesFavourite && matchesInterest;
    });

    if (activeFilter === "enrolled") {
      return filteredEnrolled;
    }

    const seen = new Set(filteredCourses.map((c) => c.id));
    return [
      ...filteredCourses,
      ...filteredEnrolled.filter((c) => !seen.has(c.id)),
    ];
  }, [filteredCourses, enrolledCourses, searchText, activeFilter]);

  const getCourseProgress = (course: Course) =>
    resolveCourseProgress(
      course,
      getEnrollmentForCourse(course.id),
      passedQuizzes,
    );

  const openCreate = () => {
    setFormError(null);
    setCreateOpen(true);
  };

  const handleCreate = async (payload: {
    prompt: string;
    category: string;
    difficulty: QuestDifficulty;
    personalised: boolean;
  }) => {
    if (!profile) return;
    const trimmed = payload.prompt.trim();
    const resolvedCategory = payload.category.trim();
    if (trimmed.length < 10) {
      setFormError("Describe what you want to learn in at least 10 characters.");
      return;
    }
    if (!resolvedCategory) {
      setFormError("Add a category or interest name.");
      return;
    }

    setSubmitting(true);
    setFormError(null);

    const alreadySaved = (profile.interests ?? []).some(
      (interest) => interest.toLowerCase() === resolvedCategory.toLowerCase(),
    );
    if (!alreadySaved) {
      save({ interests: [...(profile.interests ?? []), resolvedCategory] }).catch(
        () => {},
      );
    }

    const input: GenerateCourseInput = {
      prompt: trimmed,
      title: trimmed.split("\n")[0].slice(0, 50),
      description: trimmed,
      category: resolvedCategory,
      difficulty: payload.difficulty,
      creatorName: profile.displayName ?? undefined,
      creatorAvatar: profile.photoURL ?? undefined,
      learningGoals: profile.learningGoals,
      personalizationContext: payload.personalised
        ? buildLearnerContext(profile)
        : undefined,
    };

    setSearchText("");
    setActiveFilter("all");
    setCreateOpen(false);
    setSubmitting(false);
    generateCourse(input, getToken);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (course: Course) => {
    const confirmed = window.confirm(
      `Delete "${course.title}"? This can't be undone.`,
    );
    if (!confirmed) return;
    try {
      await deleteCourse(course.id, getToken);
    } catch (err) {
      window.alert(friendlyError(err, "Failed to delete the quest."));
    }
  };

  const globalResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    return courses
      .filter((c) => !c.id.startsWith("generating_"))
      .filter(
        (c) =>
          !q ||
          c.title.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q),
      )
      .slice(0, 7);
  }, [courses, globalQuery]);

  const firstName =
    (profile?.displayName?.trim() || "Scholar").split(/\s+/)[0] || "Scholar";
  const rankLabel = communityOverview?.me?.rank
    ? formatOrdinal(communityOverview.me.rank)
    : `Lv ${profile?.gamingLevel ?? 1}`;

  useRegisterSidebarSubNav(
    () => (
      <QuestSubNavPanel
        activeSection={activeSubSection}
        onSelectSection={(section) => {
          setActiveSubSection(section);
          if (section === "My Overview") setActiveFilter("all");
          else if (section === "Favorites") setActiveFilter("favourites");
          else if (section === "AI Chat") router.push("/app/coach");
          else if (section === "Mock Interview") router.push("/app/tutor/quiz");
          else if (section === "Achievements") router.push("/app/profile");
          else if (section === "Challenges") router.push("/app/explore");
          else if (section === "Notifications") setQuestLogOpen(true);
        }}
        onOpenUpgrade={() => setUpgradeOpen(true)}
      />
    ),
    [activeSubSection, router],
    { variant: "dark" },
  );

  return (
    <div style={{ width: "100%" }}>
      <style>{`@keyframes yuinx-spin{to{transform:rotate(360deg)}}@keyframes yuinx-pulse{0%,100%{opacity:.45}50%{opacity:.9}}.quest-lift{transition:transform .18s ease, box-shadow .18s ease}.quest-lift:hover{transform:translateY(-2px)}@media (prefers-reduced-motion: reduce){.quest-lift{transition:none}.quest-lift:hover{transform:none}}`}</style>

      {/* Unified 3D Folder-Tab Dashboard across all screen sizes */}
      <div className="quest-workspace-shell">
        <Svg3DDefs />

        <CenterQuestCanvas
          firstName={firstName}
          credits={profile?.coins ?? 0}
          searchText={searchText}
          onSearchChange={setSearchText}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          filterOptions={filterOptions}
          courses={desktopCourses}
          getCourseProgress={getCourseProgress}
          courseError={courseError}
          onOpenCreate={openCreate}
          onOpenSearchModal={() => {
            setGlobalQuery("");
            setGlobalSearchOpen(true);
          }}
          onOpenCourse={(course) => router.push(`/app/course/${course.id}`)}
          onPinCourse={(course) => void togglePin(course.id, getToken)}
          onFavoriteCourse={(course) => void toggleFavorite(course.id, getToken)}
          onDeleteCourse={(course) => void handleDelete(course)}
          onApplyHackathon={(item) => setActiveHackathon(item)}
        />

        {profile ? (
          <RightTelemetryRail
            profile={profile}
            days={days}
            lastCheckInDate={lastCheckInDate}
            currentStreak={currentStreak}
            monthlyGoals={questStats.completed || questStats.total}
            rankLabel={rankLabel}
            searchText={searchText}
            onSearchChange={setSearchText}
            onOpenQuestLog={() => setQuestLogOpen(true)}
          />
        ) : null}
      </div>

      {/* Global Search Modal */}
      {globalSearchOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Global quest search"
          onClick={() => setGlobalSearchOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(8, 42, 48, 0.45)",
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
              maxWidth: 500,
              borderRadius: 20,
              background: "#FFFFFF",
              border: "1px solid #D8E2E0",
              boxShadow: "0 24px 60px rgba(4, 24, 28, 0.28)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "14px 16px",
                borderBottom: "1px solid #E7ECEB",
              }}
            >
              <Search3DIcon size={17} />
              <input
                autoFocus
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                placeholder="Search quests, topics, or courses..."
                style={{
                  flex: 1,
                  border: "none",
                  outline: "none",
                  fontSize: 14,
                  color: "#102024",
                  background: "transparent",
                }}
              />
              <button
                type="button"
                aria-label="Close global search"
                onClick={() => setGlobalSearchOpen(false)}
                style={{
                  border: "none",
                  background: "#F4F6F6",
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <NavIcon name="close" size={14} color="#5E7175" />
              </button>
            </div>
            <div style={{ maxHeight: 320, overflowY: "auto", padding: 8 }}>
              {globalResults.length === 0 ? (
                <div style={{ padding: "24px 12px", textAlign: "center", fontSize: 13, color: "#5E7175" }}>
                  No matching quests found.
                </div>
              ) : (
                globalResults.map((course) => (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => {
                      setGlobalSearchOpen(false);
                      router.push(`/app/course/${course.id}`);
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
                      <div style={{ fontSize: 13.5, fontWeight: 600, color: "#102024" }}>
                        {course.title}
                      </div>
                      <div style={{ fontSize: 11.5, color: "#5E7175", marginTop: 2 }}>
                        {course.category} · {course.difficulty}
                      </div>
                    </div>
                    <NavIcon name="chevron-right" size={14} color="#5E7175" />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      ) : null}

      {/* Quest Log Activity Modal */}
      {questLogOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quest Log"
          onClick={() => setQuestLogOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(8, 42, 48, 0.45)",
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
              maxWidth: 420,
              borderRadius: 22,
              background: "#FFFFFF",
              padding: 22,
              boxShadow: "0 24px 60px rgba(4, 24, 28, 0.28)",
              color: "#102024",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Quest Log</h3>
              <button
                type="button"
                aria-label="Close Quest Log"
                onClick={() => setQuestLogOpen(false)}
                style={{
                  border: "none",
                  background: "#F4F6F6",
                  width: 30,
                  height: 30,
                  borderRadius: 10,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <NavIcon name="close" size={14} color="#5E7175" />
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[
                { label: "Total Quests", value: questStats.total },
                { label: "In Progress", value: questStats.inProgress },
                { label: "Completed", value: questStats.completed },
                { label: "Credits", value: questStats.gems },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    borderRadius: 14,
                    padding: 14,
                    background: "#F4F6F6",
                    border: "1px solid #D8E2E0",
                  }}
                >
                  <div style={{ fontSize: 22, fontWeight: 800, color: "#0F6E73" }}>
                    {item.value}
                  </div>
                  <div style={{ fontSize: 11.5, color: "#5E7175", marginTop: 2 }}>
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Upgrade Pro Modal */}
      {upgradeOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Yuinx Premium"
          onClick={() => setUpgradeOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(8, 42, 48, 0.5)",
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
              maxWidth: 420,
              borderRadius: 22,
              background: "#0D343B",
              color: "#FFFFFF",
              padding: 24,
              boxShadow: "0 24px 60px rgba(4, 24, 28, 0.35)",
              border: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
              <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Yuinx Pro</h3>
              <button
                type="button"
                aria-label="Close upgrade modal"
                onClick={() => setUpgradeOpen(false)}
                style={{
                  border: "none",
                  background: "rgba(255,255,255,0.1)",
                  width: 30,
                  height: 30,
                  borderRadius: 10,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <NavIcon name="close" size={14} color="#FFFFFF" />
              </button>
            </div>
            <p style={{ margin: "0 0 16px", fontSize: 13, lineHeight: 1.5, color: "rgba(255,255,255,0.8)" }}>
              Unlock unlimited AI quest generation, deeper mock interviews, and priority tutor sessions.
            </p>
            <button
              type="button"
              onClick={() => {
                setUpgradeOpen(false);
                router.push("/app/profile");
              }}
              style={{
                width: "100%",
                border: "none",
                borderRadius: 12,
                padding: "11px 16px",
                background: "#1CA39E",
                color: "#FFFFFF",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Manage plan in Profile
            </button>
          </div>
        </div>
      ) : null}

      {/* Hackathon Apply Modal */}
      {activeHackathon ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeHackathon.title}
          onClick={() => setActiveHackathon(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(8, 42, 48, 0.45)",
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
              maxWidth: 420,
              borderRadius: 22,
              background: "#FFFFFF",
              color: "#102024",
              padding: 22,
              boxShadow: "0 24px 60px rgba(4, 24, 28, 0.25)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{activeHackathon.title}</h3>
              <button
                type="button"
                aria-label="Close hackathon details"
                onClick={() => setActiveHackathon(null)}
                style={{
                  border: "none",
                  background: "#F4F6F6",
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <NavIcon name="close" size={14} color="#5E7175" />
              </button>
            </div>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: "#5E7175", lineHeight: 1.5 }}>
              {activeHackathon.scopeLabel} · {activeHackathon.timeLeft}. Explore community study teams and challenge threads to prepare.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveHackathon(null);
                router.push("/app/explore");
              }}
              style={{
                width: "100%",
                border: "none",
                borderRadius: 12,
                padding: "11px 16px",
                background: "#0F6E73",
                color: "#FFFFFF",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Join via Explore
            </button>
          </div>
        </div>
      ) : null}

      {/* Generate Quest 3D Folder-Tab Modal */}
      <GenerateQuestModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        userSubjects={profile?.subjects ?? []}
        userInterests={interests}
        submitting={submitting}
        error={formError}
        getToken={getToken}
        onSubmit={handleCreate}
      />
    </div>
  );
}
