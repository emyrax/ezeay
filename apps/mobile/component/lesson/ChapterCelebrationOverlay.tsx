import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import type { MixedQuizGradeResult } from "@yuinx/core";
import { safeFont } from "../../constants/themes";
import { useThemeColors } from "../../hooks/useTheme";
import { createShadow } from "@/lib/shadow";
import MascotAnimation from "../MascotAnimation";
import { ConfettiLayer } from "../ConfettiLayer";

export interface CelebrationChapterItem {
  index: number;
  title: string;
  completed: boolean;
  isCurrent: boolean;
}

interface ChapterCelebrationOverlayProps {
  visible: boolean;
  grade: MixedQuizGradeResult | null;
  chapterIndex: number;
  chapterTitle: string;
  chapterCompleted: boolean;
  hasNextSubtopic: boolean;
  xpEarned: number;
  chaptersListing: CelebrationChapterItem[];
  onGoToSavannahMap: () => void;
  onNextLesson?: () => void;
  onReviewFeedback: () => void;
}

export default function ChapterCelebrationOverlay({
  visible,
  grade,
  chapterIndex,
  chapterTitle,
  chapterCompleted,
  hasNextSubtopic,
  xpEarned,
  chaptersListing,
  onGoToSavannahMap,
  onNextLesson,
  onReviewFeedback,
}: ChapterCelebrationOverlayProps) {
  const theme = useThemeColors();
  const floatAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    if (!visible) return;
    scaleAnim.setValue(0.85);
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 90,
      useNativeDriver: true,
    }).start();

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim, scaleAnim, visible]);

  if (!visible || !grade) return null;

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });
  const nextChapter = chaptersListing.find((c) => c.index === chapterIndex + 1);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <ConfettiLayer />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={[
              styles.card,
              {
                backgroundColor: theme.surface,
                borderColor: `${theme.success}66`,
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: `${theme.success}22`,
                  borderColor: `${theme.success}55`,
                },
              ]}
            >
              <Ionicons name="trophy" size={14} color={theme.success} />
              <Text style={[styles.badgeText, { color: theme.success }]}>
                {chapterCompleted
                  ? "CHAPTER COMPLETE & UNLOCKED"
                  : "QUIZ PASSED"}
              </Text>
            </View>

            <View style={styles.stage}>
              <Animated.View style={{ transform: [{ translateY }] }}>
                <Svg width={50} height={50} viewBox="0 0 50 50">
                  <Defs>
                    <SvgLinearGradient id="trophy3d" x1="0" y1="0" x2="1" y2="1">
                      <Stop offset="0%" stopColor="#FDE047" />
                      <Stop offset="100%" stopColor="#EA580C" />
                    </SvgLinearGradient>
                  </Defs>
                  <Rect x="3" y="3" width="44" height="44" rx="14" fill="url(#trophy3d)" />
                  <Path
                    d="M17 15h16v8a8 8 0 0 1-16 0v-8zm8 16v5m-6 0h12"
                    stroke="#FFFFFF"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    fill="none"
                  />
                </Svg>
              </Animated.View>

              <Animated.View style={{ transform: [{ translateY }] }}>
                <MascotAnimation
                  action="mascot_celebrating"
                  width={98}
                  height={98}
                />
              </Animated.View>

              <Animated.View style={{ transform: [{ translateY }] }}>
                <Svg width={50} height={50} viewBox="0 0 50 50">
                  <Defs>
                    <SvgLinearGradient id="gem3d" x1="0" y1="0" x2="1" y2="1">
                      <Stop offset="0%" stopColor="#34D399" />
                      <Stop offset="100%" stopColor="#059669" />
                    </SvgLinearGradient>
                  </Defs>
                  <Rect x="3" y="3" width="44" height="44" rx="14" fill="url(#gem3d)" />
                  <Circle cx="25" cy="25" r="9" fill="#FFFFFF" opacity={0.92} />
                </Svg>
              </Animated.View>
            </View>

            <Text style={[styles.title, { color: theme.text }]}>
              {chapterCompleted
                ? `Savannah Node ${chapterIndex + 1} Conquered!`
                : "Awesome Mastery!"}
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {chapterTitle} · {grade.summary}
            </Text>

            <View style={styles.statsRow}>
              <View
                style={[
                  styles.statBox,
                  { backgroundColor: theme.surfaceAlt, borderColor: `${theme.success}44` },
                ]}
              >
                <Text style={[styles.statLabel, { color: theme.textMuted }]}>SCORE</Text>
                <Text style={[styles.statVal, { color: theme.success }]}>
                  {grade.scorePct}%
                </Text>
              </View>
              <View
                style={[
                  styles.statBox,
                  { backgroundColor: theme.surfaceAlt, borderColor: "#FACC1555" },
                ]}
              >
                <Text style={[styles.statLabel, { color: theme.textMuted }]}>REWARD</Text>
                <Text style={[styles.statVal, { color: "#FACC15" }]}>
                  +{xpEarned} XP
                </Text>
              </View>
              <View
                style={[
                  styles.statBox,
                  { backgroundColor: theme.surfaceAlt, borderColor: `${theme.primary}44` },
                ]}
              >
                <Text style={[styles.statLabel, { color: theme.textMuted }]}>MARKS</Text>
                <Text style={[styles.statVal, { color: theme.primary }]}>
                  {grade.correctCount}/{grade.totalCount}
                </Text>
              </View>
            </View>

            {chaptersListing.length > 0 ? (
              <View
                style={[
                  styles.listingBox,
                  { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
                ]}
              >
                <View style={styles.listingHead}>
                  <Text style={[styles.listingEyebrow, { color: theme.primary }]}>
                    SAVANNAH MAP JOURNEY
                  </Text>
                  {nextChapter ? (
                    <Text style={[styles.listingNext, { color: theme.success }]}>
                      Next: Ch. {nextChapter.index + 1}
                    </Text>
                  ) : null}
                </View>

                {chaptersListing.slice(0, 5).map((ch) => {
                  const isNext = ch.index === chapterIndex + 1;
                  return (
                    <View
                      key={ch.index}
                      style={[
                        styles.listingRow,
                        {
                          backgroundColor: isNext
                            ? `${theme.primary}18`
                            : ch.completed
                              ? `${theme.success}12`
                              : theme.surface,
                          borderColor: isNext
                            ? `${theme.primary}55`
                            : ch.completed
                              ? `${theme.success}44`
                              : theme.border,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.listingNum,
                          {
                            backgroundColor: ch.completed
                              ? theme.success
                              : isNext
                                ? theme.primary
                                : theme.border,
                          },
                        ]}
                      >
                        <Text style={styles.listingNumText}>
                          {ch.completed ? "✓" : String(ch.index + 1)}
                        </Text>
                      </View>
                      <Text
                        style={[styles.listingTitle, { color: theme.text }]}
                        numberOfLines={1}
                      >
                        {ch.title}
                      </Text>
                      <Text
                        style={[
                          styles.listingTag,
                          {
                            color: ch.completed
                              ? theme.success
                              : isNext
                                ? theme.primary
                                : theme.textMuted,
                          },
                        ]}
                      >
                        {ch.completed ? "Done" : isNext ? "Next" : "Map"}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : null}

            <TouchableOpacity onPress={onGoToSavannahMap} style={styles.ctaWrap}>
              <LinearGradient
                colors={[theme.accent, theme.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.ctaBtn}
              >
                <Text style={styles.ctaText}>
                  {nextChapter
                    ? `Savannah Map · Pick Chapter ${nextChapter.index + 1} →`
                    : "Open Savannah Map · Pick Next Chapter →"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.secondaryRow}>
              {hasNextSubtopic && onNextLesson ? (
                <TouchableOpacity
                  onPress={onNextLesson}
                  style={[
                    styles.secondaryBtn,
                    {
                      backgroundColor: `${theme.success}18`,
                      borderColor: `${theme.success}55`,
                    },
                  ]}
                >
                  <Text style={[styles.secondaryText, { color: theme.success }]}>
                    Next Lesson →
                  </Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                onPress={onReviewFeedback}
                style={[
                  styles.secondaryBtn,
                  { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
                ]}
              >
                <Text style={[styles.secondaryText, { color: theme.textSecondary }]}>
                  Review Feedback
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(6, 12, 26, 0.92)",
    justifyContent: "center",
    padding: 16,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  card: {
    borderRadius: 28,
    borderWidth: 1.5,
    padding: 22,
    alignItems: "center",
    ...createShadow("#000", 0, 14, 28, 0.45),
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.7,
    fontFamily: safeFont,
  },
  stage: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    marginTop: 14,
  },
  title: {
    fontSize: 22,
    fontWeight: "900",
    fontFamily: safeFont,
    textAlign: "center",
    marginTop: 10,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: safeFont,
    textAlign: "center",
    lineHeight: 19,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
    width: "100%",
  },
  statBox: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "700",
    fontFamily: safeFont,
  },
  statVal: {
    fontSize: 18,
    fontWeight: "900",
    fontFamily: safeFont,
    marginTop: 2,
  },
  listingBox: {
    width: "100%",
    borderRadius: 16,
    borderWidth: 1,
    padding: 12,
    marginTop: 14,
    gap: 6,
  },
  listingHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  listingEyebrow: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.6,
    fontFamily: safeFont,
  },
  listingNext: {
    fontSize: 11,
    fontWeight: "700",
    fontFamily: safeFont,
  },
  listingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  listingNum: {
    width: 20,
    height: 20,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  listingNumText: {
    color: "#FFFFFF",
    fontSize: 10.5,
    fontWeight: "900",
    fontFamily: safeFont,
  },
  listingTitle: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: "600",
    fontFamily: safeFont,
  },
  listingTag: {
    fontSize: 10.5,
    fontWeight: "800",
    fontFamily: safeFont,
  },
  ctaWrap: {
    width: "100%",
    marginTop: 18,
  },
  ctaBtn: {
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  ctaText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
    fontFamily: safeFont,
  },
  secondaryRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
    width: "100%",
  },
  secondaryBtn: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  secondaryText: {
    fontSize: 12.5,
    fontWeight: "700",
    fontFamily: safeFont,
  },
});
