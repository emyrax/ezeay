"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import FolderCard from "./FolderCard";
import { CampHeaderIcon3D, CampTaskIcon3D, type CampTaskIconName } from "./CampIcons3D";
import NavIcon from "../app/NavIcon";
import { buildWeeklyStreakView } from "../../lib/camp/dashboardMetrics";
import type { DayActivity } from "../../data/stats";

interface OnboardingTaskItem {
  id: string;
  title: string;
  icon: CampTaskIconName;
  href: string;
  defaultDone: boolean;
}

const ONBOARDING_TASKS: OnboardingTaskItem[] = [
  {
    id: "math",
    title: "Mathematical Testing",
    icon: "math",
    href: "/app/tutor/quiz",
    defaultDone: true,
  },
  {
    id: "programming",
    title: "Programming Testing",
    icon: "programming",
    href: "/app/quests",
    defaultDone: true,
  },
  {
    id: "logical",
    title: "Logical Testing",
    icon: "logical",
    href: "/app/coach",
    defaultDone: true,
  },
  {
    id: "verbal",
    title: "Verbal Testing",
    icon: "verbal",
    href: "/app/tutor",
    defaultDone: false,
  },
  {
    id: "reasoning",
    title: "Reasoning Testing",
    icon: "reasoning",
    href: "/app/explore",
    defaultDone: false,
  },
  {
    id: "development",
    title: "Development Practice",
    icon: "development",
    href: "/app/quests",
    defaultDone: false,
  },
];

interface CampScheduleCardProps {
  days: DayActivity[];
  lastCheckInDate?: string | null;
  completedMissionCount?: number;
}

export default function CampScheduleCard({
  days,
  lastCheckInDate,
  completedMissionCount = 0,
}: CampScheduleCardProps) {
  const router = useRouter();
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);
  const [taskFilter, setTaskFilter] = useState<"all" | "pending" | "done">("all");
  const [completedIds, setCompletedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    const targetCount = Math.max(3, completedMissionCount);
    ONBOARDING_TASKS.forEach((task, idx) => {
      if (idx < targetCount || task.defaultDone) initial.add(task.id);
    });
    return initial;
  });

  const streakView = useMemo(
    () => buildWeeklyStreakView(days, weekOffset, lastCheckInDate),
    [days, weekOffset, lastCheckInDate],
  );

  const visibleTasks = useMemo(() => {
    if (taskFilter === "pending") {
      return ONBOARDING_TASKS.filter((t) => !completedIds.has(t.id));
    }
    if (taskFilter === "done") {
      return ONBOARDING_TASKS.filter((t) => completedIds.has(t.id));
    }
    return ONBOARDING_TASKS;
  }, [taskFilter, completedIds]);

  const cycleFilter = () => {
    setTaskFilter((prev) =>
      prev === "all" ? "pending" : prev === "pending" ? "done" : "all",
    );
  };

  const toggleTask = (taskId: string) => {
    setCompletedIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) next.delete(taskId);
      else next.add(taskId);
      return next;
    });
  };

  const selectedDay = streakView.days.find((d) => d.key === selectedDayKey);

  return (
    <FolderCard
      className="camp-card-lift"
      notchWidth={56}
      notchHeight={50}
      notchAction={
        <button
          type="button"
          onClick={cycleFilter}
          title={`Task filter: ${taskFilter}`}
          aria-label={`Filter schedule tasks (${taskFilter})`}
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
          <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7 4v16M12 4v16M17 4v16" stroke="#111827" strokeWidth="1.7" strokeLinecap="round" />
            <circle cx="7" cy="9" r="2" fill="#111827" />
            <circle cx="12" cy="15" r="2" fill="#111827" />
            <circle cx="17" cy="10" r="2" fill="#111827" />
          </svg>
        </button>
      }
      style={{ height: "100%" }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          paddingRight: 52,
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
          <CampHeaderIcon3D name="schedule" size={20} />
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
            My Schedule
          </h2>
          <p style={{ margin: "3px 0 0", fontSize: 12, color: "#6B7280" }}>
            Track the challenges time schedule
          </p>
        </div>
      </div>

      <div
        style={{
          marginTop: 18,
          borderRadius: 16,
          padding: "12px 12px 14px",
          background: "rgba(255, 255, 255, 0.42)",
          border: "1px solid rgba(255, 255, 255, 0.55)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            marginBottom: 10,
          }}
        >
          <span style={{ fontSize: 13.5, fontWeight: 700, color: "#111827" }}>
            Weekly Streak
          </span>

          <button
            type="button"
            onClick={() => setWeekOffset(0)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "5px 10px",
              borderRadius: 9,
              border: "1px solid rgba(17, 24, 39, 0.12)",
              background: "rgba(255, 255, 255, 0.65)",
              color: "#111827",
              fontSize: 11.5,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <NavIcon name="calendar" size={12} color="#111827" />
            <span>{streakView.monthLabel}</span>
            <NavIcon name="chevron-down" size={12} color="#111827" />
          </button>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <span style={{ fontSize: 11, color: "#4B5563", fontWeight: 500 }}>
            {selectedDay
              ? `${selectedDay.label} ${selectedDay.dateNumber}: ${selectedDay.count} ${selectedDay.count === 1 ? "session" : "sessions"}`
              : "Daily check-in activity"}
          </span>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              aria-label="Previous week"
              onClick={() => setWeekOffset((prev) => prev - 1)}
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                border: "1px solid rgba(17, 24, 39, 0.25)",
                background: "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <NavIcon name="chevron-left" size={12} color="#111827" />
            </button>
            <button
              type="button"
              aria-label="Next week"
              disabled={weekOffset >= 0}
              onClick={() => setWeekOffset((prev) => Math.min(0, prev + 1))}
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                border: "1px solid rgba(17, 24, 39, 0.25)",
                background: "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: weekOffset >= 0 ? "not-allowed" : "pointer",
                opacity: weekOffset >= 0 ? 0.4 : 1,
                padding: 0,
              }}
            >
              <NavIcon name="chevron-right" size={12} color="#111827" />
            </button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 6 }}>
          {streakView.days.map((day) => {
            const isSelected = selectedDayKey === day.key || (!selectedDayKey && day.isToday);
            return (
              <button
                key={day.key}
                type="button"
                onClick={() =>
                  setSelectedDayKey((prev) => (prev === day.key ? null : day.key))
                }
                style={{
                  borderRadius: 12,
                  border: isSelected
                    ? "1.5px solid #5EEAD4"
                    : "1px solid transparent",
                  padding: "8px 0",
                  background: isSelected
                    ? "linear-gradient(180deg, #35B5A2 0%, #115D63 100%)"
                    : day.isActive
                      ? "#115D63"
                      : "#165056",
                  color: "#FFFFFF",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  boxShadow: isSelected
                    ? "0 6px 14px rgba(53, 181, 162, 0.35)"
                    : "0 2px 6px rgba(6, 45, 48, 0.14)",
                }}
              >
                <span style={{ fontSize: 10, fontWeight: 500, opacity: 0.85 }}>
                  {day.label}
                </span>
                <span style={{ fontSize: 13.5, fontWeight: 800 }}>
                  {day.dateNumber}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ position: "relative", marginTop: 18, flex: 1, display: "flex", flexDirection: "column" }}>
        <div
          aria-hidden="true"
          style={{
            height: 6,
            margin: "0 22px",
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
            background: "rgba(6, 45, 48, 0.32)",
          }}
        />
        <div
          aria-hidden="true"
          style={{
            height: 6,
            margin: "0 12px",
            borderTopLeftRadius: 12,
            borderTopRightRadius: 12,
            background: "rgba(6, 45, 48, 0.62)",
          }}
        />

        <div
          style={{
            flex: 1,
            background: "#062D30",
            borderRadius: 20,
            padding: 20,
            color: "#FFFFFF",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            boxShadow: "0 14px 32px rgba(6, 45, 48, 0.25)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#FFFFFF" }}>
              Onboarding Tasks
            </h3>
            <span style={{ fontSize: 14, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>
              {completedIds.size}/{ONBOARDING_TASKS.length}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {visibleTasks.map((task) => {
              const done = completedIds.has(task.id);
              return (
                <div
                  key={task.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleTask(task.id)}
                    aria-label={`${done ? "Unmark" : "Complete"} ${task.title}`}
                    aria-pressed={done}
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      border: done ? "2px solid #35B5A2" : "2px solid transparent",
                      background: "#FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      cursor: "pointer",
                      boxShadow: done
                        ? "0 0 0 3px rgba(53, 181, 162, 0.28)"
                        : "0 4px 10px rgba(0, 0, 0, 0.2)",
                      padding: 0,
                    }}
                  >
                    <CampTaskIcon3D name={task.icon} size={20} />
                  </button>

                  <button
                    type="button"
                    onClick={() => router.push(task.href)}
                    style={{
                      flex: 1,
                      minWidth: 0,
                      border: "none",
                      background: "transparent",
                      padding: "4px 0",
                      textAlign: "left",
                      color: done ? "rgba(255,255,255,0.72)" : "#FFFFFF",
                      fontSize: 14,
                      fontWeight: 500,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {task.title}
                    </span>
                    {done ? (
                      <span
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: 9,
                          background: "rgba(53, 181, 162, 0.22)",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <NavIcon name="check" size={11} color="#5EEAD4" strokeWidth={2.5} />
                      </span>
                    ) : null}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </FolderCard>
  );
}
