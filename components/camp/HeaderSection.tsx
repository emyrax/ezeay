"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import NavIcon from "../app/NavIcon";
import CheckInDialog from "./CheckInDialog";
import HealthOverviewBoard from "./HealthOverviewBoard";
import { useUserStore } from "../../store/userStore";
import { useStatsStore } from "../../store/statsStore";
import { useCheckInStore } from "../../store/checkInStore";
import {
  ALL_APPS,
  getVisibleApps,
  useQuickAppStore,
} from "../../store/quickAppStore";
import { DAILY_ACTIVITY_GOAL } from "../../data/stats";
import { getDailyEnergyScore } from "../../lib/stats/activity";
import { getLevelProgress } from "../../services/LevelService";
import { useResponsive } from "../../hooks/useResponsive";
import { useThemeStore } from "../../store/themeStore";
import type { ThemeMode } from "../../lib/theme/resolve";

const THEME_ORDER: ThemeMode[] = ["dark", "light", "system"];

interface ContinueCourse {
  id: string;
  title: string;
  progress: number;
}

interface HeaderSectionProps {
  getToken: () => Promise<string | null>;
  onOpenCoach: () => void;
  onOpenQuests: () => void;
  continueCourse?: ContinueCourse | null;
}

export default function HeaderSection({
  getToken,
  onOpenCoach,
  onOpenQuests,
  continueCourse = null,
}: HeaderSectionProps) {
  const router = useRouter();
  const { width } = useResponsive();
  const profile = useUserStore((s) => s.profile);
  const days = useStatsStore((s) => s.days);
  const currentStreak = useCheckInStore((s) => s.currentStreak);
  const canCheckIn = useCheckInStore((s) => s.canCheckIn);

  const visibleIds = useQuickAppStore((s) => s.visibleIds);
  const loadApps = useQuickAppStore((s) => s.load);
  const addApp = useQuickAppStore((s) => s.addApp);
  const removeApp = useQuickAppStore((s) => s.removeApp);
  const resetApps = useQuickAppStore((s) => s.resetToDefaults);

  const [checkInOpen, setCheckInOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const themeMode = useThemeStore((s) => s.mode);
  const setThemeMode = useThemeStore((s) => s.setMode);
  const nextThemeMode =
    THEME_ORDER[(THEME_ORDER.indexOf(themeMode) + 1) % THEME_ORDER.length];

  useEffect(() => {
    loadApps();
  }, [loadApps]);

  const energyScore = useMemo(
    () => getDailyEnergyScore(days, DAILY_ACTIVITY_GOAL),
    [days],
  );

  const level = profile
    ? getLevelProgress(profile.xp, profile.gamingLevel)
    : { xpPercent: 0, newRank: "Spark" };

  const visibleApps = getVisibleApps(visibleIds).filter(app => app.route);
  const quickApps = visibleApps.slice(0, 5);
  const checkedInToday = !canCheckIn();
  const wideHeader = width >= 1024;
  const compactHeader = width < 390;

  const handleQuickApp = (route?: string) => {
    if (route) router.push(route);
  };

  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        borderRadius: wideHeader ? 30 : 0,
        borderBottomLeftRadius: wideHeader ? 30 : 40,
        borderBottomRightRadius: wideHeader ? 30 : 40,
        margin: wideHeader ? undefined : "0 -16px",
        padding: wideHeader ? "18px 16px 16px" : "14px 20px 18px",
        background:
          "linear-gradient(135deg,#09152C 0%,#122A50 50%,#1B3D6C 100%)",
        boxShadow: "0 18px 44px rgba(3,14,34,0.45)",
      }}
    >
      <div
        style={{
          position: "absolute",
          width: 240,
          height: 240,
          borderRadius: "50%",
          top: -130,
          right: -80,
          background:
            "radial-gradient(circle,rgba(56,189,248,0.35) 0%,rgba(56,189,248,0) 70%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 160,
          height: 160,
          borderRadius: "50%",
          bottom: -100,
          left: -50,
          background:
            "radial-gradient(circle,rgba(45,212,191,0.28) 0%,rgba(45,212,191,0) 70%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 14,
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/yuinx-mark.jpg"
              alt=""
              width={24}
              height={24}
              style={{ width: 24, height: 24, borderRadius: 6, objectFit: "cover", display: "block" }}
            />
            <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: -0.3, color: "#FFFFFF" }}>
              Yuinx
            </span>
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
{[
            { name: "sparkles" as const, label: "AI Coach", onClick: onOpenCoach },
            { name: "calendar" as const, label: "Quests", onClick: onOpenQuests },
          ].map((action) => (
              <button
                key={action.name}
                type="button"
                aria-label={action.label}
                onClick={action.onClick}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 12,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "rgba(255,255,255,0.09)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#E2F1FF",
                }}
              >
                <NavIcon name={action.name} size={16} color="#E2F1FF" />
              </button>
            ))}
            <button
              type="button"
              aria-label={`Appearance: ${themeMode}. Switch to ${nextThemeMode}.`}
              title={`Appearance: ${themeMode}`}
              onClick={() => setThemeMode(nextThemeMode)}
              style={{
                width: 34,
                height: 34,
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.16)",
                background: "rgba(255,255,255,0.09)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "#E2F1FF",
              }}
            >
              <NavIcon
                name={themeMode === "light" ? "sun" : "moon"}
                size={16}
                color="#E2F1FF"
              />
            </button>
          </div>
        </div>

        <HealthOverviewBoard
          score={energyScore}
          progress={level.xpPercent}
          streak={currentStreak}
          checkedInToday={checkedInToday}
          compact={compactHeader}
          onCheckIn={() => setCheckInOpen(true)}
        />

        <button
          type="button"
          onClick={() => continueCourse ? router.push(`/app/course/${continueCourse.id}`) : onOpenQuests()}
          style={{
            width: "100%",
            marginTop: 12,
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "12px 12px",
            borderRadius: 18,
            border: "1px solid rgba(255,255,255,0.14)",
            background: "rgba(255,255,255,0.08)",
            cursor: "pointer",
            textAlign: "left",
            color: "#FFFFFF",
          }}
        >
          <span
            style={{
              width: 40,
              height: 40,
              borderRadius: 14,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg,#38BDF8,#2DD4BF)",
              color: "#06243F",
            }}
          >
            <NavIcon name="play" size={16} color="#06243F" />
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span
              style={{
                display: "block",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 1,
                textTransform: "uppercase",
                color: "rgba(226,241,255,0.6)",
              }}
            >
              {continueCourse ? "Continue learning" : "Your learning path"}
            </span>
            <span
              style={{
                display: "block",
                fontSize: 14,
                fontWeight: 700,
                marginTop: 2,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {continueCourse ? continueCourse.title : "Start a new quest"}
            </span>
          </span>
          <span
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              color: "#7DD3FC",
              flexShrink: 0,
            }}
          >
            {continueCourse ? `${continueCourse.progress}%` : "Explore"}
            <NavIcon name="chevron-right" size={15} color="#7DD3FC" />
          </span>
        </button>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginTop: 14,
            overflowX: "auto",
            paddingBottom: 2,
          }}
        >
          {quickApps.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => handleQuickApp(app.route)}
              style={{
                border: "none",
                background: "transparent",
                padding: 0,
                width: 58,
                flexShrink: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 6,
                cursor: app.route ? "pointer" : "default",
                opacity: app.route ? 1 : 0.6,
              }}
            >
              <span
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 15,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background:
                    "linear-gradient(160deg,rgba(56,189,248,0.22),rgba(255,255,255,0.06))",
                  border: "1px solid rgba(255,255,255,0.14)",
                  color: "#BAE6FD",
                }}
              >
                <NavIcon
                  name={app.icon as Parameters<typeof NavIcon>[0]["name"]}
                  size={18}
                  color="#BAE6FD"
                />
              </span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: "rgba(226,241,255,0.78)",
                  textAlign: "center",
                  lineHeight: 1.2,
                }}
              >
                {app.label}
              </span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            style={{
              border: "none",
              background: "transparent",
              padding: 0,
              width: 58,
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              cursor: "pointer",
            }}
          >
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: 15,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(255,255,255,0.06)",
                border: "1px dashed rgba(255,255,255,0.24)",
                color: "#BAE6FD",
              }}
            >
              <NavIcon name="more" size={18} color="#BAE6FD" />
            </span>
            <span
              style={{
                fontSize: 10,
                fontWeight: 600,
                color: "rgba(226,241,255,0.78)",
              }}
            >
              More
            </span>
          </button>
        </div>
      </div>

      {moreOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setMoreOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            background: "rgba(3,10,24,0.6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 420,
              maxHeight: "80vh",
              overflowY: "auto",
              borderRadius: 24,
              padding: 18,
              background: "#0E1F3A",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#E2F1FF",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 4,
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 800 }}>Quick actions</div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setMoreOpen(false)}
                style={{
                  border: "none",
                  background: "rgba(255,255,255,0.08)",
                  color: "#E2F1FF",
                  width: 30,
                  height: 30,
                  borderRadius: 10,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <NavIcon name="close" size={15} color="#E2F1FF" />
              </button>
            </div>
            <p style={{ margin: "0 0 12px", fontSize: 12, color: "rgba(226,241,255,0.6)" }}>
              Pin the shortcuts you use most.
            </p>

            <div style={{ display: "grid", gap: 8 }}>
              {ALL_APPS.map((app) => {
                const active = visibleIds.includes(app.id);
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => (active ? removeApp(app.id) : addApp(app.id))}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 12px",
                      borderRadius: 14,
                      border: "1px solid rgba(255,255,255,0.1)",
                      background: active
                        ? "rgba(56,189,248,0.16)"
                        : "rgba(255,255,255,0.04)",
                      color: "#E2F1FF",
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <NavIcon
                      name={app.icon as Parameters<typeof NavIcon>[0]["name"]}
                      size={17}
                      color="#BAE6FD"
                    />
                    <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>
                      {app.label}
                    </span>
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 6,
                        border: `1.5px solid ${active ? "#38BDF8" : "rgba(226,241,255,0.35)"}`,
                        background: active ? "#38BDF8" : "transparent",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#06243F",
                      }}
                    >
                      {active ? <NavIcon name="check" size={11} color="#06243F" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={resetApps}
              style={{
                marginTop: 14,
                width: "100%",
                padding: "11px 12px",
                borderRadius: 14,
                border: "1px solid rgba(255,255,255,0.14)",
                background: "transparent",
                color: "#BAE6FD",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Reset to defaults
            </button>
          </div>
        </div>
      ) : null}

      <CheckInDialog
        visible={checkInOpen}
        onClose={() => setCheckInOpen(false)}
        getToken={getToken}
      />
    </section>
  );
}
