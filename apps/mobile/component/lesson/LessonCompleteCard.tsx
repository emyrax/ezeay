import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Defs, LinearGradient as SvgLinearGradient, Path, Rect, Stop } from "react-native-svg";
import { safeFont } from "../../constants/themes";
import { useThemeColors } from "../../hooks/useTheme";
import type { LessonMotionPreset } from "../../lib/lesson/motion";
import MascotAnimation from "../MascotAnimation";
import MotionReveal from "./MotionReveal";

interface Props {
  total: number;
  preset: LessonMotionPreset;
  chapterTitle?: string;
  quizPassed?: boolean;
  onReplay: () => void;
  onDone: () => void;
  onTestKnowledge?: () => void;
}

export default function LessonCompleteCard({
  total,
  preset,
  chapterTitle,
  quizPassed = false,
  onReplay,
  onDone,
  onTestKnowledge,
}: Props) {
  const theme = useThemeColors();
  const bobAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!preset.enabled) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bobAnim, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(bobAnim, {
          toValue: 0,
          duration: 1300,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bobAnim, preset.enabled]);

  const translateY = bobAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -6],
  });

  return (
    <MotionReveal
      preset={preset}
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: quizPassed ? `${theme.success}55` : `${theme.primary}55`,
        },
      ]}
    >
      <View
        style={[
          styles.badge,
          {
            backgroundColor: quizPassed ? `${theme.success}20` : `${theme.primary}18`,
            borderColor: quizPassed ? `${theme.success}44` : `${theme.primary}44`,
          },
        ]}
      >
        <Ionicons
          name={quizPassed ? "trophy" : "sparkles"}
          size={13}
          color={quizPassed ? theme.success : theme.primary}
        />
        <Text
          style={[
            styles.badgeText,
            { color: quizPassed ? theme.success : theme.primary },
          ]}
        >
          {quizPassed ? "MASTERY VERIFIED" : "FINAL STEP · QUIZ REQUIRED"}
        </Text>
      </View>

      <View style={styles.stageRow}>
        <Animated.View style={{ transform: [{ translateY }] }}>
          <Svg width={44} height={44} viewBox="0 0 44 44">
            <Defs>
              <SvgLinearGradient id="lcBadgeA" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0%" stopColor="#60A5FA" />
                <Stop offset="100%" stopColor="#2563EB" />
              </SvgLinearGradient>
            </Defs>
            <Rect x="2" y="2" width="40" height="40" rx="13" fill="url(#lcBadgeA)" />
            <Path
              d="M22 10 L24.5 18.5 L33 21 L24.5 23.5 L22 32 L19.5 23.5 L11 21 L19.5 18.5 Z"
              fill="#FFFFFF"
            />
          </Svg>
        </Animated.View>

        <Animated.View style={{ transform: [{ translateY }] }}>
          <MascotAnimation
            action={quizPassed ? "mascot_celebrating" : "mascot_posing"}
            width={82}
            height={82}
          />
        </Animated.View>

        <Animated.View style={{ transform: [{ translateY }] }}>
          <Svg width={44} height={44} viewBox="0 0 44 44">
            <Defs>
              <SvgLinearGradient id="lcBadgeB" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0%" stopColor="#FACC15" />
                <Stop offset="100%" stopColor="#EA580C" />
              </SvgLinearGradient>
            </Defs>
            <Rect x="2" y="2" width="40" height="40" rx="13" fill="url(#lcBadgeB)" />
            <Path
              d="M15 14h14v7a7 7 0 0 1-14 0v-7zm7 14v4m-5 0h10"
              stroke="#FFFFFF"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
        </Animated.View>
      </View>

      <Text style={[styles.title, { color: theme.text }]}>
        {quizPassed ? "Chapter Quiz Passed!" : "Ready for Your Mastery Quiz?"}
      </Text>
      <Text style={[styles.text, { color: theme.textSecondary }]}>
        {quizPassed
          ? `All ${total} slides and your chapter mastery check are complete.`
          : `You finished all ${total} slides! Complete the 3–5 question quiz to mark ${
              chapterTitle ? `"${chapterTitle}"` : "this chapter"
            } complete & celebrate.`}
      </Text>

      <View style={styles.pillRow}>
        {["3–5 Mixed Questions", "Choice · Select · Voice", "3D Celebration"].map(
          (pill) => (
            <View
              key={pill}
              style={[
                styles.pill,
                { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.pillText, { color: theme.textSecondary }]}>
                {pill}
              </Text>
            </View>
          ),
        )}
      </View>

      {onTestKnowledge ? (
        <TouchableOpacity
          onPress={onTestKnowledge}
          accessibilityRole="button"
          style={styles.heroBtnWrap}
        >
          <LinearGradient
            colors={[theme.accent, theme.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.heroBtn}
          >
            <Text style={styles.heroBtnText}>
              {quizPassed
                ? "Retake Chapter Quiz →"
                : "Take Chapter Quiz · Unlock Completion →"}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      ) : null}

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
          ]}
          onPress={onReplay}
          accessibilityRole="button"
        >
          <Ionicons name="refresh" size={14} color={theme.text} />
          <Text style={[styles.buttonText, { color: theme.text }]}>
            Replay Slides
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: "transparent", borderColor: theme.border },
          ]}
          onPress={onDone}
          accessibilityRole="button"
        >
          <Text style={[styles.buttonText, { color: theme.textSecondary }]}>
            Savannah Map
          </Text>
        </TouchableOpacity>
      </View>
    </MotionReveal>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderRadius: 24,
    padding: 20,
    marginTop: 18,
    alignItems: "center",
    gap: 10,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.6,
    fontFamily: safeFont,
  },
  stageRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
    marginTop: 6,
  },
  title: {
    fontSize: 20,
    fontWeight: "900",
    fontFamily: safeFont,
    textAlign: "center",
  },
  text: {
    fontSize: 13,
    lineHeight: 19,
    fontFamily: safeFont,
    textAlign: "center",
    maxWidth: 340,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
    marginTop: 4,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: {
    fontSize: 11,
    fontWeight: "600",
    fontFamily: safeFont,
  },
  heroBtnWrap: {
    width: "100%",
    marginTop: 8,
  },
  heroBtn: {
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  heroBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "900",
    fontFamily: safeFont,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    marginTop: 4,
  },
  button: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  buttonText: {
    fontSize: 12.5,
    fontWeight: "700",
    fontFamily: safeFont,
  },
});
