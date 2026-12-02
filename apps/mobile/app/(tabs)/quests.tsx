import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Svg, { Path } from "react-native-svg";

import ConfirmDialog from "../../component/ConfirmDialog";
import DropdownSelect, { DropdownOption } from "../../component/DropdownSelect";
import ErrorBoundary from "../../component/ErrorBoundary";
import MascotAnimation from "../../component/MascotAnimation";
import ProgressBar from "../../component/ProgressBar";
import VoicePromptRecorder from "../../component/VoicePromptRecorder";
import QuestOverviewCard from "../../component/QuestOverviewCard";
import FolderCardRN from "../../component/ui3d/FolderCardRN";
import { MobileBadge3DIcon } from "../../component/ui3d/Mobile3DSvg";
import WeeklyStreakCardRN from "../../component/ui3d/WeeklyStreakCardRN";
import {
  CourseProgressPair,
  ProfileCard,
  SpecialChallengesCard,
} from "../../component/quest/QuestRailCards";
import {
  HackathonCarousel,
  RecentActivity,
  RecommendedChallenges,
} from "../../component/quest/QuestCarousels";
import {
  CONTENT_WIDTHS,
  DIALOG_WIDTHS,
  QUEST_CARD_MIN_WIDTH,
} from "../../constants/layout";
import { useAuth } from "../../contexts/AuthContext";
import { useResponsive, useTabBarInset } from "../../hooks/useResponsive";
import { useThemeColors } from "../../hooks/useTheme";
import { images } from "../../constants/images";
import { api } from "../../lib/api";
import { eventBus } from "../../lib/eventBus";
import { useNavLock } from "../../lib/guard";
import {
  AI_MODELS,
  AI_PROVIDER_LABELS,
  getModelOption,
  type AiModelOption,
  type AiProvider,
} from "../../lib/providers/modelRegistry";
import { getGridColumns } from "../../lib/responsive";
import { useCheckInStore } from "../../store/checkInStore";
import { useEnrollmentStore } from "../../store/courseEnrollmentStore";
import { useCourseStore } from "../../store/courseStore";
import { useModelStore } from "../../store/modelStore";
import type { GenerateCourseInput } from "../../types/courseGeneration";
import type { UserProfile } from "../../types/user";
import { createShadow } from "@/lib/shadow";

const ADD_NEW_INTEREST = "__add_new__";
const COURSE_GRID_PADDING = 20;
const COURSE_GRID_GAP = 16;

const DIFFICULTY_OPTIONS: DropdownOption[] = [
  { label: "Beginner", value: "Beginner" },
  { label: "Intermediate", value: "Intermediate" },
  { label: "Advanced", value: "Advanced" },
];

function normalizeCategory(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export default function QuestsScreen() {
  const { profile, getToken, updateProfile } = useAuth();
  const theme = useThemeColors();
  const { isWeb, isWebWide, isDesktop, breakpoint } = useResponsive();
  const tabBarInset = useTabBarInset(98);
  const showWebDialog = isWeb && breakpoint !== "phone";
  const router = useRouter();
  const { navigate } = useNavLock();
  const [refreshing, setRefreshing] = useState(false);
  const generateCourse = useCourseStore((s) => s.generateCourse);
  const generating = useCourseStore((s) => s.generating);
  const fetchCourses = useCourseStore((s) => s.fetchCourses);
  const courseError = useCourseStore((s) => s.error);
  const togglePin = useCourseStore((s) => s.togglePin);
  const toggleFavorite = useCourseStore((s) => s.toggleFavorite);
  const deleteCourse = useCourseStore((s) => s.deleteCourse);
  const enrollments = useEnrollmentStore((s) => s.enrollments);
  const fetchEnrollments = useEnrollmentStore((s) => s.fetchEnrollments);
  const currentStreak = useCheckInStore((s) => s.currentStreak);
  const lastCheckInDate = useCheckInStore((s) => s.lastCheckInDate);
  const { selectedModel, setSelectedModel } = useModelStore();

  const DOUBLE_TAP_MS = 300;
  const [menuCourse, setMenuCourse] = useState<null | {
    id: string;
    title: string;
    pinned?: boolean;
    favorite?: boolean;
  }>(null);
  const lastPressRef = useRef(0);
  const generateLockRef = useRef(false);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressRef = useRef(false);
  const scrollRef = useRef<ScrollView>(null);
  const generatedSectionYRef = useRef(0);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [difficulty, setDifficulty] = useState("Beginner");
  const [personalised, setPersonalised] = useState(true);
  const [showModelPicker, setShowModelPicker] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<null | {
    id: string;
    title: string;
  }>(null);
  const [deleting, setDeleting] = useState(false);
  const [gridWidth, setGridWidth] = useState(0);

  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [visibleCount, setVisibleCount] = useState(5);

  const closeCreateModal = useCallback(() => {
    setShowCreateModal(false);
    setFormError(null);
  }, []);

  useEffect(() => {
    if (profile) {
      fetchCourses(profile.uid, getToken);
      fetchEnrollments(profile.uid, getToken);
    }
  }, [profile, getToken, fetchCourses, fetchEnrollments]);

  const userId = profile?.uid ?? "";
  const interests = useMemo(
    () => profile?.interests ?? [],
    [profile?.interests],
  );

  const allStoredCourses = useCourseStore((s) => s.courses);
  const getCourseById = useCourseStore((s) => s.getCourseById);
  const upsertCourse = useCourseStore((s) => s.upsertCourse);
  const userCourses = useMemo(
    () =>
      allStoredCourses
        .filter((c) => c.creatorId === userId || c.id.startsWith("generating_"))
        .sort((a, b) => {
          const aPinned = a.pinned ? 1 : 0;
          const bPinned = b.pinned ? 1 : 0;
          if (aPinned !== bPinned) return bPinned - aPinned;
          return (
            new Date(b.createdAt ?? 0).getTime() -
            new Date(a.createdAt ?? 0).getTime()
          );
        }),
    [allStoredCourses, userId],
  );

  const enrolledCourses = useMemo(() => {
    if (!userId) return [];
    return enrollments
      .map((e) => allStoredCourses.find((c) => c.id === e.courseId))
      .filter(
        (c): c is NonNullable<typeof c> =>
          !!c &&
          c.creatorId !== userId &&
          !c.id.startsWith("generating_") &&
          (c.chapters?.length ?? 0) > 0,
      );
  }, [enrollments, allStoredCourses, userId]);

  useEffect(() => {
    if (!profile) return;
    const hydrate = async () => {
      const token = await getToken();
      if (!token) return;
      for (const enrollment of enrollments) {
        const existing = getCourseById(enrollment.courseId);
        if (existing && (existing.chapters?.length ?? 0) > 0) continue;
        api.courses
          .getById(enrollment.courseId, token)
          .then((course) => upsertCourse(course))
          .catch(() => {});
      }
    };
    hydrate();
  }, [
    enrollments,
    profile,
    getToken,
    getCourseById,
    upsertCourse,
    allStoredCourses,
  ]);

  const interestOptions = useMemo<DropdownOption[]>(
    () => [
      ...interests.map((i) => ({ label: i, value: i })),
      { label: "Add new interest…", value: ADD_NEW_INTEREST },
    ],
    [interests],
  );

  const showCategoryInput = addingCategory || interests.length === 0;
  const activeCategory = category || interests[0] || "";

  const cloudModels = useMemo(
    () => AI_MODELS.filter((m) => m.provider !== "offline"),
    [],
  );
  const modelGroups = useMemo(() => {
    const order: AiProvider[] = ["gemini", "openai", "anthropic", "openrouter"];
    return order
      .map((provider) => ({
        provider,
        models: cloudModels.filter((m) => m.provider === provider),
      }))
      .filter((g) => g.models.length > 0);
  }, [cloudModels]);
  const selectedModelLabel = useMemo(
    () => getModelOption(selectedModel)?.label ?? "Default (Gemini 2.5 Flash)",
    [selectedModel],
  );

  const buildLearnerContext = useCallback(
    (p: UserProfile): string | undefined => {
      const parts: string[] = [];
      const add = (field: string, value?: string) => {
        const v = value?.trim();
        if (v) parts.push(`${field}: ${v}`);
      };
      add("Country", p.country);
      add("Region", p.region);
      add("Learning stage", p.schoolType);
      add("School", p.school ?? p.university);
      add("Grade / Year", p.grade);
      add("Degree", p.degree);
      add("Department", p.department);
      add("Level / Year of study", p.level);
      add("Course / Major", p.majorCourse);
      const subjects = (p.subjects ?? []).slice(0, 6);
      if (subjects.length > 0) parts.push(`Subjects: ${subjects.join(", ")}`);
      add("Industry", p.industry);
      add("Job title", p.jobTitle);
      add("Company", p.company);
      const skills = (p.skills ?? []).slice(0, 6);
      if (skills.length > 0) parts.push(`Skills: ${skills.join(", ")}`);
      const interestsList = (p.interests ?? []).slice(0, 6);
      if (interestsList.length > 0)
        parts.push(`Interests: ${interestsList.join(", ")}`);
      const goals = (p.learningGoals ?? []).slice(0, 6);
      if (goals.length > 0) parts.push(`Learning goals: ${goals.join(", ")}`);
      return parts.length > 0 ? parts.join(" · ") : undefined;
    },
    [],
  );

  const getEnrollmentForCourse = useCallback(
    (courseId: string) => enrollments.find((e) => e.courseId === courseId),
    [enrollments],
  );

  const questStats = useMemo(() => {
    const owned = userCourses.filter((c) => !c.id.startsWith("generating_"));
    const all = [...owned, ...enrolledCourses];
    let inProgress = 0;
    let completed = 0;

    all.forEach((course) => {
      const enrollment = getEnrollmentForCourse(course.id);
      if (enrollment?.isCompleted) {
        completed += 1;
        return;
      }
      const progress = enrollment?.progress ?? course.progress ?? 0;
      if (progress > 0) inProgress += 1;
    });

    return {
      total: all.length,
      inProgress,
      completed,
      gems: profile?.coins ?? 0,
    };
  }, [userCourses, enrolledCourses, getEnrollmentForCourse, profile?.coins]);

  const useWebGrid = isWeb;
  const gridColumnsCount = getGridColumns(
    gridWidth,
    QUEST_CARD_MIN_WIDTH,
    16,
    3,
  );
  const gridCardWidth =
    gridWidth > 0
      ? (gridWidth - COURSE_GRID_GAP * (gridColumnsCount - 1)) / gridColumnsCount
      : undefined;

  const filterOptions = useMemo<DropdownOption[]>(
    () => [
      { label: "All Interests", value: "all" },
      { label: "Enrolled", value: "enrolled", icon: "book" },
      { label: "Favourites", value: "favourites", icon: "heart" },
      ...interests.map((i) => ({ label: i, value: i })),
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
  const showEnrolledSection = activeFilter === "all" || isEnrolledFilter;

  const handleScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
      if (
        contentOffset.y + layoutMeasurement.height >=
          contentSize.height - 400 &&
        visibleCount < filteredCourses.length
      ) {
        setVisibleCount((c) => Math.min(c + 5, filteredCourses.length));
      }
    },
    [visibleCount, filteredCourses.length],
  );

  const reportFormError = (title: string, message: string) => {
    if (isWeb) {
      setFormError(message);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleGenerate = async () => {
    if (generating) return;
    if (generateLockRef.current) return;
    setFormError(null);
    if (!description.trim()) {
      reportFormError(
        "Missing Description",
        "Please describe what you want to learn.",
      );
      return;
    }
    if (!profile) {
      reportFormError("Not Signed In", "Please sign in to generate a course.");
      return;
    }

    let resolvedCategory: string;
    const typedCategory = customCategory.trim();
    if (showCategoryInput) {
      if (!typedCategory) {
        reportFormError(
          "Missing Category",
          "Please enter a category or interest name.",
        );
        return;
      }
      resolvedCategory = typedCategory;
    } else {
      resolvedCategory = activeCategory;
      if (!resolvedCategory) {
        reportFormError("Missing Category", "Please choose a category.");
        return;
      }
    }

    generateLockRef.current = true;

    // Persist a typed category as a new interest when it isn't already one.
    if (showCategoryInput && typedCategory) {
      const current = profile.interests ?? [];
      const alreadySaved = current.some(
        (i) => i.toLowerCase() === typedCategory.toLowerCase(),
      );
      if (!alreadySaved) {
        const next = [...current, typedCategory];
        updateProfile({ interests: next });
      }
    }

    const input: GenerateCourseInput = {
      prompt: description,
      title: description.trim().split("\n")[0].slice(0, 50),
      description: description.trim(),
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
    setCustomCategory("");
    setCategory("");
    setAddingCategory(false);
    setSearchText("");
    setActiveFilter("all");
    setVisibleCount(5);
    setShowCreateModal(false);
    generateCourse(input, getToken);
    setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: Math.max(0, generatedSectionYRef.current - 8),
        animated: true,
      });
    }, 120);
  };

  const handleCoursePress = (courseId: string) => {
    navigate(() => router.push(`/(course)/${courseId}/chapters`));
  };

  const handleCardPress = (courseId: string) => {
    // eslint-disable-next-line react-hooks/purity
    const now = Date.now();
    if (now - lastPressRef.current < DOUBLE_TAP_MS) {
      if (navTimerRef.current) {
        clearTimeout(navTimerRef.current);
        navTimerRef.current = null;
      }
      lastPressRef.current = 0;
      const course = paginatedCourses.find((c) => c.id === courseId);
      if (course) {
        setMenuCourse({
          id: course.id,
          title: course.title,
          pinned: course.pinned,
          favorite: course.favorite,
        });
      }
      return;
    }
    if (longPressRef.current) {
      longPressRef.current = false;
      return;
    }
    lastPressRef.current = now;
    navTimerRef.current = setTimeout(() => handleCoursePress(courseId), 280);
  };

  const handleCardLongPress = (courseId: string) => {
    longPressRef.current = true;
    if (navTimerRef.current) {
      clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    const course = paginatedCourses.find((c) => c.id === courseId);
    if (course) {
      setMenuCourse({
        id: course.id,
        title: course.title,
        pinned: course.pinned,
        favorite: course.favorite,
      });
    }
  };

  useEffect(() => {
    if (!generating) {
      generateLockRef.current = false;
    }
  }, [generating]);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  const handleTogglePin = async () => {
    if (!menuCourse) return;
    const id = menuCourse.id;
    setMenuCourse({ ...menuCourse, pinned: !menuCourse.pinned });
    try {
      await togglePin(id, getToken);
    } catch (err: any) {
      console.error("[Quests] togglePin failed:", err);
    }
  };

  const handleToggleFavorite = async () => {
    if (!menuCourse) return;
    const id = menuCourse.id;
    setMenuCourse({ ...menuCourse, favorite: !menuCourse.favorite });
    try {
      await toggleFavorite(id, getToken);
    } catch (err: any) {
      console.error("[Quests] toggleFavorite failed:", err);
    }
  };

  const deleteCourseById = useCallback(
    async (id: string) => {
      try {
        await deleteCourse(id, getToken);
      } catch (err: any) {
        const message =
          err?.message ?? "Couldn't delete the course. Try again.";
        if (isWeb) {
          eventBus.emit("toast:error", { title: message });
        } else {
          Alert.alert("Delete failed", message);
        }
      }
    },
    [deleteCourse, getToken, isWeb],
  );

  const handleDeleteCourse = () => {
    if (!menuCourse) return;
    const course = menuCourse;
    setMenuCourse(null);
    if (isWeb) {
      setConfirmDelete({ id: course.id, title: course.title });
      return;
    }
    Alert.alert(
      "Delete course?",
      `"${course.title}" will be removed from your quests and can't be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteCourseById(course.id);
          },
        },
      ],
    );
  };

  const handleConfirmDelete = useCallback(async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    await deleteCourseById(confirmDelete.id);
    setDeleting(false);
    setConfirmDelete(null);
  }, [confirmDelete, deleteCourseById]);

  const onRefresh = useCallback(async () => {
    if (!profile) return;
    setRefreshing(true);
    try {
      await Promise.all([
        fetchCourses(profile.uid, getToken),
        fetchEnrollments(profile.uid, getToken),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [profile, getToken, fetchCourses, fetchEnrollments]);

  const generateOptionCard = (
    <TouchableOpacity
      style={[
        styles.optionCard,
        {
          backgroundColor: "#FFFFFF",
          borderWidth: 1,
          borderColor: "#D1DAD7",
        },
        isWebWide && styles.optionCardWide,
        isWebWide && isDesktop && styles.optionCardRow,
        generating && styles.optionCardDisabled,
      ]}
      onPress={() => {
        setFormError(null);
        setShowCreateModal(true);
      }}
      disabled={generating}
      activeOpacity={0.7}
    >
      <View style={[styles.optionIconWrap, { backgroundColor: "#EBF5F3" }]}>
        <MobileBadge3DIcon kind="sparkle" size={26} />
      </View>
      <View style={styles.optionTextWrap}>
        <Text style={[styles.optionTitle, { color: "#102024" }]}>
          Generate AI Course
        </Text>
        <Text style={[styles.optionSubtitle, { color: "#52666A" }]}>
          {generating
            ? "Generating your course…"
            : "Create a personalized learning quest"}
        </Text>
      </View>
      {generating ? (
        <MascotAnimation action="mascot_emitting_energy" height={44} />
      ) : (
        <Ionicons name="chevron-forward" size={20} color="#52666A" />
      )}
    </TouchableOpacity>
  );

  const joinOptionCard = (
    <TouchableOpacity
      style={[
        styles.optionCard,
        {
          backgroundColor: "#FFFFFF",
          borderWidth: 1,
          borderColor: "#D1DAD7",
        },
        isWebWide && styles.optionCardWide,
        isWebWide && isDesktop && styles.optionCardRow,
      ]}
      activeOpacity={0.7}
    >
      <View style={[styles.optionIconWrap, { backgroundColor: "#EBF5F3" }]}>
        <MobileBadge3DIcon kind="explore" size={26} />
      </View>
      <View style={styles.optionTextWrap}>
        <View style={styles.optionTitleRow}>
          <Text style={[styles.optionTitle, { color: "#102024" }]}>
            Join a Class
          </Text>
          <View
            style={[
              styles.soonBadge,
              {
                backgroundColor: "#E6F4F1",
                borderColor: "#B7DFD8",
              },
            ]}
          >
            <Text style={[styles.soonBadgeText, { color: "#0F6C6E" }]}>
              Coming Soon
            </Text>
          </View>
        </View>
        <Text style={[styles.optionSubtitle, { color: "#52666A" }]}>
          Group quests & live sessions — coming soon
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <ErrorBoundary>
      <SafeAreaView style={[styles.container, { backgroundColor: "#F4F6F6" }]}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onScroll={handleScroll}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#0E7C7B"
            />
          }
        >
          <View style={[styles.page, isWeb && styles.pageWeb]}>
            <View
              style={[
                styles.headerRow,
                {
                  backgroundColor: "#FFFFFF",
                  borderRadius: 18,
                  marginHorizontal: 16,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  borderWidth: 1,
                  borderColor: "#D7E0DD",
                },
              ]}
            >
              <View style={styles.brandBlock}>
                <MobileBadge3DIcon kind="quests" size={24} />
                <Text style={styles.headerTitleText}>Quests</Text>
              </View>
              <View style={styles.userGroup}>
                <View style={styles.gemPill}>
                  <Image source={images.goldCoinIcon} style={styles.coinIcon} />
                  <Text style={styles.gemText}>{profile?.coins ?? 0} Gems</Text>
                </View>
              </View>
            </View>

            <View style={styles.questDashboardTop}>
              <ProfileCard />
              <WeeklyStreakCardRN
                currentStreak={currentStreak}
                lastCheckInDate={lastCheckInDate}
              />
            </View>

            <View style={{ paddingHorizontal: 16, marginTop: 18 }}>
              <FolderCardRN
                title="My AI Quests"
                subtitle="Build a learning path around your curiosity"
                icon="quests"
              >
                {isWebWide ? (
                  <View style={styles.heroRow}>
                    <View style={styles.heroMain}>
                      <View
                        style={[
                          styles.heroActions,
                          isDesktop && styles.heroActionsRow,
                        ]}
                      >
                        {generateOptionCard}
                        {joinOptionCard}
                      </View>
                    </View>
                    <View style={styles.heroSide}>
                      <QuestOverviewCard
                        total={questStats.total}
                        inProgress={questStats.inProgress}
                        completed={questStats.completed}
                        gems={questStats.gems}
                      />
                    </View>
                  </View>
                ) : (
                  <View style={{ gap: 10 }}>
                    {generateOptionCard}
                    {joinOptionCard}
                  </View>
                )}
              </FolderCardRN>
            </View>

            <Modal
              visible={showCreateModal}
              animationType="slide"
              transparent
              onRequestClose={closeCreateModal}
            >
              <View
                style={[
                  styles.modalOverlay,
                  { backgroundColor: "rgba(8, 36, 40, 0.52)" },
                  showWebDialog && styles.modalOverlayDialog,
                ]}
              >
                <View
                  style={[
                    styles.folderModalOuter,
                    showWebDialog && styles.folderModalOuterDialog,
                  ]}
                >
                  <View style={styles.folderTabHeaderRow}>
                    <View style={styles.folderTabShoulderLeft}>
                      <MobileBadge3DIcon kind="clipboardFolder" size={26} />
                      <Text style={styles.folderTabChipText}>AI Quest</Text>
                    </View>
                    <Svg width={22} height={36} viewBox="0 0 22 36">
                      <Path
                        d="M0 0 C10 0 12 36 22 36 L0 36 Z"
                        fill="#EEF2F1"
                      />
                    </Svg>
                    <View style={styles.folderTabShoulderRight} />
                  </View>

                  <View style={styles.folderModalContainer}>
                    <View style={styles.modalHeader}>
                      <View style={{ flex: 1, paddingRight: 10 }}>
                        <Text style={[styles.modalTitle, { color: "#102024" }]}>
                          Generate a quest
                        </Text>
                        <Text style={styles.modalSubtitle}>
                          Describe what you want to learn and craft an AI path.
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={closeCreateModal}
                        style={styles.modalCloseCircle}
                        accessibilityLabel="Close modal"
                      >
                        <MobileBadge3DIcon kind="close" size={16} />
                      </TouchableOpacity>
                    </View>

                    <ScrollView
                      showsVerticalScrollIndicator={false}
                      keyboardShouldPersistTaps="handled"
                      keyboardDismissMode="on-drag"
                    >
                      <View
                        style={[
                          styles.inputBox,
                          {
                            backgroundColor: "#DCE4E2",
                            borderColor: "#C4D0CE",
                          },
                        ]}
                      >
                        <TextInput
                          placeholder={
                            'Describe what you want to learn...\ne.g., "Master Python Basics"'
                          }
                          placeholderTextColor="#5C6F73"
                          multiline
                          value={description}
                          onChangeText={setDescription}
                          editable={!generating}
                          style={[
                            styles.textInput,
                            styles.textArea,
                            { color: "#102024" },
                          ]}
                        />
                        <VoicePromptRecorder
                          variant="docked"
                          mode="quest_prompt"
                          existingText={description}
                          disabled={generating}
                          getToken={getToken}
                          onApplyText={setDescription}
                        />
                      </View>

                      {formError ? (
                        <Text style={[styles.formError, { color: "#B91C1C" }]}>
                          {formError}
                        </Text>
                      ) : null}

                      <View style={styles.configRow}>
                        <View style={styles.configCol}>
                          <Text
                            style={[styles.fieldLabel, { color: "#32494D" }]}
                          >
                            Category
                          </Text>
                          {showCategoryInput ? (
                            <TextInput
                              placeholder={
                                interests.length > 0
                                  ? "Enter a new category or interest..."
                                  : "Enter a category or interest..."
                              }
                              placeholderTextColor="#5C6F73"
                              value={customCategory}
                              onChangeText={setCustomCategory}
                              style={[
                                styles.textInput,
                                styles.categoryInput,
                                {
                                  backgroundColor: "#E5ECEA",
                                  borderWidth: 1,
                                  borderColor: "#BFCBC9",
                                  color: "#102024",
                                },
                              ]}
                            />
                          ) : (
                            <DropdownSelect
                              options={interestOptions}
                              selected={activeCategory}
                              title="Select Category"
                              onSelect={(val) => {
                                if (val === ADD_NEW_INTEREST) {
                                  setAddingCategory(true);
                                  setCustomCategory("");
                                } else {
                                  setCategory(val);
                                  setAddingCategory(false);
                                }
                              }}
                            />
                          )}
                        </View>
                        <View style={styles.configCol}>
                          <Text
                            style={[styles.fieldLabel, { color: "#32494D" }]}
                          >
                            Difficulty
                          </Text>
                          <DropdownSelect
                            options={DIFFICULTY_OPTIONS}
                            selected={difficulty}
                            title="Select Difficulty"
                            onSelect={setDifficulty}
                          />
                        </View>
                      </View>

                      <Pressable
                        style={[
                          styles.modelRow,
                          {
                            backgroundColor: "#E5ECEA",
                            borderWidth: 1,
                            borderColor: "#BFCBC9",
                          },
                        ]}
                        onPress={() => setShowModelPicker(true)}
                      >
                        <View style={styles.modelRowTextWrap}>
                          <Text
                            style={[styles.fieldLabel, { color: "#4E6468" }]}
                          >
                            AI Model
                          </Text>
                          <Text
                            style={[styles.modelRowLabel, { color: "#102024" }]}
                            numberOfLines={1}
                          >
                            {selectedModelLabel}
                          </Text>
                        </View>
                        <Ionicons
                          name="chevron-down"
                          size={18}
                          color="#09363D"
                        />
                      </Pressable>

                      <View style={styles.personalisedRow}>
                        <View style={styles.personalisedTextWrap}>
                          <Text
                            style={[styles.fieldLabel, { color: "#102024" }]}
                          >
                            Personalised
                          </Text>
                          <Text
                            style={[
                              styles.personalisedSub,
                              { color: "#52666A" },
                            ]}
                          >
                            Tailor the whole course to your department, year of
                            study &amp; profile
                          </Text>
                        </View>
                        <Switch
                          value={personalised}
                          onValueChange={setPersonalised}
                        />
                      </View>

                      <Pressable onPress={handleGenerate} disabled={generating}>
                        <LinearGradient
                          colors={["#1E636B", "#093238"]}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 0, y: 1 }}
                          style={[
                            styles.ctaButton,
                            createShadow("#093238", 0, 4, 10, 0.35),
                            generating && styles.ctaButtonDisabled,
                          ]}
                        >
                          {generating ? (
                            <ActivityIndicator color="#FFF" size="small" />
                          ) : (
                            <View style={styles.ctaInnerRow}>
                              <MobileBadge3DIcon kind="rocket" size={18} />
                              <Text style={styles.ctaText}>
                                GENERATE MY QUEST
                              </Text>
                            </View>
                          )}
                        </LinearGradient>
                      </Pressable>

                      <View style={{ height: 24 }} />
                    </ScrollView>
                  </View>
                </View>
              </View>
            </Modal>

            <Modal
              visible={showModelPicker}
              animationType="slide"
              transparent
              onRequestClose={() => setShowModelPicker(false)}
            >
              <View
                style={[
                  styles.pickerOverlay,
                  { backgroundColor: "rgba(8, 36, 40, 0.52)" },
                  showWebDialog && styles.modalOverlayDialog,
                ]}
              >
                <View
                  style={[
                    styles.pickerContainer,
                    { backgroundColor: "#EEF2F1" },
                    showWebDialog && styles.modalContainerDialog,
                    showWebDialog && styles.pickerContainerDialog,
                  ]}
                >
                  <View style={styles.modalHeader}>
                    <Text style={[styles.modalTitle, { color: "#102024" }]}>
                      Select AI Model
                    </Text>
                    <TouchableOpacity
                      onPress={() => setShowModelPicker(false)}
                      style={styles.modalCloseCircle}
                    >
                      <MobileBadge3DIcon kind="close" size={16} />
                    </TouchableOpacity>
                  </View>
                  <ScrollView showsVerticalScrollIndicator={false}>
                    {modelGroups.map((group) => (
                      <View key={group.provider}>
                        <Text
                          style={[
                            styles.pickerGroupTitle,
                            { color: "#4E6468" },
                          ]}
                        >
                          {AI_PROVIDER_LABELS[group.provider]}
                        </Text>
                        {group.models.map((m: AiModelOption) => {
                          const active = m.ref === selectedModel;
                          return (
                            <Pressable
                              key={m.ref}
                              style={[
                                styles.pickerItem,
                                {
                                  backgroundColor: "#FFFFFF",
                                  borderWidth: 1,
                                  borderColor: active ? "#0E7C7B" : "#D3DDDA",
                                },
                              ]}
                              onPress={() => {
                                setSelectedModel(m.ref);
                                setShowModelPicker(false);
                              }}
                            >
                              <View style={styles.pickerItemTextWrap}>
                                <View style={styles.pickerItemTopRow}>
                                  <Text
                                    style={[
                                      styles.pickerLabel,
                                      { color: "#102024" },
                                    ]}
                                    numberOfLines={1}
                                  >
                                    {m.label}
                                  </Text>
                                  <View
                                    style={[
                                      styles.pickerTierChip,
                                      m.tier === "paid"
                                        ? {
                                            backgroundColor:
                                              "rgba(245,158,11,0.16)",
                                          }
                                        : {
                                            backgroundColor:
                                              "rgba(16,185,129,0.16)",
                                          },
                                    ]}
                                  >
                                    <Text
                                      style={[
                                        styles.pickerTierText,
                                        {
                                          color:
                                            m.tier === "paid"
                                              ? "#B45309"
                                              : "#047857",
                                        },
                                      ]}
                                    >
                                      {m.tier === "paid" ? "PAID" : "FREE"}
                                    </Text>
                                  </View>
                                </View>
                                {m.note ? (
                                  <Text
                                    style={[
                                      styles.pickerNote,
                                      { color: "#52666A" },
                                    ]}
                                  >
                                    {m.note}
                                  </Text>
                                ) : null}
                              </View>
                              {active && (
                                <Ionicons
                                  name="checkmark"
                                  size={20}
                                  color="#0E7C7B"
                                />
                              )}
                            </Pressable>
                          );
                        })}
                      </View>
                    ))}
                    <View style={{ height: 30 }} />
                  </ScrollView>
                </View>
              </View>
            </Modal>

            <View
              style={{ paddingHorizontal: 16, marginTop: 18 }}
              onLayout={(e) => {
                generatedSectionYRef.current = e.nativeEvent.layout.y;
              }}
            >
              <FolderCardRN
                title="Your Courses"
                subtitle="AI-generated & enrolled paths"
                icon="play"
              >
                {(userCourses.length > 0 || enrolledCourses.length > 0) && (
                  <View style={[styles.coursesToolbar, { marginHorizontal: 0, marginTop: 0 }]}>
                    {!isEnrolledFilter && (
                      <View
                        style={[
                          styles.searchBox,
                          {
                            backgroundColor: "#FFFFFF",
                            borderColor: "#BFCBC9",
                          },
                        ]}
                      >
                        <Ionicons name="search" size={16} color="#52666A" />
                        <TextInput
                          style={[styles.searchInput, { color: "#102024" }]}
                          placeholder="Search your courses..."
                          placeholderTextColor="#6B7E82"
                          value={searchText}
                          onChangeText={(t) => {
                            setSearchText(t);
                            setVisibleCount(5);
                          }}
                        />
                        {searchText.length > 0 && (
                          <TouchableOpacity
                            onPress={() => {
                              setSearchText("");
                              setVisibleCount(5);
                            }}
                            hitSlop={8}
                          >
                            <Ionicons
                              name="close-circle"
                              size={16}
                              color="#52666A"
                            />
                          </TouchableOpacity>
                        )}
                      </View>
                    )}
                    <View style={styles.filterWrap}>
                      <DropdownSelect
                        options={filterOptions}
                        selected={activeFilter}
                        title="Filter Courses"
                        onSelect={(v) => {
                          setActiveFilter(v);
                          setVisibleCount(5);
                        }}
                      />
                    </View>
                  </View>
                )}

                {!isEnrolledFilter &&
                  userCourses.length === 0 &&
                  enrolledCourses.length === 0 && (
                    <View style={styles.emptyState}>
                      <MascotAnimation action="mascot_posing" height={120} />
                      <Text style={[styles.emptyText, { color: "#52666A" }]}>
                        No courses yet. Describe what you want to learn and
                        generate your first course!
                      </Text>
                    </View>
                  )}

                {!isEnrolledFilter &&
                  userCourses.length > 0 &&
                  filteredCourses.length === 0 && (
                    <View style={styles.emptyState}>
                      <MascotAnimation action="mascot_posing" height={112} />
                      <Text style={[styles.emptyText, { color: "#52666A" }]}>
                        {activeFilter === "favourites"
                          ? "No favourite courses yet — long-press a course and choose 'Add to favourites'."
                          : "No courses match your search or selected interest."}
                      </Text>
                    </View>
                  )}

                {courseError ? (
                  <View
                    style={[
                      styles.errorBanner,
                      {
                        backgroundColor: "rgba(239, 68, 68, 0.1)",
                        borderColor: "#EF4444",
                        marginHorizontal: 0,
                      },
                    ]}
                  >
                    <Text style={[styles.errorText, { color: "#B91C1C" }]}>
                      {courseError}
                    </Text>
                  </View>
                ) : null}

                {!isEnrolledFilter && (
                  <>
                    <View
                      style={
                        useWebGrid
                          ? [styles.courseGrid, { paddingHorizontal: 0 }]
                          : { gap: 12, marginTop: 12 }
                      }
                      onLayout={
                        useWebGrid
                          ? (e) =>
                              setGridWidth(
                                Math.max(0, e.nativeEvent.layout.width),
                              )
                          : undefined
                      }
                    >
                      {paginatedCourses.map((course) => {
                        const isGenerating = course.id.startsWith("generating_");
                        const enrollment = getEnrollmentForCourse(course.id);
                        const progress =
                          enrollment?.progress ?? course.progress ?? 0;
                        const chapterCount =
                          course.chapters?.length ?? course.totalChapters ?? 0;
                        const courseAge = formatCourseAge(course.createdAt);

                        if (isGenerating) {
                          return (
                            <View
                              key={course.id}
                              style={[
                                styles.courseCardSurface,
                                styles.skeletonCard,
                                useWebGrid && styles.courseCardFull,
                              ]}
                            >
                              <View style={styles.courseCardContent}>
                                <View style={styles.courseInfo}>
                                  <View
                                    style={[
                                      styles.skeletonTitle,
                                      { backgroundColor: "#DCE4E2" },
                                    ]}
                                  />
                                  <View
                                    style={[
                                      styles.skeletonBar,
                                      {
                                        width: "60%",
                                        marginTop: 8,
                                        backgroundColor: "#E5ECEA",
                                      },
                                    ]}
                                  />
                                  <View
                                    style={[
                                      styles.skeletonBar,
                                      {
                                        width: "40%",
                                        marginTop: 6,
                                        backgroundColor: "#E5ECEA",
                                      },
                                    ]}
                                  />
                                </View>
                                <View style={styles.courseAction}>
                                  <MascotAnimation
                                    action="mascot_emitting_energy"
                                    height={64}
                                  />
                                  <Text
                                    style={[
                                      styles.continueText,
                                      { color: "#52666A", marginTop: 4 },
                                    ]}
                                  >
                                    Generating...
                                  </Text>
                                </View>
                              </View>
                            </View>
                          );
                        }

                        return (
                          <Pressable
                            key={course.id}
                            onPress={() => handleCardPress(course.id)}
                            onLongPress={() => handleCardLongPress(course.id)}
                            style={[
                              styles.courseCardSurface,
                              useWebGrid && styles.courseCardGrid,
                              useWebGrid && gridCardWidth
                                ? { width: gridCardWidth }
                                : null,
                            ]}
                          >
                            <View style={styles.courseCardContent}>
                              <View style={styles.courseInfo}>
                                <View style={styles.courseTitleRow}>
                                  <Text
                                    style={[
                                      styles.courseTitle,
                                      { color: "#102024" },
                                    ]}
                                  >
                                    {course.title}
                                  </Text>
                                  {course.pinned && (
                                    <View style={styles.menuIndicator}>
                                      <Ionicons
                                        name="push"
                                        size={13}
                                        color="#D97706"
                                      />
                                    </View>
                                  )}
                                  {course.favorite && (
                                    <View style={styles.favouriteBadge}>
                                      <Ionicons
                                        name="heart"
                                        size={13}
                                        color="#FB7185"
                                      />
                                    </View>
                                  )}
                                  <View style={styles.activeBadge}>
                                    <Text
                                      style={[
                                        styles.activeBadgeText,
                                        { color: "#0F766E" },
                                      ]}
                                    >
                                      {enrollment?.isCompleted
                                        ? "Done"
                                        : "Active"}
                                    </Text>
                                  </View>
                                </View>
                                <Text
                                  style={[
                                    styles.progressLabel,
                                    { color: "#52666A" },
                                  ]}
                                >
                                  Progress: {Math.round(progress * 100)}%
                                </Text>
                                <ProgressBar
                                  progress={progress}
                                  trackColor="#E2ECEA"
                                  filledColors={["#1CA39E", "#09363D"]}
                                  style={styles.progressBar}
                                />
                                <View style={styles.courseMeta}>
                                  {courseAge ? (
                                    <>
                                      <Ionicons
                                        name="time-outline"
                                        size={14}
                                        color="#6B7E82"
                                      />
                                      <Text
                                        style={[
                                          styles.metaText,
                                          { color: "#6B7E82" },
                                        ]}
                                      >
                                        {courseAge}
                                      </Text>
                                    </>
                                  ) : null}
                                  <MaterialCommunityIcons
                                    name={
                                      course.difficulty === "Beginner"
                                        ? "sprout"
                                        : course.difficulty === "Intermediate"
                                          ? "shield-star"
                                          : "sword-cross"
                                    }
                                    size={14}
                                    color={
                                      course.difficulty === "Beginner"
                                        ? "#0E7C7B"
                                        : course.difficulty === "Intermediate"
                                          ? "#D97706"
                                          : "#DC2626"
                                    }
                                    style={
                                      courseAge ? { marginLeft: 12 } : undefined
                                    }
                                  />
                                  <Text
                                    style={[
                                      styles.metaText,
                                      { color: "#52666A" },
                                    ]}
                                  >
                                    {course.difficulty}
                                  </Text>
                                  <Text
                                    style={[
                                      styles.metaText,
                                      { marginLeft: 12, color: "#52666A" },
                                    ]}
                                  >
                                    {chapterCount} chapters
                                  </Text>
                                  {course.creatorName &&
                                    course.creatorId !== "system" && (
                                      <Text
                                        style={[
                                          styles.metaText,
                                          { marginLeft: 12, color: "#52666A" },
                                        ]}
                                      >
                                        by {course.creatorName}
                                      </Text>
                                    )}
                                </View>
                              </View>
                              <View style={styles.courseAction}>
                                <View
                                  style={[
                                    styles.courseIconCircle,
                                    {
                                      backgroundColor: "#EBF5F3",
                                      borderColor: "#C5D7D4",
                                    },
                                  ]}
                                >
                                  <MobileBadge3DIcon kind="play" size={24} />
                                </View>
                                <Text
                                  style={[
                                    styles.continueText,
                                    { color: "#09363D" },
                                  ]}
                                >
                                  {enrollment?.isCompleted
                                    ? "REVIEW"
                                    : progress > 0
                                      ? "RESUME"
                                      : "START"}
                                </Text>
                              </View>
                            </View>
                          </Pressable>
                        );
                      })}
                    </View>
                    {hasMore && (
                      <View style={styles.loadMoreRow}>
                        <ActivityIndicator size="small" color="#0E7C7B" />
                        <Text
                          style={[styles.loadMoreText, { color: "#52666A" }]}
                        >
                          Loading more courses...
                        </Text>
                      </View>
                    )}
                  </>
                )}

                {showEnrolledSection &&
                  (enrolledCourses.length > 0 || isEnrolledFilter) && (
                    <>
                      <Text
                        style={[
                          styles.coursesTitle,
                          {
                            color: "#102024",
                            marginHorizontal: 0,
                            marginTop: 18,
                          },
                        ]}
                      >
                        Enrolled
                      </Text>
                      {isEnrolledFilter && enrolledCourses.length === 0 && (
                        <View style={styles.emptyState}>
                          <MascotAnimation
                            action="mascot_posing"
                            height={112}
                          />
                          <Text style={[styles.emptyText, { color: "#52666A" }]}>
                            No enrolled courses yet — courses you join from
                            other creators will appear here.
                          </Text>
                        </View>
                      )}
                      <View
                        style={
                          useWebGrid
                            ? [styles.courseGrid, { paddingHorizontal: 0 }]
                            : { gap: 12, marginTop: 10 }
                        }
                        onLayout={
                          useWebGrid
                            ? (e) =>
                                setGridWidth(
                                  Math.max(0, e.nativeEvent.layout.width),
                                )
                            : undefined
                        }
                      >
                        {enrolledCourses.map((course) => {
                          const enrollment = getEnrollmentForCourse(course.id);
                          const progress = enrollment?.progress ?? 0;
                          const chapterCount = course.chapters?.length ?? 0;
                          return (
                            <Pressable
                              key={course.id}
                              onPress={() => handleCoursePress(course.id)}
                              style={[
                                styles.courseCardSurface,
                                useWebGrid && styles.courseCardGrid,
                                useWebGrid && gridCardWidth
                                  ? { width: gridCardWidth }
                                  : null,
                              ]}
                            >
                              <View style={styles.courseCardContent}>
                                <View style={styles.courseInfo}>
                                  <View style={styles.courseTitleRow}>
                                    <Text
                                      style={[
                                        styles.courseTitle,
                                        { color: "#102024" },
                                      ]}
                                      numberOfLines={1}
                                    >
                                      {course.title}
                                    </Text>
                                    {course.creatorName && (
                                      <Text
                                        style={[
                                          styles.metaText,
                                          {
                                            color: "#6B7E82",
                                            fontWeight: "600",
                                          },
                                        ]}
                                        numberOfLines={1}
                                      >
                                        by {course.creatorName}
                                      </Text>
                                    )}
                                  </View>
                                  <Text
                                    style={[
                                      styles.progressLabel,
                                      { color: "#52666A" },
                                    ]}
                                  >
                                    Progress: {Math.round(progress * 100)}%
                                  </Text>
                                  <ProgressBar
                                    progress={progress}
                                    trackColor="#E2ECEA"
                                    filledColors={["#1CA39E", "#09363D"]}
                                    style={styles.progressBar}
                                  />
                                  <View style={styles.courseMeta}>
                                    <MaterialCommunityIcons
                                      name={
                                        course.difficulty === "Beginner"
                                          ? "sprout"
                                          : course.difficulty === "Intermediate"
                                            ? "shield-star"
                                            : "sword-cross"
                                      }
                                      size={14}
                                      color={
                                        course.difficulty === "Beginner"
                                          ? "#0E7C7B"
                                          : course.difficulty === "Intermediate"
                                            ? "#D97706"
                                            : "#DC2626"
                                      }
                                    />
                                    <Text
                                      style={[
                                        styles.metaText,
                                        { color: "#52666A" },
                                      ]}
                                    >
                                      {course.difficulty}
                                    </Text>
                                    <Text
                                      style={[
                                        styles.metaText,
                                        { marginLeft: 12, color: "#52666A" },
                                      ]}
                                    >
                                      {chapterCount} chapters
                                    </Text>
                                  </View>
                                </View>
                                <View style={styles.courseAction}>
                                  <View
                                    style={[
                                      styles.courseIconCircle,
                                      {
                                        backgroundColor: "#EBF5F3",
                                        borderColor: "#C5D7D4",
                                      },
                                    ]}
                                  >
                                    <MobileBadge3DIcon kind="play" size={24} />
                                  </View>
                                  <Text
                                    style={[
                                      styles.continueText,
                                      { color: "#09363D" },
                                    ]}
                                  >
                                    {enrollment?.isCompleted
                                      ? "REVIEW"
                                      : progress > 0
                                        ? "RESUME"
                                        : "START"}
                                  </Text>
                                </View>
                              </View>
                            </Pressable>
                          );
                        })}
                      </View>
                    </>
                  )}
              </FolderCardRN>
            </View>

            <View style={styles.questDashboardBottom}>
              <HackathonCarousel />
              <RecommendedChallenges />
              <RecentActivity />
              <CourseProgressPair
                inProgress={questStats.inProgress}
                completed={questStats.completed}
              />
              <FolderCardRN dark title="Special Challenges" icon="challenges">
                <SpecialChallengesCard />
              </FolderCardRN>
            </View>

            <View style={{ height: tabBarInset }} />
          </View>
        </ScrollView>
        <Modal
          visible={!!menuCourse}
          transparent
          animationType="fade"
          onRequestClose={() => setMenuCourse(null)}
        >
          <View
            style={[
              styles.sheetOverlay,
              showWebDialog && styles.sheetOverlayDialog,
            ]}
          >
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={() => setMenuCourse(null)}
            />
            <View
              style={[
                styles.sheetCard,
                { backgroundColor: "#EEF2F1" },
                showWebDialog && styles.sheetCardDialog,
              ]}
            >
              <Text
                style={[styles.sheetTitle, { color: "#102024" }]}
                numberOfLines={1}
              >
                {menuCourse?.title}
              </Text>

              <Pressable style={styles.sheetRow} onPress={handleTogglePin}>
                <Ionicons
                  name={menuCourse?.pinned ? "push" : "push-outline"}
                  size={18}
                  color={menuCourse?.pinned ? "#D97706" : "#52666A"}
                />
                <Text style={[styles.sheetRowLabel, { color: "#102024" }]}>
                  {menuCourse?.pinned ? "Unpin" : "Pin to top"}
                </Text>
              </Pressable>

              <Pressable style={styles.sheetRow} onPress={handleToggleFavorite}>
                <Ionicons
                  name={menuCourse?.favorite ? "heart" : "heart-outline"}
                  size={18}
                  color={menuCourse?.favorite ? "#E11D48" : "#52666A"}
                />
                <Text style={[styles.sheetRowLabel, { color: "#102024" }]}>
                  {menuCourse?.favorite
                    ? "Remove from favourites"
                    : "Add to favourites"}
                </Text>
              </Pressable>

              <View
                style={[styles.sheetDivider, { backgroundColor: "#C8D3D0" }]}
              />

              <Pressable style={styles.sheetRow} onPress={handleDeleteCourse}>
                <Ionicons name="trash-outline" size={18} color="#DC2626" />
                <Text style={[styles.sheetRowLabel, { color: "#DC2626" }]}>
                  Delete course
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.sheetCancelBtn,
                  { backgroundColor: "#DCE4E2" },
                ]}
                onPress={() => setMenuCourse(null)}
              >
                <Text
                  style={[styles.sheetCancelText, { color: "#102024" }]}
                >
                  Cancel
                </Text>
              </Pressable>
            </View>
          </View>
        </Modal>

        <ConfirmDialog
          visible={!!confirmDelete}
          title="Delete course?"
          message={
            confirmDelete
              ? `"${confirmDelete.title}" will be removed from your quests. This can't be undone.`
              : undefined
          }
          confirmLabel="Delete"
          destructive
          loading={deleting}
          onCancel={() => {
            if (!deleting) setConfirmDelete(null);
          }}
          onConfirm={handleConfirmDelete}
        />
      </SafeAreaView>
    </ErrorBoundary>
  );
}

function getCourseIcon(category: string): keyof typeof Ionicons.glyphMap {
  const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
    programming: "code-slash",
    marketing: "trending-up",
    "data-science": "bar-chart",
    design: "color-palette",
    business: "briefcase",
    "personal-dev": "star",
  };
  return icons[category] || "book";
}

function formatCourseAge(createdAt?: string | null): string {
  if (!createdAt) return "";
  const ms = Date.now() - new Date(createdAt).getTime();
  if (!Number.isFinite(ms) || ms < 0) return "";
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const day = Math.floor(hr / 24);
  if (day < 7) return `${day} day${day > 1 ? "s" : ""} ago`;
  const wk = Math.floor(day / 7);
  if (wk < 5) return `${wk} week${wk > 1 ? "s" : ""} ago`;
  const mo = Math.floor(day / 30);
  if (mo < 12) return `${mo} month${mo > 1 ? "s" : ""} ago`;
  const yr = Math.floor(day / 365);
  return `${yr} year${yr > 1 ? "s" : ""} ago`;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  page: {},
  pageWeb: {
    width: "100%",
    maxWidth: CONTENT_WIDTHS.wide,
    alignSelf: "center",
  },
  questDashboardTop: {
    paddingHorizontal: 20,
    marginTop: 16,
    gap: 12,
  },
  questDashboardBottom: {
    paddingHorizontal: 20,
    marginTop: 24,
    gap: 22,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 12,
  },
  brandBlock: { flexDirection: "row", alignItems: "center", gap: 10 },
  headerTitleText: {
    color: "#102024",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  brandLogo: { width: 100, height: 28 },
  userGroup: { flexDirection: "row", alignItems: "center" },
  gemPill: {
    backgroundColor: "#EBF5F3",
    borderWidth: 1,
    borderColor: "#C7DDD9",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  coinIcon: { width: 18, height: 18 },
  gemText: { color: "#09363D", fontSize: 13, fontWeight: "700", marginLeft: 4 },
  avatarStack: { position: "relative" },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  notificationBadge: {
    position: "absolute",
    bottom: -4,
    right: -4,
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  notificationText: { color: "#FFFFFF", fontSize: 8, fontWeight: "700" },
  sectionTitle: {
    fontSize: 28,
    fontWeight: "700",
    marginHorizontal: 20,
    marginTop: 24,
  },
  sectionTitleWide: {
    fontSize: 32,
    letterSpacing: -0.5,
    marginHorizontal: 0,
    marginTop: 0,
  },
  heroRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 20,
    paddingHorizontal: 20,
    marginTop: 24,
  },
  heroMain: {
    flex: 1,
    minWidth: 0,
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  heroActions: {
    gap: 14,
    marginTop: 18,
  },
  heroActionsRow: {
    flexDirection: "row",
  },
  heroSide: {
    width: 320,
    maxWidth: 340,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 14,
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },
  optionCardDisabled: { opacity: 0.6 },
  optionCardWide: {
    marginHorizontal: 0,
    marginTop: 0,
  },
  optionCardRow: {
    flex: 1,
    minWidth: 0,
  },
  optionIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    justifyContent: "center",
    alignItems: "center",
  },
  optionTextWrap: { flex: 1 },
  optionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  soonBadge: {
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  soonBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  optionTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  optionSubtitle: { fontSize: 12, marginTop: 2 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  modalOverlayDialog: {
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  modalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
    maxHeight: "90%",
  },
  modalContainerDialog: {
    width: "100%",
    maxWidth: DIALOG_WIDTHS.form,
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
    maxHeight: "85%",
  },
  folderModalOuter: {
    width: "100%",
    maxHeight: "90%",
  },
  folderModalOuterDialog: {
    maxWidth: DIALOG_WIDTHS.form,
    maxHeight: "86%",
  },
  folderTabHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: -1,
  },
  folderTabShoulderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#EEF2F1",
    paddingHorizontal: 16,
    height: 36,
    borderTopLeftRadius: 18,
  },
  folderTabChipText: {
    color: "#102024",
    fontSize: 13,
    fontWeight: "700",
  },
  folderTabShoulderRight: {
    flex: 1,
    height: 24,
    backgroundColor: "#09363D",
    borderTopLeftRadius: 14,
    borderTopRightRadius: 18,
  },
  folderModalContainer: {
    backgroundColor: "#EEF2F1",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 20,
    borderWidth: 1,
    borderColor: "#D1DAD7",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  modalTitle: { color: "#102024", fontSize: 20, fontWeight: "800" },
  modalSubtitle: {
    color: "#52666A",
    fontSize: 12.5,
    marginTop: 2,
  },
  modalCloseCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#DCE4E2",
    borderWidth: 1,
    borderColor: "#BFCBC9",
    alignItems: "center",
    justifyContent: "center",
  },
  ctaInnerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  courseCardSurface: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#D1DAD7",
  },
  inputBox: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(56, 189, 248, 0.28)",
    marginTop: 12,
    overflow: "hidden",
  },
  textInput: { color: "#FFFFFF", fontSize: 14 },
  textArea: {
    minHeight: 92,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
    textAlignVertical: "top",
  },
  formError: { fontSize: 12, fontWeight: "600", marginTop: 8 },
  categoryInput: { height: 36, padding: 8, borderRadius: 8, fontSize: 13 },
  configRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    gap: 10,
  },
  configCol: { flex: 1 },
  fieldLabel: { fontSize: 12, marginBottom: 6 },
  modelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 14,
  },
  modelRowTextWrap: { flex: 1, marginRight: 8 },
  modelRowLabel: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
  personalisedRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
  },
  personalisedTextWrap: { flex: 1, marginRight: 12 },
  personalisedSub: { fontSize: 11, marginTop: 2 },
  pickerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  pickerContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
    maxHeight: "85%",
  },
  pickerContainerDialog: {
    maxWidth: DIALOG_WIDTHS.picker,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  pickerGroupTitle: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 16,
    marginBottom: 8,
  },
  pickerItem: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
  },
  pickerItemTextWrap: { flex: 1 },
  pickerItemTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pickerLabel: { color: "#FFFFFF", fontSize: 14, fontWeight: "600", flex: 1 },
  pickerTierChip: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  pickerTierText: { fontSize: 9, fontWeight: "700" },
  pickerNote: { fontSize: 11, marginTop: 3 },
  ctaButton: {
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    elevation: 8,
  },
  ctaButtonDisabled: { opacity: 0.6 },
  ctaText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  coursesTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#596bbe",
    marginHorizontal: 20,
    marginTop: 28,
  },
  coursesToolbar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 10,
    rowGap: 10,
    marginHorizontal: 20,
    marginTop: 12,
  },
  searchBox: {
    flex: 1,
    minWidth: 180,
    flexDirection: "row",
    alignItems: "center",
    height: 40,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13,
    marginLeft: 8,
    padding: 0,
    height: "100%",
  },
  filterWrap: {
    width: 150,
  },
  loadMoreRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 18,
  },
  loadMoreText: {
    fontSize: 12,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyText: { fontSize: 14, textAlign: "center", lineHeight: 20 },
  courseCard: { marginHorizontal: 20, marginTop: 14 },
  courseGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: COURSE_GRID_GAP,
    paddingHorizontal: COURSE_GRID_PADDING,
    paddingTop: 14,
  },
  courseCardGrid: {
    marginHorizontal: 0,
    marginTop: 0,
  },
  courseCardFull: {
    width: "100%",
    marginHorizontal: 0,
    marginTop: 0,
  },
  courseCardContent: { flexDirection: "row", justifyContent: "space-between" },
  courseInfo: { flex: 1, justifyContent: "space-between" },
  courseTitleRow: { flexDirection: "row", alignItems: "center" },
  courseTitle: { color: "#FFFFFF", fontSize: 16, fontWeight: "700", flex: 1 },
  menuIndicator: {
    marginLeft: 6,
  },
  favouriteBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginLeft: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(251, 113, 133, 0.14)",
    ...createShadow("#FB7185", 0, 0, 6, 0.9),
    elevation: 6,
  },
  activeBadge: {
    backgroundColor: "rgba(16, 185, 129, 0.15)",
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 8,
  },
  activeBadgeText: { fontSize: 10, fontWeight: "700" },
  progressLabel: { fontSize: 12, marginTop: 4 },
  progressBar: { marginTop: 6 },
  courseMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    flexWrap: "wrap",
  },
  metaText: { fontSize: 11, marginLeft: 4 },
  courseAction: {
    alignItems: "center",
    justifyContent: "space-between",
    marginLeft: 12,
  },
  courseIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  continueText: {
    fontSize: 11,
    fontWeight: "700",
    marginTop: 8,
  },
  skeletonCard: {
    borderRadius: 16,
    padding: 16,
    opacity: 0.6,
  },
  skeletonTitle: {
    height: 18,
    width: "70%",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 4,
  },
  skeletonBar: {
    height: 12,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 4,
  },
  skeletonMeta: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  skeletonTag: {
    height: 14,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderRadius: 4,
  },
  errorBanner: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    alignItems: "center",
    marginHorizontal: 20,
    marginTop: 14,
  },
  errorText: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  sheetOverlayDialog: {
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  sheetCard: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 32,
  },
  sheetCardDialog: {
    width: "100%",
    maxWidth: DIALOG_WIDTHS.compact,
    borderRadius: 20,
    paddingBottom: 20,
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
  },
  sheetRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
  },
  sheetRowLabel: {
    fontSize: 15,
    fontWeight: "600",
  },
  sheetDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 4,
  },
  sheetCancelBtn: {
    marginTop: 12,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetCancelText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
