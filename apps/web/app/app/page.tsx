"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import HeaderSection from "../../components/camp/HeaderSection";
import ContributionGraph from "../../components/camp/ContributionGraph";
import MissionsSection from "../../components/camp/MissionsSection";
import RivalRadar from "../../components/camp/RivalRadar";
import { useProfile } from "../../lib/profile";
import { useThemeColors } from "../../hooks/useTheme";
import { useResponsive } from "../../hooks/useResponsive";
import { useTabBarInset } from "../../hooks/useTabBarInset";
import { useUserStore } from "../../store/userStore";
import { useStatsStore } from "../../store/statsStore";
import { useCheckInStore } from "../../store/checkInStore";
import { useUserTrophyStore } from "../../store/userTrophyStore";
import { useMissionStore } from "../../store/missionStore";

export default function CampPage() {
  const { profile, stats, loading } = useProfile();
  const { getToken } = useAuth();
  const router = useRouter();
  const theme = useThemeColors();
  const { width } = useResponsive();
  const tabBarInset = useTabBarInset(98);

  const setUserProfile = useUserStore((s) => s.setProfile);
  const days = useStatsStore((s) => s.days);
  const loadedDays = useStatsStore((s) => s.loaded);
  const loadDays = useStatsStore((s) => s.loadDays);
  const ensureTodaySession = useStatsStore((s) => s.ensureTodaySession);
  const loadCheckIn = useCheckInStore((s) => s.load);
  const fetchTrophies = useUserTrophyStore((s) => s.fetchTrophies);
  const loadMissions = useMissionStore((s) => s.load);

  useEffect(() => {
    if (profile) setUserProfile(profile);
  }, [profile, setUserProfile]);

  useEffect(() => {
    loadMissions();
  }, [loadMissions]);

  useEffect(() => {
    if (!profile) return;
    let cancelled = false;
    (async () => {
      const token = await getToken();
      if (!token || cancelled) return;
      await Promise.allSettled([
        loadDays(profile.uid, getToken),
        loadCheckIn(profile.uid, getToken),
        fetchTrophies(profile.uid, getToken),
      ]);
      if (cancelled) return;
      await ensureTodaySession(profile.uid, getToken);
    })();
    return () => {
      cancelled = true;
    };
  }, [profile, getToken, loadDays, loadCheckIn, fetchTrophies, ensureTodaySession]);

  const continueCourse = useMemo(() => {
    const list = Array.isArray(profile?.courses) ? profile.courses : [];
    for (const raw of list) {
      if (!raw || typeof raw !== "object") continue;
      const course = raw as Record<string, unknown>;
      const progress =
        typeof course.progress === "number" ? course.progress : 0;
      if (
        progress > 0 &&
        progress < 100 &&
        typeof course.title === "string" &&
        course.title
      ) {
        return {
          id: String(course.id ?? course.title),
          title: course.title,
          progress: Math.round(progress),
        };
      }
    }
    return null;
  }, [profile]);

  const openCoach = () => router.push("/app/coach");
  const openQuests = () => router.push("/app/quests");
  const openExplore = () => router.push("/app/explore");

  if (loading || !profile) {
    return (
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: theme.textMuted,
          fontSize: 14,
        }}
      >
        Loading your camp…
      </div>
    );
  }

  const wide = width >= 1024;

  const header = (
    <HeaderSection
      getToken={getToken}
      onOpenCoach={openCoach}
      onOpenQuests={openQuests}
      continueCourse={continueCourse}
    />
  );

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
      {wide ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.62fr 1fr",
            gap: 24,
            alignItems: "start",
          }}
        >
          <div style={{ display: "grid", gap: 18, minWidth: 0 }}>
            {header}
            <ContributionGraph days={days} loaded={loadedDays} />
          </div>
          <div style={{ display: "grid", gap: 18, minWidth: 0 }}>
            <MissionsSection
              getToken={getToken}
              stats={stats}
              onOpenQuests={openQuests}
            />
            <RivalRadar getToken={getToken} onOpenExplore={openExplore} />
          </div>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {header}
          <div
            style={{
              height: 1,
              background: theme.border,
              margin: "2px 4px",
            }}
          />
          <ContributionGraph days={days} loaded={loadedDays} />
          <MissionsSection
            getToken={getToken}
            stats={stats}
            onOpenQuests={openQuests}
          />
          <RivalRadar getToken={getToken} onOpenExplore={openExplore} />
        </div>
      )}
    </div>
  );
}
