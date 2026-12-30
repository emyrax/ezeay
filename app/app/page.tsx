"use client";

import { useEffect, useMemo } from "react";
import { useAuth } from "@clerk/nextjs";
import CampDesktopDashboard from "../../components/camp/CampDesktopDashboard";
import { useProfile } from "../../lib/profile";
import { useThemeColors } from "../../hooks/useTheme";
import { useUserStore } from "../../store/userStore";
import { useStatsStore } from "../../store/statsStore";
import { useCheckInStore } from "../../store/checkInStore";
import { useUserTrophyStore } from "../../store/userTrophyStore";
import {
  MISSION_ORDER,
  useMissionStore,
} from "../../store/missionStore";
import { useCourseStore } from "../../store/courseStore";
import { useEnrollmentStore } from "../../store/courseEnrollmentStore";
import { useProgressStore } from "../../store/courseProgressStore";
import { buildDemoDays, demoCourse, demoEnrollment } from "../../data/demoCourse";

export default function CampPage() {
  const { profile, loading, isDemo } = useProfile();
  const { getToken } = useAuth();
  const theme = useThemeColors();

  const setUserProfile = useUserStore((s) => s.setProfile);
  const days = useStatsStore((s) => s.days);
  const loadDays = useStatsStore((s) => s.loadDays);
  const ensureTodaySession = useStatsStore((s) => s.ensureTodaySession);
  const loadCheckIn = useCheckInStore((s) => s.load);
  const lastCheckInDate = useCheckInStore((s) => s.lastCheckInDate);
  const currentStreak = useCheckInStore((s) => s.currentStreak);
  const canCheckIn = useCheckInStore((s) => s.canCheckIn);
  const fetchTrophies = useUserTrophyStore((s) => s.fetchTrophies);
  const loadMissions = useMissionStore((s) => s.load);
  const cycleKey = useMissionStore((s) => s.cycleKey);
  const completions = useMissionStore((s) => s.completions);

  const courses = useCourseStore((s) => s.courses);
  const fetchCourses = useCourseStore((s) => s.fetchCourses);
  const enrollments = useEnrollmentStore((s) => s.enrollments);
  const fetchEnrollments = useEnrollmentStore((s) => s.fetchEnrollments);
  const progressLoaded = useProgressStore((s) => s.loaded);
  const loadProgress = useProgressStore((s) => s.loadProgress);
  const loadProgressFromDetails = useProgressStore(
    (s) => s.loadProgressFromDetails,
  );
  const passedQuizzes = useProgressStore((s) => s.passedQuizzes);

  useEffect(() => {
    if (profile) setUserProfile(profile);
  }, [profile, setUserProfile]);

  useEffect(() => {
    loadMissions();
    if (!progressLoaded) loadProgress();
  }, [loadMissions, progressLoaded, loadProgress]);

  useEffect(() => {
    for (const enrollment of enrollments) {
      if (enrollment.progressDetails) {
        loadProgressFromDetails(enrollment.courseId, enrollment.progressDetails);
      }
    }
  }, [enrollments, loadProgressFromDetails]);

  useEffect(() => {
    if (!profile || isDemo) return;
    let cancelled = false;
    (async () => {
      const token = await getToken();
      if (!token || cancelled) return;
      await Promise.allSettled([
        loadDays(profile.uid, getToken),
        loadCheckIn(profile.uid, getToken),
        fetchTrophies(profile.uid, getToken),
        fetchCourses(profile.uid, getToken),
        fetchEnrollments(profile.uid, getToken),
      ]);
      if (cancelled) return;
      await ensureTodaySession(profile.uid, getToken);
    })();
    return () => {
      cancelled = true;
    };
  }, [
    profile,
    isDemo,
    getToken,
    loadDays,
    loadCheckIn,
    fetchTrophies,
    fetchCourses,
    fetchEnrollments,
    ensureTodaySession,
  ]);

  const demoDays = useMemo(() => (isDemo ? buildDemoDays() : []), [isDemo]);
  const effectiveDays = isDemo && days.length === 0 ? demoDays : days;
  const effectiveCourses = isDemo
    ? courses.some((c) => c.id === demoCourse.id)
      ? courses
      : [demoCourse, ...courses]
    : courses;
  const effectiveEnrollments = isDemo
    ? enrollments.some((e) => e.courseId === demoCourse.id)
      ? enrollments
      : [demoEnrollment, ...enrollments]
    : enrollments;
  const effectiveStreak = isDemo
    ? Math.max(currentStreak, profile?.currentStreak ?? 4)
    : currentStreak;
  const effectiveCanCheckIn = isDemo
    ? lastCheckInDate !== new Date().toISOString().slice(0, 10)
    : canCheckIn();

  const completedMissionCount = useMemo(
    () =>
      MISSION_ORDER.filter(
        (key) => cycleKey !== null && completions[key]?.rewarded === true,
      ).length,
    [cycleKey, completions],
  );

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

  return (
    <CampDesktopDashboard
      profile={profile}
      days={effectiveDays}
      courses={effectiveCourses}
      enrollments={effectiveEnrollments}
      passedQuizzes={passedQuizzes}
      lastCheckInDate={lastCheckInDate}
      currentStreak={effectiveStreak}
      completedMissionCount={completedMissionCount}
      canCheckInToday={effectiveCanCheckIn}
      getToken={getToken}
    />
  );
}
