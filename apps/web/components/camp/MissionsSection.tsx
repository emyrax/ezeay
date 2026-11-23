"use client";

import { useEffect, useMemo } from "react";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { useUserStore } from "../../store/userStore";
import { useCheckInStore } from "../../store/checkInStore";
import { useSpinStore } from "../../store/spinStore";
import { useUserTrophyStore } from "../../store/userTrophyStore";
import {
  MISSION_DEFS,
  MISSION_ORDER,
  getCycleLabel,
  useMissionStore,
} from "../../store/missionStore";
import { trophyData } from "../../data/trophies";
import type { Trophy } from "../../types/trophy";
import type { DashboardStats } from "../../lib/api";

interface MissionsSectionProps {
  getToken: () => Promise<string | null>;
  stats: DashboardStats | null;
  onOpenQuests: () => void;
}

const MISSION_ICONS: Record<string, NavIconName> = {
  "calendar-check": "calendar",
  target: "target",
  refresh: "refresh",
  users: "users",
};

const TROPHY_ICONS: Record<string, NavIconName> = {
  rocket: "rocket",
  book: "book",
  trophy: "trophy",
  star: "star",
  map: "map",
  crown: "crown",
  fire: "fire",
  lightning: "bolt",
  target: "target",
  shield: "shield",
  layers: "layers",
  gem: "gem",
};

function trophyProgress(
  trophy: Trophy,
  xp: number,
  level: number,
  streak: number,
  bounties: number,
): number {
  switch (trophy.conditionType) {
    case "xp_total":
      return xp;
    case "gaming_level":
      return level;
    case "streak_days":
      return streak;
    case "bounties_claimed":
      return bounties;
    default:
      return 0;
  }
}

export default function MissionsSection({
  getToken,
  stats,
  onOpenQuests,
}: MissionsSectionProps) {
  const theme = useThemeColors();
  const profile = useUserStore((s) => s.profile);

  const cycleKey = useMissionStore((s) => s.cycleKey);
  const completions = useMissionStore((s) => s.completions);
  const loadMissions = useMissionStore((s) => s.load);
  const markCompleted = useMissionStore((s) => s.markCompleted);
  const maybeClaimCycleBonus = useMissionStore((s) => s.maybeClaimCycleBonus);
  const pendingReward = useMissionStore((s) => s.pendingReward);

  const canCheckIn = useCheckInStore((s) => s.canCheckIn);
  const checkIn = useCheckInStore((s) => s.checkIn);
  const longestStreak = useCheckInStore((s) => s.longestStreak);
  const canSpin = useSpinStore((s) => s.canSpin);
  const loadSpins = useSpinStore((s) => s.load);

  const trophies = useUserTrophyStore((s) => s.trophies);
  const checkTrophies = useUserTrophyStore((s) => s.check);

  useEffect(() => {
    loadMissions();
    loadSpins();
  }, [loadMissions, loadSpins]);

  const doneCount = useMemo(
    () =>
      MISSION_ORDER.filter(
        (key) => cycleKey !== null && completions[key]?.rewarded === true,
      ).length,
    [cycleKey, completions],
  );

  useEffect(() => {
    if (doneCount >= MISSION_ORDER.length) {
      maybeClaimCycleBonus(getToken, doneCount).catch(() => {});
    }
  }, [doneCount, maybeClaimCycleBonus, getToken]);

  const earnedIds = useMemo(
    () => new Set(trophies.map((t) => t.trophyId)),
    [trophies],
  );

  const nextTrophy = useMemo(() => {
    if (!profile) return null;
    for (const trophy of trophyData) {
      if (earnedIds.has(trophy.id)) continue;
      const progress = trophyProgress(
        trophy,
        profile.xp,
        profile.gamingLevel,
        longestStreak,
        stats?.bountiesClaimed ?? 0,
      );
      if (progress < trophy.conditionValue) {
        return { trophy, progress };
      }
    }
    return null;
  }, [profile, earnedIds, longestStreak, stats]);

  const handleMission = async (key: string) => {
    if (!profile) return;
    const mission = MISSION_DEFS.find((m) => m.key === key);
    if (!mission) return;

    if (key === "checkin") {
      const result = await checkIn(profile.uid, getToken);
      if (result.success) {
        await markCompleted(mission, { grant: false, silent: true });
      }
      return;
    }

    if (key === "bounty") {
      onOpenQuests();
      return;
    }

    if (key === "spin") {
      const ok = useSpinStore.getState().useSpin();
      if (ok) {
        await markCompleted(mission, { grant: true, getToken });
      }
      return;
    }
  };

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
            Daily missions
          </div>
          <div style={{ fontSize: 11, color: theme.textMuted, marginTop: 2 }}>
            {doneCount}/{MISSION_ORDER.length} complete
          </div>
        </div>
        <span
          style={{
            padding: "5px 10px",
            borderRadius: 99,
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: 0.6,
            textTransform: "uppercase",
            background: theme.surfaceAlt,
            border: `1px solid ${theme.border}`,
            color: theme.tabActive,
          }}
        >
          {getCycleLabel(cycleKey) || "Today"}
        </span>
      </div>

      <div
        style={{
          height: 5,
          borderRadius: 99,
          background: theme.surfaceAlt,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: `${(doneCount / MISSION_ORDER.length) * 100}%`,
            height: "100%",
            borderRadius: 99,
            background: `linear-gradient(90deg,${theme.tabActive},${theme.accent})`,
            transition: "width 240ms ease",
          }}
        />
      </div>

      <div style={{ display: "grid", gap: 8 }}>
        {MISSION_DEFS.map((mission) => {
          const done = cycleKey !== null && completions[mission.key]?.rewarded === true;
          const disabled =
            done ||
            (mission.key === "checkin" && !canCheckIn()) ||
            (mission.key === "spin" && !canSpin()) ||
            mission.key === "share";

          const actionLabel =
            mission.key === "checkin"
              ? canCheckIn()
                ? "Check in"
                : "Done"
              : mission.key === "bounty"
                ? "Plan"
                : mission.key === "spin"
                  ? canSpin()
                    ? "Spin"
                    : "Wait"
                  : "Soon";

          return (
            <div
              key={mission.key}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "9px 10px",
                borderRadius: 16,
                background: done ? theme.surfaceAlt : "transparent",
                border: `1px solid ${done ? "transparent" : theme.borderLight}`,
                opacity: done ? 0.72 : 1,
              }}
            >
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 11,
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: done
                    ? "rgba(34,197,94,0.16)"
                    : `linear-gradient(150deg,${theme.surfaceAlt},${theme.surface})`,
                  color: done ? "#22C55E" : theme.tabActive,
                  border: `1px solid ${theme.borderLight}`,
                }}
              >
                <NavIcon
                  name={done ? "check" : MISSION_ICONS[mission.icon] ?? "sparkles"}
                  size={15}
                  color={done ? "#22C55E" : theme.tabActive}
                  strokeWidth={2}
                />
              </span>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: theme.text,
                    textDecoration: done ? "line-through" : "none",
                  }}
                >
                  {mission.title}
                </div>
                <div
                  style={{
                    fontSize: 10.5,
                    color: theme.textMuted,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  +{mission.xp} XP · +{mission.coins} coins
                </div>
              </div>

              <button
                type="button"
                disabled={disabled}
                onClick={() => handleMission(mission.key)}
                style={{
                  border: "none",
                  borderRadius: 99,
                  padding: "6px 10px",
                  fontSize: 10.5,
                  fontWeight: 800,
                  cursor: disabled ? "default" : "pointer",
                  background: disabled ? "transparent" : theme.tabActive,
                  color: disabled ? theme.textMuted : "#FFFFFF",
                  whiteSpace: "nowrap",
                }}
              >
                {actionLabel}
              </button>
            </div>
          );
        })}
      </div>

      {nextTrophy ? (
        <div
          style={{
            marginTop: 2,
            padding: 12,
            borderRadius: 16,
            border: `1px dashed ${theme.border}`,
            background: theme.surfaceAlt,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <span
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: theme.surface,
                color: "#F59E0B",
                flexShrink: 0,
              }}
            >
              <NavIcon
                name={TROPHY_ICONS[nextTrophy.trophy.icon] ?? "trophy"}
                size={16}
                color="#F59E0B"
              />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 0.8, textTransform: "uppercase", color: theme.textMuted }}>
                Next trophy
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: theme.text }}>
                {nextTrophy.trophy.name}
              </div>
            </div>
            <button
              type="button"
              onClick={() => profile && checkTrophies(profile.uid, getToken)}
              style={{
                border: `1px solid ${theme.border}`,
                background: "transparent",
                color: theme.textSecondary,
                borderRadius: 99,
                padding: "5px 9px",
                fontSize: 10,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Check
            </button>
          </div>
          <div
            style={{
              marginTop: 9,
              height: 4,
              borderRadius: 99,
              background: theme.surface,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${Math.min(100, Math.round((nextTrophy.progress / nextTrophy.trophy.conditionValue) * 100))}%`,
                height: "100%",
                background: "#F59E0B",
                borderRadius: 99,
              }}
            />
          </div>
          <div style={{ fontSize: 10, color: theme.textMuted, marginTop: 5 }}>
            {Math.min(nextTrophy.progress, nextTrophy.trophy.conditionValue)} /{" "}
            {nextTrophy.trophy.conditionValue} · {nextTrophy.trophy.description}
          </div>
        </div>
      ) : null}

      {pendingReward ? <MissionRewardOverlay /> : null}
    </section>
  );
}

function MissionRewardOverlay() {
  const theme = useThemeColors();
  const pendingReward = useMissionStore((s) => s.pendingReward);
  const dismissReward = useMissionStore((s) => s.dismissReward);

  if (!pendingReward) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={dismissReward}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        background: "rgba(3,10,24,0.66)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 340,
          borderRadius: 26,
          padding: 24,
          textAlign: "center",
          background: theme.surface,
          border: `1px solid ${theme.border}`,
          boxShadow: "0 24px 60px rgba(2,10,26,0.5)",
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            margin: "0 auto 14px",
            borderRadius: 22,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: `linear-gradient(140deg,${theme.tabActive},${theme.accent})`,
            color: "#FFFFFF",
          }}
        >
          <NavIcon
            name={MISSION_ICONS[pendingReward.icon] ?? "sparkles"}
            size={28}
            color="#FFFFFF"
            strokeWidth={2}
          />
        </div>
        <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.2, textTransform: "uppercase", color: theme.textMuted }}>
          Mission complete
        </div>
        <div style={{ fontSize: 19, fontWeight: 800, color: theme.text, marginTop: 4 }}>
          {pendingReward.title}
        </div>
        <div style={{ fontSize: 12, color: theme.textSecondary, marginTop: 6 }}>
          {pendingReward.description}
        </div>
        <div style={{ display: "flex", gap: 8, justifyContent: "center", marginTop: 16 }}>
          <span
            style={{
              padding: "7px 12px",
              borderRadius: 99,
              background: theme.surfaceAlt,
              fontSize: 12,
              fontWeight: 800,
              color: theme.tabActive,
            }}
          >
            +{pendingReward.xp} XP
          </span>
          <span
            style={{
              padding: "7px 12px",
              borderRadius: 99,
              background: theme.surfaceAlt,
              fontSize: 12,
              fontWeight: 800,
              color: "#F59E0B",
            }}
          >
            +{pendingReward.coins} coins
          </span>
        </div>
        <button
          type="button"
          onClick={dismissReward}
          style={{
            marginTop: 18,
            width: "100%",
            padding: "12px 16px",
            borderRadius: 16,
            border: "none",
            background: theme.tabActive,
            color: "#FFFFFF",
            fontSize: 13,
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          Continue
        </button>
      </div>
    </div>
  );
}
