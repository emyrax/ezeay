import React, { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Modal,
  Pressable,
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
  Ellipse,
  LinearGradient as SvgLinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import type { ChapterProductionJob, ProductionStage } from "@yuinx/core";
import { safeFont } from "../constants/themes";
import { useThemeColors } from "../hooks/useTheme";
import { useResponsive } from "../hooks/useResponsive";
import { createShadow } from "@/lib/shadow";
import MascotAnimation from "./MascotAnimation";
import ProgressBar from "./ProgressBar";

type GlyphKind = "compass" | "layers" | "spark" | "trophy";

function ProductionGlyph3D({
  kind,
  size = 24,
  from,
  to,
}: {
  kind: GlyphKind;
  size?: number;
  from: string;
  to: string;
}) {
  const gradId = `g_${kind}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Defs>
        <SvgLinearGradient id={gradId} x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={from} />
          <Stop offset="1" stopColor={to} />
        </SvgLinearGradient>
      </Defs>
      <Ellipse cx="12" cy="21" rx="6.5" ry="1.5" fill="#000" opacity={0.22} />
      {kind === "compass" ? (
        <>
          <Circle cx="12" cy="12" r="8.5" fill={`url(#${gradId})`} />
          <Path d="M15.4 8.6 13.4 13.4 8.6 15.4 10.6 10.6Z" fill="#FFF" opacity={0.92} />
        </>
      ) : null}
      {kind === "layers" ? (
        <>
          <Path d="M12 14.2 19.5 17.6 12 21 4.5 17.6Z" fill={to} opacity={0.72} />
          <Path d="M12 9.4 19.5 12.8 12 16.2 4.5 12.8Z" fill={to} opacity={0.9} />
          <Path d="M12 4.6 19.5 8 12 11.4 4.5 8Z" fill={`url(#${gradId})`} />
        </>
      ) : null}
      {kind === "spark" ? (
        <Path
          d="M12 2.5 14.2 8.8 20.5 11 14.2 13.2 12 19.5 9.8 13.2 3.5 11 9.8 8.8Z"
          fill={`url(#${gradId})`}
        />
      ) : null}
      {kind === "trophy" ? (
        <>
          <Path
            d="M6.8 3.6h10.4v3.8c0 2.9-2.3 5.2-5.2 5.2S6.8 10.3 6.8 7.4V3.6z"
            fill={`url(#${gradId})`}
          />
          <Rect x="10.8" y="12.6" width="2.4" height="4" fill={to} />
          <Path d="M7.8 17h8.4l1 2.4H6.8Z" fill={`url(#${gradId})`} />
        </>
      ) : null}
    </Svg>
  );
}

const STEPS: {
  id: ProductionStage;
  title: string;
  subtitle: string;
  kind: GlyphKind;
  tone: [string, string];
}[] = [
  {
    id: "checking",
    title: "Chapter Blueprint",
    subtitle: "Inspecting topics & learning path",
    kind: "compass",
    tone: ["#7DD3FC", "#0284C7"],
  },
  {
    id: "slides",
    title: "Slides & Visuals",
    subtitle: "Crafting diagrams & checkpoints",
    kind: "layers",
    tone: ["#60A5FA", "#2563EB"],
  },
  {
    id: "audio",
    title: "Voice & Audio",
    subtitle: "Recording AI narration clips",
    kind: "spark",
    tone: ["#FDBA74", "#EA580C"],
  },
  {
    id: "finalizing",
    title: "Checkpoints & Polish",
    subtitle: "Assembling quizzes & rewards",
    kind: "trophy",
    tone: ["#FCD34D", "#D97706"],
  },
];

const STAGE_RANK: Record<ProductionStage, number> = {
  checking: 0,
  slides: 1,
  audio: 2,
  finalizing: 3,
  ready: 4,
  error: -1,
};

interface Props {
  visible: boolean;
  job: ChapterProductionJob | null;
  onMinimize: () => void;
  onOpenChapter: (chapterIndex: number) => void;
  onRetry: () => void;
  onClose: () => void;
}

export default function ChapterProductionModal({
  visible,
  job,
  onMinimize,
  onOpenChapter,
  onRetry,
  onClose,
}: Props) {
  const theme = useThemeColors();
  const { isWeb, breakpoint } = useResponsive();
  const isDialog = isWeb && breakpoint !== "phone";
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1300,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim]);

  useEffect(() => {
    if (!visible || !job || job.stage !== "ready") return;
    const timer = setTimeout(() => {
      onOpenChapter(job.chapterIndex);
    }, 600);
    return () => clearTimeout(timer);
  }, [visible, job, onOpenChapter]);

  if (!visible || !job) return null;

  const currentRank = STAGE_RANK[job.stage];
  const isError = job.stage === "error";
  const isReady = job.stage === "ready";
  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -6],
  });

  return (
    <Modal
      visible={visible}
      animationType={isDialog ? "fade" : "slide"}
      transparent
      onRequestClose={isReady || isError ? onClose : onMinimize}
    >
      <Pressable
        style={[styles.backdrop, isDialog && styles.backdropDialog]}
        onPress={isReady || isError ? onClose : onMinimize}
      >
        <Pressable
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
            isDialog && styles.cardDialog,
          ]}
          onPress={() => {}}
        >
          <View style={styles.topRow}>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: isError
                    ? `${theme.danger}22`
                    : isReady
                      ? `${theme.success}22`
                      : `${theme.primary}20`,
                },
              ]}
            >
              <Text
                style={[
                  styles.badgeText,
                  {
                    color: isError
                      ? theme.danger
                      : isReady
                        ? theme.success
                        : theme.primary,
                  },
                ]}
              >
                {isError
                  ? "PRODUCTION PAUSED"
                  : isReady
                    ? "CHAPTER READY"
                    : "CRAFTING CHAPTER"}
              </Text>
            </View>

            <View style={styles.topActions}>
              {!isError && !isReady ? (
                <TouchableOpacity
                  onPress={onMinimize}
                  style={[styles.minBtn, { borderColor: theme.border, backgroundColor: theme.surfaceAlt }]}
                >
                  <Text style={[styles.minBtnText, { color: theme.textSecondary }]}>
                    Minimize
                  </Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                onPress={onClose}
                style={[styles.closeBtn, { backgroundColor: theme.surfaceAlt }]}
              >
                <Ionicons name="close" size={18} color={theme.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          <LinearGradient
            colors={[`${theme.primary}24`, theme.surfaceAlt]}
            style={[styles.stageBox, { borderColor: theme.border }]}
          >
            <View style={styles.orbitalRow}>
              <Animated.View style={{ transform: [{ translateY }] }}>
                <LinearGradient
                  colors={["#60A5FA", "#2563EB"]}
                  style={styles.glyphTile}
                >
                  <ProductionGlyph3D kind="layers" size={24} from="#DBEAFE" to="#1D4ED8" />
                </LinearGradient>
              </Animated.View>

              <MascotAnimation
                action={isReady ? "mascot_celebrating" : "mascot_emitting_energy"}
                width={82}
                height={82}
                framed={false}
              />

              <Animated.View style={{ transform: [{ translateY }] }}>
                <LinearGradient
                  colors={["#FDBA74", "#EA580C"]}
                  style={styles.glyphTile}
                >
                  <ProductionGlyph3D kind="spark" size={24} from="#FEF3C7" to="#C2410C" />
                </LinearGradient>
              </Animated.View>
            </View>

            <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
              {job.chapterTitle}
            </Text>
            <Text
              style={[
                styles.subtitle,
                { color: isError ? theme.danger : theme.textSecondary },
              ]}
            >
              {job.statusLabel} · {job.detailLabel}
            </Text>

            <View style={styles.progressHeader}>
              <Text style={[styles.progressMeta, { color: theme.text }]}>
                {job.completedUnits}/{job.totalUnits} lessons crafted
              </Text>
              <Text style={[styles.progressMeta, { color: theme.primary }]}>
                {job.progressPercent}%
              </Text>
            </View>
            <ProgressBar
              progress={job.progressPercent / 100}
              trackColor={theme.border}
              filledColors={
                isError
                  ? [theme.danger, theme.danger]
                  : isReady
                    ? [theme.success, theme.success]
                    : ["#FACC15", theme.primary]
              }
              height={8}
              borderRadius={4}
            />
          </LinearGradient>

          <ScrollView style={styles.scrollBody} showsVerticalScrollIndicator={false}>
            <View style={styles.stepsGrid}>
              {STEPS.map((step, idx) => {
                const done = isReady || currentRank > idx;
                const active = !isError && !isReady && currentRank === idx;
                return (
                  <View
                    key={step.id}
                    style={[
                      styles.stepRow,
                      {
                        backgroundColor: active
                          ? `${theme.primary}16`
                          : done
                            ? `${theme.success}12`
                            : theme.surfaceAlt,
                        borderColor: active
                          ? `${theme.primary}55`
                          : done
                            ? `${theme.success}44`
                            : theme.border,
                        opacity: !active && !done && !isError ? 0.65 : 1,
                      },
                    ]}
                  >
                    <LinearGradient colors={step.tone} style={styles.stepIcon}>
                      <ProductionGlyph3D
                        kind={step.kind}
                        size={20}
                        from="#FFFFFF"
                        to={step.tone[1]}
                      />
                    </LinearGradient>
                    <View style={styles.stepCopy}>
                      <Text style={[styles.stepTitle, { color: theme.text }]}>
                        {step.title}
                      </Text>
                      <Text style={[styles.stepSub, { color: theme.textMuted }]}>
                        {step.subtitle}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.stepMark,
                        {
                          color: done
                            ? theme.success
                            : active
                              ? theme.primary
                              : theme.textMuted,
                        },
                      ]}
                    >
                      {done ? "✓" : active ? "•••" : "○"}
                    </Text>
                  </View>
                );
              })}
            </View>

            {job.subtopics.map((sub) => {
              const label =
                sub.status === "ready"
                  ? "Ready ✓"
                  : sub.status === "generating_audio"
                    ? "Recording audio…"
                    : sub.status === "generating_slides"
                      ? "Crafting slides…"
                      : sub.status === "checking"
                        ? "Checking…"
                        : sub.status === "error"
                          ? "Failed"
                          : "Queued";
              return (
                <View
                  key={sub.index}
                  style={[
                    styles.subRow,
                    { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.subTitle, { color: theme.text }]} numberOfLines={1}>
                    {sub.index + 1}. {sub.title}
                  </Text>
                  <Text
                    style={[
                      styles.subState,
                      {
                        color:
                          sub.status === "ready"
                            ? theme.success
                            : sub.status === "error"
                              ? theme.danger
                              : sub.status === "pending"
                                ? theme.textMuted
                                : theme.primary,
                      },
                    ]}
                  >
                    {label}
                  </Text>
                </View>
              );
            })}
          </ScrollView>

          <View style={styles.footer}>
            {isError ? (
              <View style={styles.footerRow}>
                <TouchableOpacity
                  onPress={onRetry}
                  style={[styles.primaryBtn, { backgroundColor: theme.primary, flex: 1 }]}
                >
                  <Text style={styles.primaryBtnText}>Retry Crafting</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onOpenChapter(job.chapterIndex)}
                  style={[styles.secondaryBtn, { borderColor: theme.border, backgroundColor: theme.surfaceAlt }]}
                >
                  <Text style={[styles.secondaryBtnText, { color: theme.text }]}>
                    Open Chapter
                  </Text>
                </TouchableOpacity>
              </View>
            ) : isReady ? (
              <TouchableOpacity
                onPress={() => onOpenChapter(job.chapterIndex)}
                style={[styles.primaryBtn, { backgroundColor: theme.success }]}
              >
                <Text style={styles.primaryBtnText}>Enter Chapter Now</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.footerRow}>
                {job.firstLessonReady ? (
                  <TouchableOpacity
                    onPress={() => {
                      onMinimize();
                      onOpenChapter(job.chapterIndex);
                    }}
                    style={[styles.primaryBtn, { backgroundColor: theme.success, flex: 1 }]}
                  >
                    <Text style={styles.primaryBtnText}>Start Lesson 1 Now</Text>
                  </TouchableOpacity>
                ) : null}
                <TouchableOpacity
                  onPress={onMinimize}
                  style={[
                    styles.secondaryBtn,
                    {
                      borderColor: theme.border,
                      backgroundColor: theme.surfaceAlt,
                      flex: job.firstLessonReady ? undefined : 1,
                    },
                  ]}
                >
                  <Text style={[styles.secondaryBtnText, { color: theme.text }]}>
                    {job.firstLessonReady ? "Background" : "Craft in Background"}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(4, 10, 24, 0.72)",
    justifyContent: "flex-end",
  },
  backdropDialog: {
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    padding: 18,
    maxHeight: "90%",
    ...createShadow("#000", 0, 12, 24, 0.35),
  },
  cardDialog: {
    width: "100%",
    maxWidth: 520,
    borderRadius: 28,
    padding: 22,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: safeFont,
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  minBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  minBtnText: {
    fontFamily: safeFont,
    fontSize: 11.5,
    fontWeight: "700",
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  stageBox: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    alignItems: "center",
  },
  orbitalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  glyphTile: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    ...createShadow("#000", 0, 6, 12, 0.28),
  },
  title: {
    fontFamily: safeFont,
    fontSize: 18,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 6,
  },
  subtitle: {
    fontFamily: safeFont,
    fontSize: 12.5,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 12,
  },
  progressHeader: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  progressMeta: {
    fontFamily: safeFont,
    fontSize: 11.5,
    fontWeight: "800",
  },
  scrollBody: {
    marginTop: 12,
    maxHeight: 250,
  },
  stepsGrid: {
    gap: 8,
    marginBottom: 10,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  stepIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCopy: {
    flex: 1,
    minWidth: 0,
  },
  stepTitle: {
    fontFamily: safeFont,
    fontSize: 13,
    fontWeight: "800",
  },
  stepSub: {
    fontFamily: safeFont,
    fontSize: 11,
    marginTop: 1,
  },
  stepMark: {
    fontFamily: safeFont,
    fontSize: 12,
    fontWeight: "800",
  },
  subRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1,
    marginBottom: 6,
  },
  subTitle: {
    flex: 1,
    fontFamily: safeFont,
    fontSize: 12,
    fontWeight: "700",
  },
  subState: {
    fontFamily: safeFont,
    fontSize: 11,
    fontWeight: "800",
  },
  footer: {
    marginTop: 14,
  },
  footerRow: {
    flexDirection: "row",
    gap: 10,
  },
  primaryBtn: {
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: "center",
  },
  primaryBtnText: {
    fontFamily: safeFont,
    color: "#FFFFFF",
    fontSize: 14.5,
    fontWeight: "800",
  },
  secondaryBtn: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: "center",
  },
  secondaryBtnText: {
    fontFamily: safeFont,
    fontSize: 13.5,
    fontWeight: "800",
  },
});
