"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import FolderTabSection from "./FolderTabSection";
import {
  Clock3DIcon,
  Course3DCoverArt,
  FolderTab3DIcon,
  Globe3DBadge,
  HeroDark3DBadge,
  Plus3DActionTile,
  Search3DIcon,
  Star3DIcon,
  Striped3DProgressBar,
} from "./ThreeDSvgAssets";
import NavIcon from "../app/NavIcon";
import { MASCOT_IMAGES } from "../../lib/mascot/catalog";
import {
  courseCtaLabel,
  courseRating,
  courseReviewCount,
  courseTimeLeft,
  normalizeProgress,
} from "../../lib/quest/courseCardMetrics";
import {
  DEFAULT_QUEST_PAGE_SIZE,
  paginateQuestCourses,
} from "../../lib/quest/coursePagination";
import { mockHackathons, type HackathonItem } from "./questData";
import type { Course } from "../../types/course";

interface FilterOption {
  label: string;
  value: string;
}

interface CenterQuestCanvasProps {
  firstName: string;
  credits: number;
  searchText: string;
  onSearchChange: (value: string) => void;
  activeFilter: string;
  onFilterChange: (value: string) => void;
  filterOptions: FilterOption[];
  courses: Course[];
  getCourseProgress: (course: Course) => number;
  courseError: string | null;
  onOpenCreate: () => void;
  onOpenSearchModal: () => void;
  onOpenCourse: (course: Course) => void;
  onPinCourse: (course: Course) => void;
  onFavoriteCourse: (course: Course) => void;
  onDeleteCourse: (course: Course) => void;
  onApplyHackathon: (item: HackathonItem) => void;
}

export function DesktopCourseCard({
  course,
  index,
  progress,
  onOpen,
  onPin,
  onFavorite,
  onDelete,
}: {
  course: Course;
  index: number;
  progress: number;
  onOpen: () => void;
  onPin: () => void;
  onFavorite: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pct = Math.round(normalizeProgress(progress) * 100);
  const cta = courseCtaLabel(progress);
  const rating = courseRating(course);
  const reviews = courseReviewCount(course);
  const timeLeft = courseTimeLeft(course, progress);

  if (course.id.startsWith("generating_")) {
    return (
      <div
        style={{
          background: "#FFFFFF",
          borderRadius: 16,
          padding: 14,
          display: "flex",
          gap: 14,
          alignItems: "center",
          boxShadow: "0 4px 16px rgba(8, 42, 48, 0.06)",
        }}
      >
        <div
          style={{
            width: 96,
            height: 112,
            borderRadius: 14,
            background: "#E7ECEB",
            animation: "yuinx-pulse 1.4s ease-in-out infinite",
            flexShrink: 0,
          }}
        />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: "#102024" }}>
            {course.title || "Generating quest…"}
          </div>
          <div style={{ fontSize: 12, color: "#5E7175" }}>
            Building chapters, lessons, and quizzes…
          </div>
          <Striped3DProgressBar percent={35} showPill />
        </div>
      </div>
    );
  }

  return (
    <article
      onMouseLeave={() => setMenuOpen(false)}
      style={{
        position: "relative",
        background: "#FFFFFF",
        borderRadius: 16,
        padding: 14,
        display: "flex",
        gap: 14,
        alignItems: "center",
        boxShadow: "0 4px 16px rgba(8, 42, 48, 0.06)",
        minWidth: 0,
      }}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${cta} ${course.title}`}
        style={{
          border: "none",
          background: "transparent",
          padding: 0,
          cursor: "pointer",
          flexShrink: 0,
        }}
      >
        <Course3DCoverArt
          variant={index % 2 === 0 ? "pink" : "purple"}
          thumbnailUrl={course.thumbnailUrl}
          title={course.title}
        />
      </button>

      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 6 }}>
          <button
            type="button"
            onClick={onOpen}
            style={{
              border: "none",
              background: "transparent",
              padding: 0,
              textAlign: "left",
              cursor: "pointer",
              minWidth: 0,
            }}
          >
            <h3
              style={{
                margin: 0,
                fontSize: 14,
                fontWeight: 700,
                color: "#102024",
                lineHeight: 1.3,
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {course.title}
            </h3>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Course options"
            style={{
              border: "none",
              background: "transparent",
              padding: 2,
              cursor: "pointer",
              color: "#5E7175",
              flexShrink: 0,
            }}
          >
            <NavIcon name="more" size={15} color="#5E7175" />
          </button>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 11,
            color: "#5E7175",
          }}
        >
          <span style={{ fontWeight: 500 }}>Your Progress</span>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              fontWeight: 700,
              color: "#102024",
            }}
          >
            <Star3DIcon size={12} />
            {rating.toFixed(1)}{" "}
            <span style={{ color: "#5E7175", fontWeight: 500 }}>({reviews})</span>
          </span>
        </div>

        <Striped3DProgressBar percent={pct} showPill />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            marginTop: 2,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              color: "#5E7175",
            }}
          >
            <Clock3DIcon size={12} />
            <span>{timeLeft}</span>
          </span>

          <button
            type="button"
            onClick={onOpen}
            style={{
              border: "none",
              background: "transparent",
              padding: 0,
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontSize: 12,
              fontWeight: 700,
              color: "#0F6E73",
              cursor: "pointer",
            }}
          >
            <span>{cta}</span>
            <NavIcon name="chevron-right" size={13} color="#0F6E73" strokeWidth={2.3} />
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          role="menu"
          style={{
            position: "absolute",
            right: 12,
            top: 38,
            zIndex: 10,
            minWidth: 146,
            borderRadius: 12,
            background: "#FFFFFF",
            border: "1px solid #D8E2E0",
            boxShadow: "0 14px 30px rgba(8, 42, 48, 0.16)",
            padding: 4,
          }}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onPin();
            }}
            style={{
              width: "100%",
              textAlign: "left",
              border: "none",
              background: "transparent",
              padding: "7px 10px",
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              color: "#102024",
              cursor: "pointer",
            }}
          >
            {course.pinned ? "Unpin quest" : "Pin quest"}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onFavorite();
            }}
            style={{
              width: "100%",
              textAlign: "left",
              border: "none",
              background: "transparent",
              padding: "7px 10px",
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              color: "#102024",
              cursor: "pointer",
            }}
          >
            {course.favorite ? "Remove favourite" : "Favourite quest"}
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onDelete();
            }}
            style={{
              width: "100%",
              textAlign: "left",
              border: "none",
              background: "transparent",
              padding: "7px 10px",
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
              color: "#DC2626",
              cursor: "pointer",
            }}
          >
            Delete quest
          </button>
        </div>
      ) : null}
    </article>
  );
}

export default function CenterQuestCanvas({
  firstName,
  credits,
  searchText,
  onSearchChange,
  activeFilter,
  onFilterChange,
  filterOptions,
  courses,
  getCourseProgress,
  courseError,
  onOpenCreate,
  onOpenSearchModal,
  onOpenCourse,
  onPinCourse,
  onFavoriteCourse,
  onDeleteCourse,
  onApplyHackathon,
}: CenterQuestCanvasProps) {
  const router = useRouter();
  const [page, setPage] = useState(1);

  const hasActiveFilter =
    activeFilter !== "all" || searchText.trim().length > 0;

  useEffect(() => {
    setPage(1);
  }, [activeFilter, searchText]);

  const pagination = useMemo(
    () =>
      paginateQuestCourses(courses, {
        page,
        pageSize: DEFAULT_QUEST_PAGE_SIZE,
        hasActiveFilter,
      }),
    [courses, page, hasActiveFilter],
  );

  return (
    <div className="quest-center-canvas">
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: -0.7,
              color: "#102024",
              lineHeight: 1.15,
            }}
          >
            Quest
          </h1>
          <p
            style={{
              margin: "6px 0 0",
              fontSize: 14,
              color: "#5E7175",
              fontWeight: 400,
            }}
          >
            Hello {firstName}, Welcome to your personal Quest dashboard!
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
            maxWidth: "100%",
          }}
        >
          <button
            type="button"
            onClick={onOpenSearchModal}
            style={{
              height: 40,
              flex: "1 1 180px",
              minWidth: 0,
              padding: "0 10px 0 14px",
              borderRadius: 9999,
              border: "1px solid #D8E2E0",
              background: "#E7ECEB",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              cursor: "pointer",
              color: "#5E7175",
              fontSize: 12.5,
              fontWeight: 500,
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Search3DIcon size={15} />
              <span>Global search</span>
            </span>
            <span
              style={{
                padding: "3px 8px",
                borderRadius: 9999,
                background: "#FFFFFF",
                color: "#102024",
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              ⌘ F
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCreate}
            style={{
              height: 40,
              padding: "0 16px",
              borderRadius: 9999,
              border: "none",
              background: "#0F6E73",
              color: "#FFFFFF",
              fontSize: 13,
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              cursor: "pointer",
              boxShadow: "0 8px 18px rgba(15, 110, 115, 0.25)",
            }}
          >
            <NavIcon name="plus" size={14} color="#FFFFFF" strokeWidth={2.4} />
            <span>New Quest</span>
          </button>

          <div
            style={{
              height: 40,
              padding: "0 14px",
              borderRadius: 9999,
              background: "#E7ECEB",
              border: "1px solid #D8E2E0",
              color: "#102024",
              fontSize: 13,
              fontWeight: 700,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span>{credits}</span>
            <span style={{ color: "#5E7175", fontWeight: 600 }}>Credits</span>
          </div>
        </div>
      </div>

      <FolderTabSection tabLabel="FOLDER-TAB">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginBottom: 16,
          }}
        >
          <HeroDark3DBadge size={44} />
          <div style={{ minWidth: 0 }}>
            <h2
              style={{
                margin: 0,
                fontSize: 20,
                fontWeight: 700,
                color: "#102024",
                lineHeight: 1.2,
              }}
            >
              My AI Quests
            </h2>
            <p style={{ margin: "3px 0 0", fontSize: 12.5, color: "#5E7175" }}>
              Build a learning path around what you&apos;re curious about.
            </p>
          </div>
        </div>

        <div
          style={{
            background: "#FFFFFF",
            borderRadius: 16,
            padding: 16,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
            boxShadow: "0 4px 14px rgba(8, 42, 48, 0.05)",
            marginBottom: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0, flex: "1 1 280px" }}>
            <Plus3DActionTile size={38} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#102024" }}>
                Start something new
              </div>
              <div style={{ fontSize: 12, color: "#5E7175", marginTop: 2, lineHeight: 1.45 }}>
                Tell the AI what you want to master. It builds chapters, quizzes, and rewards.
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            <button
              type="button"
              onClick={onOpenCreate}
              style={{
                border: "none",
                borderRadius: 10,
                padding: "10px 16px",
                background: "#1CA39E",
                color: "#FFFFFF",
                fontSize: 12.5,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                cursor: "pointer",
                boxShadow: "0 8px 18px rgba(28, 163, 158, 0.25)",
              }}
            >
              <NavIcon name="plus" size={13} color="#FFFFFF" strokeWidth={2.4} />
              <span>Generate a quest</span>
            </button>

            <button
              type="button"
              onClick={() => router.push("/app/explore")}
              style={{
                border: "1px solid #B8C7C4",
                borderRadius: 10,
                padding: "10px 16px",
                background: "#FFFFFF",
                color: "#102024",
                fontSize: 12.5,
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                cursor: "pointer",
              }}
            >
              <NavIcon name="explore" size={13} color="#102024" />
              <span>Join a quest</span>
            </button>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              flex: "1 1 220px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "8px 12px",
              borderRadius: 10,
              background: "#DCE4E2",
            }}
          >
            <Search3DIcon size={14} />
            <input
              value={searchText}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search your quests..."
              aria-label="Search your quests"
              style={{
                flex: 1,
                minWidth: 0,
                border: "none",
                outline: "none",
                background: "transparent",
                color: "#102024",
                fontSize: 12.5,
              }}
            />
            {searchText ? (
              <button
                type="button"
                aria-label="Clear quest search"
                onClick={() => onSearchChange("")}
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

          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            {filterOptions.map((option) => {
              const active = activeFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onFilterChange(option.value)}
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
      </FolderTabSection>

      {courseError ? (
        <div
          style={{
            padding: "10px 14px",
            borderRadius: 12,
            background: "#FEF2F2",
            border: "1px solid #FECACA",
            color: "#B91C1C",
            fontSize: 12.5,
          }}
        >
          {courseError}
        </div>
      ) : null}

      <FolderTabSection
        tabLabel={
          <>
            <FolderTab3DIcon size={17} />
            <span>Your Courses &amp; Enrolled</span>
          </>
        }
        folderSide={
          <>
            {pagination.totalItems > 0 ? (
              <span
                style={{
                  padding: "4px 10px",
                  borderRadius: 9999,
                  background: "#E7ECEB",
                  border: "1px solid #C7D3D1",
                  color: "#5E7175",
                  fontSize: 11.5,
                  fontWeight: 600,
                }}
              >
                Showing {pagination.startIndex}–{pagination.endIndex} of{" "}
                {pagination.totalItems}
              </span>
            ) : null}

            {pagination.isPaginated ? (
              <div style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <button
                  type="button"
                  aria-label="Previous courses page"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    border: "1px solid #C7D3D1",
                    background: "#FFFFFF",
                    color: "#102024",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: pagination.page <= 1 ? "not-allowed" : "pointer",
                    opacity: pagination.page <= 1 ? 0.45 : 1,
                    padding: 0,
                  }}
                >
                  <NavIcon name="chevron-left" size={13} color="#102024" />
                </button>
                <button
                  type="button"
                  aria-label="Next courses page"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(pagination.totalPages, p + 1))
                  }
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 8,
                    border: "1px solid #C7D3D1",
                    background: "#FFFFFF",
                    color: "#102024",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor:
                      pagination.page >= pagination.totalPages
                        ? "not-allowed"
                        : "pointer",
                    opacity:
                      pagination.page >= pagination.totalPages ? 0.45 : 1,
                    padding: 0,
                  }}
                >
                  <NavIcon name="chevron-right" size={13} color="#102024" />
                </button>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => router.push("/app/quests/courses")}
              style={{
                border: "1px solid #0F6E73",
                borderRadius: 9999,
                padding: "5px 12px",
                background: "#FFFFFF",
                color: "#0F6E73",
                fontSize: 12,
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: 4,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              <span>See all</span>
              <NavIcon name="chevron-right" size={13} color="#0F6E73" strokeWidth={2.3} />
            </button>
          </>
        }
      >
        {pagination.items.length === 0 ? (
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 16,
              padding: 24,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={
                  searchText || activeFilter !== "all"
                    ? MASCOT_IMAGES.lookingThroughBinoculars
                    : MASCOT_IMAGES.hikingWithBackpack
                }
                alt=""
                width={64}
                height={64}
                style={{
                  width: 64,
                  height: 64,
                  objectFit: "contain",
                  borderRadius: 16,
                  background: "#F4F7F6",
                  flexShrink: 0,
                }}
              />
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#102024" }}>
                  {searchText || activeFilter !== "all"
                    ? "No quests match that filter yet."
                    : "No quests yet."}
                </div>
                <div style={{ fontSize: 12, color: "#5E7175", marginTop: 3 }}>
                  Generate your first AI quest or explore courses from the community.
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenCreate}
              style={{
                border: "none",
                borderRadius: 10,
                padding: "9px 15px",
                background: "#1CA39E",
                color: "#FFFFFF",
                fontSize: 12.5,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              + Generate a quest
            </button>
          </div>
        ) : (
          <>
            <div className="quest-courses-grid">
              {pagination.items.map((course, index) => (
                <DesktopCourseCard
                  key={course.id}
                  course={course}
                  index={(pagination.page - 1) * pagination.pageSize + index}
                  progress={getCourseProgress(course)}
                  onOpen={() => onOpenCourse(course)}
                  onPin={() => onPinCourse(course)}
                  onFavorite={() => onFavoriteCourse(course)}
                  onDelete={() => onDeleteCourse(course)}
                />
              ))}
            </div>

            {pagination.isPaginated ? (
              <div
                style={{
                  marginTop: 14,
                  paddingTop: 12,
                  borderTop: "1px solid rgba(16, 32, 36, 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  flexWrap: "wrap",
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 600, color: "#43565A" }}>
                  Page {pagination.page} of {pagination.totalPages} ·{" "}
                  {pagination.pageSize} per page
                </span>

                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    style={{
                      border: "1px solid #B8C7C4",
                      borderRadius: 8,
                      padding: "5px 10px",
                      background: "#FFFFFF",
                      color: "#102024",
                      fontSize: 11.5,
                      fontWeight: 600,
                      cursor: pagination.page <= 1 ? "not-allowed" : "pointer",
                      opacity: pagination.page <= 1 ? 0.45 : 1,
                    }}
                  >
                    Previous
                  </button>

                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(
                    (pageNum) => {
                      const active = pageNum === pagination.page;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setPage(pageNum)}
                          aria-current={active ? "page" : undefined}
                          style={{
                            minWidth: 28,
                            height: 28,
                            borderRadius: 8,
                            border: active
                              ? "1px solid #0F6E73"
                              : "1px solid #B8C7C4",
                            background: active ? "#0F6E73" : "#FFFFFF",
                            color: active ? "#FFFFFF" : "#102024",
                            fontSize: 11.5,
                            fontWeight: 700,
                            cursor: "pointer",
                          }}
                        >
                          {pageNum}
                        </button>
                      );
                    },
                  )}

                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(pagination.totalPages, p + 1))
                    }
                    style={{
                      border: "1px solid #B8C7C4",
                      borderRadius: 8,
                      padding: "5px 10px",
                      background: "#FFFFFF",
                      color: "#102024",
                      fontSize: 11.5,
                      fontWeight: 600,
                      cursor:
                        pagination.page >= pagination.totalPages
                          ? "not-allowed"
                          : "pointer",
                      opacity:
                        pagination.page >= pagination.totalPages ? 0.45 : 1,
                    }}
                  >
                    Next
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </FolderTabSection>

      <section style={{ minWidth: 0 }}>
        <h2
          style={{
            margin: "0 0 12px",
            fontSize: 16,
            fontWeight: 700,
            color: "#102024",
          }}
        >
          Hackathon News
        </h2>

        <div className="quest-hackathon-grid">
          {mockHackathons.map((item) => (
            <article
              key={item.id}
              style={{
                background: "#FFFFFF",
                borderRadius: 16,
                padding: 16,
                display: "flex",
                flexDirection: "column",
                gap: 12,
                boxShadow: "0 4px 16px rgba(8, 42, 48, 0.05)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <Globe3DBadge size={36} />
                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    fontSize: 13.5,
                    fontWeight: 700,
                    color: "#102024",
                    lineHeight: 1.3,
                  }}
                >
                  {item.title}
                </div>
                <NavIcon name="more" size={14} color="#5E7175" />
              </div>

              <Striped3DProgressBar percent={item.progress} darkFill showPill />

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 11,
                  color: "#5E7175",
                  flexWrap: "wrap",
                }}
              >
                <span>{item.scopeLabel}</span>
                <span>·</span>
                <Clock3DIcon size={12} />
                <span>{item.timeLeft}</span>
              </div>

              <div
                style={{
                  paddingTop: 10,
                  borderTop: "1px solid #E7ECEB",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <button
                  type="button"
                  onClick={() => onApplyHackathon(item)}
                  style={{
                    border: "none",
                    background: "transparent",
                    padding: 0,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    fontSize: 12.5,
                    fontWeight: 700,
                    color: "#0F6E73",
                    cursor: "pointer",
                  }}
                >
                  <span>Apply</span>
                  <NavIcon name="arrow-up-right" size={13} color="#0F6E73" strokeWidth={2.2} />
                </button>
                <Globe3DBadge size={22} />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
