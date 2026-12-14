"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Avatar from "./Avatar";
import {
  ExploreAction3DIcon,
  Stat3DBookStackIcon,
  Stat3DCalendarIcon,
  Stat3DPeersGroupIcon,
} from "./Explore3DSvgKit";
import { buildWeeklyStreakView } from "../../lib/camp/dashboardMetrics";
import type { CommunityLeader } from "../../types/community";
import type { ThreadPost } from "../../types/thread";
import type { DayActivity } from "../../data/stats";

interface PeerItem {
  id: string;
  name: string;
  avatarUrl: string | null;
  connected: boolean;
}

interface ExploreRightRailProps {
  currentUserId: string;
  leaders: CommunityLeader[];
  posts: ThreadPost[];
  days: DayActivity[];
  lastCheckInDate?: string | null;
  currentStreak: number;
  resourcesSavedCount: number;
  peerInteractionsCount: number;
  connectedPeerIds: Set<string>;
  onConnectPeer: (peerId: string) => void;
}

const STUDY_ROOMS = [
  {
    id: "mock-interview",
    title: "Mock Interview Prep",
    href: "/app/tutor/quiz",
  },
  {
    id: "ai-qa",
    title: "AI Study Q&A Room",
    href: "/app/coach",
  },
  {
    id: "peer-hangout",
    title: "Peer Challenge Room",
    href: "/app/tutor",
  },
];

const PEER_BG_COLORS = ["#F7D7D7", "#DDE9FA", "#D7F3EA"] as const;

export default function ExploreRightRail({
  currentUserId,
  leaders,
  posts,
  days,
  lastCheckInDate,
  currentStreak,
  resourcesSavedCount,
  peerInteractionsCount,
  connectedPeerIds,
  onConnectPeer,
}: ExploreRightRailProps) {
  const router = useRouter();
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);

  const activePeers = useMemo<PeerItem[]>(() => {
    const map = new Map<string, PeerItem>();

    for (const leader of leaders) {
      if (!leader.uid || leader.uid === currentUserId) continue;
      if (map.has(leader.uid)) continue;
      map.set(leader.uid, {
        id: leader.uid,
        name: leader.displayName || "Learner",
        avatarUrl: leader.photoURL,
        connected: connectedPeerIds.has(leader.uid),
      });
      if (map.size >= 3) break;
    }

    if (map.size < 3) {
      for (const post of posts) {
        if (!post.authorId || post.authorId === currentUserId) continue;
        if (map.has(post.authorId)) continue;
        map.set(post.authorId, {
          id: post.authorId,
          name: post.author.name || `@${post.author.handle}`,
          avatarUrl: post.author.avatarUrl,
          connected: post.author.isFollowing || connectedPeerIds.has(post.authorId),
        });
        if (map.size >= 3) break;
      }
    }

    return [...map.values()];
  }, [leaders, posts, currentUserId, connectedPeerIds]);

  const streakView = useMemo(
    () => buildWeeklyStreakView(days, weekOffset, lastCheckInDate),
    [days, weekOffset, lastCheckInDate],
  );

  return (
    <aside
      aria-label="Explore peers telemetry"
      className="explore-right-rail sidebar-scroll"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <section
        style={{
          background: "#DCE4E2",
          borderRadius: 16,
          padding: 16,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: "#102024" }}>
          Active Peers
        </h2>

        {activePeers.length === 0 ? (
          <p style={{ margin: "12px 0 0", fontSize: 12, color: "#5C6F73" }}>
            Peers from the community leaderboard will appear here.
          </p>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: 10,
              marginTop: 14,
              textAlign: "center",
            }}
          >
            {activePeers.map((peer, idx) => (
              <div
                key={peer.id}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    background: PEER_BG_COLORS[idx % PEER_BG_COLORS.length],
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Avatar uid={peer.id} src={peer.avatarUrl} size={44} />
                  <span
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      right: 1,
                      top: 2,
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      background: "#22C55E",
                      border: "2px solid #DCE4E2",
                    }}
                  />
                </div>

                <div
                  style={{
                    fontSize: 11.5,
                    fontWeight: 600,
                    color: "#102024",
                    maxWidth: "100%",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {peer.name}
                </div>

                <button
                  type="button"
                  onClick={() => onConnectPeer(peer.id)}
                  style={{
                    width: "100%",
                    border: peer.connected
                      ? "1px solid #156E74"
                      : "1px solid #9EB0AC",
                    borderRadius: 9999,
                    padding: "4px 6px",
                    background: peer.connected ? "#156E74" : "transparent",
                    color: peer.connected ? "#FFFFFF" : "#102024",
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {peer.connected ? "Connected" : "Connect"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section
        style={{
          background: "#DCE4E2",
          borderRadius: 16,
          padding: 16,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: "#102024" }}>
          Daily Study Stats
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 8,
            marginTop: 14,
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Stat3DCalendarIcon size={28} />
              <span style={{ fontSize: 19, fontWeight: 800, color: "#102024" }}>
                {currentStreak}
              </span>
            </div>
            <div style={{ fontSize: 10.5, color: "#5C6F73", marginTop: 4 }}>
              Days Streak
            </div>
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Stat3DBookStackIcon size={28} />
              <span style={{ fontSize: 19, fontWeight: 800, color: "#102024" }}>
                {resourcesSavedCount}
              </span>
            </div>
            <div style={{ fontSize: 10.5, color: "#5C6F73", marginTop: 4 }}>
              Resources Saved
            </div>
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Stat3DPeersGroupIcon size={28} />
              <span style={{ fontSize: 19, fontWeight: 800, color: "#102024" }}>
                {peerInteractionsCount}
              </span>
            </div>
            <div style={{ fontSize: 10.5, color: "#5C6F73", marginTop: 4 }}>
              peer interactions
            </div>
          </div>
        </div>
      </section>

      <section
        style={{
          background: "#DCE4E2",
          borderRadius: 16,
          padding: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: "#102024" }}>
            Weekly Streak
          </h2>

          <button
            type="button"
            onClick={() => setWeekOffset(0)}
            style={{
              border: "1px solid #B8C7C4",
              borderRadius: 9,
              background: "#E7ECEB",
              padding: "4px 9px",
              fontSize: 11,
              fontWeight: 600,
              color: "#102024",
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              cursor: "pointer",
            }}
          >
            <span>{streakView.monthLabel}</span>
            <ExploreAction3DIcon kind="chevron-down" size={11} />
          </button>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 6,
            marginTop: 8,
            marginBottom: 8,
          }}
        >
          <button
            type="button"
            aria-label="Previous streak week"
            onClick={() => setWeekOffset((w) => w - 1)}
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              border: "1px solid #9EB0AC",
              background: "transparent",
              color: "#102024",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
              padding: 0,
            }}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="Next streak week"
            disabled={weekOffset >= 0}
            onClick={() => setWeekOffset((w) => Math.min(0, w + 1))}
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              border: "1px solid #9EB0AC",
              background: "transparent",
              color: "#102024",
              fontSize: 11,
              fontWeight: 700,
              cursor: weekOffset >= 0 ? "not-allowed" : "pointer",
              opacity: weekOffset >= 0 ? 0.45 : 1,
              padding: 0,
            }}
          >
            ›
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 6 }}>
          {streakView.days.map((day, idx) => {
            const isSelected = selectedDayKey === day.key || (!selectedDayKey && day.isToday);
            const isUpcoming = idx >= 4;
            return (
              <button
                key={day.key}
                type="button"
                onClick={() =>
                  setSelectedDayKey((prev) => (prev === day.key ? null : day.key))
                }
                style={{
                  border: isSelected ? "1.5px solid #48D8B8" : "none",
                  borderRadius: 11,
                  padding: "7px 0",
                  background: isUpcoming ? "#1D838A" : "#156E74",
                  color: "#FFFFFF",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  cursor: "pointer",
                  boxShadow: isSelected
                    ? "0 6px 14px rgba(21, 110, 116, 0.35)"
                    : "none",
                }}
              >
                <span style={{ fontSize: 9, fontWeight: 500, opacity: 0.85 }}>
                  {day.label}
                </span>
                <span style={{ fontSize: 12.5, fontWeight: 800 }}>
                  {day.dateNumber}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section
        style={{
          background: "#082A30",
          borderRadius: 16,
          padding: 16,
          color: "#FFFFFF",
          boxShadow: "0 12px 26px rgba(4, 24, 28, 0.2)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: "#FFFFFF" }}>
            Live Study Rooms
          </h2>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#8BB3B8" }}>
            1/{STUDY_ROOMS.length + 3}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {STUDY_ROOMS.map((room) => (
            <div
              key={room.id}
              style={{
                background: "#16464D",
                borderRadius: 12,
                padding: "11px 12px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#FFFFFF",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {room.title}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    marginTop: 6,
                  }}
                >
                  {activePeers.slice(0, 2).map((peer, pIdx) => (
                    <span
                      key={peer.id}
                      style={{
                        marginLeft: pIdx === 0 ? 0 : -6,
                        borderRadius: "50%",
                        border: "1.5px solid #16464D",
                        display: "inline-flex",
                      }}
                    >
                      <Avatar uid={peer.id} src={peer.avatarUrl} size={20} />
                    </span>
                  ))}
                  <span style={{ marginLeft: 5, display: "inline-flex" }}>
                    <ExploreAction3DIcon kind="check" size={16} />
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <ExploreAction3DIcon kind="check" size={16} />
                <button
                  type="button"
                  onClick={() => router.push(room.href)}
                  style={{
                    border: "none",
                    borderRadius: 9999,
                    padding: "5px 14px",
                    background: "#156E74",
                    color: "#FFFFFF",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Join
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
