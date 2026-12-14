"use client";

import type { CSSProperties } from "react";

export function Svg3DDefs() {
  return (
    <svg
      width={0}
      height={0}
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden", pointerEvents: "none" }}
    >
      <defs>
        <linearGradient id="grad-3d-teal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4EE3C1" />
          <stop offset="55%" stopColor="#1CA39E" />
          <stop offset="100%" stopColor="#0B565B" />
        </linearGradient>

        <radialGradient id="grad-3d-dark-orb" cx="30%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#2C5E66" />
          <stop offset="70%" stopColor="#082A30" />
          <stop offset="100%" stopColor="#04181C" />
        </radialGradient>

        <radialGradient id="grad-3d-pink-disc" cx="28%" cy="22%" r="78%">
          <stop offset="0%" stopColor="#FFA8F6" />
          <stop offset="55%" stopColor="#D6459E" />
          <stop offset="100%" stopColor="#7A165D" />
        </radialGradient>

        <radialGradient id="grad-3d-purple-disc" cx="28%" cy="22%" r="78%">
          <stop offset="0%" stopColor="#C99BFF" />
          <stop offset="55%" stopColor="#7B2CBF" />
          <stop offset="100%" stopColor="#3A0CA3" />
        </radialGradient>

        <linearGradient id="grad-3d-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF099" />
          <stop offset="100%" stopColor="#F59F00" />
        </linearGradient>

        <linearGradient id="grad-glass-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.75)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
        </linearGradient>

        <linearGradient id="grad-3d-ice" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E6F4F3" />
          <stop offset="100%" stopColor="#BDD4D2" />
        </linearGradient>

        <linearGradient id="grad-3d-mint-soft" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#D5F5F1" />
          <stop offset="100%" stopColor="#8FDCD4" />
        </linearGradient>

        <filter id="shadow-3d-soft" x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#04181C" floodOpacity="0.25" />
        </filter>
      </defs>
    </svg>
  );
}

export type Nav3DIconVariant =
  | "grid-toggle"
  | "home"
  | "quest-target"
  | "courses"
  | "ai-chat"
  | "community"
  | "achievements"
  | "notifications"
  | "settings"
  | "logout";

export function Nav3DIcon({
  variant,
  active = false,
  size = 22,
}: {
  variant: Nav3DIconVariant;
  active?: boolean;
  size?: number;
}) {
  if (variant === "grid-toggle") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        style={{ filter: "drop-shadow(0 4px 8px rgba(4, 24, 28, 0.38))" }}
      >
        <rect x="2" y="2" width="32" height="32" rx="10" fill="url(#grad-3d-ice)" />
        <rect
          x="2.6"
          y="2.6"
          width="30.8"
          height="30.8"
          rx="9.4"
          stroke="url(#grad-glass-rim)"
          strokeWidth="1.2"
        />
        <rect x="9.5" y="9.5" width="7" height="7" rx="2.1" fill="url(#grad-3d-dark-orb)" />
        <rect x="19.5" y="9.5" width="7" height="7" rx="2.1" fill="url(#grad-3d-dark-orb)" />
        <rect x="9.5" y="19.5" width="7" height="7" rx="2.1" fill="url(#grad-3d-dark-orb)" />
        <rect x="19.5" y="19.5" width="7" height="7" rx="2.1" fill="url(#grad-3d-teal)" />
        <path d="M11 11.2h4" stroke="rgba(255,255,255,0.45)" strokeWidth="1" strokeLinecap="round" />
      </svg>
    );
  }

  const strokeTone = active ? "#FFFFFF" : "#A7C4C7";
  const plateFill = active ? "rgba(28, 163, 158, 0.28)" : "rgba(255, 255, 255, 0.06)";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#shadow-3d-soft)" }}
    >
      {variant === "home" ? (
        <>
          <path
            d="M4 10.6 12 4l8 6.6v8.2a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 18.8v-8.2Z"
            fill={plateFill}
            stroke={strokeTone}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect x="9.6" y="13.2" width="4.8" height="7.4" rx="1.4" fill="url(#grad-3d-teal)" />
          <path d="M6.4 9.5 12 4.9l5.6 4.6" stroke="url(#grad-glass-rim)" strokeWidth="1.1" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "quest-target" ? (
        <>
          <circle cx="12" cy="12" r="8.6" fill={plateFill} stroke={strokeTone} strokeWidth="1.4" />
          <circle cx="12" cy="12" r="5.2" stroke={strokeTone} strokeWidth="1.3" opacity="0.85" />
          <circle cx="12" cy="12" r="2.3" fill="url(#grad-3d-teal)" />
          <path d="M6.8 6.4a8.2 8.2 0 0 1 5.2-2.2" stroke="url(#grad-glass-rim)" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "courses" ? (
        <>
          <path
            d="M3.5 7.4c0-1 .8-1.8 1.8-1.8h4.9c1 0 1.8.8 1.8 1.8v11.5c-.8-.7-1.8-1-2.9-1H5.3c-1 0-1.8-.8-1.8-1.8V7.4Z"
            fill={plateFill}
            stroke={strokeTone}
            strokeWidth="1.4"
          />
          <path
            d="M20.5 7.4c0-1-.8-1.8-1.8-1.8h-4.9c-1 0-1.8.8-1.8 1.8v11.5c.8-.7 1.8-1 2.9-1h3.8c1 0 1.8-.8 1.8-1.8V7.4Z"
            fill={plateFill}
            stroke={strokeTone}
            strokeWidth="1.4"
          />
          <circle cx="12" cy="4.4" r="2.1" fill="url(#grad-3d-teal)" />
          <path d="M5.5 6.8h3.6" stroke="url(#grad-glass-rim)" strokeWidth="1" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "ai-chat" ? (
        <>
          <path
            d="M4.5 6.4A2.6 2.6 0 0 1 7.1 3.8h9.8a2.6 2.6 0 0 1 2.6 2.6v7.4a2.6 2.6 0 0 1-2.6 2.6H11l-4 3.2v-3.2A2.6 2.6 0 0 1 4.5 13.8V6.4Z"
            fill={plateFill}
            stroke={strokeTone}
            strokeWidth="1.45"
          />
          <circle cx="9.4" cy="10.1" r="1.3" fill="url(#grad-3d-teal)" />
          <circle cx="14.6" cy="10.1" r="1.3" fill="#FFFFFF" opacity="0.85" />
          <path d="M7.4 5h9.2" stroke="url(#grad-glass-rim)" strokeWidth="1" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "community" ? (
        <>
          <circle cx="15.2" cy="8.5" r="2.7" fill={plateFill} stroke={strokeTone} strokeWidth="1.35" />
          <path d="M12.6 18.2c.5-2.4 2.2-4 4.5-4s4 1.6 4.3 4" stroke={strokeTone} strokeWidth="1.35" strokeLinecap="round" />
          <circle cx="9" cy="8.2" r="3.1" fill={plateFill} stroke={strokeTone} strokeWidth="1.45" />
          <path d="M3.6 18.8c.4-2.9 2.6-4.8 5.4-4.8s5 1.9 5.4 4.8H3.6Z" fill="url(#grad-3d-teal)" fillOpacity="0.45" stroke={strokeTone} strokeWidth="1.4" />
        </>
      ) : null}

      {variant === "achievements" ? (
        <>
          <circle cx="12" cy="9.2" r="5.4" fill={plateFill} stroke={strokeTone} strokeWidth="1.45" />
          <circle cx="12" cy="9.2" r="2.6" fill="url(#grad-3d-gold)" />
          <path d="m9.2 14-1 6.4 3.8-1.8 3.8 1.8-1-6.4" stroke={strokeTone} strokeWidth="1.4" strokeLinejoin="round" />
          <path d="M8.6 6a4.4 4.4 0 0 1 4.8-1" stroke="url(#grad-glass-rim)" strokeWidth="1" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "notifications" ? (
        <>
          <path
            d="M6.4 10.6a5.6 5.6 0 1 1 11.2 0c0 3.7 1.5 4.8 2 5.7H4.4c.5-.9 2-2 2-5.7Z"
            fill={plateFill}
            stroke={strokeTone}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path d="M10 17.8a2 2 0 0 0 4 0" stroke={strokeTone} strokeWidth="1.45" strokeLinecap="round" />
          <circle cx="17.5" cy="6.6" r="2.6" fill="#EF4444" stroke="#082A30" strokeWidth="1.1" />
        </>
      ) : null}

      {variant === "settings" ? (
        <>
          <path
            d="M12 3.3 19.2 7.4v9.2L12 20.7l-7.2-4.1V7.4L12 3.3Z"
            fill={plateFill}
            stroke={strokeTone}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3" fill="url(#grad-3d-teal)" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.1" />
        </>
      ) : null}

      {variant === "logout" ? (
        <>
          <path d="M10.5 4.2H6.3a2 2 0 0 0-2 2v11.6a2 2 0 0 0 2 2h4.2" stroke={strokeTone} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M11 12h8.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
          <path d="m16.4 8.6 3.5 3.4-3.5 3.4" stroke="url(#grad-3d-teal)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
    </svg>
  );
}

export function HeroDark3DBadge({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, filter: "url(#shadow-3d-soft)" }}
    >
      <circle cx="22" cy="22" r="20" fill="url(#grad-3d-dark-orb)" />
      <circle cx="22" cy="22" r="19.3" stroke="url(#grad-glass-rim)" strokeWidth="1.2" />
      <rect x="14.5" y="13" width="15" height="18" rx="3.2" fill="rgba(255,255,255,0.12)" stroke="#E6FFFA" strokeWidth="1.5" />
      <rect x="18.2" y="10.8" width="7.6" height="3.6" rx="1.6" fill="url(#grad-3d-teal)" />
      <path d="M18 19.5h8M18 23.5h8M18 27.5h5" stroke="#99F6E4" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Plus3DActionTile({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 38 38"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, filter: "url(#shadow-3d-soft)" }}
    >
      <rect x="2" y="2" width="34" height="34" rx="11" fill="url(#grad-3d-teal)" />
      <rect x="2.6" y="2.6" width="32.8" height="32.8" rx="10.4" stroke="url(#grad-glass-rim)" strokeWidth="1.2" />
      <path d="M19 12.2v13.6M12.2 19h13.6" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
    </svg>
  );
}

export function Course3DCoverArt({
  variant = "pink",
  thumbnailUrl,
  title,
}: {
  variant?: "pink" | "purple";
  thumbnailUrl?: string;
  title: string;
}) {
  if (thumbnailUrl) {
    return (
      <div
        style={{
          width: 96,
          height: 112,
          borderRadius: 14,
          overflow: "hidden",
          flexShrink: 0,
          position: "relative",
          boxShadow: "0 10px 20px rgba(8, 42, 48, 0.16)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbnailUrl}
          alt={title}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
    );
  }

  const gradId = variant === "pink" ? "grad-3d-pink-disc" : "grad-3d-purple-disc";

  return (
    <svg
      width={96}
      height={112}
      viewBox="0 0 96 112"
      fill="none"
      aria-hidden="true"
      style={{
        flexShrink: 0,
        borderRadius: 14,
        boxShadow: "0 10px 20px rgba(8, 42, 48, 0.14)",
      }}
    >
      <rect width="96" height="112" rx="14" fill={`url(#${gradId})`} />
      <rect
        x="1"
        y="1"
        width="94"
        height="110"
        rx="13"
        stroke="url(#grad-glass-rim)"
        strokeWidth="1.4"
      />
      <circle cx="48" cy="56" r="29" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.34)" strokeWidth="1.2" />
      <circle cx="48" cy="56" r="21" fill="rgba(255,255,255,0.2)" stroke="rgba(255,255,255,0.52)" strokeWidth="1.2" />
      <path d="M27 36c6-7 15-10 25-9" stroke="rgba(255,255,255,0.65)" strokeWidth="2.2" strokeLinecap="round" />
      <g filter="url(#shadow-3d-soft)">
        <path
          d="M42.5 46.8c0-1.2 1.3-2 2.4-1.3l13.2 8.4c1 .6 1 2 0 2.6l-13.2 8.4c-1.1.7-2.4-.1-2.4-1.3V46.8Z"
          fill="url(#grad-3d-ice)"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <path
          d="M44.5 48.8 54.6 55.2 44.5 61.6V48.8Z"
          fill="#FFFFFF"
          opacity="0.55"
        />
      </g>
    </svg>
  );
}

export function Striped3DProgressBar({
  percent,
  darkFill = false,
  showPill = false,
}: {
  percent: number;
  darkFill?: boolean;
  showPill?: boolean;
}) {
  const safePct = Math.max(0, Math.min(100, Math.round(percent)));
  const patternId = darkFill ? "quest-hatch-dark" : "quest-hatch-light";

  return (
    <div style={{ position: "relative", width: "100%", height: showPill ? 20 : 10 }}>
      <svg
        width="100%"
        height="10"
        viewBox="0 0 220 10"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: showPill ? 5 : 0,
          width: "100%",
          height: 10,
          display: "block",
        }}
      >
        <defs>
          <pattern
            id={patternId}
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="8" height="8" fill="#E6ECEB" />
            <line x1="0" y1="0" x2="0" y2="8" stroke="#CBD7D5" strokeWidth="3.2" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="220" height="10" rx="5" fill={`url(#${patternId})`} />
        {safePct > 0 ? (
          <rect
            x="0"
            y="0"
            width={Math.max(10, (safePct / 100) * 220)}
            height="10"
            rx="5"
            fill={darkFill ? "url(#grad-3d-dark-orb)" : "url(#grad-3d-teal)"}
          />
        ) : null}
        <line
          x1="4"
          y1="2.2"
          x2={Math.max(12, (safePct / 100) * 214)}
          y2="2.2"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      {showPill ? (
        <span
          style={{
            position: "absolute",
            top: 0,
            left: `clamp(0px, calc(${safePct}% - 16px), calc(100% - 38px))`,
            minWidth: 36,
            height: 20,
            padding: "0 7px",
            borderRadius: 9999,
            background: darkFill ? "#082A30" : "#5B6E72",
            color: "#FFFFFF",
            fontSize: 10,
            fontWeight: 700,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 3px 8px rgba(4, 24, 28, 0.22)",
          }}
        >
          {safePct}%
        </span>
      ) : null}
    </div>
  );
}

export function Stat3DMetricTile({
  kind,
  size = 38,
}: {
  kind: "streak" | "target" | "crown";
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 38 38"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, filter: "url(#shadow-3d-soft)" }}
    >
      <rect x="2" y="2" width="34" height="34" rx="11" fill="url(#grad-3d-teal)" />
      <rect x="2.6" y="2.6" width="32.8" height="32.8" rx="10.4" stroke="url(#grad-glass-rim)" strokeWidth="1.2" />

      {kind === "streak" ? (
        <>
          <circle cx="19" cy="19" r="9.2" fill="rgba(255,255,255,0.18)" />
          <path d="M19 13.5v9.2M15.4 19.6 19 23.2l3.6-3.6" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}

      {kind === "target" ? (
        <>
          <circle cx="19" cy="19" r="8.8" fill="rgba(255,255,255,0.18)" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="19" cy="19" r="4.6" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="19" cy="19" r="1.9" fill="#FFFFFF" />
        </>
      ) : null}

      {kind === "crown" ? (
        <path
          d="M11.5 24.5h15l-1.4-8.8-3.8 3-2.3-4.7-2.3 4.7-3.8-3-1.4 8.8Z"
          fill="rgba(255,255,255,0.92)"
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      ) : null}
    </svg>
  );
}

export function Premium3DCapsule({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 1.12)}
      viewBox="0 0 42 48"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#shadow-3d-soft)" }}
    >
      <rect x="3" y="3" width="36" height="42" rx="13" fill="rgba(255,255,255,0.14)" stroke="url(#grad-glass-rim)" strokeWidth="1.4" />
      <ellipse cx="21" cy="24" rx="11" ry="13" fill="url(#grad-3d-teal)" opacity="0.5" />
      <path
        d="M21 12.5c3.2 2.2 4.8 5.2 4.8 9.1 0 2.1-.6 4-1.5 5.6h-6.6c-.9-1.6-1.5-3.5-1.5-5.6 0-3.9 1.6-6.9 4.8-9.1Z"
        fill="url(#grad-3d-ice)"
      />
      <circle cx="21" cy="20" r="2.1" fill="#1CA39E" />
      <path d="M19 28.5h4l-2 4.5-2-4.5Z" fill="url(#grad-3d-gold)" />
      <path d="M9 10c2-2 5-3 9-3" stroke="rgba(255,255,255,0.6)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function QuestLog3DBadge({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, filter: "url(#shadow-3d-soft)" }}
    >
      <rect x="2" y="2" width="32" height="32" rx="10" fill="url(#grad-3d-teal)" />
      <rect x="2.6" y="2.6" width="30.8" height="30.8" rx="9.4" stroke="url(#grad-glass-rim)" strokeWidth="1.1" />
      <path d="M18 8.5v15.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M14.2 13.5 18 8.5l3.8 5" stroke="#E6FFFA" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.5 24h9" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function Search3DIcon({ size = 16, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={style}>
      <circle cx="10.6" cy="10.6" r="6.4" fill="rgba(28, 163, 158, 0.16)" stroke="#102024" strokeWidth="1.8" />
      <path d="M8.2 8a3.2 3.2 0 0 1 3.6-.5" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
      <path d="m15.5 15.5 4.3 4.3" stroke="#082A30" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

export function Star3DIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.8 14.8 8.5l6.2.9-4.5 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L3 9.4l6.2-.9L12 2.8Z"
        fill="url(#grad-3d-gold)"
      />
    </svg>
  );
}

export function Clock3DIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8.8" fill="rgba(28,163,158,0.16)" stroke="#5E7175" strokeWidth="1.6" />
      <path d="M12 7.5V12l3 1.8" stroke="#102024" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Globe3DBadge({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, filter: "url(#shadow-3d-soft)" }}
    >
      <circle cx="18" cy="18" r="16" fill="url(#grad-3d-dark-orb)" />
      <circle cx="18" cy="18" r="15.3" stroke="url(#grad-glass-rim)" strokeWidth="1" />
      <circle cx="18" cy="18" r="8.5" stroke="#99F6E4" strokeWidth="1.35" />
      <path d="M9.5 18h17M18 9.5c2.8 2.6 2.8 14.4 0 17M18 9.5c-2.8 2.6-2.8 14.4 0 17" stroke="#99F6E4" strokeWidth="1.25" />
    </svg>
  );
}

export function FolderTab3DIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.5 7.5A2 2 0 0 1 5.5 5.5h4.2l1.8 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-10Z"
        fill="url(#grad-3d-dark-orb)"
        stroke="#082A30"
        strokeWidth="1.2"
      />
      <path d="M5.5 10.5h13" stroke="url(#grad-glass-rim)" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function ChallengeRow3DBadge({
  kind,
  size = 36,
}: {
  kind: "check" | "abc" | "shield" | "bolt";
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="2" y="2" width="32" height="32" rx="10" fill="url(#grad-3d-mint-soft)" />
      <rect x="2.6" y="2.6" width="30.8" height="30.8" rx="9.4" stroke="rgba(255,255,255,0.65)" strokeWidth="1.1" />

      {kind === "check" ? (
        <>
          <circle cx="18" cy="18" r="8.2" fill="#082A30" />
          <path d="m14.6 18.2 2.4 2.4 4.8-5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}

      {kind === "abc" ? (
        <text
          x="18"
          y="22"
          textAnchor="middle"
          fontSize="11.5"
          fontWeight="800"
          fill="#082A30"
          fontFamily="var(--font-app), sans-serif"
        >
          Ac
        </text>
      ) : null}

      {kind === "shield" ? (
        <path
          d="M18 9.5 24.8 12v5.4c0 4.3-2.9 7.6-6.8 9.2-3.9-1.6-6.8-4.9-6.8-9.2V12L18 9.5Z"
          fill="#082A30"
        />
      ) : null}

      {kind === "bolt" ? (
        <path d="M19.4 9.5 12.6 19h4.6l-1.3 7.5 6.8-9.5h-4.6l1.3-7.5Z" fill="#082A30" />
      ) : null}
    </svg>
  );
}

export function CheckCircle3D({ active, size = 20 }: { active: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="9.5"
        fill={active ? "url(#grad-3d-teal)" : "rgba(255,255,255,0.08)"}
        stroke={active ? "#4EE3C1" : "rgba(255,255,255,0.28)"}
        strokeWidth="1.3"
      />
      {active ? (
        <path d="m8.2 12.2 2.6 2.6 5-5.2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      ) : null}
    </svg>
  );
}
