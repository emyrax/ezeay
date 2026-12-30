"use client";

import { useEffect } from "react";
import Avatar from "../app/Avatar";
import NavIcon from "../app/NavIcon";
import { MASCOT_IMAGES } from "../../lib/mascot/catalog";
import { useThemeColors } from "../../hooks/useTheme";
import { useCommunityStore } from "../../store/communityStore";
import { useUserStore } from "../../store/userStore";

interface RivalRadarProps {
  getToken: () => Promise<string | null>;
  onOpenExplore: () => void;
}

export default function RivalRadar({ getToken, onOpenExplore }: RivalRadarProps) {
  const theme = useThemeColors();
  const overview = useCommunityStore((s) => s.overview);
  const loading = useCommunityStore((s) => s.loading);
  const fetchOverview = useCommunityStore((s) => s.fetch);
  const profile = useUserStore((s) => s.profile);

  useEffect(() => {
    fetchOverview(getToken).catch(() => {});
  }, [fetchOverview, getToken]);

  const leaders = overview?.leaderboard.slice(0, 3) ?? [];

  return (
    <section
      style={{
        borderRadius: 24,
        border: `1px solid ${theme.border}`,
        background: theme.surface,
        padding: 18,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: theme.text, letterSpacing: -0.3 }}>
            Rival radar
          </div>
          <div style={{ fontSize: 11, color: theme.textMuted, marginTop: 2 }}>
            How you stack up this week
          </div>
        </div>
        <span
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            padding: "5px 9px",
            borderRadius: 99,
            background: theme.surfaceAlt,
            border: `1px solid ${theme.border}`,
            fontSize: 10,
            fontWeight: 700,
            color: theme.textMuted,
          }}
        >
          <span style={{ width: 6, height: 6, borderRadius: 99, background: "#22C55E" }} />
          LIVE
        </span>
      </div>

      {overview ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: 12,
            borderRadius: 18,
            background: `linear-gradient(135deg,${theme.surfaceAlt},${theme.surface})`,
            border: `1px solid ${theme.borderLight}`,
          }}
        >
          <span
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: `linear-gradient(140deg,${theme.tabActive},${theme.accent})`,
              color: "#FFFFFF",
              fontWeight: 800,
              fontSize: 15,
              flexShrink: 0,
            }}
          >
            #{overview.me.rank}
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: theme.text }}>
              You&apos;re ranked #{overview.me.rank}
            </div>
            <div style={{ fontSize: 10.5, color: theme.textMuted, marginTop: 2 }}>
              out of {overview.me.learnerCount.toLocaleString()} learners ·{" "}
              {overview.totals.activeToday.toLocaleString()} active today
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            padding: 14,
            borderRadius: 16,
            border: `1px dashed ${theme.border}`,
            fontSize: 11.5,
            color: theme.textMuted,
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MASCOT_IMAGES.lookingThroughBinoculars}
            alt=""
            width={72}
            height={72}
            style={{
              width: 72,
              height: 72,
              objectFit: "contain",
              borderRadius: 16,
              background: "#FFFFFF",
            }}
          />
          <span>
            {loading ? "Scanning the leaderboard…" : "The leaderboard is warming up."}
          </span>
        </div>
      )}

      {leaders.length > 0 ? (
        <div style={{ display: "grid", gap: 6 }}>
          {leaders.map((leader, index) => {
            const isMe = leader.uid === profile?.uid;
            return (
              <div
                key={leader.uid}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "7px 8px",
                  borderRadius: 14,
                  background: isMe ? theme.surfaceAlt : "transparent",
                }}
              >
                <span
                  style={{
                    width: 18,
                    fontSize: 11,
                    fontWeight: 800,
                    color:
                      index === 0 ? "#F59E0B" : index === 1 ? "#94A3B8" : "#B45309",
                    textAlign: "center",
                    flexShrink: 0,
                  }}
                >
                  {index + 1}
                </span>
                <Avatar
                  uid={leader.uid}
                  photoURL={leader.photoURL}
                  size={30}
                  alt={leader.displayName ?? "Learner"}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: theme.text,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {isMe ? "You" : leader.displayName || "Learner"}
                  </div>
                  <div style={{ fontSize: 10, color: theme.textMuted }}>
                    Lv {leader.gamingLevel} · {leader.rank}
                  </div>
                </div>
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 800,
                    color: theme.tabActive,
                    flexShrink: 0,
                  }}
                >
                  {leader.xp.toLocaleString()} XP
                </span>
              </div>
            );
          })}
        </div>
      ) : null}

      <button
        type="button"
        onClick={onOpenExplore}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          padding: "10px 12px",
          borderRadius: 14,
          border: `1px solid ${theme.border}`,
          background: "transparent",
          color: theme.textSecondary,
          fontSize: 11.5,
          fontWeight: 700,
          cursor: "pointer",
        }}
      >
        View leaderboard
        <NavIcon name="arrow-up-right" size={13} color={theme.textSecondary} />
      </button>
    </section>
  );
}
