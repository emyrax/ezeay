"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import NavIcon from "../../../components/app/NavIcon";
import ProgressBar from "../../../components/quests/ProgressBar";
import QuestOverviewCard from "../../../components/quests/QuestOverviewCard";
import { useProfile } from "../../../lib/profile";
import { friendlyError, webApi, type ApiUserProfile } from "../../../lib/api";
import { useThemeColors } from "../../../hooks/useTheme";
import { useResponsive } from "../../../hooks/useResponsive";
import { useTabBarInset } from "../../../hooks/useTabBarInset";
import { useCourseStore } from "../../../store/courseStore";
import { useEnrollmentStore } from "../../../store/courseEnrollmentStore";
import type { Course } from "../../../types/course";
import type { CourseEnrollment } from "../../../types/courseEnrollment";
import type { GenerateCourseInput } from "../../../types/courseGeneration";

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const;
const PAGE_SIZE = 9;

function normalizeCategory(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function formatCourseAge(iso: string): string {
  const created = new Date(iso).getTime();
  if (!Number.isFinite(created)) return "";
  const days = Math.floor((Date.now() - created) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "1d ago";
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

function difficultyColors(difficulty: string): [string, string] {
  if (difficulty === "Intermediate") {
    return ["rgba(255,152,0,0.55)", "rgba(139,92,246,0.55)"];
  }
  if (difficulty === "Advanced") {
    return ["rgba(244,67,54,0.55)", "rgba(236,72,153,0.55)"];
  }
  return ["rgba(76,175,80,0.55)", "rgba(6,182,212,0.55)"];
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
  const generating = useCourseStore((s) => s.generating);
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
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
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

  const paginatedCourses = filteredCourses.slice(0, visibleCount);
  const hasMore = paginatedCourses.length < filteredCourses.length;
  const isEnrolledFilter = activeFilter === "enrolled";
  const showEnrolledSection =
    (activeFilter === "all" || isEnrolledFilter) &&
    (enrolledCourses.length > 0 || isEnrolledFilter);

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
    setVisibleCount(PAGE_SIZE);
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

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 1180,
        margin: "0 auto",
        padding: wide ? "24px 24px" : "16px 16px",
        paddingBottom: tabBarInset + 24,
      }}
    >
      <style>{`@keyframes yuinx-spin{to{transform:rotate(360deg)}}@keyframes yuinx-pulse{0%,100%{opacity:.45}50%{opacity:.9}}`}</style>

      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 16,
          marginBottom: 18,
        }}
      >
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

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "8px 11px",
              borderRadius: 99,
              border: `1px solid ${theme.border}`,
              background: theme.surface,
              fontSize: 12,
              fontWeight: 800,
              color: "#F59E0B",
            }}
          >
            <NavIcon name="gem" size={14} color="#F59E0B" />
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
            }}
          >
            <NavIcon name="plus" size={15} color="#FFFFFF" strokeWidth={2.2} />
            New quest
          </button>
        </div>
      </div>

      <div
        style={{
          display: wide ? "grid" : "flex",
          gridTemplateColumns: wide ? "minmax(0,1fr) 320px" : undefined,
          flexDirection: wide ? undefined : "column",
          gap: 18,
          alignItems: "start",
          marginBottom: 22,
        }}
      >
        <div
          style={{
            borderRadius: 22,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            padding: 18,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 800, color: theme.text }}>
            Start something new
          </div>
          <p style={{ margin: 0, fontSize: 12, color: theme.textSecondary, lineHeight: 1.5 }}>
            Tell the AI what you want to master. It builds chapters, lessons,
            quizzes, and rewards around your goal.
          </p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={openCreate}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "9px 14px",
                borderRadius: 12,
                border: "none",
                background: theme.tabActive,
                color: "#FFFFFF",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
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
                padding: "9px 14px",
                borderRadius: 12,
                border: `1px solid ${theme.border}`,
                background: "transparent",
                color: theme.textSecondary,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <NavIcon name="explore" size={14} color={theme.textSecondary} />
              Join a quest
            </button>
          </div>
        </div>

        <QuestOverviewCard
          total={questStats.total}
          inProgress={questStats.inProgress}
          completed={questStats.completed}
          gems={questStats.gems}
        />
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
            onChange={(event) => {
              setSearchText(event.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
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
                onClick={() => {
                  setActiveFilter(option.value);
                  setVisibleCount(PAGE_SIZE);
                }}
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
        <>
          {paginatedCourses.length === 0 && !generating ? (
            <div
              style={{
                padding: 28,
                borderRadius: 20,
                border: `1px dashed ${theme.border}`,
                textAlign: "center",
                color: theme.textMuted,
                fontSize: 13,
              }}
            >
              {searchText || activeFilter !== "all"
                ? "No quests match that filter yet."
                : "No quests yet. Generate your first one to get started."}
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))",
                gap: 16,
              }}
            >
              {paginatedCourses.map((course) =>
                course.id.startsWith("generating_") ? (
                  <GeneratingCard key={course.id} theme={theme} />
                ) : (
                  <CourseCard
                    key={course.id}
                    course={course}
                    enrollment={getEnrollmentForCourse(course.id)}
                    theme={theme}
                    onOpen={() => router.push(`/app/course/${course.id}`)}
                    onPin={() => togglePin(course.id, getToken)}
                    onFavorite={() => toggleFavorite(course.id, getToken)}
                    onDelete={() => handleDelete(course)}
                  />
                ),
              )}
            </div>
          )}

          {hasMore ? (
            <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                style={{
                  padding: "9px 16px",
                  borderRadius: 12,
                  border: `1px solid ${theme.border}`,
                  background: theme.surface,
                  color: theme.textSecondary,
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Load more quests
              </button>
            </div>
          ) : null}
        </>
      ) : null}

      {showEnrolledSection ? (
        <div style={{ marginTop: 26 }}>
          <div
            style={{
              fontSize: 17,
              fontWeight: 800,
              color: theme.text,
              letterSpacing: -0.3,
              marginBottom: 12,
            }}
          >
            Enrolled
          </div>
          {enrolledCourses.length === 0 ? (
            <div
              style={{
                padding: 24,
                borderRadius: 20,
                border: `1px dashed ${theme.border}`,
                textAlign: "center",
                color: theme.textMuted,
                fontSize: 13,
              }}
            >
              No enrolled quests yet — courses you join from Explore show up here.
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))",
                gap: 16,
              }}
            >
              {enrolledCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  enrollment={getEnrollmentForCourse(course.id)}
                  theme={theme}
                  onOpen={() => router.push(`/app/course/${course.id}`)}
                />
              ))}
            </div>
          )}
        </div>
      ) : null}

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

interface ThemeTokens {
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  borderLight: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  accent: string;
  tabActive: string;
  success: string;
  danger: string;
}

function CourseCard({
  course,
  enrollment,
  theme,
  onOpen,
  onPin,
  onFavorite,
  onDelete,
}: {
  course: Course;
  enrollment?: CourseEnrollment;
  theme: ThemeTokens;
  onOpen: () => void;
  onPin?: () => void;
  onFavorite?: () => void;
  onDelete?: () => void;
}) {
  const progress = enrollment?.progress ?? course.progress ?? 0;
  const chapterCount = course.chapters?.length ?? course.totalChapters ?? 0;
  const [from, to] = difficultyColors(course.difficulty);
  const isDone = enrollment?.isCompleted === true;

  return (
    <div
      style={{
        borderRadius: 20,
        padding: 1.5,
        background: `linear-gradient(135deg,${from},${to})`,
      }}
    >
      <div
        style={{
          height: "100%",
          borderRadius: 18.5,
          background: theme.surface,
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Open ${course.title}`}
            style={{
              width: 44,
              height: 44,
              borderRadius: 13,
              flexShrink: 0,
              border: "none",
              overflow: "hidden",
              cursor: "pointer",
              padding: 0,
              background: `linear-gradient(140deg,${theme.tabActive},${theme.accent})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {course.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={course.thumbnailUrl}
                alt=""
                width={44}
                height={44}
                style={{ width: 44, height: 44, objectFit: "cover" }}
              />
            ) : (
              <NavIcon name="sparkles" size={20} color="#FFFFFF" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpen}
            style={{
              flex: 1,
              minWidth: 0,
              border: "none",
              background: "transparent",
              padding: 0,
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  fontSize: 14.5,
                  fontWeight: 800,
                  color: theme.text,
                  letterSpacing: -0.3,
                  lineHeight: 1.25,
                }}
              >
                {course.title}
              </span>
              {course.pinned ? (
                <span title="Pinned" style={{ display: "flex" }}>
                  <NavIcon name="target" size={12} color="#F59E0B" />
                </span>
              ) : null}
              {course.favorite ? (
                <span title="Favourite" style={{ display: "flex" }}>
                  <NavIcon name="heart" size={12} color="#FB7185" />
                </span>
              ) : null}
            </div>
            <div
              style={{
                marginTop: 4,
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 10.5,
                color: theme.textMuted,
                flexWrap: "wrap",
              }}
            >
              <span>{course.category}</span>
              <span>·</span>
              <span>{course.difficulty}</span>
              <span>·</span>
              <span>{chapterCount} chapters</span>
              {course.createdAt ? (
                <>
                  <span>·</span>
                  <span>{formatCourseAge(course.createdAt)}</span>
                </>
              ) : null}
            </div>
          </button>

          <span
            style={{
              flexShrink: 0,
              padding: "4px 8px",
              borderRadius: 99,
              background: isDone ? "rgba(34,197,94,0.14)" : theme.surfaceAlt,
              color: isDone ? theme.success : theme.textMuted,
              fontSize: 9.5,
              fontWeight: 800,
              letterSpacing: 0.5,
              textTransform: "uppercase",
            }}
          >
            {isDone ? "Done" : progress > 0 ? "Active" : "New"}
          </span>
        </div>

        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 10.5,
              fontWeight: 600,
              color: theme.textSecondary,
              marginBottom: 6,
            }}
          >
            <span>Progress</span>
            <span>{Math.round(progress * 100)}%</span>
          </div>
          <ProgressBar
            progress={progress}
            trackColor={theme.surfaceAlt}
            filledColors={[theme.accent, theme.primary]}
            height={6}
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            marginTop: "auto",
          }}
        >
          <button
            type="button"
            onClick={onOpen}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 5,
              padding: "7px 11px",
              borderRadius: 10,
              border: "none",
              background: theme.surfaceAlt,
              color: theme.tabActive,
              fontSize: 11,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            <NavIcon name="play" size={12} color={theme.tabActive} />
            {isDone ? "Review" : progress > 0 ? "Continue" : "Start"}
          </button>

          {onPin || onFavorite || onDelete ? (
            <div style={{ display: "flex", gap: 4 }}>
              {onPin ? (
                <IconButton
                  label="Pin quest"
                  onClick={onPin}
                  theme={theme}
                  color={course.pinned ? "#F59E0B" : theme.textMuted}
                >
                  <NavIcon
                    name="target"
                    size={14}
                    color={course.pinned ? "#F59E0B" : theme.textMuted}
                  />
                </IconButton>
              ) : null}
              {onFavorite ? (
                <IconButton
                  label="Favourite quest"
                  onClick={onFavorite}
                  theme={theme}
                  color={course.favorite ? "#FB7185" : theme.textMuted}
                >
                  <NavIcon
                    name="heart"
                    size={14}
                    color={course.favorite ? "#FB7185" : theme.textMuted}
                  />
                </IconButton>
              ) : null}
              {onDelete ? (
                <IconButton
                  label="Delete quest"
                  onClick={onDelete}
                  theme={theme}
                  color={theme.danger}
                >
                  <NavIcon name="close" size={13} color={theme.danger} />
                </IconButton>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  theme,
  color,
  children,
}: {
  label: string;
  onClick: () => void;
  theme: ThemeTokens;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      style={{
        width: 28,
        height: 28,
        borderRadius: 9,
        border: `1px solid ${theme.border}`,
        background: "transparent",
        color,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

function GeneratingCard({ theme }: { theme: ThemeTokens }) {
  return (
    <div
      style={{
        borderRadius: 20,
        padding: 1.5,
        background: `linear-gradient(135deg,${theme.tabActive}55,${theme.accent}55)`,
      }}
    >
      <div
        style={{
          height: "100%",
          borderRadius: 18.5,
          background: theme.surface,
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 12,
          minHeight: 168,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              border: `2px solid ${theme.surfaceAlt}`,
              borderTopColor: theme.tabActive,
              animation: "yuinx-spin 900ms linear infinite",
            }}
          />
          <div style={{ flex: 1 }}>
            <div
              style={{
                height: 12,
                width: "70%",
                borderRadius: 6,
                background: theme.surfaceAlt,
                animation: "yuinx-pulse 1.4s ease-in-out infinite",
              }}
            />
            <div
              style={{
                height: 9,
                width: "45%",
                borderRadius: 6,
                background: theme.surfaceAlt,
                marginTop: 8,
                animation: "yuinx-pulse 1.4s ease-in-out infinite",
              }}
            />
          </div>
        </div>
        <div style={{ fontSize: 12, color: theme.textMuted }}>
          Generating your quest… this usually takes under a minute.
        </div>
        <div
          style={{
            marginTop: "auto",
            height: 6,
            borderRadius: 99,
            background: theme.surfaceAlt,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: "45%",
              height: "100%",
              borderRadius: 99,
              background: `linear-gradient(90deg,${theme.tabActive},${theme.accent})`,
              animation: "yuinx-pulse 1.4s ease-in-out infinite",
            }}
          />
        </div>
      </div>
    </div>
  );
}
