"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import NavIcon from "../../../../components/app/NavIcon";
import DesktopDualNav, {
  type QuestSubSection,
} from "../../../../components/quest/DesktopDualNav";
import FolderTabSection from "../../../../components/quest/FolderTabSection";
import { DesktopCourseCard } from "../../../../components/quest/CenterQuestCanvas";
import {
  FolderTab3DIcon,
  Search3DIcon,
  Svg3DDefs,
} from "../../../../components/quest/ThreeDSvgAssets";
import { useProfile } from "../../../../lib/profile";
import { friendlyError, webApi } from "../../../../lib/api";
import { resolveCourseProgress } from "../../../../lib/course/chapterProgress";
import { normalizeProgress } from "../../../../lib/quest/courseCardMetrics";
import { useCourseStore } from "../../../../store/courseStore";
import { useEnrollmentStore } from "../../../../store/courseEnrollmentStore";
import { useProgressStore } from "../../../../store/courseProgressStore";
import type { Course } from "../../../../types/course";

type CourseSort = "recent" | "progress" | "title";

function normalizeCategory(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export default function AllQuestCoursesPage() {
  const { getToken } = useAuth();
  const router = useRouter();
  const { profile } = useProfile();

  const courses = useCourseStore((s) => s.courses);
  const fetchCourses = useCourseStore((s) => s.fetchCourses);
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

  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [sortBy, setSortBy] = useState<CourseSort>("recent");
  const [activeSubSection, setActiveSubSection] =
    useState<QuestSubSection>("My Overview");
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
          // ignore missing courses
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [profile, enrollments, courses, getToken, upsertCourse]);

  const userId = profile?.uid ?? "";
  const interests = useMemo(() => profile?.interests ?? [], [profile]);

  const allUserCourses = useMemo(() => {
    const owned = courses
      .filter((c) => c.creatorId === userId || c.id.startsWith("generating_"))
      .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
    const seen = new Set(owned.map((c) => c.id));
    const enrolledOnly: Course[] = [];
    for (const enrollment of enrollments) {
      if (seen.has(enrollment.courseId)) continue;
      const course = courses.find((c) => c.id === enrollment.courseId);
      if (course) {
        seen.add(course.id);
        enrolledOnly.push(course);
      }
    }
    return [...owned, ...enrolledOnly];
  }, [courses, enrollments, userId]);

  const getCourseProgress = (course: Course) =>
    resolveCourseProgress(
      course,
      getEnrollmentForCourse(course.id),
      passedQuizzes,
    );

  const filterOptions = useMemo(
    () => [
      { label: "All courses", value: "all" },
      { label: "Created by me", value: "mine" },
      { label: "Enrolled", value: "enrolled" },
      { label: "Favourites", value: "favourites" },
      { label: "In Progress", value: "in_progress" },
      { label: "Completed", value: "completed" },
      ...interests.map((interest) => ({ label: interest, value: interest })),
    ],
    [interests],
  );

  const filteredCourses = useMemo(() => {
    const term = searchText.trim().toLowerCase();
    const list = allUserCourses.filter((course) => {
      const matchesSearch =
        !term ||
        course.title.toLowerCase().includes(term) ||
        course.description.toLowerCase().includes(term) ||
        course.category.toLowerCase().includes(term);

      if (!matchesSearch) return false;

      const enrollment = getEnrollmentForCourse(course.id);
      const progress = normalizeProgress(
        resolveCourseProgress(course, enrollment, passedQuizzes),
      );
      const isCompleted = Boolean(enrollment?.isCompleted || progress >= 1);

      switch (activeFilter) {
        case "all":
          return true;
        case "mine":
          return course.creatorId === userId;
        case "enrolled":
          return Boolean(enrollment);
        case "favourites":
          return course.favorite === true;
        case "in_progress":
          return !isCompleted && progress > 0;
        case "completed":
          return isCompleted;
        default:
          return (
            normalizeCategory(course.category) ===
            normalizeCategory(activeFilter)
          );
      }
    });

    const sorted = [...list];
    if (sortBy === "progress") {
      sorted.sort(
        (a, b) =>
          resolveCourseProgress(b, getEnrollmentForCourse(b.id), passedQuizzes) -
          resolveCourseProgress(a, getEnrollmentForCourse(a.id), passedQuizzes),
      );
    } else if (sortBy === "title") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }
    return sorted;
  }, [
    allUserCourses,
    searchText,
    activeFilter,
    sortBy,
    userId,
    getEnrollmentForCourse,
    passedQuizzes,
  ]);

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

  const handleSubSectionSelect = (section: QuestSubSection) => {
    setActiveSubSection(section);
    if (section === "My Overview") setActiveFilter("all");
    else if (section === "Favorites") setActiveFilter("favourites");
  };

  const filterControls = (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            flex: "1 1 240px",
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "9px 12px",
            borderRadius: 10,
            background: "#DCE4E2",
          }}
        >
          <Search3DIcon size={14} />
          <input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search all your courses and quests..."
            aria-label="Search all courses"
            style={{
              flex: 1,
              minWidth: 0,
              border: "none",
              outline: "none",
              background: "transparent",
              color: "#102024",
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
                padding: 0,
                cursor: "pointer",
                display: "flex",
              }}
            >
              <NavIcon name="close" size={13} color="#5E7175" />
            </button>
          ) : null}
        </div>

        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 12,
            fontWeight: 600,
            color: "#102024",
          }}
        >
          <span>Sort:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as CourseSort)}
            style={{
              border: "1px solid #B8C7C4",
              borderRadius: 9,
              background: "#FFFFFF",
              color: "#102024",
              padding: "7px 10px",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            <option value="recent">Pinned &amp; Recent</option>
            <option value="progress">Highest Progress</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </label>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
        {filterOptions.map((option) => {
          const active = activeFilter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setActiveFilter(option.value)}
              style={{
                border: active ? "1px solid #0F6E73" : "1px solid #B8C7C4",
                background: active ? "#0F6E73" : "#DCE4E2",
                color: active ? "#FFFFFF" : "#102024",
                borderRadius: 9999,
                padding: "6px 13px",
                fontSize: 11.5,
                fontWeight: active ? 700 : 500,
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
  );

  const courseGrid =
    filteredCourses.length === 0 ? (
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: 16,
          padding: 28,
          textAlign: "center",
          color: "#5E7175",
          fontSize: 13,
        }}
      >
        No courses match your current filter. Try clearing the search or choosing
        &ldquo;All courses&rdquo;.
      </div>
    ) : (
      <div className="quest-courses-grid">
        {filteredCourses.map((course, index) => (
          <DesktopCourseCard
            key={course.id}
            course={course}
            index={index}
            progress={getCourseProgress(course)}
            onOpen={() => router.push(`/app/course/${course.id}`)}
            onPin={() => void togglePin(course.id, getToken)}
            onFavorite={() => void toggleFavorite(course.id, getToken)}
            onDelete={() => void handleDelete(course)}
          />
        ))}
      </div>
    );

  return (
    <div className="quest-workspace-shell">
      <Svg3DDefs />

      <DesktopDualNav
        activeSubSection={activeSubSection}
        onSelectSubSection={handleSubSectionSelect}
        onOpenQuestLog={() => router.push("/app/quests")}
        onOpenUpgrade={() => router.push("/app/profile")}
      />

      <main className="quest-center-canvas" style={{ maxWidth: 1220, margin: "0 auto", width: "100%" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div>
            <button
              type="button"
              onClick={() => router.push("/app/quests")}
              style={{
                border: "none",
                background: "transparent",
                padding: 0,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                color: "#0F6E73",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                marginBottom: 6,
              }}
            >
              <NavIcon name="chevron-left" size={14} color="#0F6E73" />
              <span>Back to Quest dashboard</span>
            </button>
            <h1
              style={{
                margin: 0,
                fontSize: 28,
                fontWeight: 800,
                color: "#102024",
                letterSpacing: -0.6,
              }}
            >
              All Courses &amp; Enrolled
            </h1>
          </div>

          <span
            style={{
              padding: "7px 14px",
              borderRadius: 9999,
              background: "#E7ECEB",
              border: "1px solid #C7D3D1",
              color: "#102024",
              fontSize: 12.5,
              fontWeight: 700,
            }}
          >
            {filteredCourses.length} of {allUserCourses.length} courses
          </span>
        </div>

        <FolderTabSection
          tabLabel={
            <>
              <FolderTab3DIcon size={17} />
              <span>Course Library</span>
            </>
          }
          folderSide={
            <button
              type="button"
              onClick={() => {
                setSearchText("");
                setActiveFilter("all");
                setSortBy("recent");
              }}
              style={{
                border: "1px solid #C7D3D1",
                borderRadius: 9999,
                padding: "5px 12px",
                background: "#FFFFFF",
                color: "#5E7175",
                fontSize: 11.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Reset filters
            </button>
          }
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {filterControls}
            {courseGrid}
          </div>
        </FolderTabSection>
      </main>
    </div>
  );
}
