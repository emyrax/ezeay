"use client";

import { useId } from "react";

export type QuestGlyphName =
  | "spark"
  | "play"
  | "layers"
  | "gem"
  | "trophy"
  | "fire"
  | "target"
  | "rocket"
  | "badge"
  | "compass"
  | "book"
  | "users"
  | "bolt"
  | "clock";

type Tone = [string, string];

const TONES: Record<QuestGlyphName, Tone> = {
  spark: ["#7DD3FC", "#2563EB"],
  play: ["#60A5FA", "#2563EB"],
  layers: ["#38BDF8", "#1D4ED8"],
  gem: ["#FDE68A", "#F59E0B"],
  trophy: ["#FCD34D", "#D97706"],
  fire: ["#FDBA74", "#EA580C"],
  target: ["#F9A8D4", "#DB2777"],
  rocket: ["#A5B4FC", "#4F46E5"],
  badge: ["#86EFAC", "#16A34A"],
  compass: ["#7DD3FC", "#0369A1"],
  book: ["#93C5FD", "#1D4ED8"],
  users: ["#C4B5FD", "#7C3AED"],
  bolt: ["#FDE68A", "#CA8A04"],
  clock: ["#BAE6FD", "#0284C7"],
};

interface QuestGlyph3DProps {
  name: QuestGlyphName;
  size?: number;
  tone?: Tone;
}

export default function QuestGlyph3D({
  name,
  size = 28,
  tone,
}: QuestGlyph3DProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const [from, to] = tone ?? TONES[name];
  const bodyId = `${uid}-body`;
  const sheenId = `${uid}-sheen`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      style={{ filter: "drop-shadow(0 2px 2.5px rgba(2,8,20,0.28))" }}
    >
      <defs>
        <linearGradient
          id={bodyId}
          x1="7"
          y1="3"
          x2="17"
          y2="21"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
        <linearGradient
          id={sheenId}
          x1="8"
          y1="3"
          x2="13"
          y2="13"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.72" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse cx="12" cy="21.4" rx="7" ry="1.5" fill="#000000" opacity="0.18" />

      {name === "spark" ? (
        <>
          <path
            d="M12 2.4l2.1 6.4 6.5 2.2-6.5 2.2L12 19.6l-2.1-6.4L3.4 11l6.5-2.2L12 2.4z"
            fill={`url(#${bodyId})`}
          />
          <path
            d="M12 5.1l1.2 3.7 3.7 1.2-3.7 1.2-1.2 3.7-1.2-3.7-3.7-1.2 3.7-1.2L12 5.1z"
            fill={`url(#${sheenId})`}
          />
        </>
      ) : null}

      {name === "play" ? (
        <>
          <path
            d="M9 6.2c0-.9 1-1.5 1.8-1l8.3 5.2c.7.5.7 1.5 0 2L10.8 17.6c-.8.5-1.8-.1-1.8-1V6.2z"
            fill={`url(#${bodyId})`}
          />
          <path d="M10.6 7.4l5.9 3.7-5.9 3.7V7.4z" fill={`url(#${sheenId})`} />
        </>
      ) : null}

      {name === "layers" ? (
        <>
          <path d="M12 14.4l8 3.6-8 3.6-8-3.6 8-3.6z" fill={to} opacity="0.7" />
          <path d="M12 9.6l8 3.6-8 3.6-8-3.6 8-3.6z" fill={to} opacity="0.88" />
          <path d="M12 4.8l8 3.6-8 3.6-8-3.6 8-3.6z" fill={`url(#${bodyId})`} />
          <path d="M12 6.2l5.2 2.2-5.2 2.2-5.2-2.2 5.2-2.2z" fill={`url(#${sheenId})`} />
        </>
      ) : null}

      {name === "gem" ? (
        <>
          <path d="M8 4h8l4 5-8 11L4 9l4-5z" fill={`url(#${bodyId})`} />
          <path d="M8 4l-4 5h8V4H8z" fill={`url(#${sheenId})`} />
          <path d="M12 4v5h8l-4-5h-4z" fill="#000000" opacity="0.16" />
          <path d="M4 9l8 11 2-11H4z" fill="#ffffff" opacity="0.12" />
          <path
            d="M8 4l4 5 4-5M4 9h16M12 9v11"
            stroke="#ffffff"
            strokeOpacity="0.38"
            strokeWidth="0.7"
          />
        </>
      ) : null}

      {name === "trophy" ? (
        <>
          <path
            d="M6.4 5.4H4.2c-.7 0-1.2.6-1.2 1.3v.7c0 1.9 1.5 3.4 3.4 3.4M17.6 5.4h2.2c.7 0 1.2.6 1.2 1.3v.7c0 1.9-1.5 3.4-3.4 3.4"
            stroke={to}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M6.6 3.4h10.8v3.9c0 3-2.4 5.4-5.4 5.4S6.6 10.3 6.6 7.3V3.4z"
            fill={`url(#${bodyId})`}
          />
          <path d="M8.2 4.6h3v2.6c0 1.3-.7 2.3-1.5 2.3-.8 0-1.5-1-1.5-2.3V4.6z" fill={`url(#${sheenId})`} />
          <path d="M10.9 12.5h2.2v4h-2.2z" fill={to} />
          <path d="M7.6 17.2h8.8l1 2.4H6.6l1-2.4z" fill={`url(#${bodyId})`} />
        </>
      ) : null}

      {name === "fire" ? (
        <>
          <path
            d="M12 2.6c.5 3-1.9 4.5-3.3 6.5C7.5 11.2 6.2 13 6.2 15.2c0 3.5 2.6 6.2 5.8 6.2s5.8-2.7 5.8-6.2c0-2.6-1.4-4.3-2.5-5.7-1.3-1.6-2.7-3.3-2.4-5.9-.3-.4-.6-.7-.9-1z"
            fill={`url(#${bodyId})`}
          />
          <path
            d="M12 10.4c.4 1.6-1 2.3-1.7 3.4-.6.9-1 1.8-1 2.8 0 1.7 1.3 3 3 3s3-1.3 3-3c0-1.4-.8-2.4-1.5-3.2-.7-.8-1.4-1.6-1.4-2.9-.1-.1-.3-.1-.4-.1z"
            fill="#FEF3C7"
            opacity="0.9"
          />
        </>
      ) : null}

      {name === "target" ? (
        <>
          <circle cx="12" cy="12" r="8.2" fill={`url(#${bodyId})`} />
          <circle cx="12" cy="12" r="5.5" fill="#ffffff" opacity="0.9" />
          <circle cx="12" cy="12" r="3.4" fill={`url(#${bodyId})`} />
          <circle cx="12" cy="12" r="1.5" fill="#ffffff" />
          <path
            d="M5.6 8.6a8.2 8.2 0 016.4-4.1"
            stroke="#ffffff"
            strokeOpacity="0.55"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </>
      ) : null}

      {name === "rocket" ? (
        <>
          <path d="M7.6 13.4 5 18l3.6-.9M16.4 13.4 19 18l-3.6-.9" fill={to} />
          <path
            d="M12 2.6c3 1.7 4.6 4.8 4.6 8.4 0 2-.5 3.8-1.3 5.4H8.7c-.8-1.6-1.3-3.4-1.3-5.4 0-3.6 1.6-6.7 4.6-8.4z"
            fill={`url(#${bodyId})`}
          />
          <circle cx="12" cy="9" r="1.9" fill="#E0F2FE" />
          <circle cx="11.4" cy="8.4" r="0.6" fill="#ffffff" />
          <path d="M10.4 17.4h3.2l-1.6 4-1.6-4z" fill="#FDBA74" />
          <path d="M9.6 5.8c.7-.9 1.6-1.6 2.4-2.1v9.6H8.6c0-2.7.3-5.3 1-7.5z" fill={`url(#${sheenId})`} />
        </>
      ) : null}

      {name === "badge" ? (
        <>
          <path
            d="M12 2.6 20 5.4v6.1c0 4.6-3.3 8.2-8 10-4.7-1.8-8-5.4-8-10V5.4l8-2.8z"
            fill={`url(#${bodyId})`}
          />
          <path d="M12 4.4 18.2 6.5v5c0 3.5-2.4 6.4-6.2 7.9V4.4z" fill="#000000" opacity="0.1" />
          <path
            d="M8.2 12.1l2.6 2.6 5-5.2"
            stroke="#ffffff"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : null}

      {name === "compass" ? (
        <>
          <circle cx="12" cy="12" r="8.4" fill={`url(#${bodyId})`} />
          <circle cx="12" cy="12" r="5.4" fill="#F8FAFF" opacity="0.94" />
          <path d="M12 5.6l2.1 6.4H9.9L12 5.6z" fill="#EF4444" />
          <path d="M12 18.4l-2.1-6.4h4.2L12 18.4z" fill={to} />
          <circle cx="12" cy="12" r="0.9" fill="#ffffff" stroke={to} strokeWidth="0.6" />
        </>
      ) : null}

      {name === "book" ? (
        <>
          <path
            d="M7 4.2h8.6c1.4 0 2.4 1 2.4 2.4v11c0 1.4-1 2.4-2.4 2.4H7V4.2z"
            fill={`url(#${bodyId})`}
          />
          <path d="M7 4.2h2.4v15.8H7z" fill="#000000" opacity="0.18" />
          <path d="M10.4 7.2h5.6v1.6h-5.6zM10.4 10.4h5.6v1.6h-5.6z" fill="#ffffff" opacity="0.55" />
          <path d="M7 4.2h2.4v15.8H7z" fill={`url(#${sheenId})`} />
        </>
      ) : null}

      {name === "users" ? (
        <>
          <circle cx="9" cy="8" r="3" fill={to} opacity="0.72" />
          <path d="M3.8 19c0-2.9 2.3-5.2 5.2-5.2s5.2 2.3 5.2 5.2H3.8z" fill={to} opacity="0.72" />
          <circle cx="15.6" cy="9.6" r="2.5" fill={`url(#${bodyId})`} />
          <path d="M11.8 19.4c0-2.5 1.8-4.5 4-4.5s4 2 4 4.5h-8z" fill={`url(#${bodyId})`} />
          <circle cx="8.2" cy="7.2" r="1" fill="#ffffff" opacity="0.5" />
        </>
      ) : null}

      {name === "bolt" ? (
        <>
          <path
            d="M13.4 2.5 5.4 13.4h5.1l-1.7 8.1 7.8-10.9h-5.1l1.9-8.1z"
            fill={`url(#${bodyId})`}
          />
          <path d="M12.6 4.6 8 11h2.7l-.6 3.4 4.8-6.6h-2.9l.6-3.2z" fill={`url(#${sheenId})`} />
        </>
      ) : null}

      {name === "clock" ? (
        <>
          <circle cx="12" cy="12" r="8.4" fill={`url(#${bodyId})`} />
          <circle cx="12" cy="12" r="6.3" fill="#F8FAFF" opacity="0.94" />
          <path
            d="M12 7.4v4.8l3 1.8"
            stroke={to}
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="0.9" fill={to} />
        </>
      ) : null}
    </svg>
  );
}
