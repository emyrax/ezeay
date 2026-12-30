"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import {
  MISSION_DEFS,
  SPIN_SEGMENTS,
  type SpinOutcome,
} from "@/lib/core";
import { useThemeColors } from "../../hooks/useTheme";
import { useMissionStore } from "../../store/missionStore";
import { useSpinStore } from "../../store/spinStore";
import { useUserStore } from "../../store/userStore";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import { MASCOT_IMAGES } from "../../lib/mascot/catalog";

const SEGMENT_COUNT = SPIN_SEGMENTS.length;
const SEGMENT_ANGLE = 360 / SEGMENT_COUNT;
const SPIN_DURATION = 3000;

const ICON_MAP: Record<string, NavIconName> = {
  "book-open-variant": "book",
  "map-clock": "map",
  "book-refresh": "refresh",
  "sword-cross": "quests",
  "lightning-bolt": "bolt",
  flash: "bolt",
  "circle-multiple": "circle",
  reload: "refresh",
};

const ROUTE_MAP: Record<string, string> = {
  continue_course: "/app",
  course_plan: "/app/tutor/plan",
  review: "/app/quests",
  bounties: "/app/quests",
};

function outcomeLabel(outcome: SpinOutcome): string {
  return outcome.label.replace(/\n/g, " ");
}

export default function SpinWheel() {
  const theme = useThemeColors();
  const router = useRouter();
  const { getToken } = useAuth();

  const visible = useSpinStore((s) => s.wheelVisible);
  const closeWheel = useSpinStore((s) => s.closeWheel);
  const spinsRemaining = useSpinStore((s) => s.spinsRemaining);
  const canSpin = useSpinStore((s) => s.canSpin);

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<SpinOutcome | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const dismiss = useCallback(() => {
    if (spinning) return;
    setResult(null);
    closeWheel();
  }, [spinning, closeWheel]);

  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, dismiss]);

  const wheelBackground = useMemo(
    () =>
      `conic-gradient(${SPIN_SEGMENTS.map(
        (segment, index) =>
          `${segment.color} ${index * SEGMENT_ANGLE}deg ${
            (index + 1) * SEGMENT_ANGLE
          }deg`,
      ).join(", ")})`,
    [],
  );

  if (!visible) return null;

  const handleSpin = () => {
    if (spinning || !canSpin()) return;

    const started = useSpinStore.getState().useSpin();
    if (!started) return;

    const outcome = SPIN_SEGMENTS[Math.floor(Math.random() * SEGMENT_COUNT)];
    const targetIndex = SPIN_SEGMENTS.indexOf(outcome);
    const finalAngle =
      rotation +
      360 * 5 +
      (360 - (targetIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2));

    setResult(null);
    setSpinning(true);
    setRotation(finalAngle);

    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      const spinMission = MISSION_DEFS.find((mission) => mission.key === "spin");
      if (spinMission) {
        await useMissionStore
          .getState()
          .markCompleted(spinMission, { grant: false, silent: true })
          .catch(() => {});
      }

      if (outcome.type === "free_spin") {
        useSpinStore.setState((state) => ({
          spinsRemaining: state.spinsRemaining + 1,
        }));
      } else if (outcome.rewardXp || outcome.rewardCoins) {
        try {
          const token = await getToken();
          if (token) {
            await useUserStore
              .getState()
              .addRewards(outcome.rewardXp ?? 0, outcome.rewardCoins ?? 0, token);
          }
        } catch {
          // reward failures stay silent; the wheel still shows the outcome
        }
      }

      setSpinning(false);
      setResult(outcome);
    }, SPIN_DURATION);
  };

  const actionHref = result?.navigateTo
    ? ROUTE_MAP[result.navigateTo]
    : undefined;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 120,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        background: "rgba(6, 14, 28, 0.72)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
      }}
      onClick={dismiss}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Spin the wheel"
        onClick={(event) => event.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 380,
          borderRadius: 28,
          border: `1px solid ${theme.border}`,
          background: theme.surface,
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.45)",
          padding: 24,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: theme.text }}>
              Spin to win
            </div>
            <div style={{ fontSize: 12, color: theme.textMuted, marginTop: 2 }}>
              {spinsRemaining} spin{spinsRemaining === 1 ? "" : "s"} left today
            </div>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close spin wheel"
            disabled={spinning}
            style={{
              width: 34,
              height: 34,
              borderRadius: 12,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              color: theme.text,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: spinning ? "not-allowed" : "pointer",
              opacity: spinning ? 0.5 : 1,
            }}
          >
            <NavIcon name="close" size={18} />
          </button>
        </div>

        <div
          style={{
            position: "relative",
            width: 264,
            height: 264,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            aria-hidden
            style={{
              position: "absolute",
              top: -6,
              left: "50%",
              transform: "translateX(-50%)",
              width: 0,
              height: 0,
              borderLeft: "10px solid transparent",
              borderRight: "10px solid transparent",
              borderTop: "18px solid #38BDF8",
              filter: "drop-shadow(0 2px 6px rgba(56, 189, 248, 0.6))",
              zIndex: 2,
            }}
          />
          <div
            role="img"
            aria-label="Prize wheel"
            style={{
              width: 248,
              height: 248,
              borderRadius: "50%",
              background: wheelBackground,
              border: "6px solid rgba(255, 255, 255, 0.14)",
              boxShadow: "inset 0 0 0 8px rgba(9, 21, 44, 0.55)",
              transform: `rotate(${rotation}deg)`,
              transition: `transform ${SPIN_DURATION}ms cubic-bezier(0.16, 1, 0.3, 1)`,
            }}
          />
          <button
            type="button"
            onClick={handleSpin}
            disabled={spinning || !canSpin()}
            style={{
              position: "absolute",
              width: 84,
              height: 84,
              borderRadius: "50%",
              border: "3px solid rgba(255, 255, 255, 0.35)",
              background: "linear-gradient(135deg, #38BDF8, #2563EB)",
              color: "#FFFFFF",
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: 0.5,
              cursor: spinning || !canSpin() ? "not-allowed" : "pointer",
              opacity: spinning || !canSpin() ? 0.65 : 1,
              boxShadow: "0 8px 22px rgba(37, 99, 235, 0.5)",
            }}
          >
            {spinning ? "..." : "SPIN"}
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: 6,
            width: "100%",
          }}
        >
          {SPIN_SEGMENTS.map((segment) => (
            <div
              key={segment.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 11,
                color: theme.textSecondary,
                minWidth: 0,
              }}
            >
              <span
                aria-hidden
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 4,
                  background: segment.color,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {outcomeLabel(segment)}
              </span>
            </div>
          ))}
        </div>

        {result ? (
          <div
            style={{
              width: "100%",
              borderRadius: 18,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              padding: 14,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            {result.type === "reward" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={MASCOT_IMAGES.spinningGoldCoin}
                alt="Reward earned"
                width={46}
                height={46}
                style={{
                  width: 46,
                  height: 46,
                  objectFit: "contain",
                  borderRadius: 14,
                  background: "#FFFFFF",
                  flexShrink: 0,
                }}
              />
            ) : (
              <span
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 14,
                  background: result.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <NavIcon
                  name={ICON_MAP[result.icon] ?? "star"}
                  size={20}
                  color="#FFFFFF"
                />
              </span>
            )}
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: theme.text }}>
                {outcomeLabel(result)}
              </div>
              <div style={{ fontSize: 11, color: theme.textMuted }}>
                {result.type === "reward"
                  ? "Reward added to your camp"
                  : result.type === "free_spin"
                    ? "Spin again on us"
                    : "Ready when you are"}
              </div>
            </div>
            {actionHref ? (
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  closeWheel();
                  router.push(actionHref);
                }}
                style={{
                  border: "none",
                  borderRadius: 12,
                  padding: "8px 12px",
                  background: "linear-gradient(135deg, #38BDF8, #2563EB)",
                  color: "#FFFFFF",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                Go
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
