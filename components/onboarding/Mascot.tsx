"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { useInViewport } from "../../hooks/useInViewport";
import { usePrefersReducedMotion } from "../../hooks/usePrefersReducedMotion";
import { pickMascotSrc } from "../../lib/mascot/pickMascotSrc";
import { MASCOT_IMAGES } from "../../lib/mascot/catalog";

export type MascotAction =
  | "waving"
  | "posing"
  | "jumping"
  | "emitting_energy"
  | "celebrating"
  | "loading"
  | "disappointed";

export type MascotMotion = "auto" | "static" | "defer";

const MASCOT_ASSETS: Record<MascotAction, string> = {
  waving: MASCOT_IMAGES.friendlySalute,
  posing: MASCOT_IMAGES.socialPostThumbsUp,
  jumping: MASCOT_IMAGES.celebratingConfetti,
  emitting_energy: MASCOT_IMAGES.determinedFlexingFists,
  celebrating: MASCOT_IMAGES.holdingTrophyOverhead,
  loading: MASCOT_IMAGES.sleepingZzz,
  disappointed: MASCOT_IMAGES.sadHuggingKnees,
};

function resolveMascotAsset(action: MascotAction): string {
  return MASCOT_ASSETS[action];
}

export function mascotPoster(action: MascotAction): string {
  return resolveMascotAsset(action);
}

export function mascotAnimation(action: MascotAction): string {
  return resolveMascotAsset(action);
}

interface MascotProps {
  action: MascotAction;
  alt?: string;
  size?: number;
  motion?: MascotMotion;
  className?: string;
  style?: CSSProperties;
}

interface ConnectionLike {
  saveData?: boolean;
  effectiveType?: string;
}

export default function Mascot({
  action,
  alt = "Yuinx mascot",
  size = 220,
  motion = "auto",
  className,
  style,
}: MascotProps) {
  const reduceMotion = usePrefersReducedMotion();
  const { ref, inView } = useInViewport<HTMLDivElement>({ rootMargin: "180px" });
  const [idle, setIdle] = useState(motion !== "defer");
  const [failed, setFailed] = useState(false);
  const [network, setNetwork] = useState<{
    saveData: boolean;
    effectiveType: string | null;
  }>({ saveData: false, effectiveType: null });

  useEffect(() => {
    if (motion !== "defer") return;
    const windowWithIdle = window as Window & {
      requestIdleCallback?: (
        callback: () => void,
        options?: { timeout: number },
      ) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    if (windowWithIdle.requestIdleCallback) {
      const handle = windowWithIdle.requestIdleCallback(() => setIdle(true), {
        timeout: 1500,
      });
      return () => windowWithIdle.cancelIdleCallback?.(handle);
    }

    const timer = window.setTimeout(() => setIdle(true), 600);
    return () => window.clearTimeout(timer);
  }, [motion]);

  useEffect(() => {
    const connection = (
      navigator as Navigator & { connection?: ConnectionLike }
    ).connection;
    if (!connection) return;
    setNetwork({
      saveData: Boolean(connection.saveData),
      effectiveType: connection.effectiveType ?? null,
    });
  }, []);

  const decision =
    motion === "static"
      ? "poster"
      : pickMascotSrc({
          inView: inView && idle,
          reducedMotion: reduceMotion,
          saveData: network.saveData,
          effectiveType: network.effectiveType,
          animationFailed: failed,
        });

  const src = decision === "animated" ? mascotAnimation(action) : mascotPoster(action);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        width: size,
        maxWidth: "100%",
        aspectRatio: "1 / 1",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={src}
        src={src}
        alt={alt}
        width={size}
        height={size}
        decoding="async"
        loading="lazy"
        onError={() => {
          if (decision === "animated") setFailed(true);
        }}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          background: "#FFFFFF",
          padding: 4,
          borderRadius: "24%",
          display: "block",
        }}
      />
    </div>
  );
}
