import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import {
  mockQuestProfile,
  mockSpecialChallenges,
  mockStreakDays,
} from "../../data/questData";
import { useThemeColors } from "../../hooks/useTheme";

function Card({ children }: { children: React.ReactNode }) {
  const theme = useThemeColors();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      {children}
    </View>
  );
}

export function ProfileCard() {
  const theme = useThemeColors();
  const p = mockQuestProfile;
  const stats = [
    { icon: "fire", value: p.daysStreak, label: "Days Streak", tint: "#F97316" },
    { icon: "target", value: p.goalsInMonth, label: "Goals/Month", tint: "#EC4899" },
    { icon: "trophy-outline", value: p.rankPlace, label: "2nd Place", tint: "#FBBF24" },
  ] as const;

  return (
    <Card>
      <View style={styles.profileRow}>
        <LinearGradient
          colors={[theme.accent, theme.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatarRing}
        >
          <View style={[styles.avatarInner, { backgroundColor: theme.surfaceAlt }]}>
            <MaterialCommunityIcons
              name="account"
              size={26}
              color={theme.textMuted}
            />
          </View>
        </LinearGradient>
        <View style={styles.flex}>
          <Text style={[styles.profileName, { color: theme.text }]}>{p.name}</Text>
          <Text style={[styles.profileRole, { color: theme.textMuted }]}>
            {p.role}
          </Text>
          <View style={styles.pointsPill}>
            <MaterialCommunityIcons name="diamond-stone" size={11} color="#F59E0B" />
            <Text style={styles.pointsText}>{p.points} Points</Text>
          </View>
        </View>
      </View>

      <View style={[styles.profileStats, { borderTopColor: theme.border }]}>
        {stats.map((s) => (
          <View key={s.label} style={styles.flex}>
            <View style={[styles.statIcon, { backgroundColor: `${s.tint}18` }]}>
              <MaterialCommunityIcons name={s.icon} size={14} color={s.tint} />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>{s.value}</Text>
            <Text style={[styles.statLabel, { color: theme.textMuted }]}>
              {s.label}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

export function WeeklyStreakCard() {
  const theme = useThemeColors();
  const [week, setWeek] = useState(4);

  return (
    <Card>
      <View style={styles.rowBetween}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>Weekly Streak</Text>
        <View style={[styles.monthPill, { borderColor: theme.border }]}>
          <Text style={[styles.monthText, { color: theme.textSecondary }]}>
            May 2025
          </Text>
          <MaterialCommunityIcons
            name="chevron-down"
            size={13}
            color={theme.textSecondary}
          />
        </View>
      </View>

      <View style={[styles.rowBetween, styles.weekRow]}>
        <Text style={[styles.weekCounter, { color: theme.textSecondary }]}>
          {week}/4 Weeks
        </Text>
        <View style={styles.arrowGroup}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous week"
            onPress={() => setWeek((w) => Math.max(1, w - 1))}
            style={[
              styles.arrowBtn,
              { borderColor: theme.border, backgroundColor: theme.surfaceAlt },
            ]}
          >
            <MaterialCommunityIcons
              name="chevron-left"
              size={14}
              color={theme.textSecondary}
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next week"
            onPress={() => setWeek((w) => Math.min(4, w + 1))}
            style={[
              styles.arrowBtn,
              { borderColor: theme.border, backgroundColor: theme.surfaceAlt },
            ]}
          >
            <MaterialCommunityIcons
              name="chevron-right"
              size={14}
              color={theme.textSecondary}
            />
          </Pressable>
        </View>
      </View>

      <View style={styles.daysRow}>
        {mockStreakDays.map((day) => (
          <View
            key={day.label}
            style={[
              styles.dayCell,
              {
                backgroundColor: day.active ? theme.primary : theme.surfaceAlt,
              },
            ]}
          >
            <Text
              style={[
                styles.dayLabel,
                {
                  color: day.active ? "rgba(255,255,255,0.85)" : theme.textMuted,
                },
              ]}
            >
              {day.label}
            </Text>
            <Text
              style={[
                styles.dayDate,
                { color: day.active ? "#FFFFFF" : theme.text },
              ]}
            >
              {day.date}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

export function CourseProgressPair({
  inProgress,
  completed,
}: {
  inProgress: number;
  completed: number;
}) {
  const theme = useThemeColors();
  const cards = [
    { icon: "play-circle-outline", value: inProgress, label: "In Progress", tint: "#F97316" },
    { icon: "check-circle-outline", value: completed, label: "Completed", tint: "#10B981" },
  ] as const;

  return (
    <View style={styles.pairRow}>
      {cards.map((c) => (
        <View
          key={c.label}
          style={[
            styles.card,
            styles.pairCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={[styles.statIcon, { backgroundColor: `${c.tint}18` }]}>
              <MaterialCommunityIcons name={c.icon} size={14} color={c.tint} />
            </View>
            <MaterialCommunityIcons
              name="dots-horizontal"
              size={16}
              color={theme.textMuted}
            />
          </View>
          <Text style={[styles.pairValue, { color: theme.text }]}>
            {c.value} Courses
          </Text>
          <Text style={[styles.pairLabel, { color: c.tint }]}>{c.label}</Text>
        </View>
      ))}
    </View>
  );
}

export function SpecialChallengesCard() {
  const theme = useThemeColors();
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(mockSpecialChallenges.filter((c) => c.selected).map((c) => c.id)),
  );
  const accents = ["#6D28D9", "#0EA5E9", "#EC4899", "#F59E0B"];

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <Card>
      <View style={styles.rowBetween}>
        <Text style={[styles.cardTitle, { color: theme.text }]}>
          Special Challenges
        </Text>
        <View style={styles.showMore}>
          <Text style={[styles.showMoreText, { color: theme.textSecondary }]}>
            Show More
          </Text>
          <MaterialCommunityIcons
            name="chevron-right"
            size={13}
            color={theme.textSecondary}
          />
        </View>
      </View>

      <View style={styles.challengeList}>
        {mockSpecialChallenges.map((item, index) => {
          const isOn = selected.has(item.id);
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={`Toggle ${item.title}`}
              onPress={() => toggle(item.id)}
              style={[
                styles.challengeRow,
                {
                  borderColor: isOn ? theme.primary : theme.border,
                  backgroundColor: isOn ? `${theme.primary}12` : theme.surface,
                },
              ]}
            >
              <LinearGradient
                colors={[accents[index % accents.length], theme.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.challengeThumb}
              >
                <MaterialCommunityIcons
                  name="star-four-points"
                  size={15}
                  color="#FFFFFF"
                />
              </LinearGradient>
              <View style={styles.flex}>
                <Text style={[styles.challengeTitle, { color: theme.text }]}>
                  {item.title}
                </Text>
                <Text style={[styles.challengeAuthor, { color: theme.textMuted }]}>
                  {item.author}
                </Text>
                <Text
                  style={[styles.challengePrice, { color: theme.textSecondary }]}
                >
                  ${item.price}
                </Text>
              </View>
              <View
                style={[
                  styles.check,
                  {
                    borderColor: isOn ? theme.primary : theme.border,
                    backgroundColor: isOn ? theme.primary : "transparent",
                  },
                ]}
              >
                {isOn ? (
                  <MaterialCommunityIcons name="check" size={12} color="#FFFFFF" />
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Save Courses"
        style={[styles.saveBtn, { backgroundColor: theme.primary }]}
      >
        <MaterialCommunityIcons name="book-open-outline" size={15} color="#FFFFFF" />
        <Text style={styles.saveText}>Save Courses</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
  },
  flex: { flex: 1, minWidth: 0 },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  profileRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatarRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    padding: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInner: {
    width: "100%",
    height: "100%",
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  profileName: { fontSize: 14, fontWeight: "800" },
  profileRole: { fontSize: 11, marginTop: 2 },
  pointsPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    marginTop: 6,
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 9999,
    backgroundColor: "#F59E0B18",
  },
  pointsText: { color: "#F59E0B", fontSize: 10, fontWeight: "800" },
  profileStats: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  statIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  statValue: { fontSize: 16, fontWeight: "800" },
  statLabel: { fontSize: 9.5, marginTop: 1 },
  cardTitle: { fontSize: 13, fontWeight: "800" },
  monthPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  monthText: { fontSize: 10.5, fontWeight: "700" },
  weekRow: { marginTop: 12, marginBottom: 10 },
  weekCounter: { fontSize: 11, fontWeight: "700" },
  arrowGroup: { flexDirection: "row", gap: 4 },
  arrowBtn: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  daysRow: { flexDirection: "row", gap: 4 },
  dayCell: {
    flex: 1,
    alignItems: "center",
    borderRadius: 10,
    paddingVertical: 6,
  },
  dayLabel: { fontSize: 8.5, fontWeight: "600" },
  dayDate: { fontSize: 12, fontWeight: "800", marginTop: 2 },
  pairRow: { flexDirection: "row", gap: 12 },
  pairCard: { flex: 1, padding: 14 },
  pairValue: { fontSize: 17, fontWeight: "800", marginTop: 10 },
  pairLabel: { fontSize: 10, fontWeight: "700", marginTop: 2 },
  showMore: { flexDirection: "row", alignItems: "center", gap: 2 },
  showMoreText: { fontSize: 10.5, fontWeight: "700" },
  challengeList: { gap: 8, marginTop: 12 },
  challengeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 8,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  challengeThumb: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  challengeTitle: { fontSize: 12, fontWeight: "800" },
  challengeAuthor: { fontSize: 9.5 },
  challengePrice: { fontSize: 10.5, fontWeight: "800", marginTop: 1 },
  check: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 12,
  },
  saveText: { color: "#FFFFFF", fontSize: 12.5, fontWeight: "800" },
});
