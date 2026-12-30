"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getCheckInRewardPreview } from "@/lib/core";
import NavIcon from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { useCheckInStore } from "../../store/checkInStore";
import { MISSION_DEFS, useMissionStore } from "../../store/missionStore";
import { useUserStore } from "../../store/userStore";
import { isDemoModeActive } from "../../lib/demo/demoMode";

interface CheckInDialogProps {
  visible: boolean;
  onClose: () => void;
  getToken: () => Promise<string | null>;
}

export default function CheckInDialog({
  visible,
  onClose,
  getToken,
}: CheckInDialogProps) {
  const theme = useThemeColors();
  const profile = useUserStore((s) => s.profile);
  const lastCheckInDate = useCheckInStore((s) => s.lastCheckInDate);
  const currentStreak = useCheckInStore((s) => s.currentStreak);
  const longestStreak = useCheckInStore((s) => s.longestStreak);
  const checkIn = useCheckInStore((s) => s.checkIn);

  const [checkingIn, setCheckingIn] = useState(false);
  const [justCheckedIn, setJustCheckedIn] = useState(false);
  const [reward, setReward] = useState({ xp: 0, coins: 0 });
  const closeRef = useRef<HTMLButtonElement | null>(null);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const alreadyCheckedIn = lastCheckInDate === today;
  const nextReward = getCheckInRewardPreview(currentStreak);

  useEffect(() => {
    if (!visible) return;
    setJustCheckedIn(false);
    setReward({ xp: 0, coins: 0 });
    closeRef.current?.focus();
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, onClose]);

  const handleCheckIn = useCallback(async () => {
    if (!profile || checkingIn) return;
    setCheckingIn(true);
    try {
      if (isDemoModeActive()) {
        const nextStreak = Math.max(1, (currentStreak || profile.currentStreak || 0) + 1);
        useCheckInStore.setState({
          lastCheckInDate: today,
          currentStreak: nextStreak,
          longestStreak: Math.max(longestStreak || 0, nextStreak),
        });
        setJustCheckedIn(true);
        setReward({ xp: nextReward.xp, coins: nextReward.coins });
        return;
      }

      const result = await checkIn(profile.uid, getToken);
      if (result.success) {
        setJustCheckedIn(true);
        setReward({ xp: result.xpReward, coins: result.coinReward });
        const mission = MISSION_DEFS.find((item) => item.key === "checkin");
        if (mission) {
          await useMissionStore
            .getState()
            .markCompleted(mission, { grant: false, silent: true })
            .catch(() => {});
        }
      }
    } finally {
      setCheckingIn(false);
    }
  }, [profile, checkingIn, currentStreak, longestStreak, today, nextReward, checkIn, getToken]);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      const dateStr = date.toISOString().slice(0, 10);
      return {
        date: dateStr,
        label: date.toLocaleDateString("en-US", { weekday: "narrow" }),
        checked: dateStr === lastCheckInDate,
      };
    });
  }, [lastCheckInDate]);

  if (!visible) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 110,
        background: "rgba(6,14,28,0.55)",
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkin-dialog-title"
        onClick={(event) => event.stopPropagation()}
        className="dialog-pop"
        style={{
          position: "relative",
          width: "85%",
          maxWidth: 340,
          borderRadius: 28,
          background: theme.surface,
          boxShadow: "0 24px 60px rgba(0,0,0,0.4)",
          padding: 24,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close check-in"
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            width: 30,
            height: 30,
            borderRadius: 10,
            border: `1px solid ${theme.border}`,
            background: theme.surfaceAlt,
            color: theme.text,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <NavIcon name="close" size={15} />
        </button>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={
            justCheckedIn || alreadyCheckedIn
              ? "/mascot/mascot-celebrating.jpg"
              : "/mascot/mascot-waving.jpg"
          }
          alt=""
          width={68}
          height={68}
          style={{ objectFit: "cover", borderRadius: 16, marginBottom: 2 }}
        />
        <div
          id="checkin-dialog-title"
          style={{ fontSize: 20, fontWeight: 800, color: theme.text }}
        >
          Daily Check-In
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            gap: 8,
            marginTop: 12,
            marginBottom: 4,
          }}
        >
          <span
            style={{
              fontSize: 48,
              fontWeight: 900,
              lineHeight: 1,
              color: theme.primary,
            }}
          >
            {currentStreak || 0}
          </span>
          <span
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: theme.textSecondary,
            }}
          >
            day streak
          </span>
        </div>

        {longestStreak > 0 ? (
          <div
            style={{
              fontSize: 13,
              fontWeight: 500,
              color: theme.textMuted,
              marginBottom: 16,
            }}
          >
            Best: {longestStreak} days
          </div>
        ) : (
          <div style={{ height: 16 }} />
        )}

        {justCheckedIn ? (
          <div
            style={{
              alignSelf: "stretch",
              display: "flex",
              alignItems: "center",
              gap: 8,
              borderRadius: 12,
              border: `1px solid ${theme.success}`,
              background: `${theme.success}20`,
              padding: "10px 16px",
              marginBottom: 12,
            }}
          >
            <NavIcon name="check-circle" size={20} color={theme.success} />
            <span
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: theme.success,
              }}
            >
              +{reward.xp} XP &amp; +{reward.coins} Coins
            </span>
          </div>
        ) : alreadyCheckedIn ? (
          <>
            <div
              style={{
                alignSelf: "stretch",
                display: "flex",
                alignItems: "center",
                gap: 8,
                borderRadius: 12,
                border: `1px solid ${theme.primary}`,
                background: `${theme.primary}15`,
                padding: "10px 16px",
                marginBottom: 12,
              }}
            >
              <NavIcon name="check" size={18} color={theme.primary} />
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: theme.primary,
                }}
              >
                Checked in today
              </span>
            </div>
            <div
              style={{
                alignSelf: "stretch",
                textAlign: "center",
                fontSize: 12,
                fontWeight: 500,
                color: theme.textMuted,
                marginBottom: 12,
              }}
            >
              Check in tomorrow for +{nextReward.xp} XP &amp; +{nextReward.coins}{" "}
              Coins
            </div>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleCheckIn}
              disabled={checkingIn}
              style={{
                alignSelf: "stretch",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                border: "none",
                borderRadius: 16,
                padding: "14px 32px",
                marginBottom: 12,
                background: theme.primary,
                color: "#FFFFFF",
                fontSize: 17,
                fontWeight: 800,
                cursor: checkingIn ? "default" : "pointer",
                opacity: checkingIn ? 0.6 : 1,
              }}
            >
              <NavIcon name="fire" size={20} color="#FFFFFF" />
              {checkingIn ? "Checking in..." : "Check In"}
            </button>

            <div
              style={{
                alignSelf: "stretch",
                borderRadius: 12,
                padding: 12,
                marginBottom: 16,
                background: theme.surfaceAlt,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: 0.5,
                  textTransform: "uppercase",
                  color: theme.textMuted,
                }}
              >
                Tomorrow&apos;s reward
              </span>
              <div style={{ display: "flex", gap: 20 }}>
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 14,
                    fontWeight: 700,
                    color: theme.text,
                  }}
                >
                  <NavIcon name="star" size={16} color={theme.warning} />
                  +{nextReward.xp} XP
                </span>
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 14,
                    fontWeight: 700,
                    color: theme.text,
                  }}
                >
                  <NavIcon name="circle" size={16} color={theme.warning} />
                  +{nextReward.coins} Coins
                </span>
              </div>
            </div>
          </>
        )}

        <div style={{ alignSelf: "stretch", marginBottom: 16 }}>
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: 0.5,
              textTransform: "uppercase",
              color: theme.textMuted,
              marginBottom: 8,
            }}
          >
            Last 7 days
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 4,
            }}
          >
            {weekDays.map((day) => (
              <div
                key={day.date}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 4,
                  flex: 1,
                }}
              >
                <span
                  aria-hidden
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    background: day.checked ? theme.primary : theme.border,
                  }}
                />
                <span style={{ fontSize: 9, color: theme.textMuted }}>
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          style={{
            alignSelf: "stretch",
            borderRadius: 12,
            border: `1px solid ${theme.border}`,
            background: "transparent",
            padding: "10px 24px",
            fontSize: 14,
            fontWeight: 600,
            color: theme.textSecondary,
            cursor: "pointer",
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}
