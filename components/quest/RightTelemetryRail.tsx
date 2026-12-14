"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Avatar from "../app/Avatar";
import NavIcon from "../app/NavIcon";
import {
  ChallengeRow3DBadge,
  CheckCircle3D,
  QuestLog3DBadge,
  Search3DIcon,
  Stat3DMetricTile,
} from "./ThreeDSvgAssets";
import { buildWeeklyStreakView } from "../../lib/camp/dashboardMetrics";
import { mockSpecialChallenges } from "./questData";
import type { ApiUserProfile } from "../../lib/api";
import type { DayActivity } from "../../data/stats";

interface RightTelemetryRailProps {
  profile: ApiUserProfile;
  days: DayActivity[];
  lastCheckInDate?: string | null;
  currentStreak: number;
  monthlyGoals: number;
  rankLabel: string;
  searchText: string;
  onSearchChange: (value: string) => void;
  onOpenQuestLog: () => void;
}

const CHALLENGE_BADGES = ["check", "abc", "shield", "bolt"] as const;

export default function RightTelemetryRail({
  profile,
  days,
  lastCheckInDate,
  currentStreak,
  monthlyGoals,
  rankLabel,
  searchText,
  onSearchChange,
  onOpenQuestLog,
}: RightTelemetryRailProps) {
  const router = useRouter();
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);
  const [selectedChallenges, setSelectedChallenges] = useState<Set<string>>(
    () => new Set(mockSpecialChallenges.filter((c) => c.selected).map((c) => c.id)),
  );

  const streakView = useMemo(
    () => buildWeeklyStreakView(days, weekOffset, lastCheckInDate),
    [days, weekOffset, lastCheckInDate],
  );

  const displayName = profile.displayName?.trim() || "Scholar";
  const roleTrack =
    profile.majorCourse?.trim() ||
    profile.schoolType?.trim() ||
    "Adaptive Learner";

  const toggleChallenge = (id: string) => {
    setSelectedChallenges((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <aside
      aria-label="Quest telemetry rail"
      className="quest-right-rail"
    >
      <div className="quest-desktop-only" style={{ flexDirection: "column", gap: 12 }}>
        <button
          type="button"
          onClick={() => router.push("/app/profile")}
          style={{
            alignSelf: "flex-end",
            border: "none",
            background: "transparent",
            padding: 0,
            display: "flex",
            alignItems: "center",
            gap: 10,
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <Avatar
            uid={profile.uid}
            photoURL={profile.photoURL}
            size={38}
            alt={displayName}
          />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10.5, color: "#5E7175", fontWeight: 500 }}>
              Hey, Welcome!
            </div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "#102024",
                maxWidth: 140,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {displayName}
            </div>
          </div>
          <NavIcon name="chevron-down" size={15} color="#5E7175" />
        </button>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "9px 14px",
            borderRadius: 9999,
            background: "#E7ECEB",
            border: "1px solid #D8E2E0",
          }}
        >
          <Search3DIcon size={14} />
          <input
            value={searchText}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search your quests..."
            aria-label="Filter quests from rail"
            style={{
              flex: 1,
              minWidth: 0,
              border: "none",
              outline: "none",
              background: "transparent",
              color: "#102024",
              fontSize: 12.5,
            }}
          />
        </div>
      </div>

      <section
        style={{
          background: "#E7ECEB",
          borderRadius: 16,
          padding: 16,
          boxShadow: "0 4px 16px rgba(8, 42, 48, 0.04)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              padding: 2,
              background: "linear-gradient(135deg, #4EE3C1, #0F6E73)",
              flexShrink: 0,
            }}
          >
            <Avatar
              uid={profile.uid}
              photoURL={profile.photoURL}
              size={52}
              alt={displayName}
            />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: "#102024",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {displayName}
            </div>
            <div
              style={{
                fontSize: 11.5,
                color: "#5E7175",
                marginTop: 2,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {roleTrack}
            </div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                marginTop: 6,
                padding: "3px 9px",
                borderRadius: 9999,
                background: "#FFFFFF",
                color: "#102024",
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              <NavIcon name="trophy" size={11} color="#F59F00" />
              <span>{profile.xp.toLocaleString()} Points</span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 8,
            marginTop: 16,
            paddingTop: 14,
            borderTop: "1px solid #D8E2E0",
          }}
        >
          <div>
            <Stat3DMetricTile kind="streak" size={38} />
            <div style={{ fontSize: 18, fontWeight: 800, color: "#102024", marginTop: 8 }}>
              {currentStreak}
            </div>
            <div style={{ fontSize: 10.5, color: "#5E7175", marginTop: 1 }}>
              Days Streak
            </div>
          </div>

          <div>
            <Stat3DMetricTile kind="target" size={38} />
            <div style={{ fontSize: 18, fontWeight: 800, color: "#102024", marginTop: 8 }}>
              {monthlyGoals}
            </div>
            <div style={{ fontSize: 10.5, color: "#5E7175", marginTop: 1 }}>
              Goals in Month
            </div>
          </div>

          <div>
            <Stat3DMetricTile kind="crown" size={38} />
            <div style={{ fontSize: 18, fontWeight: 800, color: "#102024", marginTop: 8 }}>
              {rankLabel}
            </div>
            <div style={{ fontSize: 10.5, color: "#5E7175", marginTop: 1 }}>
              Place
            </div>
          </div>
        </div>
      </section>

      <section
        style={{
          background: "#E7ECEB",
          borderRadius: 16,
          padding: 16,
          boxShadow: "0 4px 16px rgba(8, 42, 48, 0.04)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            marginBottom: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Stat3DMetricTile kind="streak" size={28} />
            <span style={{ fontSize: 13.5, fontWeight: 700, color: "#102024" }}>
              Weekly Streak
            </span>
          </div>

          <button
            type="button"
            onClick={() => setWeekOffset(0)}
            style={{
              border: "1px solid #C7D3D1",
              borderRadius: 8,
              background: "#FFFFFF",
              padding: "4px 9px",
              fontSize: 11,
              fontWeight: 600,
              color: "#102024",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              cursor: "pointer",
            }}
          >
            <span>{streakView.monthLabel}</span>
            <NavIcon name="chevron-down" size={11} color="#5E7175" />
          </button>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <span style={{ fontSize: 11.5, fontWeight: 600, color: "#5E7175" }}>
            {streakView.days.filter((d) => d.isActive).length}/7 Active Days
          </span>

          <div style={{ display: "flex", gap: 4 }}>
            <button
              type="button"
              aria-label="Previous week"
              onClick={() => setWeekOffset((w) => w - 1)}
              style={{
                width: 24,
                height: 24,
                borderRadius: 8,
                border: "1px solid #C7D3D1",
                background: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <NavIcon name="chevron-left" size={12} color="#102024" />
            </button>
            <button
              type="button"
              aria-label="Next week"
              disabled={weekOffset >= 0}
              onClick={() => setWeekOffset((w) => Math.min(0, w + 1))}
              style={{
                width: 24,
                height: 24,
                borderRadius: 8,
                border: "1px solid #C7D3D1",
                background: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: weekOffset >= 0 ? "not-allowed" : "pointer",
                opacity: weekOffset >= 0 ? 0.45 : 1,
                padding: 0,
              }}
            >
              <NavIcon name="chevron-right" size={12} color="#102024" />
            </button>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", gap: 4 }}>
          {streakView.days.map((day) => {
            const active = selectedDayKey === day.key || (!selectedDayKey && day.isToday);
            return (
              <button
                key={day.key}
                type="button"
                onClick={() =>
                  setSelectedDayKey((prev) => (prev === day.key ? null : day.key))
                }
                style={{
                  border: "none",
                  borderRadius: 10,
                  padding: "7px 0",
                  background: active ? "#1CA39E" : "#DCE4E2",
                  color: active ? "#FFFFFF" : "#102024",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  cursor: "pointer",
                  boxShadow: active
                    ? "0 6px 14px rgba(28, 163, 158, 0.35)"
                    : "none",
                }}
              >
                <span
                  style={{
                    fontSize: 9,
                    fontWeight: 600,
                    color: active ? "rgba(255,255,255,0.88)" : "#5E7175",
                  }}
                >
                  {day.label}
                </span>
                <span style={{ fontSize: 12, fontWeight: 800 }}>
                  {day.dateNumber}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <button
        type="button"
        onClick={onOpenQuestLog}
        style={{
          width: "100%",
          border: "none",
          borderRadius: 16,
          padding: 10,
          background: "#0D343B",
          display: "flex",
          alignItems: "center",
          gap: 12,
          cursor: "pointer",
          boxShadow: "0 10px 24px rgba(4, 24, 28, 0.16)",
        }}
      >
        <QuestLog3DBadge size={36} />
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 1.1,
            color: "#FFFFFF",
          }}
        >
          QUEST LOG
        </span>
      </button>

      <section
        style={{
          background: "#0D343B",
          borderRadius: 16,
          padding: 16,
          color: "#FFFFFF",
          boxShadow: "0 12px 28px rgba(4, 24, 28, 0.2)",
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
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#FFFFFF" }}>
            Special Challenges
          </h3>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {mockSpecialChallenges.slice(0, 3).map((item, idx) => {
            const isSelected = selectedChallenges.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleChallenge(item.id)}
                style={{
                  width: "100%",
                  border: isSelected
                    ? "1px solid rgba(78, 227, 193, 0.45)"
                    : "1px solid rgba(255, 255, 255, 0.08)",
                  borderRadius: 12,
                  padding: 12,
                  background: "#19434A",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                  <ChallengeRow3DBadge
                    kind={CHALLENGE_BADGES[idx % CHALLENGE_BADGES.length]}
                    size={36}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#FFFFFF",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.title}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "rgba(255, 255, 255, 0.7)",
                        marginTop: 2,
                      }}
                    >
                      {idx === 0 ? item.author : `${item.price} XP`}
                    </div>
                  </div>
                </div>
                <CheckCircle3D active={isSelected} size={20} />
              </button>
            );
          })}
        </div>
      </section>
    </aside>
  );
}
