"use client";

import React, { forwardRef, useEffect, useMemo, useState } from "react";
import {
  DAILY_ACTIVITY_GOAL,
  buildMonthGrid,
  getCurrentStreak,
  getDailyEnergyScore,
  getDayDetail,
  shiftMonth,
} from "@yuinx/core";
import NavIcon from "@/components/app/NavIcon";
import ActivityDayDetail from "@/components/camp/ActivityDayDetail";
import ActivityMonthGrid from "@/components/camp/ActivityMonthGrid";
import EnergyScoreGauge from "@/components/camp/EnergyScoreGauge";
import { cardDepth, glassSurface } from "@/components/quest/questVisuals";
import { useThemeColors } from "@/hooks/useTheme";
import { useResponsive } from "@/hooks/useResponsive";
import { useStatsStore } from "@/store/statsStore";
import { useCheckInStore } from "@/store/checkInStore";
import { useEnrollmentStore } from "@/store/courseEnrollmentStore";

type DailyEnergyCardProps = {
  courseId?: string;
};

export const DailyEnergyCard = forwardRef<HTMLDivElement, DailyEnergyCardProps>(
  function DailyEnergyCard({ courseId }, ref) {
    const theme = useThemeColors();
    const { isWebWide } = useResponsive();
    const days = useStatsStore((s) => s.days);
    const loadedDays = useStatsStore((s) => s.loaded);
    const checkInStreak = useCheckInStore((s) => s.currentStreak);
    const enrollment = useEnrollmentStore((s) =>
      courseId ? s.enrollments.find((e) => e.courseId === courseId) : undefined,
    );

    const [today, setToday] = useState<Date | null>(null);
    const [cursor, setCursor] = useState<{ year: number; month: number } | null>(
      null,
    );
    const [selectedKey, setSelectedKey] = useState<string | null>(null);

    useEffect(() => {
      const now = new Date();
      setToday(now);
      setCursor({ year: now.getUTCFullYear(), month: now.getUTCMonth() });
    }, []);

    const energyScore = useMemo(
      () => (today ? getDailyEnergyScore(days, DAILY_ACTIVITY_GOAL, today) : 0),
      [days, today],
    );

    const activityStreak = useMemo(
      () => (today ? getCurrentStreak(days, today) : 0),
      [days, today],
    );
    const streak = Math.max(activityStreak, checkInStreak);

    const monthGrid = useMemo(() => {
      if (!cursor || !today) return null;
      return buildMonthGrid(cursor.year, cursor.month, days, today);
    }, [cursor, today, days]);

    const selectedDetail = useMemo(() => {
      if (!selectedKey) return null;
      return getDayDetail(selectedKey, days, DAILY_ACTIVITY_GOAL);
    }, [selectedKey, days]);

    const lastAccessedDate = useMemo(() => {
      if (!enrollment?.lastAccessedAt) return null;
      const parsed = new Date(enrollment.lastAccessedAt);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }, [enrollment?.lastAccessedAt]);

    const todayYear = today?.getUTCFullYear() ?? 0;
    const todayMonth = today?.getUTCMonth() ?? 0;
    const canNext =
      cursor !== null &&
      (cursor.year < todayYear ||
        (cursor.year === todayYear && cursor.month < todayMonth));

    return (
      <section
        ref={ref}
        style={{
          width: "100%",
          borderRadius: 24,
          border: `1px solid ${theme.border}`,
          padding: isWebWide ? 18 : 16,
          ...glassSurface(theme),
          ...cardDepth(theme),
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            marginBottom: 8,
          }}
        >
          <div>
            <div
              style={{
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: 0.9,
                color: theme.textMuted,
                textTransform: "uppercase",
              }}
            >
              Synced with Camp
            </div>
            <h3
              style={{
                margin: "2px 0 0",
                fontSize: 16,
                fontWeight: 800,
                color: theme.text,
              }}
            >
              Daily Energy
            </h3>
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "4px 10px",
              borderRadius: 999,
              background: "#F973161A",
              border: "1px solid #F9731644",
              color: "#FB923C",
              fontSize: 12,
              fontWeight: 800,
            }}
          >
            <NavIcon name="fire" size={14} color="#FB923C" />
            <span>
              {streak} day{streak === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
          <EnergyScoreGauge
            score={energyScore}
            max={100}
            label={loadedDays ? "Daily energy" : "Syncing energy…"}
            trackColor={theme.border}
            progressColor={theme.primary}
            valueColor={theme.text}
            mutedColor={theme.textMuted}
          />
        </div>

        {/* Interactive Calendar Cells — click any cell to inspect date & activities */}
        {cursor && monthGrid && (
          <div style={{ marginTop: 6 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 8,
              }}
            >
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: theme.textSecondary,
                }}
              >
                {monthGrid.label}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() =>
                    setCursor((c) => (c ? shiftMonth(c.year, c.month, -1) : c))
                  }
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    border: `1px solid ${theme.border}`,
                    background: theme.surfaceAlt,
                    color: theme.text,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <NavIcon name="chevron-left" size={13} />
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  disabled={!canNext}
                  onClick={() =>
                    setCursor((c) => (c ? shiftMonth(c.year, c.month, 1) : c))
                  }
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 8,
                    border: `1px solid ${theme.border}`,
                    background: theme.surfaceAlt,
                    color: canNext ? theme.text : theme.textMuted,
                    opacity: canNext ? 1 : 0.45,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: canNext ? "pointer" : "not-allowed",
                  }}
                >
                  <NavIcon name="chevron-right" size={13} />
                </button>
              </div>
            </div>

            {selectedDetail && (
              <ActivityDayDetail
                detail={selectedDetail}
                onClose={() => setSelectedKey(null)}
              />
            )}

            <ActivityMonthGrid
              grid={monthGrid}
              selectedKey={selectedKey}
              onSelect={(key) =>
                setSelectedKey((prev) => (prev === key ? null : key))
              }
            />

            <div
              style={{
                marginTop: 8,
                fontSize: 10.5,
                color: theme.textMuted,
                textAlign: "center",
              }}
            >
              Tap any day square to inspect date & activities
            </div>
          </div>
        )}

        {lastAccessedDate && (
          <div
            style={{
              marginTop: 10,
              paddingTop: 10,
              borderTop: `1px solid ${theme.border}`,
              fontSize: 11,
              color: theme.textMuted,
              textAlign: "center",
            }}
          >
            Last studied: {lastAccessedDate.toLocaleDateString()}
          </div>
        )}
      </section>
    );
  },
);

export default DailyEnergyCard;
