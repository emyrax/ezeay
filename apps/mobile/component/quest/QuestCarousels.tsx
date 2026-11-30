import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useMemo, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  mockHackathons,
  mockRecommended,
  mockRecent,
  type HackathonItem,
  type RecentActivityItem,
  type RecommendedChallenge,
} from "../../data/questData";
import { useThemeColors } from "../../hooks/useTheme";
import HatchedProgressBar from "./HatchedProgressBar";

function SectionHeader({
  title,
  count,
  search,
  onSearch,
}: {
  title: string;
  count?: number;
  search?: string;
  onSearch?: (value: string) => void;
}) {
  const theme = useThemeColors();
  return (
    <View style={styles.headerRow}>
      <Text style={[styles.headerTitle, { color: theme.text }]}>{title}</Text>
      {typeof count === "number" ? (
        <View style={[styles.countBadge, { backgroundColor: theme.surfaceAlt }]}>
          <Text style={[styles.countText, { color: theme.textMuted }]}>{count}</Text>
        </View>
      ) : null}
      <View style={styles.flex} />
      {onSearch ? (
        <View
          style={[
            styles.searchBox,
            { borderColor: theme.border, backgroundColor: theme.surface },
          ]}
        >
          <MaterialCommunityIcons
            name="magnify"
            size={13}
            color={theme.textMuted}
          />
          <TextInput
            value={search}
            onChangeText={onSearch}
            placeholder="Search"
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.text }]}
          />
        </View>
      ) : null}
      <View style={[styles.viewAll, { borderColor: theme.border }]}>
        <Text style={[styles.viewAllText, { color: theme.textSecondary }]}>
          View All
        </Text>
        <MaterialCommunityIcons
          name="chevron-right"
          size={13}
          color={theme.textSecondary}
        />
      </View>
    </View>
  );
}

function HackathonCard({ item }: { item: HackathonItem }) {
  const theme = useThemeColors();
  return (
    <View
      style={[
        styles.card,
        styles.hackCard,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <View style={styles.cardTop}>
        <View style={[styles.iconBox, { backgroundColor: `${theme.accent}18` }]}>
          <MaterialCommunityIcons
            name={item.icon as keyof typeof MaterialCommunityIcons.glyphMap}
            size={18}
            color={theme.accent}
          />
        </View>
        <Text style={[styles.hackTitle, { color: theme.text }]} numberOfLines={2}>
          {item.title}
        </Text>
        <MaterialCommunityIcons
          name="dots-horizontal"
          size={16}
          color={theme.textMuted}
        />
      </View>

      <View style={styles.barWrap}>
        <HatchedProgressBar progress={item.progress} />
      </View>

      <View style={styles.metaRow}>
        <MaterialCommunityIcons name="map-marker-outline" size={11} color={theme.textMuted} />
        <Text style={[styles.metaText, { color: theme.textMuted }]} numberOfLines={1}>
          {item.scopeLabel}
        </Text>
        <Text style={[styles.metaText, { color: theme.textMuted }]}>·</Text>
        <MaterialCommunityIcons name="clock-outline" size={11} color={theme.textMuted} />
        <Text style={[styles.metaText, { color: theme.textMuted }]}>
          {item.timeLeft}
        </Text>
      </View>

      <View style={[styles.applyRow, { borderTopColor: theme.border }]}>
        <Text style={[styles.applyText, { color: theme.primary }]}>Apply</Text>
        <MaterialCommunityIcons name="arrow-top-right" size={13} color={theme.primary} />
      </View>
    </View>
  );
}

function MediaCard({ item }: { item: RecommendedChallenge }) {
  const theme = useThemeColors();
  return (
    <View
      style={[
        styles.card,
        styles.mediaCard,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <LinearGradient
        colors={item.accent}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.cover}
      >
        <MaterialCommunityIcons
          name="star-four-points"
          size={34}
          color="rgba(255,255,255,0.85)"
        />
        {item.isNew ? (
          <View style={styles.newBadge}>
            <Text style={styles.newText}>NEW</Text>
          </View>
        ) : null}
      </LinearGradient>

      <Text style={[styles.mediaTitle, { color: theme.text }]} numberOfLines={2}>
        {item.title}
      </Text>

      <View style={styles.rowBetween}>
        <Text style={[styles.categoryTag, { color: theme.textMuted }]}>
          {item.categoryTag}
        </Text>
        <View style={styles.rating}>
          <MaterialCommunityIcons name="star" size={11} color="#FBBF24" />
          <Text style={[styles.ratingText, { color: theme.textSecondary }]}>
            {item.rating.toFixed(1)} ({item.reviewCount})
          </Text>
        </View>
      </View>

      <View style={[styles.viewBtn, { borderColor: theme.border, backgroundColor: theme.surfaceAlt }]}>
        <Text style={[styles.viewBtnText, { color: theme.text }]}>View</Text>
      </View>
    </View>
  );
}

function ResumeCard({ item }: { item: RecentActivityItem }) {
  const theme = useThemeColors();
  return (
    <View
      style={[
        styles.card,
        styles.resumeCard,
        { backgroundColor: theme.surface, borderColor: theme.border },
      ]}
    >
      <LinearGradient
        colors={item.accent}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.resumeThumb}
      >
        <MaterialCommunityIcons name="play" size={26} color="rgba(255,255,255,0.9)" />
      </LinearGradient>

      <View style={styles.flex}>
        <Text style={[styles.resumeTitle, { color: theme.text }]} numberOfLines={2}>
          {item.title}
        </Text>

        <View style={[styles.rowBetween, styles.resumeProgressRow]}>
          <Text style={[styles.resumeLabel, { color: theme.textSecondary }]}>
            Your Progress
          </Text>
          <View style={styles.rating}>
            <MaterialCommunityIcons name="star" size={11} color="#FBBF24" />
            <Text style={[styles.ratingText, { color: theme.textMuted }]}>
              {item.rating.toFixed(1)} ({item.reviewCount})
            </Text>
          </View>
        </View>

        <View style={styles.barWrap}>
          <HatchedProgressBar progress={item.progress} />
        </View>

        <View style={styles.metaRow}>
          <MaterialCommunityIcons name="clock-outline" size={11} color={theme.textMuted} />
          <Text style={[styles.metaText, { color: theme.textMuted }]}>
            {item.timeLeft}
          </Text>
        </View>

        <View style={styles.resumeAction}>
          <Text style={[styles.resumeActionText, { color: theme.primary }]}>
            Resume course
          </Text>
          <MaterialCommunityIcons name="play-circle" size={13} color={theme.primary} />
        </View>
      </View>
    </View>
  );
}

export function HackathonCarousel() {
  return (
    <View>
      <SectionHeader title="Hackathon News" />
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={mockHackathons}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <HackathonCard item={item} />}
        contentContainerStyle={styles.listContent}
        snapToAlignment="start"
        decelerationRate="fast"
      />
    </View>
  );
}

export function RecommendedChallenges() {
  const [search, setSearch] = useState("");
  const items = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return mockRecommended;
    return mockRecommended.filter((item) =>
      item.title.toLowerCase().includes(term),
    );
  }, [search]);

  return (
    <View>
      <SectionHeader
        title="Recommended Challenges"
        search={search}
        onSearch={setSearch}
      />
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MediaCard item={item} />}
        contentContainerStyle={styles.listContent}
        snapToAlignment="start"
        decelerationRate="fast"
        ListEmptyComponent={
          <Text style={styles.emptyText}>No challenges match “{search}”.</Text>
        }
      />
    </View>
  );
}

export function RecentActivity() {
  return (
    <View>
      <SectionHeader title="Recent Activity" count={24} />
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={mockRecent}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ResumeCard item={item} />}
        contentContainerStyle={styles.listContent}
        snapToAlignment="start"
        decelerationRate="fast"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  headerTitle: { fontSize: 15, fontWeight: "800" },
  countBadge: {
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: 9999,
  },
  countText: { fontSize: 10.5, fontWeight: "800" },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9999,
    borderWidth: StyleSheet.hairlineWidth,
    minWidth: 120,
  },
  searchInput: { flex: 1, fontSize: 11.5, padding: 0, minWidth: 40 },
  viewAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  viewAllText: { fontSize: 11, fontWeight: "700" },
  listContent: { gap: 14, paddingBottom: 6 },
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  hackCard: { width: 236 },
  cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  hackTitle: { flex: 1, fontSize: 13, fontWeight: "800", lineHeight: 18 },
  barWrap: { marginTop: 12 },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 10,
  },
  metaText: { fontSize: 10 },
  applyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  applyText: { fontSize: 12, fontWeight: "700" },
  mediaCard: { width: 190 },
  cover: {
    height: 120,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  newBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 9999,
    backgroundColor: "#FFFFFF",
  },
  newText: { color: "#111827", fontSize: 8.5, fontWeight: "800" },
  mediaTitle: {
    fontSize: 12.5,
    fontWeight: "800",
    marginTop: 10,
    lineHeight: 17,
    minHeight: 34,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 6,
  },
  categoryTag: { fontSize: 10 },
  rating: { flexDirection: "row", alignItems: "center", gap: 3 },
  ratingText: { fontSize: 10, fontWeight: "700" },
  viewBtn: {
    marginTop: 10,
    paddingVertical: 8,
    borderRadius: 9999,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
  },
  viewBtnText: { fontSize: 11, fontWeight: "700" },
  resumeCard: { width: 320, flexDirection: "row", gap: 12, padding: 12 },
  resumeThumb: {
    width: 96,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 120,
  },
  resumeTitle: { fontSize: 13, fontWeight: "800", lineHeight: 17 },
  resumeProgressRow: { marginTop: 8 },
  resumeLabel: { fontSize: 10.5, fontWeight: "600" },
  resumeAction: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 5,
    marginTop: "auto",
    paddingTop: 8,
  },
  resumeActionText: { fontSize: 11, fontWeight: "700" },
  emptyText: { fontSize: 12, padding: 12, color: "#9CA3AF" },
});
