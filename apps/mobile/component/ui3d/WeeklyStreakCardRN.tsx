import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { MobileBadge3DIcon } from "./Mobile3DSvg";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

interface WeeklyStreakCardRNProps {
  currentStreak: number;
  lastCheckInDate: string | null;
  activeDates?: string[];
}

export default function WeeklyStreakCardRN({
  currentStreak,
  lastCheckInDate,
  activeDates = [],
}: WeeklyStreakCardRNProps) {
  const pills = useMemo(() => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
    const todayKey = now.toISOString().slice(0, 10);
    const activeSet = new Set(activeDates);
    if (lastCheckInDate) activeSet.add(lastCheckInDate);

    return DAY_LABELS.map((label, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      const iso = date.toISOString().slice(0, 10);
      return {
        label,
        dayNumber: date.getDate(),
        isToday: iso === todayKey,
        isActive: activeSet.has(iso),
      };
    });
  }, [activeDates, lastCheckInDate]);

  const monthLabel = useMemo(
    () => new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
    [],
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <MobileBadge3DIcon kind="streak" size={20} />
          <Text style={styles.title}>Weekly Streak</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>
            {currentStreak}d · {monthLabel}
          </Text>
        </View>
      </View>

      <View style={styles.row}>
        {pills.map((pill) => (
          <View
            key={pill.label}
            style={[
              styles.pill,
              pill.isActive && styles.pillActive,
              pill.isToday && styles.pillToday,
            ]}
          >
            <Text style={[styles.pillDay, pill.isActive && styles.pillTextActive]}>
              {pill.label}
            </Text>
            <Text style={[styles.pillNum, pill.isActive && styles.pillTextActive]}>
              {pill.dayNumber}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D6DFDC",
    padding: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  title: {
    fontSize: 13.5,
    fontWeight: "700",
    color: "#102024",
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#EEF3F2",
    borderWidth: 1,
    borderColor: "#D2DCDA",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0F5B61",
  },
  row: {
    flexDirection: "row",
    gap: 5,
  },
  pill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#145D63",
    opacity: 0.72,
  },
  pillActive: {
    backgroundColor: "#115D63",
    opacity: 1,
  },
  pillToday: {
    backgroundColor: "#1CA39E",
    opacity: 1,
    borderWidth: 1.5,
    borderColor: "#92F3DF",
  },
  pillDay: {
    fontSize: 9.5,
    fontWeight: "600",
    color: "#DCEEEA",
  },
  pillNum: {
    fontSize: 13,
    fontWeight: "800",
    color: "#FFFFFF",
    marginTop: 2,
  },
  pillTextActive: {
    color: "#FFFFFF",
  },
});
