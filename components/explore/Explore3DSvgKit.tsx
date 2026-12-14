"use client";

export function ExploreSvg3DDefs() {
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
        <linearGradient id="exp-3d-teal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#48D8B8" />
          <stop offset="55%" stopColor="#156E74" />
          <stop offset="100%" stopColor="#083A3E" />
        </linearGradient>

        <linearGradient id="exp-3d-pink" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF85A1" />
          <stop offset="55%" stopColor="#E6396B" />
          <stop offset="100%" stopColor="#9B1D42" />
        </linearGradient>

        <linearGradient id="exp-3d-green" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#80ED99" />
          <stop offset="55%" stopColor="#38B000" />
          <stop offset="100%" stopColor="#006400" />
        </linearGradient>

        <linearGradient id="exp-3d-blue" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#90E0EF" />
          <stop offset="55%" stopColor="#0077B6" />
          <stop offset="100%" stopColor="#03045E" />
        </linearGradient>

        <linearGradient id="exp-3d-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE66D" />
          <stop offset="55%" stopColor="#F4A261" />
          <stop offset="100%" stopColor="#E76F51" />
        </linearGradient>

        <linearGradient id="exp-3d-pdf-red" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF758F" />
          <stop offset="55%" stopColor="#D90429" />
          <stop offset="100%" stopColor="#8D0801" />
        </linearGradient>

        <linearGradient id="exp-glass-highlight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.8)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.05)" />
        </linearGradient>

        <linearGradient id="exp-3d-ice" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#E7F3F2" />
          <stop offset="100%" stopColor="#BFD0CE" />
        </linearGradient>

        <linearGradient id="exp-3d-charcoal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B4244" />
          <stop offset="55%" stopColor="#1E2426" />
          <stop offset="100%" stopColor="#0D1112" />
        </linearGradient>

        <filter id="exp-3d-shadow" x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#04181C" floodOpacity="0.22" />
        </filter>
      </defs>
    </svg>
  );
}

export type ExploreRail3DVariant =
  | "grid-toggle"
  | "dashboard"
  | "quests"
  | "courses"
  | "chat"
  | "documents"
  | "peers-community"
  | "settings"
  | "logout";

export function ExploreRail3DIcon({
  variant,
  active = false,
  size = 21,
}: {
  variant: ExploreRail3DVariant;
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
        style={{ filter: "url(#exp-3d-shadow)" }}
      >
        <rect x="2" y="2" width="32" height="32" rx="10" fill="url(#exp-3d-ice)" />
        <rect
          x="2.6"
          y="2.6"
          width="30.8"
          height="30.8"
          rx="9.4"
          stroke="url(#exp-glass-highlight)"
          strokeWidth="1.2"
        />
        <rect x="9.5" y="9.5" width="7" height="7" rx="2.1" fill="#082A30" />
        <rect x="19.5" y="9.5" width="7" height="7" rx="2.1" fill="#082A30" />
        <rect x="9.5" y="19.5" width="7" height="7" rx="2.1" fill="#082A30" />
        <rect x="19.5" y="19.5" width="7" height="7" rx="2.1" fill="url(#exp-3d-teal)" />
        <path d="M11 11.2h4" stroke="rgba(255,255,255,0.45)" strokeWidth="1" strokeLinecap="round" />
      </svg>
    );
  }

  const strokeTone = active ? "#FFFFFF" : "#A7C4C7";
  const plateFill = active ? "rgba(72, 216, 184, 0.28)" : "rgba(255, 255, 255, 0.06)";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#exp-3d-shadow)" }}
    >
      {variant === "dashboard" ? (
        <>
          <rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2.2" fill={plateFill} stroke={strokeTone} strokeWidth="1.4" />
          <rect x="13.3" y="3.5" width="7.2" height="7.2" rx="2.2" fill={plateFill} stroke={strokeTone} strokeWidth="1.4" />
          <rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2.2" fill={plateFill} stroke={strokeTone} strokeWidth="1.4" />
          <rect x="13.3" y="13.3" width="7.2" height="7.2" rx="2.2" fill="url(#exp-3d-teal)" />
        </>
      ) : null}

      {variant === "quests" ? (
        <>
          <circle cx="12" cy="12" r="8.6" fill={plateFill} stroke={strokeTone} strokeWidth="1.4" />
          <circle cx="12" cy="12" r="5" stroke={strokeTone} strokeWidth="1.3" />
          <circle cx="12" cy="12" r="2.2" fill="url(#exp-3d-teal)" />
          <path d="M6.8 6.4a8.2 8.2 0 0 1 5.2-2.2" stroke="url(#exp-glass-highlight)" strokeWidth="1.1" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "courses" ? (
        <>
          <path
            d="M3.5 7.2c0-1 .8-1.8 1.8-1.8h4.9c1 0 1.8.8 1.8 1.8v11.6c-.8-.7-1.8-1-2.9-1H5.3c-1 0-1.8-.8-1.8-1.8V7.2Z"
            fill={plateFill}
            stroke={strokeTone}
            strokeWidth="1.4"
          />
          <path
            d="M20.5 7.2c0-1-.8-1.8-1.8-1.8h-4.9c-1 0-1.8.8-1.8 1.8v11.6c.8-.7 1.8-1 2.9-1h3.8c1 0 1.8-.8 1.8-1.8V7.2Z"
            fill={plateFill}
            stroke={strokeTone}
            strokeWidth="1.4"
          />
          <circle cx="12" cy="4.4" r="2" fill="url(#exp-3d-teal)" />
        </>
      ) : null}

      {variant === "chat" ? (
        <>
          <path
            d="M4.5 6.4A2.6 2.6 0 0 1 7.1 3.8h9.8a2.6 2.6 0 0 1 2.6 2.6v7.4a2.6 2.6 0 0 1-2.6 2.6H11l-4 3.2v-3.2A2.6 2.6 0 0 1 4.5 13.8V6.4Z"
            fill={plateFill}
            stroke={strokeTone}
            strokeWidth="1.45"
          />
          <circle cx="9.4" cy="10.1" r="1.25" fill="url(#exp-3d-teal)" />
          <circle cx="14.6" cy="10.1" r="1.25" fill="#FFFFFF" opacity="0.88" />
        </>
      ) : null}

      {variant === "documents" ? (
        <>
          <rect x="5" y="3.6" width="14" height="16.8" rx="2.6" fill={plateFill} stroke={strokeTone} strokeWidth="1.4" />
          <path d="M8.5 9h7M8.5 12.5h7M8.5 16h4.5" stroke={strokeTone} strokeWidth="1.35" strokeLinecap="round" />
          <circle cx="17.2" cy="16.2" r="2.6" fill="url(#exp-3d-teal)" />
        </>
      ) : null}

      {variant === "peers-community" ? (
        <>
          <circle cx="15.3" cy="8.6" r="2.7" fill={plateFill} stroke={strokeTone} strokeWidth="1.35" />
          <path d="M12.6 18.4c.5-2.4 2.2-4 4.5-4s4 1.6 4.3 4" stroke={strokeTone} strokeWidth="1.35" strokeLinecap="round" />
          <circle cx="9" cy="8.2" r="3.1" fill={plateFill} stroke="#FFFFFF" strokeWidth="1.45" />
          <path
            d="M3.6 19c.4-2.9 2.6-4.8 5.4-4.8s5 1.9 5.4 4.8H3.6Z"
            fill="url(#exp-3d-teal)"
            fillOpacity="0.65"
            stroke="#FFFFFF"
            strokeWidth="1.4"
          />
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
          <circle cx="12" cy="12" r="3" fill="url(#exp-3d-teal)" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.1" />
        </>
      ) : null}

      {variant === "logout" ? (
        <>
          <path d="M10.5 4.2H6.3a2 2 0 0 0-2 2v11.6a2 2 0 0 0 2 2h4.2" stroke={strokeTone} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M11 12h8.5" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
          <path d="m16.4 8.6 3.5 3.4-3.5 3.4" stroke="url(#exp-3d-teal)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}
    </svg>
  );
}

export type ExploreDrawer3DVariant =
  | "discover-peers"
  | "explore-feeds"
  | "resources"
  | "saved-posts"
  | "study-groups"
  | "shared-documents";

export function ExploreDrawer3DIcon({
  variant,
  active = false,
  size = 18,
}: {
  variant: ExploreDrawer3DVariant;
  active?: boolean;
  size?: number;
}) {
  const stroke = active ? "#102024" : "#3E5155";
  const fill = active ? "url(#exp-3d-teal)" : "rgba(21, 110, 116, 0.16)";

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {variant === "discover-peers" ? (
        <>
          <path
            d="M4.2 10.6 12 4.2l7.8 6.4v8.1a1.7 1.7 0 0 1-1.7 1.7H5.9a1.7 1.7 0 0 1-1.7-1.7v-8.1Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <rect x="9.8" y="13.5" width="4.4" height="6.9" rx="1.2" fill="#FFFFFF" stroke={stroke} strokeWidth="1.2" />
        </>
      ) : null}

      {variant === "explore-feeds" ? (
        <>
          <rect x="4" y="4.5" width="16" height="15" rx="3" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <rect x="7" y="8" width="4.5" height="4.5" rx="1" fill="#FFFFFF" stroke={stroke} strokeWidth="1.2" />
          <path d="M13.5 8.8h4M13.5 11.8h4M7 15.5h10.5" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "resources" ? (
        <>
          <path d="M12 4 4.5 7.8 12 11.6l7.5-3.8L12 4Z" fill={fill} stroke={stroke} strokeWidth="1.45" strokeLinejoin="round" />
          <path d="M4.5 12 12 15.8l7.5-3.8" stroke={stroke} strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M4.5 16 12 19.8l7.5-3.8" stroke={stroke} strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}

      {variant === "saved-posts" ? (
        <>
          <path
            d="M6.5 4.2h11a1.5 1.5 0 0 1 1.5 1.5v14.5l-7-4-7 4V5.7a1.5 1.5 0 0 1 1.5-1.5Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M9 7.2h6" stroke="url(#exp-glass-highlight)" strokeWidth="1.2" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "study-groups" ? (
        <>
          <circle cx="9.2" cy="8.6" r="2.9" fill={fill} stroke={stroke} strokeWidth="1.45" />
          <path d="M4 18.6c.4-2.7 2.5-4.4 5.2-4.4s4.8 1.7 5.2 4.4" stroke={stroke} strokeWidth="1.45" strokeLinecap="round" />
          <circle cx="15.8" cy="9.4" r="2.3" stroke={stroke} strokeWidth="1.35" />
          <path d="M14.8 14.8c2.2 0 4.1 1.3 4.6 3.8" stroke={stroke} strokeWidth="1.35" strokeLinecap="round" />
        </>
      ) : null}

      {variant === "shared-documents" ? (
        <>
          <path
            d="M6 3.8h8.2L18 7.6v12.6a1.6 1.6 0 0 1-1.6 1.6H6A1.6 1.6 0 0 1 4.4 20.2V5.4A1.6 1.6 0 0 1 6 3.8Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path d="M8.5 12h7M8.5 15.5h5" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  );
}

export function Stat3DCalendarIcon({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#exp-3d-shadow)", flexShrink: 0 }}
    >
      <rect x="3" y="6" width="22" height="19" rx="5" fill="url(#exp-3d-ice)" />
      <path d="M3 10.5C3 7.9 5 6 7.6 6h12.8C23 6 25 7.9 25 10.5V12H3v-1.5Z" fill="url(#exp-3d-pink)" />
      <rect x="7.5" y="3.2" width="3" height="5" rx="1.5" fill="url(#exp-3d-pink)" stroke="#FFFFFF" strokeWidth="0.8" />
      <rect x="17.5" y="3.2" width="3" height="5" rx="1.5" fill="url(#exp-3d-pink)" stroke="#FFFFFF" strokeWidth="0.8" />
      <path d="M5.5 7.5h17" stroke="url(#exp-glass-highlight)" strokeWidth="1.1" strokeLinecap="round" />
      <rect x="7.5" y="15" width="4" height="3.5" rx="1" fill="url(#exp-3d-pink)" opacity="0.8" />
      <rect x="13" y="15" width="7.5" height="3.5" rx="1" fill="#C9D7D5" />
    </svg>
  );
}

export function Stat3DBookStackIcon({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#exp-3d-shadow)", flexShrink: 0 }}
    >
      <path d="M4 17.5 14 13l10 4.5-10 4.8L4 17.5Z" fill="url(#exp-3d-green)" />
      <path d="M4 17.5v3.2l10 4.6v-3L4 17.5Z" fill="#0A5C2B" />
      <path d="M24 17.5v3.2l-10 4.6v-3l10-4.8Z" fill="#DCFCE7" />
      <path d="M4 12 14 7.5 24 12l-10 4.8L4 12Z" fill="url(#exp-3d-teal)" />
      <path d="M4 12v3l10 4.6v-2.8L4 12Z" fill="#0B4F54" />
      <path d="M24 12v3l-10 4.6v-2.8L24 12Z" fill="#E6FFFA" />
      <path d="M7.5 11.2 14 8.3l5.5 2.5" stroke="url(#exp-glass-highlight)" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

export function Stat3DPeersGroupIcon({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#exp-3d-shadow)", flexShrink: 0 }}
    >
      <circle cx="17.5" cy="9.8" r="3.4" fill="url(#exp-3d-blue)" opacity="0.82" />
      <path d="M12.5 22c.4-3.4 2.5-5.6 5.4-5.6 2.9 0 4.8 2.2 5.1 5.6H12.5Z" fill="url(#exp-3d-blue)" opacity="0.82" />
      <circle cx="10.8" cy="9.2" r="4" fill="url(#exp-3d-blue)" stroke="#FFFFFF" strokeWidth="0.9" />
      <path d="M4.5 23c.5-4 3-6.6 6.3-6.6s5.8 2.6 6.3 6.6H4.5Z" fill="url(#exp-3d-blue)" stroke="#FFFFFF" strokeWidth="0.9" />
      <circle cx="9.4" cy="7.8" r="1.2" fill="rgba(255,255,255,0.65)" />
    </svg>
  );
}

export function Promo3DGiftBoxIllustration({ width = 120, height = 80 }: { width?: number; height?: number }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 120 80"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#exp-3d-shadow)", display: "block" }}
    >
      <ellipse cx="60" cy="72" rx="34" ry="5.5" fill="rgba(4,24,28,0.34)" />
      <path d="M32 34h56v32a6 6 0 0 1-6 6H38a6 6 0 0 1-6-6V34Z" fill="url(#exp-3d-teal)" />
      <path d="M28 25a5 5 0 0 1 5-5h54a5 5 0 0 1 5 5v9H28v-9Z" fill="url(#exp-3d-ice)" />
      <rect x="53" y="20" width="14" height="52" fill="url(#exp-3d-gold)" />
      <rect x="28" y="25" width="64" height="5" fill="url(#exp-3d-gold)" opacity="0.9" />
      <path
        d="M60 20c-8 0-15-5-13-11 2-5 10-3 13 6 3-9 11-11 13-6 2 6-5 11-13 11Z"
        fill="url(#exp-3d-gold)"
        stroke="#FFFFFF"
        strokeOpacity="0.65"
        strokeWidth="1"
      />
      <circle cx="23" cy="18" r="2.2" fill="#FFE66D" />
      <circle cx="97" cy="16" r="2.5" fill="#90E0EF" />
      <path d="M98 46l1.5 3.6 3.6 1.5-3.6 1.5-1.5 3.6-1.5-3.6-3.6-1.5 3.6-1.5L98 46Z" fill="#FFFFFF" opacity="0.85" />
    </svg>
  );
}

export function Attachment3DBadge({
  kind,
  size = 34,
}: {
  kind: "figma" | "pdf" | "doc";
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, filter: "url(#exp-3d-shadow)" }}
    >
      {kind === "figma" ? (
        <>
          <rect x="2" y="2" width="32" height="32" rx="9" fill="url(#exp-3d-charcoal)" />
          <rect x="2.6" y="2.6" width="30.8" height="30.8" rx="8.4" stroke="url(#exp-glass-highlight)" strokeWidth="1" />
          <rect x="11" y="7.5" width="7" height="7" rx="3.5" fill="url(#exp-3d-pink)" />
          <rect x="18" y="7.5" width="7" height="7" rx="3.5" fill="url(#exp-3d-gold)" />
          <rect x="11" y="14.5" width="7" height="7" rx="3.5" fill="url(#exp-3d-blue)" />
          <circle cx="21.5" cy="18" r="3.5" fill="url(#exp-3d-teal)" />
          <path d="M11 25a3.5 3.5 0 0 1 3.5-3.5H18v3.5a3.5 3.5 0 1 1-7 0Z" fill="url(#exp-3d-green)" />
        </>
      ) : null}

      {kind === "pdf" ? (
        <>
          <path
            d="M7 4h14l8 8v18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z"
            fill="url(#exp-3d-ice)"
            stroke="#D6DFDD"
            strokeWidth="1"
          />
          <path d="M21 4l8 8h-6a2 2 0 0 1-2-2V4Z" fill="#CBD7D5" />
          <rect x="5" y="19" width="24" height="10" rx="3" fill="url(#exp-3d-pdf-red)" />
          <text
            x="17"
            y="26.2"
            textAnchor="middle"
            fontSize="7"
            fontWeight="800"
            fill="#FFFFFF"
            fontFamily="var(--font-app), sans-serif"
          >
            PDF
          </text>
        </>
      ) : null}

      {kind === "doc" ? (
        <>
          <rect x="3" y="3" width="30" height="30" rx="9" fill="url(#exp-3d-teal)" />
          <rect x="3.6" y="3.6" width="28.8" height="28.8" rx="8.4" stroke="url(#exp-glass-highlight)" strokeWidth="1" />
          <path d="M11 13h14M11 18h14M11 23h9" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
        </>
      ) : null}
    </svg>
  );
}

export function Resource3DCoverThumb({
  title,
  variant = "dark",
  thumbnailUrl,
}: {
  title: string;
  variant?: "dark" | "teal";
  thumbnailUrl?: string;
}) {
  if (thumbnailUrl) {
    return (
      <div
        style={{
          width: 84,
          height: 96,
          borderRadius: 14,
          overflow: "hidden",
          flexShrink: 0,
          boxShadow: "0 8px 18px rgba(8, 42, 48, 0.16)",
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

  const shortWords = title.split(/\s+/).slice(0, 3);
  const bg = variant === "dark" ? "url(#exp-3d-charcoal)" : "url(#exp-3d-teal)";

  return (
    <svg
      width={84}
      height={96}
      viewBox="0 0 84 96"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, filter: "url(#exp-3d-shadow)" }}
    >
      <rect x="3" y="3" width="78" height="90" rx="13" fill={bg} />
      <rect x="3" y="3" width="10" height="90" rx="5" fill="rgba(0,0,0,0.22)" />
      <rect
        x="4"
        y="4"
        width="76"
        height="88"
        rx="12"
        stroke="url(#exp-glass-highlight)"
        strokeWidth="1.2"
      />
      <text
        x="16"
        y="25"
        fontSize="10"
        fontWeight="700"
        fill="#FFFFFF"
        fontFamily="var(--font-app), sans-serif"
      >
        {shortWords[0] ?? "Study"}
      </text>
      <text
        x="16"
        y="37"
        fontSize="9.5"
        fontWeight="600"
        fill="rgba(255,255,255,0.85)"
        fontFamily="var(--font-app), sans-serif"
      >
        {shortWords[1] ?? "Guide"}
      </text>

      {variant === "dark" ? (
        <g opacity="0.48">
          <rect x="26" y="48" width="22" height="10" rx="3" stroke="#F4A261" strokeWidth="1.3" />
          <rect x="16" y="66" width="18" height="10" rx="3" stroke="#F4A261" strokeWidth="1.3" />
          <rect x="44" y="66" width="18" height="10" rx="3" stroke="#F4A261" strokeWidth="1.3" />
          <path d="M37 58v4M25 62h28M25 62v4M53 62v4" stroke="#F4A261" strokeWidth="1.2" />
        </g>
      ) : (
        <>
          <circle cx="58" cy="63" r="18" fill="url(#exp-3d-gold)" opacity="0.24" />
          <text
            x="56"
            y="72"
            textAnchor="middle"
            fontSize="30"
            fontWeight="800"
            fill="url(#exp-3d-gold)"
            fontFamily="var(--font-app), sans-serif"
          >
            2
          </text>
        </>
      )}
    </svg>
  );
}

export function ExploreSearch3DIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.6" cy="10.6" r="6.3" fill="rgba(21,110,116,0.16)" stroke="#102024" strokeWidth="1.8" />
      <path d="M8.3 8.1a3.2 3.2 0 0 1 3.5-.5" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
      <path d="m15.4 15.4 4.4 4.4" stroke="#082A30" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

export function ExploreAction3DIcon({
  kind,
  active = false,
  size = 15,
}: {
  kind: "bookmark" | "heart" | "comment" | "download" | "plus" | "star" | "check" | "arrow-up-right" | "chevron-down" | "more" | "close";
  active?: boolean;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={{ flexShrink: 0 }}>
      {kind === "bookmark" ? (
        <path
          d="M6.5 4.2h11a1.4 1.4 0 0 1 1.4 1.4v14.2l-6.9-3.9-6.9 3.9V5.6a1.4 1.4 0 0 1 1.4-1.4Z"
          fill={active ? "url(#exp-3d-teal)" : "rgba(21,110,116,0.14)"}
          stroke={active ? "#156E74" : "#102024"}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      ) : null}

      {kind === "heart" ? (
        <path
          d="M12 20s-7-4.5-7-9.1a4 4 0 0 1 7-2.5 4 4 0 0 1 7 2.5C19 15.5 12 20 12 20Z"
          fill={active ? "url(#exp-3d-pink)" : "rgba(230,57,107,0.14)"}
          stroke={active ? "#E6396B" : "#102024"}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      ) : null}

      {kind === "comment" ? (
        <path
          d="M4.5 6.4A2.5 2.5 0 0 1 7 3.9h10a2.5 2.5 0 0 1 2.5 2.5v7.2a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.2v-3.2A2.5 2.5 0 0 1 4.5 13.6V6.4Z"
          fill="rgba(21,110,116,0.14)"
          stroke="#102024"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      ) : null}

      {kind === "download" ? (
        <>
          <path d="M12 4.5v10m0 0-4-4m4 4 4-4" stroke="#156E74" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5 18.5h14" stroke="#102024" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : null}

      {kind === "plus" ? (
        <>
          <circle cx="12" cy="12" r="9" fill="rgba(21,110,116,0.14)" stroke="#102024" strokeWidth="1.5" />
          <path d="M12 8v8M8 12h8" stroke="#102024" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : null}

      {kind === "star" ? (
        <path
          d="M12 2.8 14.8 8.5l6.2.9-4.5 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L3 9.4l6.2-.9L12 2.8Z"
          fill="url(#exp-3d-gold)"
        />
      ) : null}

      {kind === "check" ? (
        <>
          <circle cx="12" cy="12" r="9.5" fill="url(#exp-3d-teal)" />
          <path d="m8.2 12.2 2.6 2.6 5-5.2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : null}

      {kind === "arrow-up-right" ? (
        <path d="M7 17 17 7M9 7h8v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      ) : null}

      {kind === "chevron-down" ? (
        <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      ) : null}

      {kind === "more" ? (
        <>
          <circle cx="6" cy="12" r="1.5" fill="#5C6F73" />
          <circle cx="12" cy="12" r="1.5" fill="#5C6F73" />
          <circle cx="18" cy="12" r="1.5" fill="#5C6F73" />
        </>
      ) : null}

      {kind === "close" ? (
        <path d="M6 6l12 12M18 6 6 18" stroke="#5C6F73" strokeWidth="2" strokeLinecap="round" />
      ) : null}
    </svg>
  );
}
