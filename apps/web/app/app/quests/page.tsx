"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import NavIcon from "../../../components/app/NavIcon";
import QuestGlyph3D from "../../../components/quest/QuestGlyph3D";
import { iconTile3D } from "../../../components/quest/questVisuals";
import QuestSidebar from "../../../components/quest/QuestSidebar";
import QuestRightRail, {
  ProfileSummary,
  WeeklyStreak,
  SpecialChallenges,
} from "../../../components/quest/QuestRightRail";
import QuestOverviewCard from "../../../components/quests/QuestOverviewCard";
import {
  CourseResumeCarousel,
  HackathonCarousel,
} from "../../../components/quest/QuestCarousels";
import { QUEST_LAYOUT } from "../../../components/quest/questData";
import { useProfile } from "../../../lib/profile";
import { friendlyError, webApi, type ApiUserProfile } from "../../../lib/api";
import { normalizeProgress } from "../../../lib/quest/courseCardMetrics";
import { useThemeColors } from "../../../hooks/useTheme";
import { useResponsive } from "../../../hooks/useResponsive";
import { useTabBarInset } from "../../../hooks/useTabBarInset";
import { useCourseStore } from "../../../store/courseStore";
import { useEnrollmentStore } from "../../../store/courseEnrollmentStore";
import type { Course } from "../../../types/course";
import type { GenerateCourseInput } from "../../../types/courseGeneration";

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const;

function normalizeCategory(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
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
  const theme = useThemeColors();
  const { width } = useResponsive();
  const tabBarInset = useTabBarInset(98);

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

  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [createOpen, setCreateOpen] = useState(false);

  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState<string>("Beginner");
  const [personalised, setPersonalised] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const attemptedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!profile) return;
    fetchCourses(profile.uid, getToken);
    fetchEnrollments(profile.uid, getToken);
  }, [profile, getToken, fetchCourses, fetchEnrollments]);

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
      if (enrollment?.isCompleted) {
        completed += 1;
        continue;
      }
      const progress = enrollment?.progress ?? course.progress ?? 0;
      if (progress > 0) inProgress += 1;
    }
    return {
      total: all.length,
      inProgress,
      completed,
      gems: profile?.coins ?? 0,
    };
  }, [userCourses, enrolledCourses, getEnrollmentForCourse, profile?.coins]);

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

  const isEnrolledFilter = activeFilter === "enrolled";
  const showEnrolledSection =
    (activeFilter === "all" || isEnrolledFilter) &&
    (enrolledCourses.length > 0 || isEnrolledFilter);

  const getCourseProgress = (course: Course) =>
    normalizeProgress(
      getEnrollmentForCourse(course.id)?.progress ?? course.progress,
    );

  const openCreate = () => {
    setFormError(null);
    if (!category && interests.length > 0) setCategory(interests[0]);
    setCreateOpen(true);
  };

  const handleCreate = async () => {
    if (!profile) return;
    const trimmed = description.trim();
    if (trimmed.length < 10) {
      setFormError("Describe what you want to learn in at least 10 characters.");
      return;
    }
    const resolvedCategory = category.trim();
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
      difficulty,
      creatorName: profile.displayName ?? undefined,
      creatorAvatar: profile.photoURL ?? undefined,
      learningGoals: profile.learningGoals,
      personalizationContext: personalised
        ? buildLearnerContext(profile)
        : undefined,
    };

    setDescription("");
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

  const wide = width >= 768;
  const isDesktop = width >= 1280;
  const isTablet = width >= 768 && width < 1280;
  const isPhone = width < 768;

  return (
    <div
      style={{
        width: "100%",
        padding: isPhone ? "14px 14px" : "18px 20px",
        paddingBottom: tabBarInset + 24,
      }}
    >
      <style>{`@keyframes yuinx-spin{to{transform:rotate(360deg)}}@keyframes yuinx-pulse{0%,100%{opacity:.45}50%{opacity:.9}}.quest-lift{transition:transform .18s ease, box-shadow .18s ease}.quest-lift:hover{transform:translateY(-2px)}@media (prefers-reduced-motion: reduce){.quest-lift{transition:none}.quest-lift:hover{transform:none}}`}</style>

      <div
        style={{
          display: isDesktop ? "grid" : "flex",
          gridTemplateColumns: isDesktop
            ? `${QUEST_LAYOUT.sidebarWidth}px minmax(0,1fr) ${QUEST_LAYOUT.rightRailWidth}px`
            : undefined,
          flexDirection: isPhone ? "column" : "row",
          alignItems: "flex-start",
          gap: 18,
          maxWidth: 1480,
          margin: "0 auto",
        }}
      >
        {!isPhone ? <QuestSidebar compact={isTablet} /> : null}

        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 16,
          marginBottom: 18,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={iconTile3D(theme.accent, theme.primary, wide ? 52 : 46, 16)}>
            <QuestGlyph3D name="compass" size={wide ? 30 : 26} />
          </div>
          <div>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: 1.2,
                textTransform: "uppercase",
                color: theme.textMuted,
              }}
            >
              Quest log
            </div>
            <h1
              style={{
                margin: "4px 0 0",
                fontSize: wide ? 30 : 25,
                fontWeight: 800,
                letterSpacing: -0.8,
                color: theme.text,
              }}
            >
              My AI Quests
            </h1>
            <p style={{ margin: "6px 0 0", fontSize: 13, color: theme.textSecondary }}>
              Build a learning path around what you&apos;re curious about.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 12px",
              borderRadius: 99,
              border: `1px solid ${theme.border}`,
              background: theme.surface,
              backgroundImage: `linear-gradient(180deg, #F59E0B14, transparent)`,
              fontSize: 12,
              fontWeight: 800,
              color: "#F59E0B",
              boxShadow: "0 8px 20px -14px #F59E0B99, inset 0 1px 0 rgba(255,255,255,0.08)",
            }}
          >
            <QuestGlyph3D name="gem" size={17} />
            {profile?.coins ?? 0}
          </span>
          <button
            type="button"
            onClick={openCreate}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "9px 14px",
              borderRadius: 14,
              border: "none",
              background: `linear-gradient(135deg,${theme.tabActive},${theme.accent})`,
              color: "#FFFFFF",
              fontSize: 12.5,
              fontWeight: 800,
              cursor: "pointer",
              boxShadow: `0 10px 22px ${theme.primary}44, inset 0 1px 0 rgba(255,255,255,0.35)`,
            }}
          >
            <NavIcon name="plus" size={15} color="#FFFFFF" strokeWidth={2.2} />
            New quest
          </button>
        </div>
      </div>

      <div
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 22,
          border: `1px solid ${theme.border}`,
          background: theme.surface,
          backgroundImage: `radial-gradient(120% 140% at 0% 0%, ${theme.primary}1F 0%, transparent 55%), radial-gradient(120% 160% at 100% 100%, ${theme.accent}18 0%, transparent 60%)`,
          boxShadow: `0 14px 34px ${theme.shadow}14, inset 0 1px 0 rgba(255,255,255,0.06)`,
          padding: wide ? "20px 24px" : 18,
          marginBottom: 22,
          display: "flex",
          flexWrap: wide ? "nowrap" : "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 15,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: `linear-gradient(145deg, ${theme.accent}, ${theme.primary})`,
              boxShadow: `0 8px 20px ${theme.primary}55, inset 0 1px 0 rgba(255,255,255,0.5), inset 0 -6px 12px rgba(0,0,0,0.18)`,
            }}
          >
            <QuestGlyph3D name="spark" size={26} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: theme.text }}>
              Start something new
            </div>
            <p
              style={{
                margin: "3px 0 0",
                fontSize: 12,
                color: theme.textSecondary,
                lineHeight: 1.5,
                maxWidth: 460,
              }}
            >
              Tell the AI what you want to master. It builds chapters, lessons,
              quizzes, and rewards around your goal.
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", flexShrink: 0 }}>
          <button
            type="button"
            onClick={openCreate}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "10px 16px",
              borderRadius: 12,
              border: "none",
              background: `linear-gradient(180deg, ${theme.accent}, ${theme.primary})`,
              color: "#FFFFFF",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: `0 8px 18px ${theme.primary}44, inset 0 1px 0 rgba(255,255,255,0.35)`,
            }}
          >
            <NavIcon name="sparkles" size={14} color="#FFFFFF" />
            Generate a quest
          </button>
          <button
            type="button"
            onClick={() => router.push("/app/explore")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              padding: "10px 16px",
              borderRadius: 12,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              color: theme.textSecondary,
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
            }}
          >
            <NavIcon name="explore" size={14} color={theme.textSecondary} />
            Join a quest
          </button>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 12,
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            flex: "1 1 220px",
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "9px 12px",
            borderRadius: 13,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
          }}
        >
          <NavIcon name="explore" size={15} color={theme.textMuted} />
          <input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search your quests"
            style={{
              flex: 1,
              minWidth: 0,
              border: "none",
              outline: "none",
              background: "transparent",
              color: theme.text,
              fontSize: 13,
            }}
          />
          {searchText ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setSearchText("")}
              style={{
                border: "none",
                background: "transparent",
                color: theme.textMuted,
                cursor: "pointer",
                display: "flex",
                padding: 0,
              }}
            >
              <NavIcon name="close" size={14} color={theme.textMuted} />
            </button>
          ) : null}
        </div>

        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
          {filterOptions.map((option) => {
            const active = activeFilter === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setActiveFilter(option.value)}
                style={{
                  border: `1px solid ${active ? theme.tabActive : theme.border}`,
                  background: active ? theme.tabActive : theme.surface,
                  color: active ? "#FFFFFF" : theme.textSecondary,
                  borderRadius: 99,
                  padding: "7px 12px",
                  fontSize: 11.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {courseError ? (
        <div
          style={{
            marginBottom: 12,
            padding: "10px 12px",
            borderRadius: 12,
            border: `1px solid ${theme.danger}`,
            color: theme.danger,
            fontSize: 12,
          }}
        >
          {courseError}
        </div>
      ) : null}

      {!isEnrolledFilter ? (
        <CourseResumeCarousel
          title="Your Courses"
          courses={filteredCourses}
          getProgress={getCourseProgress}
          onOpen={(course) => router.push(`/app/course/${course.id}`)}
          onPin={(course) => void togglePin(course.id, getToken)}
          onFavorite={(course) => void toggleFavorite(course.id, getToken)}
          onDelete={(course) => void handleDelete(course)}
          emptyLabel={
            searchText || activeFilter !== "all"
              ? "No quests match that filter yet."
              : "No quests yet. Generate your first one to get started."
          }
        />
      ) : null}

      {showEnrolledSection ? (
        <CourseResumeCarousel
          title="Enrolled"
          courses={enrolledCourses}
          getProgress={getCourseProgress}
          onOpen={(course) => router.push(`/app/course/${course.id}`)}
          emptyLabel="No enrolled quests yet — courses you join from Explore show up here."
        />
      ) : null}

      <HackathonCarousel />

      {isPhone ? (
        <>
          <ProfileSummary />
          <WeeklyStreak />
          <QuestOverviewCard
            total={questStats.total}
            inProgress={questStats.inProgress}
            completed={questStats.completed}
            gems={questStats.gems}
          />
          <SpecialChallenges />
        </>
      ) : null}

      {isTablet ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 14,
          }}
        >
          <ProfileSummary />
          <WeeklyStreak />
          <QuestOverviewCard
            total={questStats.total}
            inProgress={questStats.inProgress}
            completed={questStats.completed}
            gems={questStats.gems}
          />
          <SpecialChallenges />
        </div>
      ) : null}
        </div>

        {isDesktop ? (
          <QuestRightRail
            inProgress={questStats.inProgress}
            completed={questStats.completed}
            total={questStats.total}
            gems={questStats.gems}
          />
        ) : null}
      </div>

      {createOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setCreateOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 90,
            background: "rgba(3,10,24,0.66)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            overflowY: "auto",
          }}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 520,
              borderRadius: 24,
              border: `1px solid ${theme.border}`,
              background: theme.surface,
              padding: 22,
              boxShadow: "0 24px 60px rgba(2,10,26,0.5)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 6,
              }}
            >
              <div style={{ fontSize: 18, fontWeight: 800, color: theme.text }}>
                Generate a quest
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setCreateOpen(false)}
                style={{
                  border: "none",
                  background: theme.surfaceAlt,
                  color: theme.textSecondary,
                  width: 30,
                  height: 30,
                  borderRadius: 10,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <NavIcon name="close" size={15} color={theme.textSecondary} />
              </button>
            </div>
            <p style={{ margin: "0 0 16px", fontSize: 12, color: theme.textMuted, lineHeight: 1.5 }}>
              Describe your goal. The AI builds the chapters and lessons for you.
            </p>

            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textSecondary, marginBottom: 6 }}>
              What do you want to learn?
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={4}
              placeholder="e.g. Understand how neural networks learn, from perceptrons to backpropagation"
              style={{
                width: "100%",
                resize: "vertical",
                borderRadius: 14,
                border: `1px solid ${theme.border}`,
                background: theme.surfaceAlt,
                color: theme.text,
                padding: "11px 12px",
                fontSize: 13,
                outline: "none",
                boxSizing: "border-box",
              }}
            />

            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textSecondary, margin: "14px 0 6px" }}>
              Category
            </label>
            <input
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="e.g. Machine Learning"
              style={{
                width: "100%",
                borderRadius: 12,
                border: `1px solid ${theme.border}`,
                background: theme.surfaceAlt,
                color: theme.text,
                padding: "10px 12px",
                fontSize: 13,
                outline: "none",
                boxSizing: "border-box",
              }}
            />
            {interests.length > 0 ? (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8 }}>
                {interests.slice(0, 8).map((interest) => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => setCategory(interest)}
                    style={{
                      border: `1px solid ${category === interest ? theme.tabActive : theme.border}`,
                      background: category === interest ? theme.tabActive : "transparent",
                      color: category === interest ? "#FFFFFF" : theme.textMuted,
                      borderRadius: 99,
                      padding: "4px 9px",
                      fontSize: 10.5,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            ) : null}

            <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: theme.textSecondary, margin: "14px 0 6px" }}>
              Difficulty
            </label>
            <div style={{ display: "flex", gap: 6 }}>
              {DIFFICULTIES.map((option) => {
                const active = difficulty === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setDifficulty(option)}
                    style={{
                      flex: 1,
                      padding: "8px 10px",
                      borderRadius: 11,
                      border: `1px solid ${active ? theme.tabActive : theme.border}`,
                      background: active ? theme.tabActive : "transparent",
                      color: active ? "#FFFFFF" : theme.textSecondary,
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                marginTop: 16,
                cursor: "pointer",
                fontSize: 12,
                color: theme.textSecondary,
              }}
            >
              <input
                type="checkbox"
                checked={personalised}
                onChange={(event) => setPersonalised(event.target.checked)}
                style={{ width: 16, height: 16, accentColor: theme.tabActive }}
              />
              Personalise using my profile, interests, and goals
            </label>

            {formError ? (
              <div style={{ marginTop: 12, fontSize: 12, color: theme.danger }}>
                {formError}
              </div>
            ) : null}

            <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                style={{
                  flex: 1,
                  padding: "11px 14px",
                  borderRadius: 14,
                  border: `1px solid ${theme.border}`,
                  background: "transparent",
                  color: theme.textSecondary,
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreate}
                disabled={submitting}
                style={{
                  flex: 1.4,
                  padding: "11px 14px",
                  borderRadius: 14,
                  border: "none",
                  background: `linear-gradient(135deg,${theme.tabActive},${theme.accent})`,
                  color: "#FFFFFF",
                  fontSize: 12.5,
                  fontWeight: 800,
                  cursor: submitting ? "default" : "pointer",
                  opacity: submitting ? 0.7 : 1,
                }}
              >
                {submitting ? "Starting…" : "Generate quest"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
