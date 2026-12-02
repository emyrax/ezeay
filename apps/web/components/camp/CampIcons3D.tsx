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
  const tealGrad = `${uid}-tg`;
  const goldGrad = `${uid}-gg`;
  const shadowId = `${uid}-sh`;
  const strokeMain = active ? "#FFFFFF" : "#B8D0D2";
  const fillSoft = active ? "rgba(255,255,255,0.22)" : "rgba(184,208,210,0.14)";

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
          ? "drop-shadow(0 2px 5px rgba(53, 181, 162, 0.45))"
          : "drop-shadow(0 2px 3px rgba(0, 0, 0, 0.35))",
      }}
    >
      <defs>
        <linearGradient id={whiteGrad} x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#B8D0D2" />
        </linearGradient>
        <radialGradient id={tealGrad} cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#99F6E4" />
          <stop offset="0.55" stopColor="#35B5A2" />
          <stop offset="1" stopColor="#115D63" />
        </radialGradient>
        <linearGradient id={goldGrad} x1="12" y1="10" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FDE68A" />
          <stop offset="0.6" stopColor="#35B5A2" />
          <stop offset="1" stopColor="#0E7490" />
        </linearGradient>
        <filter id={shadowId} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="1" stdDeviation="0.8" floodColor="#021416" floodOpacity="0.45" />
        </filter>
      </defs>

      {name === "dashboard" ? (
        <g filter={`url(#${shadowId})`}>
          <rect x="3.5" y="3.5" width="7.3" height="7.3" rx="2.3" fill={`url(#${whiteGrad})`} />
          <rect x="4.5" y="4.3" width="4.4" height="1.5" rx="0.75" fill="#FFFFFF" opacity="0.7" />
          <rect x="13.2" y="3.5" width="7.3" height="7.3" rx="2.3" fill={`url(#${whiteGrad})`} />
          <rect x="14.2" y="4.3" width="4.4" height="1.5" rx="0.75" fill="#FFFFFF" opacity="0.7" />
          <rect x="3.5" y="13.2" width="7.3" height="7.3" rx="2.3" fill={`url(#${whiteGrad})`} />
          <rect x="4.5" y="14" width="4.4" height="1.5" rx="0.75" fill="#FFFFFF" opacity="0.7" />
          <rect
            x="13.2"
            y="13.2"
            width="7.3"
            height="7.3"
            rx="2.3"
            fill={active ? `url(#${tealGrad})` : `url(#${whiteGrad})`}
          />
          <circle cx="15.5" cy="15.5" r="1.1" fill="#FFFFFF" opacity="0.75" />
        </g>
      ) : null}

      {name === "courses" ? (
        <g filter={`url(#${shadowId})`}>
          <path
            d="M3.5 7.5c0-1 .8-1.8 1.8-1.8h4.9c1 0 1.8.8 1.8 1.8v11.6c-.8-.7-1.8-1-2.9-1H5.3c-1 0-1.8-.8-1.8-1.8V7.5Z"
            fill={fillSoft}
            stroke={strokeMain}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M20.5 7.5c0-1-.8-1.8-1.8-1.8h-4.9c-1 0-1.8.8-1.8 1.8v11.6c.8-.7 1.8-1 2.9-1h3.8c1 0 1.8-.8 1.8-1.8V7.5Z"
            fill={fillSoft}
            stroke={strokeMain}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path d="M6.2 9.4h3.1M6.2 12.2h3.1M14.7 9.4h3.1M14.7 12.2h3.1" stroke={strokeMain} strokeWidth="1.2" strokeLinecap="round" opacity="0.75" />
          <circle cx="12" cy="4.4" r="2.2" fill={`url(#${tealGrad})`} stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="0.7" />
        </g>
      ) : null}

      {name === "challenges" ? (
        <g filter={`url(#${shadowId})`}>
          <circle cx="11.5" cy="12.5" r="8.2" fill={fillSoft} stroke={strokeMain} strokeWidth="1.4" />
          <circle cx="11.5" cy="12.5" r="5" stroke={strokeMain} strokeWidth="1.35" opacity="0.9" />
          <circle cx="11.5" cy="12.5" r="2.1" fill={`url(#${tealGrad})`} />
          <path d="M12.3 11.7 19.2 4.8" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M16.8 4.4h2.8v2.8l-1.5 1.1-2.4-2.4 1.1-1.5Z" fill={`url(#${tealGrad})`} />
        </g>
      ) : null}

      {name === "messages" ? (
        <g filter={`url(#${shadowId})`}>
          <path
            d="M5 6.2c0-1.5 1.2-2.7 2.7-2.7h9.6c1.5 0 2.7 1.2 2.7 2.7v7.6c0 1.5-1.2 2.7-2.7 2.7H11l-4.2 3.2v-3.2H7.7c-1.5 0-2.7-1.2-2.7-2.7V6.2Z"
            fill={fillSoft}
            stroke={strokeMain}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path d="M7.8 4.9h8.8" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round" />
          <circle cx="9.6" cy="10" r="1.25" fill={`url(#${tealGrad})`} />
          <circle cx="14.4" cy="10" r="1.25" fill="#FFFFFF" opacity="0.9" />
        </g>
      ) : null}

      {name === "certificates" ? (
        <g filter={`url(#${shadowId})`}>
          <rect
            x="4.5"
            y="3.5"
            width="12.6"
            height="16.2"
            rx="2.3"
            fill={fillSoft}
            stroke={strokeMain}
            strokeWidth="1.4"
          />
          <path d="M7.6 8h6.4M7.6 11.2h4.6" stroke={strokeMain} strokeWidth="1.3" strokeLinecap="round" opacity="0.8" />
          <path d="M15.4 15.8v5l1.9-1.1 1.9 1.1v-5" fill={`url(#${goldGrad})`} />
          <circle cx="17.3" cy="14" r="3.1" fill={`url(#${goldGrad})`} stroke="#FFFFFF" strokeWidth="0.9" />
          <circle cx="16.4" cy="13.1" r="0.8" fill="#FFFFFF" opacity="0.7" />
        </g>
      ) : null}

      {name === "peers" ? (
        <g filter={`url(#${shadowId})`}>
          <circle cx="15.2" cy="8.4" r="2.7" fill="rgba(184,208,210,0.22)" stroke={strokeMain} strokeWidth="1.3" />
          <path
            d="M12.2 18.2c.4-2.5 2.2-4.2 4.6-4.2 2.4 0 4.2 1.7 4.4 4.2"
            stroke={strokeMain}
            strokeWidth="1.35"
            strokeLinecap="round"
            opacity="0.82"
          />
          <circle cx="9" cy="8.2" r="3.1" fill={fillSoft} stroke="#FFFFFF" strokeWidth="1.45" />
          <path
            d="M3.6 19c.3-3 2.5-5 5.4-5s5.1 2 5.4 5H3.6Z"
            fill={fillSoft}
            stroke="#FFFFFF"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
        </g>
      ) : null}

      {name === "promotions" ? (
        <g filter={`url(#${shadowId})`}>
          <path
            d="M12 2.8l2.1 1.6 2.6-.3 1 2.4 2.4 1-.3 2.6 1.6 2.1-1.6 2.1.3 2.6-2.4 1-1 2.4-2.6-.3L12 21.2l-2.1-1.6-2.6.3-1-2.4-2.4-1 .3-2.6L2.6 12l1.6-2.1-.3-2.6 2.4-1 1-2.4 2.6.3L12 2.8Z"
            fill={fillSoft}
            stroke={strokeMain}
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M9.2 14.8 14.8 9.2" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="9.6" cy="9.6" r="1.15" fill={`url(#${tealGrad})`} />
          <circle cx="14.4" cy="14.4" r="1.15" fill={`url(#${tealGrad})`} />
        </g>
      ) : null}

      {name === "notifications" ? (
        <g filter={`url(#${shadowId})`}>
          <path
            d="M6.4 10.6a5.6 5.6 0 1 1 11.2 0c0 3.7 1.5 4.8 2 5.8H4.4c.5-1 2-2.1 2-5.8Z"
            fill={fillSoft}
            stroke={strokeMain}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path d="M10 17.8a2 2 0 0 0 4 0" stroke={strokeMain} strokeWidth="1.45" strokeLinecap="round" />
          <circle cx="17.5" cy="6.5" r="2.7" fill="#EF4444" stroke="#062D30" strokeWidth="1.1" />
          <circle cx="16.8" cy="5.8" r="0.7" fill="#FCA5A5" />
        </g>
      ) : null}

      {name === "settings" ? (
        <g filter={`url(#${shadowId})`}>
          <path
            d="M12 3.2l7.2 4.1v9.4L12 20.8l-7.2-4.1V7.3L12 3.2Z"
            fill={fillSoft}
            stroke={strokeMain}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="12" r="3.1" fill="#062D30" stroke={`url(#${whiteGrad})`} strokeWidth="1.45" />
        </g>
      ) : null}

      {name === "logout" ? (
        <g filter={`url(#${shadowId})`}>
          <path
            d="M10.5 4.2H6.3c-1.1 0-2 .9-2 2v11.6c0 1.1.9 2 2 2h4.2"
            stroke={strokeMain}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <rect x="6.5" y="6.3" width="3.5" height="11.4" rx="1" fill={fillSoft} />
          <path d="M11.2 12h8.6" stroke="#FFFFFF" strokeWidth="1.65" strokeLinecap="round" />
          <path d="m16.6 8.6 3.5 3.4-3.5 3.4" stroke={`url(#${tealGrad})`} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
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
