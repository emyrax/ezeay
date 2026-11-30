"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import {
  DAILY_ACTIVITY_GOAL,
  getCurrentStreak,
  getDailyEnergyScore,
  getLevelProgress,
} from "@yuinx/core";
import type { DayActivity } from "../data/stats";
import { buildPreviewActivity, hasRealActivity } from "../lib/onboarding/previewActivity";
import { useProfile } from "../lib/profile";
import { useStatsStore } from "../store/statsStore";

export interface CampPreview {
  days: DayActivity[];
  isPreview: boolean;
  energyScore: number;
  streak: number;
  xpPercent: number;
  level: number;
  rank: string;
  displayName: string;
  loading: boolean;
  ready: boolean;
}

export function useCampPreview(): CampPreview {
  const { profile } = useProfile();
  const { getToken } = useAuth();
  const days = useStatsStore((state) => state.days);
  const loaded = useStatsStore((state) => state.loaded);
  const loadDays = useStatsStore((state) => state.loadDays);
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    setToday(new Date());
  }, []);

  useEffect(() => {
    if (!profile?.uid || loaded) return;
    void loadDays(profile.uid, getToken);
  }, [profile?.uid, loaded, loadDays, getToken]);

  const hasReal = hasRealActivity(days);
  const previewDays = useMemo(
    () =>
      today && !hasReal
        ? buildPreviewActivity(profile?.uid ?? "guest", today)
        : [],
    [today, hasReal, profile?.uid],
  );
  const visibleDays = hasReal ? days : previewDays;

  const energyScore = today
    ? getDailyEnergyScore(visibleDays, DAILY_ACTIVITY_GOAL, today)
    : 0;
  const streak = today ? getCurrentStreak(visibleDays, today) : 0;
  const levelProgress = profile
    ? getLevelProgress(profile.xp, profile.gamingLevel)
    : null;

  return {
    days: visibleDays,
    isPreview: !hasReal,
    energyScore,
    streak,
    xpPercent: levelProgress?.xpPercent ?? 0,
    level: levelProgress?.newLevel ?? 1,
    rank: profile?.rank || levelProgress?.newRank || "Spark",
    displayName: profile?.displayName?.split(" ")[0] || "Explorer",
    loading: Boolean(profile?.uid) && !loaded,
    ready: today !== null,
  };
}
