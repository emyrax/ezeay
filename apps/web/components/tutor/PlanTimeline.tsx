"use client";

import NavIcon from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import {
  groupPlanByWeek,
  planSlotKey,
  planSummary,
} from "../../lib/tutor/plan";
import type { TutorPlan } from "../../types/tutor";

interface PlanTimelineProps {
  plan: TutorPlan;
  savedKeys: string[];
  startTime: string;
  onStartTimeChange: (value: string) => void;
  onAddToCalendar: () => void;
  onEdit: () => void;
}

function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

function weekday(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-NG", {
    weekday: "short",
    timeZone: "UTC",
  });
}

function dayNumber(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-NG", {
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function PlanTimeline({
  plan,
  savedKeys,
  startTime,
  onStartTimeChange,
  onAddToCalendar,
  onEdit,
}: PlanTimelineProps) {
  const theme = useThemeColors();
  const summary = planSummary(plan);
  const weeks = groupPlanByWeek(plan);

  if (plan.slots.length === 0) {
    return (
      <div
        style={{
          border: `1px solid ${theme.border}`,
          borderRadius: 20,
          background: theme.surface,
          padding: 24,
          textAlign: "center",
          color: theme.textSecondary,
        }}
      >
        <NavIcon name="calendar" size={28} color={theme.textMuted} />
        <p style={{ margin: "10px 0 0", fontSize: 14 }}>
          No study sessions fit before this exam date. Try a later date or more
          days per week.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
          gap: 10,
        }}
      >
        {[
          { label: "Sessions", value: String(summary.sessions) },
          { label: "Total time", value: formatDuration(summary.totalMinutes) },
          {
            label: "Window",
            value:
              summary.firstDate && summary.lastDate
                ? `${summary.firstDate.slice(5)} to ${summary.lastDate.slice(5)}`
                : "—",
          },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              border: `1px solid ${theme.border}`,
              borderRadius: 14,
              background: theme.surface,
              padding: "12px 14px",
            }}
          >
            <div
              style={{
                color: theme.textMuted,
                fontSize: 11,
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: 0.4,
              }}
            >
              {item.label}
            </div>
            <div
              style={{
                color: theme.text,
                fontSize: 18,
                fontWeight: 800,
                marginTop: 2,
              }}
            >
              {item.value}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          flexWrap: "wrap",
          border: `1px solid ${theme.border}`,
          borderRadius: 16,
          background: theme.surface,
          padding: 12,
        }}
      >
        <div style={{ flex: 1, minWidth: 160 }}>
          <div
            style={{
              color: theme.textSecondary,
              fontSize: 12,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: 0.4,
            }}
          >
            Daily start time
          </div>
          <div style={{ color: theme.textMuted, fontSize: 12, marginTop: 2 }}>
            Used when you add sessions to your calendar.
          </div>
        </div>
        <input
          type="time"
          value={startTime}
          onChange={(event) => onStartTimeChange(event.target.value)}
          aria-label="Daily start time"
          style={{
            height: 40,
            borderRadius: 12,
            border: `1px solid ${theme.border}`,
            background: theme.surfaceAlt,
            color: theme.text,
            fontSize: 14,
            padding: "0 10px",
          }}
        />
        <button
          type="button"
          onClick={onAddToCalendar}
          style={{
            height: 40,
            padding: "0 14px",
            borderRadius: 12,
            border: "none",
            background: theme.primary,
            color: "#FFFFFF",
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <NavIcon name="calendar" size={16} color="#FFFFFF" />
          Add to calendar
        </button>
        <button
          type="button"
          onClick={onEdit}
          style={{
            height: 40,
            padding: "0 14px",
            borderRadius: 12,
            border: `1px solid ${theme.border}`,
            background: "transparent",
            color: theme.textSecondary,
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Edit plan
        </button>
      </div>

      {weeks.map((week) => (
        <section key={week.key} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <h2
            style={{
              margin: 0,
              color: theme.textSecondary,
              fontSize: 12,
              fontWeight: 800,
              textTransform: "uppercase",
              letterSpacing: 0.6,
            }}
          >
            Week of {week.label}
          </h2>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              border: `1px solid ${theme.border}`,
              borderRadius: 16,
              background: theme.surface,
              overflow: "hidden",
            }}
          >
            {week.slots.map((slot, index) => {
              const saved = savedKeys.includes(planSlotKey(slot));
              return (
                <div
                  key={`${week.key}-${slot.date}-${slot.title}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "12px 14px",
                    borderTop:
                      index === 0 ? "none" : `1px solid ${theme.border}`,
                  }}
                >
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 12,
                      background: theme.surfaceAlt,
                      border: `1px solid ${theme.border}`,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <span
                      style={{
                        color: theme.textMuted,
                        fontSize: 10,
                        fontWeight: 700,
                        textTransform: "uppercase",
                      }}
                    >
                      {weekday(slot.date)}
                    </span>
                    <span
                      style={{
                        color: theme.text,
                        fontSize: 15,
                        fontWeight: 800,
                        lineHeight: 1.1,
                      }}
                    >
                      {dayNumber(slot.date)}
                    </span>
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        color: theme.text,
                        fontSize: 14,
                        fontWeight: 700,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {slot.title}
                    </div>
                    <div style={{ color: theme.textMuted, fontSize: 12 }}>
                      {slot.subject ? `${slot.subject} · ` : ""}
                      {slot.minutes} min
                    </div>
                  </div>

                  {saved ? (
                    <span
                      title="Added to calendar"
                      style={{ color: theme.success, display: "flex" }}
                    >
                      <NavIcon name="check-circle" size={20} />
                    </span>
                  ) : (
                    <span style={{ color: theme.border, display: "flex" }}>
                      <NavIcon name="circle" size={18} />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
