"use client";

import { useId } from "react";

export type CampSidebarIconName =
  | "dashboard"
  | "courses"
  | "challenges"
  | "messages"
  | "certificates"
  | "peers"
  | "promotions"
  | "notifications"
  | "settings"
  | "logout";

export type CampHeaderIconName =
  | "analytics"
  | "completion"
  | "challenges"
  | "schedule";

export type CampTaskIconName =
  | "math"
  | "programming"
  | "logical"
  | "verbal"
  | "reasoning"
  | "development";

function useSvgUid(): string {
  return useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

export function CampLogo3D({
  variant = "icon",
}: {
  variant?: "icon" | "full";
}) {
  const uid = useSvgUid();

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 11,
        minWidth: 0,
      }}
    >
      <svg
        width={34}
        height={34}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        style={{
          flexShrink: 0,
          filter: "drop-shadow(0 3px 6px rgba(0, 0, 0, 0.35))",
        }}
      >
        <defs>
          <linearGradient
            id={`${uid}-ringA`}
            x1="4"
            y1="4"
            x2="32"
            y2="32"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#5EEAD4" />
            <stop offset="0.55" stopColor="#35B5A2" />
            <stop offset="1" stopColor="#0E7490" />
          </linearGradient>
          <linearGradient
            id={`${uid}-ringB`}
            x1="8"
            y1="8"
            x2="28"
            y2="28"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#99F6E4" />
            <stop offset="1" stopColor="#14B8A6" />
          </linearGradient>
        </defs>
        <circle
          cx="18"
          cy="18"
          r="15"
          fill="rgba(53, 181, 162, 0.1)"
          stroke="rgba(94, 234, 212, 0.2)"
          strokeWidth="1"
        />
        <path
          d="M7.5 22.5C9.5 14 14.5 9.5 21 9.5c3.8 0 6.8 1.9 8.5 4.9"
          stroke={`url(#${uid}-ringA)`}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M11 26.5c1.8-6.4 5.4-10.2 10.6-10.2 3.1 0 5.6 1.7 7 4.4"
          stroke={`url(#${uid}-ringB)`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M15.6 28c1.1-3.9 3.4-6.1 6.5-6.1 2 0 3.7 1.2 4.6 3.1"
          stroke={`url(#${uid}-ringA)`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="21" cy="14" r="2.2" fill="#99F6E4" />
      </svg>

      {variant === "full" ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
            lineHeight: 1.1,
          }}
        >
          <span
            style={{
              fontSize: 17,
              fontWeight: 800,
              letterSpacing: -0.4,
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            Yuinx
          </span>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              letterSpacing: 1.1,
              textTransform: "uppercase",
              color: "#5EEAD4",
              marginTop: 2,
              whiteSpace: "nowrap",
            }}
          >
            Camp Studio
          </span>
        </div>
      ) : null}
    </div>
  );
}

export function CampSidebarIcon3D({
  name,
  active = false,
  size = 22,
}: {
  name: CampSidebarIconName;
  active?: boolean;
  size?: number;
}) {
  const uid = useSvgUid();
  const whiteGrad = `${uid}-wg`;
  const slateGrad = `${uid}-sg`;
  const tealGrad = `${uid}-tg`;
  const goldGrad = `${uid}-gg`;
  const coralGrad = `${uid}-cg`;
  const shadowId = `${uid}-sh`;
  const bodyGrad = active ? `url(#${whiteGrad})` : `url(#${slateGrad})`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{
        flexShrink: 0,
        filter: active
          ? "drop-shadow(0 3px 6px rgba(53, 181, 162, 0.5))"
          : "drop-shadow(0 2px 4px rgba(0, 0, 0, 0.42))",
      }}
    >
      <defs>
        <linearGradient id={whiteGrad} x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="0.6" stopColor="#E6F2F0" />
          <stop offset="1" stopColor="#9AB7B4" />
        </linearGradient>
        <linearGradient id={slateGrad} x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ECF4F3" />
          <stop offset="0.65" stopColor="#B8D0CE" />
          <stop offset="1" stopColor="#7C9D9B" />
        </linearGradient>
        <radialGradient id={tealGrad} cx="35%" cy="30%" r="72%">
          <stop offset="0" stopColor="#A7F3D0" />
          <stop offset="0.5" stopColor="#35B5A2" />
          <stop offset="1" stopColor="#0D575C" />
        </radialGradient>
        <linearGradient id={goldGrad} x1="8" y1="4" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FEF08A" />
          <stop offset="0.55" stopColor="#F59E0B" />
          <stop offset="1" stopColor="#B45309" />
        </linearGradient>
        <radialGradient id={coralGrad} cx="35%" cy="30%" r="72%">
          <stop offset="0" stopColor="#FDA4AF" />
          <stop offset="0.55" stopColor="#F43F5E" />
          <stop offset="1" stopColor="#9F1239" />
        </radialGradient>
        <filter id={shadowId} x="-22%" y="-22%" width="144%" height="144%">
          <feDropShadow dx="0" dy="1.4" stdDeviation="1" floodColor="#021416" floodOpacity="0.5" />
        </filter>
      </defs>

      {name === "dashboard" ? (
        <g filter={`url(#${shadowId})`}>
          <rect x="3.5" y="3.5" width="7.3" height="7.3" rx="2.3" fill={`url(#${whiteGrad})`} />
          <rect x="4.5" y="4.3" width="4.4" height="1.4" rx="0.7" fill="#FFFFFF" opacity="0.8" />
          <rect x="13.2" y="3.5" width="7.3" height="7.3" rx="2.3" fill={bodyGrad} />
          <rect x="14.2" y="4.3" width="4.4" height="1.4" rx="0.7" fill="#FFFFFF" opacity="0.7" />
          <rect x="3.5" y="13.2" width="7.3" height="7.3" rx="2.3" fill={bodyGrad} />
          <rect x="4.5" y="14" width="4.4" height="1.4" rx="0.7" fill="#FFFFFF" opacity="0.7" />
          <rect x="13.2" y="13.2" width="7.3" height="7.3" rx="2.3" fill={`url(#${tealGrad})`} />
          <circle cx="15.5" cy="15.5" r="1.1" fill="#FFFFFF" opacity="0.85" />
        </g>
      ) : null}

      {name === "courses" ? (
        <g filter={`url(#${shadowId})`}>
          {/* Extruded book cover base */}
          <rect x="3" y="6.6" width="18" height="13.6" rx="2.8" fill="#0B4348" />
          {/* Left sculpted page */}
          <path
            d="M3.6 6.4c0-1.1.9-2 2-2h4.7c.9 0 1.7.7 1.7 1.6v12.2c-.9-.6-2-.9-3.1-.9H5.6c-1.1 0-2-.9-2-2V6.4Z"
            fill={bodyGrad}
          />
          {/* Right sculpted page */}
          <path
            d="M20.4 6.4c0-1.1-.9-2-2-2h-4.7c-.9 0-1.7.7-1.7 1.6v12.2c.9-.6 2-.9 3.1-.9h3.3c1.1 0 2-.9 2-2V6.4Z"
            fill={`url(#${whiteGrad})`}
          />
          {/* Spine & lines */}
          <path d="M12 6v12.2" stroke="#0B4348" strokeWidth="1.2" opacity="0.75" />
          <path d="M5.7 8.4h3.9M5.7 11.4h3.5M14.4 8.4h3.9M14.8 11.4h3.5" stroke="#08363B" strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
          {/* Floating 3D bookmark / jewel */}
          <circle cx="12" cy="4.2" r="2.5" fill={`url(#${tealGrad})`} stroke="#FFFFFF" strokeWidth="0.75" />
          <circle cx="11.3" cy="3.5" r="0.75" fill="#FFFFFF" opacity="0.85" />
        </g>
      ) : null}

      {name === "challenges" ? (
        <g filter={`url(#${shadowId})`}>
          {/* 3D target disc rim */}
          <circle cx="11.5" cy="12.8" r="8.6" fill="#0A3B40" />
          <circle cx="11.5" cy="12.2" r="8.4" fill={bodyGrad} />
          <circle cx="11.5" cy="12.2" r="5.6" fill="#083238" />
          <circle cx="11.5" cy="12.2" r="3.4" fill={`url(#${tealGrad})`} />
          <circle cx="11.5" cy="12.2" r="1.4" fill={`url(#${coralGrad})`} />
          {/* 3D dart shaft & fins */}
          <path d="M12.2 11.5 19.6 4.1" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M16.5 3.6h3.6v3.6l-1.9 1.3-3-3 1.3-1.9Z" fill={`url(#${goldGrad})`} stroke="#FFFFFF" strokeWidth="0.65" strokeLinejoin="round" />
          <circle cx="8" cy="8" r="1.1" fill="#FFFFFF" opacity="0.55" />
        </g>
      ) : null}

      {name === "messages" ? (
        <g filter={`url(#${shadowId})`}>
          {/* Extruded shadow bubble */}
          <path
            d="M4.5 7c0-1.6 1.3-2.9 2.9-2.9h9.8c1.6 0 2.9 1.3 2.9 2.9v7.3c0 1.6-1.3 2.9-2.9 2.9h-5.8l-4 3.1v-3.1h-.1c-1.5-.1-2.8-1.3-2.8-2.9V7Z"
            fill="#0A3B40"
          />
          {/* Main glossy 3D bubble */}
          <path
            d="M4.3 5.8c0-1.5 1.2-2.7 2.7-2.7h10c1.5 0 2.7 1.2 2.7 2.7v7.5c0 1.5-1.2 2.7-2.7 2.7h-6l-4 3v-3H7c-1.5 0-2.7-1.2-2.7-2.7V5.8Z"
            fill={bodyGrad}
          />
          {/* Top rim highlight */}
          <path d="M7.2 4.4h9.5" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" opacity="0.85" />
          {/* 3D indicator orbs */}
          <circle cx="9" cy="9.6" r="1.35" fill={`url(#${tealGrad})`} />
          <circle cx="12.2" cy="9.6" r="1.35" fill="#0B4348" opacity="0.65" />
          <circle cx="15.4" cy="9.6" r="1.35" fill={`url(#${tealGrad})`} />
        </g>
      ) : null}

      {name === "certificates" ? (
        <g filter={`url(#${shadowId})`}>
          {/* Back sheet */}
          <rect x="4.8" y="4" width="12.8" height="16.4" rx="2.5" fill="#0A3B40" />
          {/* Front sculpted certificate */}
          <rect x="4.2" y="3.2" width="12.8" height="16.2" rx="2.4" fill={bodyGrad} />
          <path d="M6.4 4.7h8.2" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" opacity="0.8" />
          <path d="M7.2 8.2h6.4M7.2 11.3h4.5M7.2 14.3h3.6" stroke="#08363B" strokeWidth="1.4" strokeLinecap="round" opacity="0.58" />
          {/* 3D gold ribbon & wax seal */}
          <path d="M15 15.6v5.4l2.1-1.2 2.1 1.2v-5.4" fill={`url(#${coralGrad})`} />
          <circle cx="17.1" cy="14" r="3.4" fill={`url(#${goldGrad})`} stroke="#FFFFFF" strokeWidth="0.9" />
          <circle cx="16.1" cy="13" r="0.9" fill="#FFFFFF" opacity="0.8" />
        </g>
      ) : null}

      {name === "peers" ? (
        <g filter={`url(#${shadowId})`}>
          {/* Back teal-tinted peer */}
          <circle cx="15.8" cy="8.4" r="2.9" fill={`url(#${tealGrad})`} />
          <path d="M12 18.6c.4-2.7 2.2-4.4 4.6-4.4 2.3 0 4 1.7 4.3 4.4H12Z" fill={`url(#${tealGrad})`} opacity="0.9" />
          {/* Front glossy peer */}
          <circle cx="8.9" cy="8.1" r="3.3" fill={`url(#${whiteGrad})`} stroke="#0A3B40" strokeWidth="0.6" />
          <path d="M3.2 19.4c.4-3.3 2.7-5.4 5.7-5.4s5.3 2.1 5.7 5.4H3.2Z" fill={bodyGrad} />
          <circle cx="7.9" cy="7.1" r="0.85" fill="#FFFFFF" opacity="0.85" />
        </g>
      ) : null}

      {name === "promotions" ? (
        <g filter={`url(#${shadowId})`}>
          <path
            d="M12 2.6l2.1 1.6 2.6-.3 1 2.4 2.4 1-.3 2.6 1.6 2.1-1.6 2.1.3 2.6-2.4 1-1 2.4-2.6-.3L12 21.4l-2.1-1.6-2.6.3-1-2.4-2.4-1 .3-2.6L2.6 12l1.6-2.1-.3-2.6 2.4-1 1-2.4 2.6.3L12 2.6Z"
            fill={bodyGrad}
          />
          <circle cx="12" cy="12" r="5.3" fill={`url(#${tealGrad})`} />
          <path d="M9.6 14.4 14.4 9.6" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="9.8" cy="9.8" r="1.1" fill="#FFFFFF" />
          <circle cx="14.2" cy="14.2" r="1.1" fill="#FFFFFF" />
        </g>
      ) : null}

      {name === "notifications" ? (
        <g filter={`url(#${shadowId})`}>
          {/* Clapper */}
          <circle cx="12" cy="18.3" r="2.2" fill={`url(#${tealGrad})`} />
          {/* Bell body */}
          <path
            d="M6.2 10.6a5.8 5.8 0 1 1 11.6 0c0 3.6 1.6 4.7 2.2 5.9H4c.6-1.2 2.2-2.3 2.2-5.9Z"
            fill={bodyGrad}
          />
          <rect x="4" y="15.4" width="16" height="1.8" rx="0.9" fill="#0B4348" opacity="0.35" />
          <path d="M8.4 7.8a3.8 3.8 0 0 1 3.6-2.2" stroke="#FFFFFF" strokeWidth="1.15" strokeLinecap="round" opacity="0.85" />
          {/* 3D badge orb */}
          <circle cx="17.6" cy="6.4" r="3" fill={`url(#${coralGrad})`} stroke="#062D30" strokeWidth="1.1" />
          <circle cx="16.8" cy="5.6" r="0.8" fill="#FFFFFF" opacity="0.85" />
        </g>
      ) : null}

      {name === "settings" ? (
        <g filter={`url(#${shadowId})`}>
          {/* Extruded gear nut base */}
          <path d="M12 3.4l7.5 4.2v9.4L12 21.2l-7.5-4.2V7.6L12 3.4Z" fill="#0A3B40" />
          {/* Front glossy metallic hex */}
          <path d="M12 2.8l7.4 4.2v9.2L12 20.4l-7.4-4.2V7L12 2.8Z" fill={bodyGrad} />
          <circle cx="12" cy="11.6" r="3.6" fill="#062D30" />
          <circle cx="12" cy="11.6" r="2.1" fill={`url(#${tealGrad})`} />
          <circle cx="11.2" cy="10.8" r="0.7" fill="#FFFFFF" opacity="0.85" />
        </g>
      ) : null}

      {name === "logout" ? (
        <g filter={`url(#${shadowId})`}>
          {/* 3D door frame */}
          <rect x="3.8" y="3.8" width="7.2" height="16.4" rx="2.2" fill={bodyGrad} />
          <rect x="5" y="5.4" width="4.4" height="13.2" rx="1.2" fill="#08363B" opacity="0.55" />
          {/* 3D exit arrow pill */}
          <path d="M9.6 12h9.8" stroke={`url(#${tealGrad})`} strokeWidth="2.6" strokeLinecap="round" />
          <path d="m16.2 8.2 3.8 3.8-3.8 3.8" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
    </svg>
  );
}

export function CampHeaderIcon3D({
  name,
  size = 20,
}: {
  name: CampHeaderIconName;
  size?: number;
}) {
  const uid = useSvgUid();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 2px 3px rgba(0, 0, 0, 0.32))" }}
    >
      <defs>
        <linearGradient id={`${uid}-teal`} x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#99F6E4" />
          <stop offset="1" stopColor="#35B5A2" />
        </linearGradient>
        <linearGradient id={`${uid}-light`} x1="5" y1="4" x2="18" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>

      {name === "analytics" ? (
        <>
          <rect x="4.5" y="11" width="3.8" height="8.5" rx="1.9" fill={`url(#${uid}-light)`} />
          <rect x="10.1" y="5" width="3.8" height="14.5" rx="1.9" fill={`url(#${uid}-teal)`} />
          <rect x="15.7" y="8.5" width="3.8" height="11" rx="1.9" fill={`url(#${uid}-light)`} opacity="0.88" />
        </>
      ) : null}

      {name === "completion" ? (
        <>
          <rect x="5" y="4.5" width="14" height="16" rx="3" fill={`url(#${uid}-light)`} />
          <rect x="8.8" y="2.8" width="6.4" height="3.2" rx="1.4" fill={`url(#${uid}-teal)`} />
          <path d="M8.8 12.2 11 14.4 15.6 9.8" stroke="#062D30" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M8.8 16.8h6.4" stroke="#062D30" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
        </>
      ) : null}

      {name === "challenges" ? (
        <>
          <rect x="4" y="5" width="7.2" height="14" rx="2" fill={`url(#${uid}-light)`} />
          <rect x="12.8" y="5" width="7.2" height="14" rx="2" fill={`url(#${uid}-teal)`} />
          <path d="M6.2 9h2.8M6.2 12h2.8M15 9h2.8M15 12h2.8" stroke="#062D30" strokeWidth="1.35" strokeLinecap="round" />
        </>
      ) : null}

      {name === "schedule" ? (
        <>
          <rect x="9.5" y="2.5" width="5" height="2" rx="1" fill={`url(#${uid}-teal)`} />
          <circle cx="12" cy="13" r="7.5" fill={`url(#${uid}-light)`} />
          <circle cx="12" cy="13" r="5.3" fill="#062D30" opacity="0.12" />
          <path d="M12 9.2v4l2.7 1.6" stroke="#062D30" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
    </svg>
  );
}

export function CampTaskIcon3D({
  name,
  size = 20,
}: {
  name: CampTaskIconName;
  size?: number;
}) {
  const uid = useSvgUid();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ filter: "drop-shadow(0 1px 2px rgba(6, 45, 48, 0.25))" }}
    >
      <defs>
        <linearGradient id={`${uid}-dark`} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#115D63" />
          <stop offset="1" stopColor="#041F22" />
        </linearGradient>
        <linearGradient id={`${uid}-mint`} x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#35B5A2" />
          <stop offset="1" stopColor="#062D30" />
        </linearGradient>
      </defs>

      {name === "math" ? (
        <>
          <rect x="4" y="4" width="7" height="7" rx="2" fill={`url(#${uid}-dark)`} />
          <rect x="13" y="4" width="7" height="7" rx="2" fill={`url(#${uid}-mint)`} />
          <rect x="4" y="13" width="7" height="7" rx="2" fill={`url(#${uid}-mint)`} />
          <rect x="13" y="13" width="7" height="7" rx="2" fill={`url(#${uid}-dark)`} />
          <path d="M6.2 7.5h2.6M7.5 6.2v2.6M15.2 7.5h2.6M15.2 16.5h2.6" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : null}

      {name === "programming" ? (
        <>
          <path
            d="M9 5.5c-1.5 0-2.2.8-2.2 2.2v2.2c0 1-.6 1.7-1.6 2.1 1 .4 1.6 1.1 1.6 2.1v2.2c0 1.4.7 2.2 2.2 2.2"
            stroke={`url(#${uid}-dark)`}
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15 5.5c1.5 0 2.2.8 2.2 2.2v2.2c0 1 .6 1.7 1.6 2.1-1 .4-1.6 1.1-1.6 2.1v2.2c0 1.4-.7 2.2-2.2 2.2"
            stroke={`url(#${uid}-mint)`}
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="1.4" fill="#062D30" />
        </>
      ) : null}

      {name === "logical" ? (
        <>
          <path d="M8 7v10M8 10.5c0 2 3.5 2 5 0M16 7v4.5c0 2-2.5 2.5-5 2.5" stroke={`url(#${uid}-dark)`} strokeWidth="2" strokeLinecap="round" />
          <circle cx="8" cy="6.2" r="2.3" fill={`url(#${uid}-mint)`} />
          <circle cx="8" cy="17.8" r="2.3" fill={`url(#${uid}-dark)`} />
          <circle cx="16" cy="6.2" r="2.3" fill={`url(#${uid}-dark)`} />
        </>
      ) : null}

      {name === "verbal" ? (
        <>
          <rect x="4" y="4" width="16" height="16" rx="4.5" fill={`url(#${uid}-dark)`} />
          <text
            x="12"
            y="14.5"
            textAnchor="middle"
            fontSize="7.4"
            fontWeight="800"
            fill="#FFFFFF"
            fontFamily="var(--font-app), sans-serif"
          >
            ABC
          </text>
        </>
      ) : null}

      {name === "reasoning" ? (
        <>
          <rect x="5" y="3.5" width="14" height="17" rx="3" fill={`url(#${uid}-dark)`} />
          <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5" stroke="#99F6E4" strokeWidth="1.7" strokeLinecap="round" />
        </>
      ) : null}

      {name === "development" ? (
        <>
          <path
            d="M12 3.8a6.8 6.8 0 0 0-6.8 6.8c0 2.5 1.3 4.7 3.3 5.9v2.2c0 .8.7 1.5 1.5 1.5h4c.8 0 1.5-.7 1.5-1.5v-2.2c2-1.2 3.3-3.4 3.3-5.9A6.8 6.8 0 0 0 12 3.8Z"
            fill={`url(#${uid}-dark)`}
          />
          <path d="m10 9.6-1.8 1.6L10 12.8M14 9.6l1.8 1.6-1.8 1.6" stroke="#99F6E4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
    </svg>
  );
}

export function CampSearchIcon3D({ size = 16 }: { size?: number }) {
  const uid = useSvgUid();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-lens`} x1="4" y1="4" x2="17" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#35B5A2" stopOpacity="0.28" />
          <stop offset="1" stopColor="#062D30" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      <circle cx="10.8" cy="10.8" r="6.4" fill={`url(#${uid}-lens)`} stroke="#111827" strokeWidth="1.8" />
      <path d="M8.4 8.2a3.3 3.3 0 0 1 3.6-.6" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" opacity="0.85" />
      <path d="m15.6 15.6 4.2 4.2" stroke="#062D30" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}
