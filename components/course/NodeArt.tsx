"use client";

import React, { forwardRef, useId } from "react";
import type {
  ChapterNodeState,
  SavannahNodeKey,
} from "../../lib/course/chapterProgress";

export type IconName = SavannahNodeKey;

interface NodeArtProps {
  name: IconName;
  size?: number;
  state?: ChapterNodeState;
  isFinalBoss?: boolean;
  className?: string;
}

const PALETTES: Record<
  SavannahNodeKey,
  { label: string; top: string; mid: string; deep: string; glow: string }
> = {
  acacia_trailhead: {
    label: "Acacia Trailhead",
    top: "#A3E635",
    mid: "#4D7C0F",
    deep: "#365314",
    glow: "#84CC16",
  },
  sunstone_oasis: {
    label: "Sunstone Oasis",
    top: "#67E8F9",
    mid: "#0891B2",
    deep: "#155E75",
    glow: "#22D3EE",
  },
  baobab_sanctuary: {
    label: "Baobab Sanctuary",
    top: "#86EFAC",
    mid: "#15803D",
    deep: "#14532D",
    glow: "#34D399",
  },
  lions_ridge: {
    label: "Lion's Ridge",
    top: "#FDE047",
    mid: "#EA580C",
    deep: "#9A3412",
    glow: "#F59E0B",
  },
  zambezi_crossing: {
    label: "River Crossing",
    top: "#93C5FD",
    mid: "#2563EB",
    deep: "#1E3A8A",
    glow: "#38BDF8",
  },
  termite_citadel: {
    label: "Termite Citadel",
    top: "#FDBA74",
    mid: "#C2410C",
    deep: "#7C2D12",
    glow: "#FB923C",
  },
  elephant_arch: {
    label: "Tusker Archway",
    top: "#E2E8F0",
    mid: "#64748B",
    deep: "#334155",
    glow: "#94A3B8",
  },
  giraffe_lookout: {
    label: "Canopy Lookout",
    top: "#FDE68A",
    mid: "#D97706",
    deep: "#78350F",
    glow: "#FBBF24",
  },
  rhino_bastion: {
    label: "Rhino Bastion",
    top: "#CBD5E1",
    mid: "#475569",
    deep: "#1E293B",
    glow: "#38BDF8",
  },
  starlight_campfire: {
    label: "Starlight Campfire",
    top: "#FEF08A",
    mid: "#F97316",
    deep: "#9A3412",
    glow: "#FBBF24",
  },
  savanna_boma: {
    label: "Savanna Boma",
    top: "#FCD34D",
    mid: "#B45309",
    deep: "#78350F",
    glow: "#F59E0B",
  },
  kilimanjaro_summit: {
    label: "Crown Summit",
    top: "#BAE6FD",
    mid: "#0284C7",
    deep: "#1E3A8A",
    glow: "#22D3EE",
  },
};

export function savannahLabel(name: SavannahNodeKey): string {
  return PALETTES[name]?.label ?? "Savannah Landmark";
}

export const NodeArt = forwardRef<SVGSVGElement, NodeArtProps>(function NodeArt(
  { name, size = 76, state = "unlocked", isFinalBoss = false, className },
  ref,
) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const palette = PALETTES[name] ?? PALETTES.acacia_trailhead;
  const locked = state === "locked";
  const current = state === "current";
  const passed = state === "passed";

  const stoneTop = locked ? "#475569" : current ? "#FDE68A" : passed ? "#86EFAC" : "#E7D5B8";
  const stoneSide = locked ? "#334155" : current ? "#D97706" : passed ? "#16A34A" : "#A68A64";
  const stoneDeep = locked ? "#1E293B" : current ? "#92400E" : passed ? "#14532D" : "#6B5235";

  const bodyTop = locked ? "#64748B" : palette.top;
  const bodyMid = locked ? "#475569" : palette.mid;
  const bodyDeep = locked ? "#334155" : palette.deep;

  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      className={className}
      aria-hidden="true"
      style={{
        filter: locked
          ? "grayscale(0.55) drop-shadow(0 6px 8px rgba(2,8,20,0.28))"
          : current
            ? `drop-shadow(0 0 14px ${palette.glow}88) drop-shadow(0 8px 14px rgba(2,8,20,0.42))`
            : "drop-shadow(0 8px 12px rgba(2,8,20,0.34))",
        overflow: "visible",
      }}
    >
      <defs>
        <linearGradient id={`${uid}-ped`} x1="16" y1="46" x2="64" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={stoneTop} />
          <stop offset="0.55" stopColor={stoneSide} />
          <stop offset="1" stopColor={stoneDeep} />
        </linearGradient>
        <linearGradient id={`${uid}-art`} x1="22" y1="10" x2="58" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={bodyTop} />
          <stop offset="0.6" stopColor={bodyMid} />
          <stop offset="1" stopColor={bodyDeep} />
        </linearGradient>
        <linearGradient id={`${uid}-sheen`} x1="24" y1="10" x2="46" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={current || isFinalBoss ? palette.glow : "#22C55E"} stopOpacity="0.62" />
          <stop offset="1" stopColor={current || isFinalBoss ? palette.glow : "#22C55E"} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="40" cy="68" rx="28" ry="8.5" fill="#020617" opacity={locked ? 0.25 : 0.36} />

      {/* Active / boss portal aura */}
      {(current || (isFinalBoss && !locked)) && (
        <ellipse cx="40" cy="60" rx="34" ry="11" fill={`url(#${uid}-halo)`} />
      )}

      {/* Isometric 3D Stone Pedestal */}
      <path d="M13 56c0 6.5 12.1 11.8 27 11.8S67 62.5 67 56v6.5c0 6.5-12.1 11.8-27 11.8S13 69 13 62.5V56z" fill={stoneDeep} />
      <ellipse cx="40" cy="56" rx="27" ry="11.5" fill={`url(#${uid}-ped)`} />
      <ellipse
        cx="40"
        cy="54.8"
        rx="22"
        ry="8.8"
        fill={locked ? "#1E293B" : current ? "#FEF3C7" : passed ? "#DCFCE7" : "#F5E6CC"}
        opacity={locked ? 0.5 : 0.88}
      />
      <ellipse
        cx="40"
        cy="54.8"
        rx="18.5"
        ry="7"
        fill={locked ? "#334155" : current ? "#F59E0B" : passed ? "#22C55E" : "#C9A87C"}
        opacity="0.55"
      />

      {/* Landmark artwork */}
      {name === "acacia_trailhead" && (
        <g>
          {/* Trunk */}
          <path d="M37 54c1-11 0-18-3-24h10c-2 6-2 13-1 24h-6z" fill={locked ? "#475569" : "#78350F"} />
          <path d="M35 35l-9-6 2-3 9 5M43 34l9-5 2 3-10 5" stroke={locked ? "#475569" : "#78350F"} strokeWidth="3" strokeLinecap="round" />
          {/* Layered flat-top canopy */}
          <ellipse cx="40" cy="24" rx="22" ry="7.5" fill={bodyDeep} />
          <ellipse cx="39" cy="21" rx="20" ry="7" fill={`url(#${uid}-art)`} />
          <ellipse cx="34" cy="18.5" rx="11" ry="3.6" fill={`url(#${uid}-sheen)`} />
          {/* Blossom dots */}
          <circle cx="27" cy="21" r="1.7" fill="#FEF08A" opacity={locked ? 0.3 : 0.9} />
          <circle cx="51" cy="20" r="1.5" fill="#FEF08A" opacity={locked ? 0.3 : 0.9} />
        </g>
      )}

      {name === "sunstone_oasis" && (
        <g>
          {/* Sandstone rim */}
          <path d="M22 46c0 5 8.1 9 18 9s18-4 18-9v6c0 5-8.1 9-18 9s-18-4-18-9v-6z" fill={locked ? "#334155" : "#92400E"} />
          <ellipse cx="40" cy="46" rx="18" ry="8.5" fill={locked ? "#64748B" : "#F59E0B"} />
          <ellipse cx="40" cy="46" rx="13.5" ry="6" fill={`url(#${uid}-art)`} />
          {/* Glowing water fountain crystal */}
          <path d="M40 20l9 14-9 8-9-8 9-14z" fill={`url(#${uid}-art)`} />
          <path d="M40 20l-9 14 9 8V20z" fill={`url(#${uid}-sheen)`} />
          <circle cx="33" cy="24" r="1.8" fill="#E0F2FE" opacity={locked ? 0.25 : 0.9} />
        </g>
      )}

      {name === "baobab_sanctuary" && (
        <g>
          {/* Wide bottle trunk */}
          <path d="M31 54c2-8 3-17 2-26h14c-1 9 0 18 2 26H31z" fill={locked ? "#475569" : "#92400E"} />
          <path d="M36 54c0-5 2-8 4-8s4 3 4 8h-8z" fill={locked ? "#1E293B" : "#451A03"} />
          {/* Tri-canopy crown */}
          <circle cx="27" cy="26" r="9.5" fill={bodyDeep} />
          <circle cx="53" cy="26" r="9.5" fill={bodyMid} />
          <circle cx="40" cy="20" r="12.5" fill={`url(#${uid}-art)`} />
          <ellipse cx="36" cy="15.5" rx="6.5" ry="3.2" fill={`url(#${uid}-sheen)`} />
        </g>
      )}

      {name === "lions_ridge" && (
        <g>
          {/* Ochre cliff base */}
          <path d="M21 53l6-17h26l6 17H21z" fill={locked ? "#475569" : "#9A3412"} />
          <path d="M27 36l5-10h16l5 10H27z" fill={locked ? "#64748B" : "#D97706"} />
          {/* Golden Lion Crest */}
          <circle cx="40" cy="24" r="10.5" fill={`url(#${uid}-art)`} />
          <circle cx="40" cy="24" r="6.5" fill={locked ? "#94A3B8" : "#FEF08A"} />
          <circle cx="37.8" cy="23" r="1.1" fill="#451A03" />
          <circle cx="42.2" cy="23" r="1.1" fill="#451A03" />
          <path d="M38.5 26.2l1.5 1.3 1.5-1.3" stroke="#78350F" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      )}

      {name === "zambezi_crossing" && (
        <g>
          {/* River stream */}
          <path d="M18 51c8-5 14 2 22-2s14-5 22 1l-3 6c-8-4-14 2-22 1s-14-4-19-1v-5z" fill={`url(#${uid}-art)`} />
          {/* Timber bridge */}
          <path d="M22 44c6-7 30-7 36 0v5c-6-6-30-6-36 0v-5z" fill={locked ? "#475569" : "#92400E"} />
          <path d="M24 38v10M40 35v10M56 38v10" stroke={locked ? "#64748B" : "#F59E0B"} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M24 39c6-5 26-5 32 0" stroke={locked ? "#94A3B8" : "#FDE68A"} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {name === "termite_citadel" && (
        <g>
          {/* Multi-spire clay fortress */}
          <path d="M24 54l4-24 6 24H24z" fill={bodyDeep} />
          <path d="M46 54l6-22 4 22H46z" fill={bodyDeep} />
          <path d="M30 55l7-39h6l7 39H30z" fill={`url(#${uid}-art)`} />
          <path d="M37 16h3l-2 39h-5l4-39z" fill={`url(#${uid}-sheen)`} />
          {/* Glowing gate */}
          <path d="M36.5 55v-7a3.5 3.5 0 0 1 7 0v7h-7z" fill={locked ? "#1E293B" : "#FEF08A"} />
        </g>
      )}

      {name === "elephant_arch" && (
        <g>
          {/* Stone pillars */}
          <rect x="25" y="29" width="8" height="25" rx="2.5" fill={bodyMid} />
          <rect x="47" y="29" width="8" height="25" rx="2.5" fill={bodyDeep} />
          <rect x="23" y="23" width="34" height="8" rx="3" fill={`url(#${uid}-art)`} />
          {/* Twin curved ivory tusks */}
          <path d="M25 46c-5-2-7-8-4-14 1 6 3 9 6 11z" fill={locked ? "#94A3B8" : "#FEFCE8"} />
          <path d="M55 46c5-2 7-8 4-14-1 6-3 9-6 11z" fill={locked ? "#94A3B8" : "#FEFCE8"} />
          <path d="M27 25h22v2.5H27z" fill={`url(#${uid}-sheen)`} />
        </g>
      )}

      {name === "giraffe_lookout" && (
        <g>
          {/* Tower legs */}
          <path d="M32 54l4-23h8l4 23M33 43h14" stroke={locked ? "#475569" : "#92400E"} strokeWidth="3.2" strokeLinecap="round" />
          {/* Platform & spotted lookout roof */}
          <rect x="27" y="29" width="26" height="5" rx="2" fill={locked ? "#64748B" : "#B45309"} />
          <path d="M25 29l15-13 15 13H25z" fill={`url(#${uid}-art)`} />
          <circle cx="38" cy="23" r="1.8" fill="#78350F" opacity={locked ? 0.3 : 0.7} />
          <circle cx="43" cy="25" r="1.5" fill="#78350F" opacity={locked ? 0.3 : 0.7} />
          <path d="M40 16l-11 13h7l4-13z" fill={`url(#${uid}-sheen)`} />
        </g>
      )}

      {name === "rhino_bastion" && (
        <g>
          {/* Armored hexagon shield */}
          <path d="M40 16l15 7v14c0 9-6.4 15-15 18-8.6-3-15-9-15-18V23l15-7z" fill={`url(#${uid}-art)`} />
          <path d="M40 16l-15 7v14c0 9 6.4 15 15 18V16z" fill={`url(#${uid}-sheen)`} />
          {/* Horn emblem */}
          <path d="M35 42c3-7 6-13 10-16-1 6-1 11 1 16H35z" fill={locked ? "#CBD5E1" : "#F8FAFC"} />
        </g>
      )}

      {name === "starlight_campfire" && (
        <g>
          {/* Crossed logs */}
          <rect x="24" y="47" width="32" height="5.5" rx="2.5" transform="rotate(-10 40 50)" fill={locked ? "#475569" : "#78350F"} />
          <rect x="24" y="47" width="32" height="5.5" rx="2.5" transform="rotate(10 40 50)" fill={locked ? "#334155" : "#92400E"} />
          {/* Flame */}
          <path d="M40 16c2 6-5 10-7 15-2 5 0 12 7 15 7-3 9-10 7-15-2-5-5-9-7-15z" fill={`url(#${uid}-art)`} />
          <path d="M40 27c1 3-3 5-3.5 8.5-.5 3 1 5.5 3.5 7.5 2.5-2 4-4.5 3.5-7.5-.5-3.5-2.5-5.5-3.5-8.5z" fill="#FEF9C3" />
          {/* Sparks */}
          <circle cx="29" cy="24" r="1.6" fill="#FDE047" opacity={locked ? 0.2 : 0.9} />
          <circle cx="51" cy="21" r="1.4" fill="#FDE047" opacity={locked ? 0.2 : 0.9} />
        </g>
      )}

      {name === "savanna_boma" && (
        <g>
          {/* Cylindrical mud wall */}
          <rect x="25" y="34" width="30" height="20" rx="3" fill={locked ? "#475569" : "#D97706"} />
          <path d="M35 54V42a5 5 0 0 1 10 0v12H35z" fill={locked ? "#1E293B" : "#451A03"} />
          {/* Thatched conical roof */}
          <path d="M20 36L40 16l20 20H20z" fill={`url(#${uid}-art)`} />
          <path d="M40 16L20 36h13l7-20z" fill={`url(#${uid}-sheen)`} />
          <path d="M25 38h30" stroke={locked ? "#94A3B8" : "#FEF3C7"} strokeWidth="2" strokeDasharray="3 3" />
        </g>
      )}

      {name === "kilimanjaro_summit" && (
        <g>
          {/* Volcanic mountain base */}
          <path d="M18 54L35 19h10l17 35H18z" fill={`url(#${uid}-art)`} />
          <path d="M35 19L18 54h16l5-35h-4z" fill={`url(#${uid}-sheen)`} />
          {/* Snow cap */}
          <path d="M35 19h10l5 10-5-2-4 4-4-4-5 2 3-10z" fill={locked ? "#CBD5E1" : "#F8FAFC"} />
          {/* Floating summit star */}
          <path d="M40 7l2 4.3 4.7.7-3.4 3.3.8 4.7-4.1-2.2-4.1 2.2.8-4.7-3.4-3.3 4.7-.7L40 7z" fill={locked ? "#94A3B8" : "#FACC15"} />
        </g>
      )}
    </svg>
  );
});

export function Chest3D({ size = 20 }: { size?: number }) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-wood`} x1="4" y1="6" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FBBF24" />
          <stop offset="1" stopColor="#B45309" />
        </linearGradient>
      </defs>
      <rect x="3" y="8" width="18" height="12" rx="3" fill={`url(#${uid}-wood)`} />
      <path d="M3 10a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2H3v-2z" fill="#FDE68A" />
      <rect x="3" y="11" width="18" height="2.2" fill="#78350F" />
      <rect x="10.2" y="10" width="3.6" height="5" rx="1" fill="#FEF08A" stroke="#78350F" strokeWidth="0.9" />
    </svg>
  );
}

export function Padlock3D({ size = 20 }: { size?: number }) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-lock`} x1="6" y1="10" x2="18" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#CBD5E1" />
          <stop offset="1" stopColor="#475569" />
        </linearGradient>
      </defs>
      <path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="#94A3B8" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="5" y="10" width="14" height="11" rx="3" fill={`url(#${uid}-lock)`} />
      <circle cx="12" cy="15" r="1.6" fill="#0F172A" />
      <path d="M12 16.5v2" stroke="#0F172A" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function StarCluster3D({ stars = 3, size = 18 }: { stars?: 0 | 1 | 2 | 3; size?: number }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 2 }} aria-label={`${stars} of 3 stars`}>
      {[1, 2, 3].map((slot) => {
        const filled = slot <= stars;
        const centerScale = slot === 2 ? 1.15 : 0.95;
        const px = Math.round(size * centerScale);
        return (
          <svg
            key={slot}
            width={px}
            height={px}
            viewBox="0 0 24 24"
            fill="none"
            style={{
              transform: slot === 2 ? "translateY(-2px)" : undefined,
              filter: filled ? "drop-shadow(0 2px 4px rgba(245,158,11,0.5))" : undefined,
            }}
            aria-hidden="true"
          >
            <path
              d="M12 2.5l2.8 5.7 6.3.9-4.5 4.4 1.1 6.2L12 16.8l-5.7 2.9 1.1-6.2-4.5-4.4 6.3-.9L12 2.5z"
              fill={filled ? "#FACC15" : "#334155"}
              stroke={filled ? "#FEF08A" : "#475569"}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        );
      })}
    </div>
  );
}

export function ArrowBeacon3D({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 3px 6px rgba(245,158,11,0.55))" }}
    >
      <path
        d="M12 21l-7.5-7.5h4.5V4h6v9.5h4.5L12 21z"
        fill="#FACC15"
        stroke="#FEF08A"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
