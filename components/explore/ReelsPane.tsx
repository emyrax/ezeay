"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import NavIcon from "../app/NavIcon";
import { MASCOT_IMAGES } from "../../lib/mascot/catalog";
import { useProfile } from "../../lib/profile";
import { friendlyError, webApi } from "../../lib/api";
import { useThemeColors } from "../../hooks/useTheme";
import { useResponsive } from "../../hooks/useResponsive";
import { useInfiniteScroll } from "../../hooks/useInfiniteScroll";
import { useEnrollmentStore } from "../../store/courseEnrollmentStore";
import { useReelStore } from "../../store/reelStore";
import {
  normalizeResourceChallenge,
  normalizeSubtopicChallenge,
  type NormalizedReelChallenge,
} from "../../lib/reels/challenge";
import { courseHref, formatCount } from "../../lib/threads/format";
import type { CommunityFeedPost } from "../../types/community";
import type { ReelChallengeAttempt } from "../../types/reel";

const PAGE_SIZE = 8;

const REEL_GRADIENTS: [string, string, string][] = [
  ["#E0E7FF", "#C7D2FE", "#A5B4FC"],
  ["#D1FAE5", "#A7F3D0", "#6EE7B7"],
  ["#EDE9FE", "#DDD6FE", "#C4B5FD"],
  ["#FFEDD5", "#FED7AA", "#FDBA74"],
  ["#FFE4E6", "#FECDD3", "#FDA4AF"],
  ["#CFFAFE", "#A5F3FC", "#67E8F9"],
];

const INK = "#0F172A";
const INK_SOFT = "#334155";
const INK_MUTED = "#475569";
const HAIRLINE = "rgba(15,23,42,0.12)";
const GLASS = "rgba(255,255,255,0.55)";

interface ReelItem {
  key: string;
  post: CommunityFeedPost;
  chapterOrder: number;
  chapterTitle: string;
  subtopicOrder: number;
  subtopicTitle: string;
  challenge: NormalizedReelChallenge;
}

function pickGradient(id: string): [string, string, string] {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return REEL_GRADIENTS[hash % REEL_GRADIENTS.length];
}

function flattenFeed(posts: CommunityFeedPost[]): ReelItem[] {
  const items: ReelItem[] = [];
  for (const post of posts) {
    if (post.resourcePost) {
      items.push({
        key: `resource_${post.id}`,
        post,
        chapterOrder: 0,
        chapterTitle: (
          post.resourcePost.resourceType || "resource"
        ).toUpperCase(),
        subtopicOrder: 0,
        subtopicTitle: post.resourcePost.title,
        challenge: normalizeResourceChallenge(post.resourcePost),
      });
      continue;
    }
    (post.chapterIndex ?? []).forEach((chapter, ci) => {
      (chapter.subtopics ?? []).forEach((sub, si) => {
        items.push({
          key: `${post.id}_${ci}_${si}`,
          post,
          chapterOrder: chapter.order ?? ci,
          chapterTitle: chapter.title,
          subtopicOrder: sub.order ?? si,
          subtopicTitle: sub.title,
          challenge: normalizeSubtopicChallenge(sub),
        });
      });
    });
  }
  return items;
}

export default function ReelsPane({ refreshKey = 0 }: { refreshKey?: number }) {
  const router = useRouter();
  const { getToken } = useAuth();
  const { profile } = useProfile();
  const theme = useThemeColors();
  const { width } = useResponsive();

  const daily = useReelStore((s) => s.daily);
  const loadDaily = useReelStore((s) => s.loadDaily);
  const attempts = useReelStore((s) => s.attempts);
  const distributions = useReelStore((s) => s.distributions);
  const submitChallenge = useReelStore((s) => s.submitChallenge);

  const enrollments = useEnrollmentStore((s) => s.enrollments);
  const fetchEnrollments = useEnrollmentStore((s) => s.fetchEnrollments);
  const getEnrollmentForCourse = useEnrollmentStore(
    (s) => s.getEnrollmentForCourse,
  );
  const enroll = useEnrollmentStore((s) => s.enroll);
  const unenroll = useEnrollmentStore((s) => s.unenroll);

  const [posts, setPosts] = useState<CommunityFeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [selections, setSelections] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [likes, setLikes] = useState<
    Record<string, { liked: boolean; count: number }>
  >({});
  const [toast, setToast] = useState<string | null>(null);
  const [pendingCourseId, setPendingCourseId] = useState<string | null>(null);

  const cursorRef = useRef<string | null>(null);
  const offsetRef = useRef(0);
  const hasMoreRef = useRef(false);
  const inFlightRef = useRef(false);
  const viewedRef = useRef<Set<string>>(new Set());
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const items = useMemo(() => flattenFeed(posts), [posts]);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(timer);
  }, [toast]);

  const load = useCallback(
    async (mode: "initial" | "more") => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      if (mode === "initial") setLoading(true);
      else setLoadingMore(true);

      try {
        const token = await getToken();
        if (!token) throw new Error("Not signed in");
        const append = mode === "more";
        const feed = await webApi.community.feed(
          token,
          PAGE_SIZE,
          false,
          append ? (cursorRef.current ? 0 : offsetRef.current) : 0,
          append ? cursorRef.current : null,
        );
        cursorRef.current = feed.nextCursor ?? null;
        offsetRef.current = append
          ? offsetRef.current + feed.posts.length
          : feed.posts.length;
        hasMoreRef.current = Boolean(feed.hasMore);
        setHasMore(Boolean(feed.hasMore));
        setPosts((prev) => {
          if (!append) return feed.posts;
          const existing = new Set(prev.map((post) => post.id));
          return [
            ...prev,
            ...feed.posts.filter((post) => !existing.has(post.id)),
          ];
        });
        setError(null);
      } catch (err) {
        console.error("[Reels] load failed:", err);
        setError(friendlyError(err, "Couldn't load reels."));
      } finally {
        inFlightRef.current = false;
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [getToken],
  );

  useEffect(() => {
    void load("initial");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  useEffect(() => {
    if (profile?.uid) void fetchEnrollments(profile.uid, getToken);
  }, [profile?.uid, fetchEnrollments, getToken]);

  useEffect(() => {
    if (!daily) {
      void getToken().then((token) => {
        if (token) void loadDaily(token);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadMoreRef = useInfiniteScroll(
    () => {
      if (hasMoreRef.current) void load("more");
    },
    !loading && !loadingMore,
  );

  useEffect(() => {
    const root = scrollRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const key = (entry.target as HTMLElement).dataset.reelKey;
          if (key) setActiveKey(key);
        }
      },
      { root, threshold: 0.55 },
    );

    Object.values(cardRefs.current).forEach((node) => {
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [items.length]);

  useEffect(() => {
    if (!activeKey) return;
    const item = items.find((candidate) => candidate.key === activeKey);
    if (!item || item.post.resourcePost) return;
    if (viewedRef.current.has(item.post.id)) return;
    viewedRef.current.add(item.post.id);
    void getToken().then((token) => {
      if (token) {
        void webApi.community
          .trackView(item.post.id, token)
          .catch(() => undefined);
      }
    });
  }, [activeKey, items, getToken]);

  const handleLike = useCallback(
    async (item: ReelItem) => {
      if (item.post.resourcePost) {
        notify("Likes are available on course reels.");
        return;
      }
      const current = likes[item.key] ?? {
        liked: item.post.likedByMe,
        count: item.post.likeCount,
      };
      const optimistic = {
        liked: !current.liked,
        count: Math.max(0, current.count + (current.liked ? -1 : 1)),
      };
      setLikes((prev) => ({ ...prev, [item.key]: optimistic }));
      try {
        const token = await getToken();
        if (!token) throw new Error("Not signed in");
        const result = await webApi.community.feedLike(item.post.id, token);
        setLikes((prev) => ({
          ...prev,
          [item.key]: { liked: result.liked, count: result.likeCount },
        }));
      } catch (err) {
        setLikes((prev) => ({ ...prev, [item.key]: current }));
        notify(friendlyError(err, "Couldn't like this reel."));
      }
    },
    [getToken, likes, notify],
  );

  const handleShare = useCallback(async (item: ReelItem) => {
    const message = `${item.challenge.shareCopy}\n\nLearn on Yuinx`;
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: item.subtopicTitle, text: message });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(message);
        setToast("Copied to clipboard");
        return;
      }
      setToast("Sharing is not available.");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      console.warn("[Reels] share failed:", err);
    }
  }, []);

  const handleToggleEnroll = useCallback(
    async (item: ReelItem) => {
      if (!profile?.uid) {
        notify("Sign in to enroll");
        return;
      }
      if (item.post.resourcePost) {
        notify("Resources can't be enrolled in.");
        return;
      }
      const courseId = item.post.id;
      const enrollment = getEnrollmentForCourse(courseId);
      setPendingCourseId(courseId);
      try {
        if (enrollment) {
          const result = await unenroll(enrollment.id, getToken);
          notify(
            result.success ? "Left course" : result.error ?? "Couldn't leave.",
          );
        } else {
          const result = await enroll(profile.uid, courseId, getToken);
          notify(
            result.success ? "Enrolled" : result.error ?? "Couldn't enroll.",
          );
        }
      } catch (err) {
        notify(friendlyError(err, "Couldn't update enrollment."));
      } finally {
        setPendingCourseId(null);
      }
    },
    [
      profile?.uid,
      getEnrollmentForCourse,
      unenroll,
      enroll,
      getToken,
      notify,
    ],
  );

  const handleOpen = useCallback(
    (item: ReelItem) => {
      if (item.post.resourcePost) {
        const resource = item.post.resourcePost;
        const url = resource.storageUrl || resource.previewUrl;
        if (url && typeof window !== "undefined") {
          window.open(url, "_blank", "noopener,noreferrer");
        } else {
          notify(resource.summary || "This resource is text-only.");
        }
        return;
      }
      router.push(courseHref(item.post.id));
    },
    [router, notify],
  );

  const handleAnswer = useCallback(
    async (item: ReelItem, index: number) => {
      if (revealed[item.key] || attempts[item.key]) return;
      setSelections((prev) => ({ ...prev, [item.key]: index }));

      if (item.post.resourcePost) {
        setRevealed((prev) => ({ ...prev, [item.key]: true }));
        return;
      }

      const token = await getToken();
      if (!token) {
        notify("Sign in to answer challenges.");
        return;
      }
      const attempt = await submitChallenge(
        token,
        item.key,
        item.post.id,
        item.chapterOrder,
        item.subtopicOrder,
        index,
      );
      if (!attempt) {
        notify("Couldn't record your answer. Try again.");
        return;
      }
      setRevealed((prev) => ({ ...prev, [item.key]: true }));
      if (attempt.correct) {
        notify(
          attempt.alreadyAnswered
            ? "You already aced this one."
            : `+${attempt.xpAwarded + attempt.bonusXp} XP`,
        );
      }
    },
    [revealed, attempts, getToken, submitChallenge, notify],
  );

  const cardMinHeight = width >= 768 ? 560 : 520;

  return (
    <div style={{ width: "100%", paddingTop: 12 }}>
      {toast ? (
        <div
          role="status"
          style={{
            position: "fixed",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 80,
            padding: "10px 16px",
            borderRadius: 999,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            color: theme.text,
            fontSize: 13,
            fontWeight: 700,
            boxShadow: "0 14px 28px rgba(0,0,0,0.24)",
          }}
        >
          {toast}
        </div>
      ) : null}

      {daily ? (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 14,
            padding: "10px 14px",
            marginBottom: 12,
            borderRadius: 14,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
          }}
        >
          <DailyStat
            icon="bolt"
            label="Answered"
            value={`${daily.answered}/${daily.goal}`}
          />
          <DailyStat icon="fire" label="Streak" value={`${daily.streak}d`} />
          <DailyStat
            icon="star"
            label="XP today"
            value={`${daily.xpToday}/${daily.dailyXpCap}`}
          />
          {daily.goalMet ? (
            <span
              style={{
                marginLeft: "auto",
                color: theme.success,
                fontSize: 11,
                fontWeight: 800,
              }}
            >
              Daily goal met
            </span>
          ) : null}
        </div>
      ) : null}

      {loading && posts.length === 0 ? (
        <div
          style={{
            minHeight: 460,
            borderRadius: 20,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: theme.textMuted,
            fontSize: 13,
          }}
        >
          Loading reels…
        </div>
      ) : error && posts.length === 0 ? (
        <div
          style={{
            minHeight: 320,
            borderRadius: 20,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            padding: 24,
            textAlign: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MASCOT_IMAGES.disconnectedUnpluggedCord}
            alt=""
            width={104}
            height={104}
            style={{
              width: 104,
              height: 104,
              objectFit: "contain",
              borderRadius: 22,
              background: "#FFFFFF",
            }}
          />
          <p style={{ margin: 0, color: theme.text, fontSize: 14, fontWeight: 800 }}>
            Reels couldn&apos;t load
          </p>
          <p style={{ margin: 0, color: theme.textMuted, fontSize: 12 }}>
            {error}
          </p>
          <button
            type="button"
            onClick={() => void load("initial")}
            style={{
              marginTop: 4,
              minHeight: 36,
              padding: "0 16px",
              borderRadius: 18,
              border: `1px solid ${theme.primary}`,
              background: "transparent",
              color: theme.primary,
              fontSize: 12,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div
          style={{
            minHeight: 320,
            borderRadius: 20,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: 24,
            textAlign: "center",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MASCOT_IMAGES.singingWithMicrophone}
            alt=""
            width={104}
            height={104}
            style={{
              width: 104,
              height: 104,
              objectFit: "contain",
              borderRadius: 22,
              background: "#FFFFFF",
            }}
          />
          <p style={{ margin: 0, color: theme.text, fontSize: 15, fontWeight: 800 }}>
            No reels yet
          </p>
          <p style={{ margin: 0, color: theme.textMuted, fontSize: 12 }}>
            Publish a course to turn its chapters into reels.
          </p>
        </div>
      ) : (
        <div
          ref={scrollRef}
          style={{
            maxHeight: "74vh",
            minHeight: cardMinHeight,
            overflowY: "auto",
            scrollSnapType: "y mandatory",
            borderRadius: 22,
            border: `1px solid ${theme.border}`,
            background: theme.bg,
          }}
        >
          {items.map((item) => {
            const gradient = pickGradient(item.post.id);
            const attempt = attempts[item.key];
            const isRevealed = !!revealed[item.key] || !!attempt;
            const selected = attempt?.selectedIndex ?? selections[item.key];
            const like = likes[item.key] ?? {
              liked: item.post.likedByMe,
              count: item.post.likeCount,
            };
            const enrolled =
              !item.post.resourcePost &&
              !!getEnrollmentForCourse(item.post.id);
            const distribution = distributions[item.key];

            return (
              <div
                key={item.key}
                data-reel-key={item.key}
                ref={(node) => {
                  cardRefs.current[item.key] = node;
                }}
                style={{
                  scrollSnapAlign: "start",
                  minHeight: cardMinHeight,
                  padding: width >= 768 ? 26 : 20,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 16,
                  background: `linear-gradient(135deg, ${gradient[0]}, ${gradient[1]}, ${gradient[2]})`,
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      flexWrap: "wrap",
                    }}
                  >
                    <span
                      style={{
                        padding: "4px 9px",
                        borderRadius: 999,
                        background: "rgba(255,255,255,0.62)",
                        border: `1px solid ${HAIRLINE}`,
                        color: INK_SOFT,
                        fontSize: 10,
                        fontWeight: 800,
                        letterSpacing: 0.4,
                      }}
                    >
                      {item.post.resourcePost
                        ? item.chapterTitle
                        : `CHAPTER ${item.chapterOrder + 1}`}
                    </span>
                    <span
                      style={{
                        padding: "4px 9px",
                        borderRadius: 999,
                        background: "rgba(255,255,255,0.4)",
                        border: `1px solid ${HAIRLINE}`,
                        color: INK_MUTED,
                        fontSize: 10,
                        fontWeight: 800,
                        letterSpacing: 0.4,
                      }}
                    >
                      {item.challenge.toneLabel}
                    </span>
                    <span
                      style={{
                        marginLeft: "auto",
                        color: INK_MUTED,
                        fontSize: 11,
                        fontWeight: 700,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        maxWidth: 200,
                      }}
                    >
                      {item.post.creatorName || "Scholar"}
                    </span>
                  </div>

                  <h3
                    style={{
                      margin: "14px 0 0",
                      color: INK,
                      fontSize: width >= 768 ? 26 : 22,
                      fontWeight: 800,
                      lineHeight: 1.25,
                      letterSpacing: -0.3,
                    }}
                  >
                    {item.subtopicTitle}
                  </h3>

                  <p
                    style={{
                      margin: "10px 0 0",
                      color: INK_SOFT,
                      fontSize: 15,
                      lineHeight: 1.5,
                      fontWeight: 600,
                    }}
                  >
                    {item.challenge.hook}
                  </p>

                  {!item.post.resourcePost && item.post.description ? (
                    <p
                      style={{
                        margin: "8px 0 0",
                        color: INK_MUTED,
                        fontSize: 13,
                        lineHeight: 1.5,
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {item.post.description}
                    </p>
                  ) : null}

                  <div
                    style={{
                      marginTop: 16,
                      padding: 14,
                      borderRadius: 16,
                      background: GLASS,
                      border: `1px solid ${HAIRLINE}`,
                    }}
                  >
                    <div
                      style={{
                        color: INK_MUTED,
                        fontSize: 10,
                        fontWeight: 800,
                        letterSpacing: 0.5,
                      }}
                    >
                      {item.challenge.challengeLabel}
                    </div>
                    <div
                      style={{
                        marginTop: 6,
                        color: INK,
                        fontSize: 15,
                        fontWeight: 800,
                        lineHeight: 1.4,
                      }}
                    >
                      {item.challenge.challengePrompt}
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gap: 8,
                        marginTop: 12,
                      }}
                    >
                      {item.challenge.options.map((option, index) => {
                        const isSelected = selected === index;
                        const isCorrect =
                          item.challenge.correctChoiceIndex === index;
                        const showCorrect = isRevealed && isCorrect;
                        const showWrong =
                          isRevealed && isSelected && !isCorrect;
                        return (
                          <button
                            key={`${item.key}_opt_${index}`}
                            type="button"
                            onClick={() => void handleAnswer(item, index)}
                            disabled={isRevealed}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                              width: "100%",
                              padding: "10px 12px",
                              borderRadius: 12,
                              border: `1px solid ${
                                showCorrect
                                  ? "rgba(22,163,74,0.6)"
                                  : showWrong
                                    ? "rgba(220,38,38,0.6)"
                                    : isSelected
                                      ? INK
                                      : HAIRLINE
                              }`,
                              background: showCorrect
                                ? "rgba(34,197,94,0.22)"
                                : showWrong
                                  ? "rgba(239,68,68,0.18)"
                                  : isSelected
                                    ? "rgba(255,255,255,0.82)"
                                    : "rgba(255,255,255,0.45)",
                              color: INK,
                              fontSize: 13,
                              fontWeight: 700,
                              textAlign: "left",
                              cursor: isRevealed ? "default" : "pointer",
                            }}
                          >
                            <span
                              style={{
                                width: 22,
                                height: 22,
                                borderRadius: 11,
                                border: `1px solid ${HAIRLINE}`,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: 10,
                                fontWeight: 800,
                                color: INK_MUTED,
                                flexShrink: 0,
                              }}
                            >
                              {String.fromCharCode(65 + index)}
                            </span>
                            <span style={{ flex: 1 }}>{option}</span>
                            {showCorrect ? (
                              <NavIcon name="check" size={15} color="#16A34A" />
                            ) : null}
                          </button>
                        );
                      })}
                    </div>

                    {isRevealed ? (
                      <div style={{ marginTop: 12 }}>
                        <p
                          style={{
                            margin: 0,
                            color: INK_SOFT,
                            fontSize: 12,
                            lineHeight: 1.5,
                          }}
                        >
                          {attempt?.revealText || item.challenge.revealText}
                        </p>
                        {attempt ? (
                          <div
                            style={{
                              marginTop: 8,
                              display: "flex",
                              flexWrap: "wrap",
                              gap: 8,
                              color: attempt.correct ? "#15803D" : "#B91C1C",
                              fontSize: 11,
                              fontWeight: 800,
                            }}
                          >
                            <span>
                              {attempt.correct ? "Correct" : "Not quite"}
                            </span>
                            {attempt.xpAwarded + attempt.bonusXp > 0 ? (
                              <span>
                                +{attempt.xpAwarded + attempt.bonusXp} XP
                              </span>
                            ) : null}
                            {attempt.alreadyAnswered ? (
                              <span style={{ color: INK_MUTED }}>
                                Already answered
                              </span>
                            ) : null}
                          </div>
                        ) : null}
                        {distribution && distribution.some((n) => n > 0) ? (
                          <div
                            style={{
                              marginTop: 10,
                              display: "grid",
                              gap: 6,
                            }}
                          >
                            {distribution.map((count, index) => {
                              const total = distribution.reduce(
                                (sum, value) => sum + value,
                                0,
                              );
                              const pct = total
                                ? Math.round((count / total) * 100)
                                : 0;
                              return (
                                <div
                                  key={`${item.key}_dist_${index}`}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 8,
                                    fontSize: 10,
                                    color: INK_MUTED,
                                    fontWeight: 700,
                                  }}
                                >
                                  <span style={{ width: 14 }}>
                                    {String.fromCharCode(65 + index)}
                                  </span>
                                  <span
                                    style={{
                                      flex: 1,
                                      height: 6,
                                      borderRadius: 3,
                                      background: "rgba(15,23,42,0.08)",
                                      overflow: "hidden",
                                    }}
                                  >
                                    <span
                                      style={{
                                        display: "block",
                                        width: `${pct}%`,
                                        height: "100%",
                                        background: INK_SOFT,
                                      }}
                                    />
                                  </span>
                                  <span style={{ width: 34, textAlign: "right" }}>
                                    {pct}%
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <ReelAction
                    icon="heart"
                    label={formatCount(like.count)}
                    active={like.liked}
                    onClick={() => void handleLike(item)}
                  />
                  <ReelAction
                    icon="share"
                    label="Share"
                    onClick={() => void handleShare(item)}
                  />
                  <ReelAction
                    icon={enrolled ? "check-circle" : "book"}
                    label={
                      item.post.resourcePost
                        ? "Resource"
                        : enrolled
                          ? "Enrolled"
                          : "Enroll"
                    }
                    active={enrolled}
                    disabled={
                      pendingCourseId === item.post.id ||
                      !!item.post.resourcePost
                    }
                    onClick={() => void handleToggleEnroll(item)}
                  />
                  <button
                    type="button"
                    onClick={() => handleOpen(item)}
                    style={{
                      marginLeft: "auto",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      minHeight: 38,
                      padding: "0 14px",
                      borderRadius: 999,
                      border: `1px solid ${INK}`,
                      background: INK,
                      color: "#FFFFFF",
                      fontSize: 12,
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    {item.post.resourcePost ? "Open resource" : "Open chapter"}
                    <NavIcon
                      name="arrow-up-right"
                      size={15}
                      color="#FFFFFF"
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div ref={loadMoreRef} style={{ height: 1 }} />

      {loadingMore ? (
        <div
          style={{
            padding: "16px 0",
            textAlign: "center",
            color: theme.textMuted,
            fontSize: 12,
          }}
        >
          Loading more reels…
        </div>
      ) : null}
    </div>
  );
}

function DailyStat({
  icon,
  label,
  value,
}: {
  icon: "bolt" | "fire" | "star";
  label: string;
  value: string;
}) {
  const theme = useThemeColors();
  return (
    <span
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        color: theme.textMuted,
        fontSize: 11,
        fontWeight: 700,
      }}
    >
      <NavIcon name={icon} size={14} color={theme.primary} />
      {label}
      <span style={{ color: theme.text, fontWeight: 800 }}>{value}</span>
    </span>
  );
}

function ReelAction({
  icon,
  label,
  active,
  disabled,
  onClick,
}: {
  icon: "heart" | "share" | "book" | "check-circle";
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        minHeight: 36,
        padding: "0 12px",
        borderRadius: 999,
        border: `1px solid ${active ? INK : HAIRLINE}`,
        background: active ? "rgba(255,255,255,0.78)" : "rgba(255,255,255,0.42)",
        color: active ? INK : INK_SOFT,
        fontSize: 12,
        fontWeight: 700,
        cursor: disabled ? "default" : "pointer",
        opacity: disabled ? 0.6 : 1,
      }}
    >
      <NavIcon name={icon} size={15} color={active ? INK : INK_SOFT} />
      {label}
    </button>
  );
}
