"use client";

import type { CoachMascotState } from "@yuinx/core";
import type { CoachDocKind } from "../../lib/coach/workspaceMetrics";

export function Coach3DDefs() {
  return (
    <svg
      width={0}
      height={0}
      aria-hidden="true"
      focusable="false"
      style={{
        position: "absolute",
        width: 0,
        height: 0,
        overflow: "hidden",
        pointerEvents: "none",
      }}
    >
      <defs>
        <linearGradient id="c3d-teal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4BE1C8" />
          <stop offset="52%" stopColor="#17988A" />
          <stop offset="100%" stopColor="#09484B" />
        </linearGradient>

        <linearGradient id="c3d-mint" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DDF9F4" />
          <stop offset="50%" stopColor="#65D6C7" />
          <stop offset="100%" stopColor="#169C8E" />
        </linearGradient>

        <radialGradient id="c3d-obsidian" cx="32%" cy="24%" r="78%">
          <stop offset="0%" stopColor="#2B464B" />
          <stop offset="48%" stopColor="#0E2024" />
          <stop offset="100%" stopColor="#040B0D" />
        </radialGradient>

        <linearGradient id="c3d-ice" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#E4EFEF" />
          <stop offset="100%" stopColor="#B8CCCA" />
        </linearGradient>

        <linearGradient id="c3d-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE68C" />
          <stop offset="55%" stopColor="#F5A623" />
          <stop offset="100%" stopColor="#C96408" />
        </linearGradient>

        <linearGradient id="c3d-blue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#63B3FF" />
          <stop offset="55%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1D40AF" />
        </linearGradient>

        <linearGradient id="c3d-green" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="55%" stopColor="#16A34A" />
          <stop offset="100%" stopColor="#14532D" />
        </linearGradient>

        <linearGradient id="c3d-coral" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF8A65" />
          <stop offset="55%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#9F1239" />
        </linearGradient>

        <linearGradient id="c3d-violet" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#C4B5FD" />
          <stop offset="55%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#4C1D95" />
        </linearGradient>

        <linearGradient id="c3d-visor" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1A3940" />
          <stop offset="100%" stopColor="#061417" />
        </linearGradient>

        <linearGradient id="c3d-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.88)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.12)" />
        </linearGradient>

        <radialGradient id="c3d-aura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(28, 163, 158, 0.28)" />
          <stop offset="65%" stopColor="rgba(75, 225, 200, 0.08)" />
          <stop offset="100%" stopColor="rgba(75, 225, 200, 0)" />
        </radialGradient>

        <filter id="c3d-shadow" x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#051C20" floodOpacity="0.3" />
        </filter>

        <filter id="c3d-glow-shadow" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#082E34" floodOpacity="0.28" />
        </filter>
      </defs>
    </svg>
  );
}

export function CoachProjectLogo({ size = 34 }: { size?: number }) {
  return (
    <div
      style={{
        width: size + 8,
        height: size + 8,
        borderRadius: 12,
        background:
          "linear-gradient(145deg, rgba(75,225,200,0.22), rgba(255,255,255,0.06))",
        border: "1px solid rgba(75, 225, 200, 0.34)",
        boxShadow:
          "0 6px 16px rgba(3, 18, 22, 0.35), inset 0 1px 0 rgba(255,255,255,0.3)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/yuinx-logo.webp"
        alt="Yuinx"
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          objectFit: "contain",
          borderRadius: 8,
          display: "block",
        }}
      />
    </div>
  );
}

export function CoachMascot3D({
  state = "idle",
  size = 180,
}: {
  state?: CoachMascotState;
  size?: number;
}) {
  const isThinking = state === "thinking";
  const isListening = state === "listening";
  const isResponding = state === "responding";

  const accentGlow = isListening
    ? "#4BE1C8"
    : isThinking
      ? "#38BDF8"
      : isResponding
        ? "#65D6C7"
        : "#2ED4C0";

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <style>{`
        @keyframes c3d-bot-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes c3d-node-pulse {
          0%, 100% { opacity: 0.45; }
          50% { opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .c3d-float-anim, .c3d-pulse-anim { animation: none !important; }
        }
      `}</style>

      <svg
        width={size}
        height={size}
        viewBox="0 0 220 220"
        fill="none"
        aria-label="Yui AI Coach 3D Mascot"
      >
        {/* Ambient radial aura */}
        <circle cx="110" cy="110" r="102" fill="url(#c3d-aura)" />

        {/* Circuit board radial ring & traces */}
        <g opacity={0.85}>
          <circle
            cx="110"
            cy="110"
            r="56"
            stroke="#C5D9D7"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          <circle cx="110" cy="110" r="76" stroke="#D2E4E2" strokeWidth="1" />
          <path
            d="M110 54V32l-10-10M149 71l18-18h14M166 110h24l10-8M149 149l18 18v12M110 166v24l10 10M71 149l-18 18H36M54 110H28l-8 8M71 71 53 53V38"
            stroke="#BDD4D2"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Circuit terminal nodes */}
          {[
            [100, 22],
            [181, 53],
            [200, 102],
            [167, 179],
            [120, 200],
            [36, 167],
            [20, 118],
            [53, 38],
          ].map(([cx, cy], index) => (
            <circle
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              r={index % 2 === 0 ? 3.2 : 2.6}
              fill={index % 2 === 0 ? "#FFFFFF" : accentGlow}
              stroke="#7FA9A5"
              strokeWidth="1.2"
              className="c3d-pulse-anim"
              style={{
                animation: `c3d-node-pulse ${2 + (index % 3) * 0.5}s ease-in-out ${
                  index * 0.2
                }s infinite`,
              }}
            />
          ))}
        </g>

        {/* Central 3D glossy dark sphere + bot head */}
        <g
          className="c3d-float-anim"
          style={{
            animation: "c3d-bot-float 4.2s ease-in-out infinite",
            filter: "url(#c3d-glow-shadow)",
          }}
        >
          {/* Outer 3D obsidian disc */}
          <circle
            cx="110"
            cy="110"
            r="42"
            fill="url(#c3d-obsidian)"
            stroke="#FFFFFF"
            strokeWidth="3.2"
          />
          <circle
            cx="110"
            cy="110"
            r="40"
            stroke="url(#c3d-rim)"
            strokeWidth="1"
            opacity="0.7"
          />

          {/* Top 3D antenna */}
          <rect
            x="108.2"
            y="80"
            width="3.6"
            height="8"
            rx="1.8"
            fill="url(#c3d-ice)"
          />
          <circle
            cx="110"
            cy="78"
            r="4.2"
            fill={accentGlow}
            stroke="#FFFFFF"
            strokeWidth="1.1"
          />

          {/* Side ear pods */}
          <rect
            x="80"
            y="102"
            width="6.5"
            height="16"
            rx="3.2"
            fill="url(#c3d-ice)"
          />
          <rect
            x="133.5"
            y="102"
            width="6.5"
            height="16"
            rx="3.2"
            fill="url(#c3d-ice)"
          />

          {/* Bot 3D sculpted helmet */}
          <rect
            x="85"
            y="87"
            width="50"
            height="42"
            rx="14"
            fill="url(#c3d-ice)"
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="1.2"
          />
          {/* Subtle chin bevel */}
          <path
            d="M93 125.5h34"
            stroke="#9CB4B2"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Cyber visor */}
          <rect
            x="91"
            y="94"
            width="38"
            height="25"
            rx="8.5"
            fill="url(#c3d-visor)"
            stroke="#1CA39E"
            strokeWidth="1.1"
          />
          {/* Visor top specular glint */}
          <path
            d="M96 97.5h20"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />

          {/* Expressive 3D eyes */}
          {isThinking ? (
            <>
              <circle cx="101" cy="106.5" r="3.4" fill={accentGlow} />
              <circle cx="110" cy="106.5" r="2.6" fill="#FFFFFF" opacity="0.8" />
              <circle cx="119" cy="106.5" r="3.4" fill={accentGlow} />
            </>
          ) : isListening ? (
            <>
              <rect x="98" y="101" width="5.5" height="11" rx="2.75" fill={accentGlow} />
              <rect x="116.5" y="101" width="5.5" height="11" rx="2.75" fill={accentGlow} />
            </>
          ) : (
            <>
              <rect x="98" y="102.5" width="6" height="7.5" rx="3" fill="#FFFFFF" />
              <circle cx="101" cy="106.2" r="1.4" fill={accentGlow} />
              <rect x="116" y="102.5" width="6" height="7.5" rx="3" fill="#FFFFFF" />
              <circle cx="119" cy="106.2" r="1.4" fill={accentGlow} />
            </>
          )}

          {/* Subtle smile bar */}
          <path
            d="M104 114.2c3.5 2 8.5 2 12 0"
            stroke={accentGlow}
            strokeWidth="1.8"
            strokeLinecap="round"
          />

          {/* Shoulder / base capsule */}
          <path
            d="M96 132.5c3.5-2.5 24.5-2.5 28 0l2.5 5.5c-8 4-25 4-33 0l2.5-5.5Z"
            fill="url(#c3d-mint)"
          />
        </g>
      </svg>
    </div>
  );
}

export type CoachNav3DVariant =
  | "grid-toggle"
  | "dashboard"
  | "chat"
  | "book"
  | "target"
  | "think"
  | "research"
  | "image"
  | "more"
  | "users"
  | "pin"
  | "share"
  | "upload"
  | "settings"
  | "logout"
  | "chevrons-left"
  | "chevron-down"
  | "plus"
  | "close"
  | "clock"
  | "search"
  | "sun"
  | "info";

export function CoachNav3DIcon({
  variant,
  active = false,
  size = 20,
}: {
  variant: CoachNav3DVariant;
  active?: boolean;
  size?: number;
}) {
  const accentFill = active ? "url(#c3d-ice)" : "url(#c3d-teal)";
  const mutedStroke = active ? "#FFFFFF" : "#A2C2BE";

  if (variant === "grid-toggle") {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        style={{ filter: "url(#c3d-shadow)", flexShrink: 0 }}
      >
        <rect x="2" y="2" width="32" height="32" rx="10" fill="url(#c3d-ice)" />
        <rect
          x="2.6"
          y="2.6"
          width="30.8"
          height="30.8"
          rx="9.4"
          stroke="url(#c3d-rim)"
          strokeWidth="1.1"
        />
        <rect x="9.5" y="9.5" width="7" height="7" rx="2.1" fill="#082A30" />
        <rect x="19.5" y="9.5" width="7" height="7" rx="2.1" fill="#17988A" />
        <rect x="9.5" y="19.5" width="7" height="7" rx="2.1" fill="#17988A" />
        <rect x="19.5" y="19.5" width="7" height="7" rx="2.1" fill="#082A30" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#c3d-shadow)", flexShrink: 0 }}
    >
      {variant === "dashboard" ? (
        <>
          <rect x="3" y="3" width="8" height="8" rx="2.4" fill="url(#c3d-mint)" />
          <rect x="13" y="3" width="8" height="8" rx="2.4" fill="url(#c3d-teal)" />
          <rect x="3" y="13" width="8" height="8" rx="2.4" fill="url(#c3d-teal)" />
          <rect x="13" y="13" width="8" height="8" rx="2.4" fill="url(#c3d-ice)" />
        </>
      ) : null}

      {variant === "chat" ? (
        <>
          <path
            d="M4 6.5A3.5 3.5 0 0 1 7.5 3h9A3.5 3.5 0 0 1 20 6.5v6.2a3.5 3.5 0 0 1-3.5 3.5H10l-4.5 3.8v-3.8A3.5 3.5 0 0 1 4 12.7V6.5Z"
            fill={active ? "url(#c3d-ice)" : "url(#c3d-teal)"}
            stroke="url(#c3d-rim)"
            strokeWidth="0.9"
          />
          <circle cx="9.2" cy="9.6" r="1.2" fill={active ? "#0B3B41" : "#FFFFFF"} />
          <circle cx="12.2" cy="9.6" r="1.2" fill={active ? "#0B3B41" : "#FFFFFF"} />
          <circle cx="15.2" cy="9.6" r="1.2" fill={active ? "#0B3B41" : "#FFFFFF"} />
        </>
      ) : null}

      {variant === "book" ? (
        <>
          <path
            d="M4 5.5C4 4.4 4.9 3.5 6 3.5h5.2v15.8H6a2 2 0 0 1-2-2V5.5Z"
            fill="url(#c3d-teal)"
            stroke="url(#c3d-rim)"
            strokeWidth="0.8"
          />
          <path
            d="M20 5.5c0-1.1-.9-2-2-2h-5.2v15.8H18a2 2 0 0 0 2-2V5.5Z"
            fill="url(#c3d-mint)"
            stroke="url(#c3d-rim)"
            strokeWidth="0.8"
          />
        </>
      ) : null}

      {variant === "target" ? (
        <>
          <circle cx="12" cy="12" r="9" fill="url(#c3d-teal)" stroke="url(#c3d-rim)" strokeWidth="0.9" />
          <circle cx="12" cy="12" r="5.5" fill="url(#c3d-ice)" />
          <circle cx="12" cy="12" r="2.4" fill="url(#c3d-coral)" />
        </>
      ) : null}

      {variant === "think" ? (
        <>
          <path
            d="M12 3.2a6 6 0 0 0-3.6 10.8c.5.4.9 1.1.9 1.8h5.4c0-.7.4-1.4.9-1.8A6 6 0 0 0 12 3.2Z"
            fill={active ? "url(#c3d-ice)" : "url(#c3d-mint)"}
            stroke="url(#c3d-rim)"
            strokeWidth="0.9"
          />
          <rect x="9.5" y="17.2" width="5" height="2" rx="1" fill="#0B3B41" />
          <rect x="10.2" y="19.8" width="3.6" height="1.6" rx="0.8" fill="#17988A" />
        </>
      ) : null}

      {variant === "research" ? (
        <>
          <circle cx="10.5" cy="10.5" r="6.2" fill="url(#c3d-mint)" stroke="url(#c3d-rim)" strokeWidth="1" />
          <circle cx="10.5" cy="10.5" r="3.4" fill="#0A353B" />
          <path d="M15.2 15.2 20 20" stroke="url(#c3d-ice)" strokeWidth="2.8" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "image" ? (
        <>
          <rect x="3" y="4.5" width="18" height="15" rx="3.5" fill="url(#c3d-teal)" stroke="url(#c3d-rim)" strokeWidth="0.9" />
          <circle cx="8.5" cy="9.2" r="2" fill="url(#c3d-gold)" />
          <path d="m5.5 17 4.2-4.5 3.1 2.8 3.2-3.8 2.5 5.5H5.5Z" fill="url(#c3d-ice)" />
        </>
      ) : null}

      {variant === "more" ? (
        <>
          <circle cx="12" cy="12" r="9" fill="url(#c3d-teal)" stroke="url(#c3d-rim)" strokeWidth="0.9" />
          <circle cx="8.4" cy="12" r="1.4" fill="#FFFFFF" />
          <circle cx="12" cy="12" r="1.4" fill="#FFFFFF" />
          <circle cx="15.6" cy="12" r="1.4" fill="#FFFFFF" />
        </>
      ) : null}

      {variant === "users" ? (
        <>
          <circle cx="9.2" cy="8.5" r="3.2" fill="url(#c3d-ice)" />
          <path d="M3.5 18.5c0-3 2.6-5 5.7-5s5.7 2 5.7 5" fill="url(#c3d-mint)" />
          <circle cx="16.2" cy="9.5" r="2.4" fill="url(#c3d-teal)" />
          <path d="M14.5 18.5c1-2.2 2.4-3.4 4.5-3.8" stroke="url(#c3d-ice)" strokeWidth="2.1" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "pin" ? (
        <>
          <path
            d="m14.8 4 5.2 5.2-1.8 1.8-1-.3-3.2 3.2.5 2.5-1.5 1.5-3.2-3.2-4.6 4.6-1.2-1.2 4.6-4.6-3.2-3.2 1.5-1.5 2.5.5 3.2-3.2-.3-1L14.8 4Z"
            fill={accentFill}
            stroke="url(#c3d-rim)"
            strokeWidth="0.8"
          />
        </>
      ) : null}

      {variant === "share" ? (
        <>
          <circle cx="17.5" cy="5.5" r="2.6" fill="url(#c3d-gold)" />
          <circle cx="6.5" cy="12" r="2.6" fill="url(#c3d-mint)" />
          <circle cx="17.5" cy="18.5" r="2.6" fill="url(#c3d-teal)" />
          <path
            d="m8.8 10.7 6.4-3.8M8.8 13.3l6.4 3.8"
            stroke={mutedStroke}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </>
      ) : null}

      {variant === "upload" ? (
        <>
          <rect x="4" y="15" width="16" height="5" rx="2" fill="url(#c3d-teal)" />
          <path d="M12 4 7 9.5h3.2V15h3.6V9.5H17L12 4Z" fill="url(#c3d-ice)" />
        </>
      ) : null}

      {variant === "settings" ? (
        <>
          <circle cx="12" cy="12" r="8.2" fill="url(#c3d-teal)" stroke="url(#c3d-rim)" strokeWidth="1" />
          <circle cx="12" cy="12" r="3.4" fill="#082A30" stroke="#E4EFEF" strokeWidth="1.6" />
        </>
      ) : null}

      {variant === "logout" ? (
        <>
          <path
            d="M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10"
            stroke="url(#c3d-ice)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M15 8l4.5 4L15 16M19 12H9.5"
            stroke="url(#c3d-coral)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : null}

      {variant === "chevrons-left" ? (
        <path
          d="m11 7-5 5 5 5M17.5 7l-5 5 5 5"
          stroke={mutedStroke}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}

      {variant === "chevron-down" ? (
        <path
          d="m6.5 9.5 5.5 5.5 5.5-5.5"
          stroke={mutedStroke}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : null}

      {variant === "plus" ? (
        <>
          <circle cx="12" cy="12" r="9.5" fill="url(#c3d-teal)" stroke="url(#c3d-rim)" strokeWidth="0.9" />
          <path d="M12 8v8M8 12h8" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "close" ? (
        <>
          <circle cx="12" cy="12" r="9.5" fill="url(#c3d-ice)" />
          <path d="m8.8 8.8 6.4 6.4M15.2 8.8l-6.4 6.4" stroke="#0B3B41" strokeWidth="2.1" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "clock" ? (
        <>
          <circle cx="12" cy="12" r="9" fill="url(#c3d-mint)" stroke="url(#c3d-rim)" strokeWidth="0.9" />
          <path d="M12 7.5v4.8l3.2 2" stroke="#082A30" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "search" ? (
        <>
          <circle cx="10.8" cy="10.8" r="6.2" fill="url(#c3d-ice)" stroke="url(#c3d-teal)" strokeWidth="2.1" />
          <path d="M15.6 15.6 20 20" stroke="url(#c3d-teal)" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "sun" ? (
        <>
          <circle cx="12" cy="12" r="5" fill="url(#c3d-gold)" stroke="#FFFFFF" strokeWidth="0.8" />
          <path
            d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"
            stroke="#169C8E"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </>
      ) : null}

      {variant === "info" ? (
        <>
          <circle cx="12" cy="12" r="9.5" fill="url(#c3d-ice)" stroke="#B7CECB" strokeWidth="1" />
          <circle cx="12" cy="8.3" r="1.2" fill="#0B3B41" />
          <path d="M12 11.4v4.8" stroke="#0B3B41" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  );
}

export function CoachDoc3DIcon({
  kind,
  size = 32,
}: {
  kind: CoachDocKind;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#c3d-shadow)", flexShrink: 0 }}
    >
      {/* Rounded 3D app tile backing */}
      <rect x="2" y="2" width="32" height="32" rx="8.5" fill="url(#c3d-ice)" />
      <rect
        x="2.6"
        y="2.6"
        width="30.8"
        height="30.8"
        rx="7.9"
        stroke="url(#c3d-rim)"
        strokeWidth="1.1"
      />

      {kind === "docx" ? (
        <>
          <rect x="8.5" y="7.5" width="19" height="21" rx="3" fill="url(#c3d-blue)" />
          <path d="M12.5 13h11M12.5 16.5h11M12.5 20h7.5" stroke="rgba(255,255,255,0.6)" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="6" y="13" width="12.5" height="12.5" rx="2.8" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="0.9" />
          <path d="m8.7 16.2 1.5 6.1 1.7-4.4 1.7 4.4 1.5-6.1" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}

      {kind === "xls" ? (
        <>
          <rect x="9" y="7.5" width="18.5" height="21" rx="3" fill="url(#c3d-green)" />
          <path d="M16 12h8.5v3H16zM16 17h8.5v3H16zM16 22h8.5v3H16z" fill="rgba(255,255,255,0.38)" />
          <rect x="6" y="13" width="12.5" height="12.5" rx="2.8" fill="#15803D" stroke="#FFFFFF" strokeWidth="0.9" />
          <path d="m9.5 16.3 5.5 6M15 16.3l-5.5 6" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
        </>
      ) : null}

      {kind === "fig" ? (
        <>
          <rect x="6" y="6" width="24" height="24" rx="6" fill="url(#c3d-obsidian)" />
          <path d="M14 9.5a2.8 2.8 0 0 0 0 5.6h3.2V9.5H14Z" fill="#F24E1E" />
          <path d="M17.2 9.5v5.6h3a2.8 2.8 0 0 0 0-5.6h-3Z" fill="#FF7262" />
          <path d="M14 15.1a2.8 2.8 0 0 0 0 5.6h3.2v-5.6H14Z" fill="#A259FF" />
          <circle cx="20" cy="17.9" r="2.8" fill="#1ABCFE" />
          <path d="M14 20.7a2.8 2.8 0 1 0 3.2 2.8v-2.8H14Z" fill="#0ACF83" />
        </>
      ) : null}

      {kind === "sketch" ? (
        <>
          <path
            d="M11.5 9.5h13l4.2 6L18 28 7.3 15.5l4.2-6Z"
            fill="url(#c3d-gold)"
            stroke="#FFFFFF"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <path d="M7.3 15.5h21.4L18 28 7.3 15.5Z" fill="rgba(255,255,255,0.22)" />
          <path d="m11.5 9.5 6.5 6 6.5-6" stroke="#FFFBEB" strokeWidth="1.1" strokeLinejoin="round" />
        </>
      ) : null}

      {kind === "pdf" ? (
        <>
          <path d="M9 6.5h12l6 6v17a2.5 2.5 0 0 1-2.5 2.5H9A2.5 2.5 0 0 1 6.5 29.5V9A2.5 2.5 0 0 1 9 6.5Z" fill="url(#c3d-coral)" />
          <path d="M21 6.5v6h6" fill="rgba(255,255,255,0.55)" />
          <path d="M11 20.5h14M11 24.5h9" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : null}

      {kind === "generic" ? (
        <>
          <path d="M9 6.5h12l6 6v17a2.5 2.5 0 0 1-2.5 2.5H9A2.5 2.5 0 0 1 6.5 29.5V9A2.5 2.5 0 0 1 9 6.5Z" fill="url(#c3d-teal)" />
          <path d="M21 6.5v6h6" fill="rgba(255,255,255,0.55)" />
          <path d="M11.5 18h13M11.5 22h10" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  );
}

export type CoachAction3DKind =
  | "plus"
  | "bulb"
  | "mic"
  | "send"
  | "sparkle"
  | "write"
  | "learn"
  | "analyze"
  | "chatBubble"
  | "search"
  | "arrowRight"
  | "dots"
  | "link"
  | "share"
  | "editNote"
  | "credits"
  | "trash"
  | "check"
  | "alert"
  | "paperclip"
  | "stop";

export function CoachAction3DIcon({
  kind,
  size = 18,
  active = false,
}: {
  kind: CoachAction3DKind;
  size?: number;
  active?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#c3d-shadow)", flexShrink: 0 }}
    >
      {kind === "plus" ? (
        <>
          <circle cx="12" cy="12" r="9.5" fill="url(#c3d-ice)" stroke="#C6D6D4" strokeWidth="1" />
          <path d="M12 8v8M8 12h8" stroke="#102024" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : null}

      {kind === "bulb" ? (
        <>
          <path
            d="M12 3.2a6 6 0 0 0-3.6 10.8c.5.4.9 1.1.9 1.8h5.4c0-.7.4-1.4.9-1.8A6 6 0 0 0 12 3.2Z"
            fill={active ? "url(#c3d-mint)" : "url(#c3d-gold)"}
            stroke="url(#c3d-rim)"
            strokeWidth="0.8"
          />
          <rect x="9.6" y="17" width="4.8" height="2" rx="1" fill="#0B3B41" />
          <rect x="10.4" y="19.6" width="3.2" height="1.6" rx="0.8" fill="#17988A" />
        </>
      ) : null}

      {kind === "mic" ? (
        <>
          <rect
            x="8.6"
            y="3"
            width="6.8"
            height="11"
            rx="3.4"
            fill={active ? "url(#c3d-coral)" : "url(#c3d-teal)"}
            stroke="url(#c3d-rim)"
            strokeWidth="0.8"
          />
          <path
            d="M5.5 11.4a6.5 6.5 0 0 0 13 0M12 17.8V21M8.8 21h6.4"
            stroke="#169C8E"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </>
      ) : null}

      {kind === "send" ? (
        <>
          <circle cx="12" cy="12" r="10.5" fill="url(#c3d-teal)" stroke="url(#c3d-rim)" strokeWidth="1" />
          <path
            d="m8 11.8 7.8-4.2-3 8.4-1.7-2.8L8 11.8Z"
            fill="#FFFFFF"
            stroke="#FFFFFF"
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
        </>
      ) : null}

      {kind === "stop" ? (
        <>
          <circle cx="12" cy="12" r="10.5" fill="url(#c3d-coral)" stroke="url(#c3d-rim)" strokeWidth="1" />
          <rect x="8.8" y="8.8" width="6.4" height="6.4" rx="1.4" fill="#FFFFFF" />
        </>
      ) : null}

      {kind === "sparkle" ? (
        <>
          <path
            d="M12 2.5 14.3 9.2 21 11.5 14.3 13.8 12 20.5 9.7 13.8 3 11.5 9.7 9.2 12 2.5Z"
            fill="url(#c3d-violet)"
            stroke="url(#c3d-rim)"
            strokeWidth="0.8"
          />
          <circle cx="18.5" cy="5.5" r="2" fill="url(#c3d-gold)" />
        </>
      ) : null}

      {kind === "write" ? (
        <>
          <path
            d="M15.8 3.8 20.2 8.2 9.4 19H5v-4.4L15.8 3.8Z"
            fill="url(#c3d-gold)"
            stroke="#A55C07"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <path d="m13.6 6 4.4 4.4" stroke="#FFFFFF" strokeWidth="1.4" />
        </>
      ) : null}

      {kind === "learn" ? (
        <>
          <rect x="4" y="4.5" width="16" height="15" rx="3.2" fill="url(#c3d-blue)" stroke="url(#c3d-rim)" strokeWidth="0.8" />
          <path d="M8 9.2h8M8 12.8h6M8 16.4h4.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
        </>
      ) : null}

      {kind === "analyze" ? (
        <>
          <rect x="3.5" y="4.5" width="15" height="13" rx="3" fill="url(#c3d-teal)" stroke="url(#c3d-rim)" strokeWidth="0.8" />
          <circle cx="16.2" cy="15.8" r="4.2" fill="url(#c3d-ice)" stroke="#0B3B41" strokeWidth="1.5" />
          <path d="m19.2 18.8 2.4 2.4" stroke="#0B3B41" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : null}

      {kind === "chatBubble" ? (
        <>
          <path
            d="M4.5 6.5A3 3 0 0 1 7.5 3.5h9a3 3 0 0 1 3 3v6.5a3 3 0 0 1-3 3h-5.8l-3.7 3v-3a3 3 0 0 1-2.5-3V6.5Z"
            fill="url(#c3d-ice)"
            stroke="#98B2AF"
            strokeWidth="1.1"
          />
          <path d="M8.5 8.5h7M8.5 11.5h4.8" stroke="#169C8E" strokeWidth="1.4" strokeLinecap="round" />
        </>
      ) : null}

      {kind === "search" ? (
        <>
          <circle cx="10.8" cy="10.8" r="6" fill="url(#c3d-ice)" stroke="#169C8E" strokeWidth="1.9" />
          <path d="M15.4 15.4 19.8 19.8" stroke="#169C8E" strokeWidth="2.3" strokeLinecap="round" />
        </>
      ) : null}

      {kind === "arrowRight" ? (
        <>
          <circle cx="12" cy="12" r="9.5" fill="url(#c3d-ice)" stroke="#8BB8B4" strokeWidth="1" />
          <path d="M9.8 8.5 14.2 12l-4.4 3.5" stroke="#0B3B41" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}

      {kind === "dots" ? (
        <>
          <circle cx="6.5" cy="12" r="2" fill="url(#c3d-obsidian)" />
          <circle cx="12" cy="12" r="2" fill="url(#c3d-teal)" />
          <circle cx="17.5" cy="12" r="2" fill="url(#c3d-obsidian)" />
        </>
      ) : null}

      {kind === "link" ? (
        <>
          <path
            d="M10.2 13.8a4 4 0 0 0 5.6 0l2.8-2.8a4 4 0 0 0-5.6-5.6l-1.4 1.4M13.8 10.2a4 4 0 0 0-5.6 0l-2.8 2.8a4 4 0 0 0 5.6 5.6l1.4-1.4"
            stroke="#169C8E"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      ) : null}

      {kind === "share" ? (
        <>
          <path d="M12 4v10M8.5 7.5 12 4l3.5 3.5" stroke="#169C8E" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.5 13v5a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-5" stroke="#0B3B41" strokeWidth="2" strokeLinecap="round" />
        </>
      ) : null}

      {kind === "editNote" ? (
        <>
          <rect x="4" y="5" width="14" height="15" rx="3" fill="url(#c3d-ice)" stroke="#169C8E" strokeWidth="1.4" />
          <path d="m14 5.5 4.5 4.5-6.5 6.5H7.5v-4.5L14 5.5Z" fill="url(#c3d-teal)" />
        </>
      ) : null}

      {kind === "credits" ? (
        <>
          <circle cx="12" cy="12" r="9.5" fill="url(#c3d-gold)" stroke="#FFFFFF" strokeWidth="1.1" />
          <path d="M12.8 6.8 8.4 13h3.3l-.8 4.2 4.7-6.2h-3.4l.6-4.2Z" fill="#FFFFFF" />
        </>
      ) : null}

      {kind === "trash" ? (
        <>
          <path d="M6 7.5h12l-1 12.5H7L6 7.5Z" fill="url(#c3d-coral)" />
          <path d="M4.5 6.5h15M9.5 4h5" stroke="#0B3B41" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : null}

      {kind === "check" ? (
        <>
          <circle cx="12" cy="12" r="9.5" fill="url(#c3d-teal)" />
          <path d="m8.2 12.2 2.5 2.6 5.2-5.4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}

      {kind === "alert" ? (
        <>
          <circle cx="12" cy="12" r="9.5" fill="url(#c3d-gold)" />
          <path d="M12 7.5v5.5M12 16.5v.5" stroke="#102024" strokeWidth="2.2" strokeLinecap="round" />
        </>
      ) : null}

      {kind === "paperclip" ? (
        <path
          d="M17.5 11.2 10.6 18a4.2 4.2 0 0 1-6-6l7.5-7.4a2.8 2.8 0 0 1 4 4L8.6 16a1.4 1.4 0 0 1-2-2l6.8-6.8"
          stroke="#169C8E"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ) : null}
    </svg>
  );
}
