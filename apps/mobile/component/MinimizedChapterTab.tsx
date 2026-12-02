import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ChapterProductionJob } from "@yuinx/core";
import { safeFont } from "../constants/themes";
import { useThemeColors } from "../hooks/useTheme";
import { createShadow } from "@/lib/shadow";

interface MinimizedChapterTabProps {
  job: ChapterProductionJob;
  bottom: number;
  right: number;
  onRestore: () => void;
  onClose: () => void;
}

export default function MinimizedChapterTab({
  job,
  bottom,
  right,
  onRestore,
  onClose,
}: MinimizedChapterTabProps) {
  const colors = useThemeColors();
  const isReady = job.stage === "ready";
  const isError = job.stage === "error";
  const toneColor = isReady
    ? colors.success
    : isError
      ? colors.danger
      : colors.primary;

  return (
    <View
      style={[
        styles.wrap,
        {
          bottom,
          right,
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <Pressable
        onPress={onRestore}
        style={styles.main}
        accessibilityRole="button"
        accessibilityLabel={`Open crafting chapter: ${job.chapterTitle}`}
      >
        <View style={[styles.iconWrap, { backgroundColor: `${toneColor}18` }]}>
          {isReady ? (
            <Ionicons name="checkmark-circle" size={20} color={toneColor} />
          ) : isError ? (
            <Ionicons name="alert-circle" size={20} color={toneColor} />
          ) : (
            <ActivityIndicator size="small" color={toneColor} />
          )}
        </View>
        <View style={styles.copy}>
          <Text style={[styles.eyebrow, { color: toneColor }]}>
            {isReady
              ? "CHAPTER READY · TAP TO OPEN"
              : isError
                ? "CRAFTING PAUSED"
                : `CRAFTING ${job.progressPercent}%`}
          </Text>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {job.chapterTitle}
          </Text>
          <Text style={[styles.detail, { color: colors.textMuted }]} numberOfLines={1}>
            {job.statusLabel}
          </Text>
        </View>
        <Ionicons name="chevron-up" size={18} color={colors.textMuted} />
      </Pressable>

      <Pressable
        onPress={onClose}
        style={[styles.closeBtn, { backgroundColor: colors.surfaceAlt }]}
        accessibilityRole="button"
        accessibilityLabel="Dismiss chapter crafting pill"
        hitSlop={6}
      >
        <Ionicons name="close" size={14} color={colors.textSecondary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    width: 320,
    maxWidth: "92%",
    borderWidth: 1,
    borderRadius: 16,
    padding: 10,
    flexDirection: "row",
    alignItems: "flex-start",
    zIndex: 40,
    elevation: 10,
    ...createShadow("#000000", 0, 8, 16, 0.28),
  },
  main: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minWidth: 0,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  copy: {
    flex: 1,
    minWidth: 0,
  },
  eyebrow: {
    fontFamily: safeFont,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  title: {
    fontFamily: safeFont,
    fontSize: 13,
    fontWeight: "800",
    marginTop: 1,
  },
  detail: {
    fontFamily: safeFont,
    fontSize: 11,
    marginTop: 1,
  },
  closeBtn: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 6,
  },
});
