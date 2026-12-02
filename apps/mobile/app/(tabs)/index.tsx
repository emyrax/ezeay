import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import Svg, { Circle } from "react-native-svg";
import AnimatedCard from "../../component/AnimatedCard";
import CommunityAvatar from "../../component/CommunityAvatar";
import ContributionGraph from "../../component/ContributionGraph";
import ErrorBoundary from "../../component/ErrorBoundary";
import ScreenContainer from "../../component/ScreenContainer";
import HeaderSection from "../../component/homeScreenTab/HeaderSection";
import MissionsSection from "../../component/homeScreenTab/MissionsSection";
import RivalRadar from "../../component/homeScreenTab/RivalRadar";
import FolderCardRN from "../../component/ui3d/FolderCardRN";
import { MobileBadge3DIcon } from "../../component/ui3d/Mobile3DSvg";
import WeeklyStreakCardRN from "../../component/ui3d/WeeklyStreakCardRN";
import { useAuth } from "../../contexts/AuthContext";
import { useResponsive, useTabBarInset } from "../../hooks/useResponsive";
import { api } from "../../lib/api";
import { useBountyStore } from "../../store/bountyStore";
import { useCheckInStore } from "../../store/checkInStore";
import { useCommunityStore } from "../../store/communityStore";
import { useCourseStore } from "../../store/courseStore";
import { useEnrollmentStore } from "../../store/courseEnrollmentStore";
import { useProgressStore } from "../../store/courseProgressStore";
import { useSpinStore } from "../../store/spinStore";
import { useStatsStore } from "../../store/statsStore";
import { useUserStore } from "../../store/userStore";
import { useUserTrophyStore } from "../../store/userTrophyStore";

export default function CampScreen() {
  const { getToken } = useAuth();
  const router = useRouter();
  const profile = useUserStore((s) => s.profile);
  const { isWebWide } = useResponsive();
  const tabBarInset = useTabBarInset(98);
  const [refreshing, setRefreshing] = useState(false);

  const loadBounties = useBountyStore((s) => s.loadBounties);
  const loaded = useBountyStore((s) => s.loaded);
  const checkAutoComplete = useBountyStore((s) => s.checkAutoComplete);
  const autoClaimCompleted = useBountyStore((s) => s.autoClaimCompleted);
  const courses = useCourseStore((s) => s.courses);
  const fetchCourses = useCourseStore((s) => s.fetchCourses);
  const enrollments = useEnrollmentStore((s) => s.enrollments);
  const fetchEnrollments = useEnrollmentStore((s) => s.fetchEnrollments);
  const fetchUserTrophies = useUserTrophyStore((s) => s.fetchTrophies);
  const currentStreak = useCheckInStore((s) => s.currentStreak);
  const lastCheckInDate = useCheckInStore((s) => s.lastCheckInDate);
  const days = useStatsStore((s) => s.days);

  useEffect(() => {
    if (profile) {
      useProgressStore.getState().loadProgress();
      fetchCourses(profile.uid, getToken);
      fetchEnrollments(profile.uid, getToken);
      fetchUserTrophies(profile.uid, getToken);
      if (!loaded) {
        loadBounties(profile.uid, getToken, profile.courses);
      }
      useCheckInStore.getState().load(profile.uid, getToken);
      useCommunityStore.getState().fetch(getToken);
    }
  }, [
    profile,
    loaded,
    getToken,
    loadBounties,
    fetchCourses,
    fetchEnrollments,
    fetchUserTrophies,
  ]);

  const prevLevelRef = useRef(profile?.gamingLevel);

  useEffect(() => {
    const currentLevel = profile?.gamingLevel;
    const prevLevel = prevLevelRef.current;
    if (
      prevLevel !== undefined &&
      currentLevel !== undefined &&
      currentLevel > prevLevel
    ) {
      useSpinStore.getState().maybeTrigger("level_up", { force: true });
    }
    prevLevelRef.current = currentLevel;
  }, [profile?.gamingLevel]);

  useFocusEffect(
    useCallback(() => {
      if (!profile) return;
      const storeCourses = useCourseStore.getState().courses;
      if (storeCourses.length === 0) return;

      checkAutoComplete(storeCourses);
      autoClaimCompleted(getToken);
      useSpinStore
        .getState()
        .maybeTrigger("dashboard_load", { defaultChance: 0.1 });
      useCheckInStore.getState().load(profile.uid, getToken);

      const today = new Date().toISOString().slice(0, 10);
      const stats = useStatsStore.getState();
      if (!stats.days.some((d) => d.date === today)) {
        stats.recordActivity(profile.uid, getToken, 1);
      }

      useCommunityStore.getState().fetch(getToken);
    }, [profile, getToken, checkAutoComplete, autoClaimCompleted]),
  );

  const onRefresh = useCallback(async () => {
    if (!profile) return;
    setRefreshing(true);
    try {
      const token = await getToken();
      await Promise.all([
        useProgressStore.getState().loadProgress(),
        fetchCourses(profile.uid, getToken),
        fetchEnrollments(profile.uid, getToken),
        fetchUserTrophies(profile.uid, getToken),
        loadBounties(profile.uid, getToken, profile.courses),
        useCommunityStore.getState().fetch(getToken, true),
        token
          ? api.users.get(profile.uid, token).then(async (apiProfile) => {
              const { toProfile } = await import("../../contexts/AuthContext");
              useUserStore.getState().setProfile(toProfile(apiProfile));
            })
          : Promise.resolve(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [
    profile,
    getToken,
    fetchCourses,
    fetchEnrollments,
    fetchUserTrophies,
    loadBounties,
  ]);

  const firstName = useMemo(() => {
    const raw = profile?.displayName?.trim() || "Scholar";
    return raw.split(/\s+/)[0] || "Scholar";
  }, [profile?.displayName]);

  const completion = useMemo(() => {
    const owned = courses.filter((c) => !c.id.startsWith("generating_"));
    const total = Math.max(owned.length + enrollments.length, 1);
    const done =
      owned.filter((c) => (c.progress ?? 0) >= 100).length +
      enrollments.filter((e) => e.isCompleted).length;
    const active =
      owned.filter((c) => (c.progress ?? 0) > 0 && (c.progress ?? 0) < 100).length +
      enrollments.filter((e) => !e.isCompleted && (e.progress ?? 0) > 0).length;
    const completedPct =
      owned.length + enrollments.length === 0
        ? 60
        : Math.round((done / total) * 100);
    const pendingPct =
      owned.length + enrollments.length === 0
        ? 30
        : Math.max(0, Math.min(100 - completedPct, Math.round((active / total) * 100)));
    const inactivePct = Math.max(0, 100 - completedPct - pendingPct);
    return { completedPct, pendingPct, inactivePct, totalCount: owned.length + enrollments.length };
  }, [courses, enrollments]);

  const activeDates = useMemo(
    () => days.filter((d) => d.count > 0).map((d) => d.date),
    [days],
  );

  const circumference = 2 * Math.PI * 36;
  const completedArc = (completion.completedPct / 100) * circumference;
  const pendingArc = (completion.pendingPct / 100) * circumference;

  const headerBlock = (
    <View style={styles.heroHeader}>
      <View style={styles.heroCopy}>
        <Text style={styles.heroTitle}>Camp</Text>
        <Text style={styles.heroSubtitle} numberOfLines={2}>
          Hello {firstName}, Welcome back to your learning platform!
        </Text>
      </View>

      <View style={styles.heroActions}>
        <View style={styles.metricPill}>
          <MobileBadge3DIcon kind="gem" size={16} />
          <Text style={styles.metricPillText}>{profile?.coins ?? 0}</Text>
        </View>
        <Pressable
          onPress={() => router.push("/profile")}
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          style={styles.avatarChip}
        >
          <CommunityAvatar
            uid={profile?.uid ?? firstName}
            photoURL={profile?.photoURL}
            size={34}
          />
        </Pressable>
      </View>
    </View>
  );

  const completionCard = (
    <FolderCardRN
      title="Completion"
      subtitle="Overall progress"
      icon="completion"
      style={styles.cardGap}
    >
      <View style={styles.whiteSubCard}>
        <View style={styles.completionRow}>
          <View style={styles.donutWrap}>
            <Svg width={94} height={94} viewBox="0 0 94 94">
              <Circle
                cx="47"
                cy="47"
                r="36"
                stroke="#CFD8D5"
                strokeWidth="12"
                fill="none"
              />
              <Circle
                cx="47"
                cy="47"
                r="36"
                stroke="#062D30"
                strokeWidth="12"
                fill="none"
                strokeDasharray={`${pendingArc} ${circumference}`}
                strokeDashoffset={-completedArc}
                rotation="-90"
                origin="47,47"
              />
              <Circle
                cx="47"
                cy="47"
                r="36"
                stroke="#35B5A2"
                strokeWidth="12"
                fill="none"
                strokeDasharray={`${completedArc} ${circumference}`}
                rotation="-90"
                origin="47,47"
              />
            </Svg>
            <View style={styles.donutCenter}>
              <Text style={styles.donutPct}>{completion.completedPct}%</Text>
              <Text style={styles.donutSub}>Done</Text>
            </View>
          </View>

          <View style={styles.legendCol}>
            <View style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: "#35B5A2" }]} />
              <Text style={styles.legendLabel}>Completed</Text>
              <Text style={styles.legendVal}>{completion.completedPct}%</Text>
            </View>
            <View style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: "#062D30" }]} />
              <Text style={styles.legendLabel}>In Progress</Text>
              <Text style={styles.legendVal}>{completion.pendingPct}%</Text>
            </View>
            <View style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: "#8FA4A1" }]} />
              <Text style={styles.legendLabel}>Remaining</Text>
              <Text style={styles.legendVal}>{completion.inactivePct}%</Text>
            </View>
          </View>
        </View>
      </View>
    </FolderCardRN>
  );

  const scheduleCard = (
    <FolderCardRN
      title="My Schedule"
      subtitle="Track streak & daily missions"
      icon="schedule"
      style={styles.cardGap}
    >
      <View style={styles.scheduleInner}>
        <WeeklyStreakCardRN
          currentStreak={currentStreak}
          lastCheckInDate={lastCheckInDate}
          activeDates={activeDates}
        />
        <View style={styles.darkTasksPanel}>
          <MissionsSection />
        </View>
      </View>
    </FolderCardRN>
  );

  const analyticsCard = (
    <FolderCardRN
      title="Analytics statistics"
      subtitle="Daily learning momentum"
      icon="analytics"
      style={styles.cardGap}
    >
      <View style={styles.whiteSubCard}>
        <ContributionGraph />
      </View>
    </FolderCardRN>
  );

  const challengesCard = (
    <FolderCardRN
      title="Your Challenges"
      subtitle={`${courses.length} Quests & Peer Rivals`}
      icon="challenges"
      style={styles.cardGap}
    >
      <View style={styles.challengesStack}>
        <HeaderSection />
        <RivalRadar />
      </View>
    </FolderCardRN>
  );

  return (
    <ErrorBoundary>
      <ScreenContainer>
        <ScrollView
          style={styles.root}
          contentContainerStyle={[
            styles.scrollContent,
            isWebWide && styles.scrollContentWide,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#169C8E"
            />
          }
        >
          {headerBlock}

          {isWebWide ? (
            <View style={styles.grid}>
              <View style={styles.mainColumn}>
                <AnimatedCard index={0}>{analyticsCard}</AnimatedCard>
                <AnimatedCard index={1}>{completionCard}</AnimatedCard>
                <AnimatedCard index={2}>{challengesCard}</AnimatedCard>
              </View>
              <View style={styles.sideColumn}>
                <AnimatedCard index={3}>{scheduleCard}</AnimatedCard>
              </View>
            </View>
          ) : (
            <View style={styles.phoneStack}>
              <AnimatedCard index={0}>{completionCard}</AnimatedCard>
              <AnimatedCard index={1}>{scheduleCard}</AnimatedCard>
              <AnimatedCard index={2}>{analyticsCard}</AnimatedCard>
              <AnimatedCard index={3}>{challengesCard}</AnimatedCard>
            </View>
          )}

          <View style={{ height: tabBarInset + 18 }} />
        </ScrollView>
      </ScreenContainer>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#F4F6F6",
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 24,
  },
  scrollContentWide: {
    paddingHorizontal: 24,
    paddingTop: 18,
  },
  heroHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 16,
  },
  heroCopy: {
    flex: 1,
    minWidth: 0,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: "#102024",
  },
  heroSubtitle: {
    fontSize: 13,
    color: "#52686C",
    marginTop: 4,
    lineHeight: 18,
  },
  heroActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metricPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D6DFDC",
  },
  metricPillText: {
    fontSize: 12.5,
    fontWeight: "800",
    color: "#102024",
  },
  avatarChip: {
    padding: 2,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D6DFDC",
  },
  grid: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 20,
  },
  mainColumn: {
    flex: 1.55,
    minWidth: 0,
  },
  sideColumn: {
    flex: 1,
    minWidth: 0,
  },
  phoneStack: {
    gap: 14,
  },
  cardGap: {
    marginBottom: 14,
  },
  whiteSubCard: {
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D6DFDC",
    padding: 12,
    overflow: "hidden",
  },
  completionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  donutWrap: {
    width: 94,
    height: 94,
    alignItems: "center",
    justifyContent: "center",
  },
  donutCenter: {
    position: "absolute",
    alignItems: "center",
  },
  donutPct: {
    fontSize: 16,
    fontWeight: "800",
    color: "#102024",
  },
  donutSub: {
    fontSize: 10,
    fontWeight: "600",
    color: "#5C6F73",
  },
  legendCol: {
    flex: 1,
    gap: 8,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  legendLabel: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: "600",
    color: "#3E5458",
  },
  legendVal: {
    fontSize: 12.5,
    fontWeight: "800",
    color: "#102024",
  },
  scheduleInner: {
    gap: 12,
  },
  darkTasksPanel: {
    borderRadius: 16,
    backgroundColor: "#062D30",
    padding: 4,
    overflow: "hidden",
  },
  challengesStack: {
    gap: 12,
  },
});
