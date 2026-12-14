"use client";

export function ResourceModal3DDefs() {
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
        <linearGradient id="rm-3d-clipboard-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE89E" />
          <stop offset="65%" stopColor="#E5B54F" />
          <stop offset="100%" stopColor="#B58324" />
        </linearGradient>

        <linearGradient id="rm-3d-folder-teal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#48B8B0" />
          <stop offset="70%" stopColor="#19646B" />
          <stop offset="100%" stopColor="#0A353A" />
        </linearGradient>

        <linearGradient id="rm-3d-cloud-silver" x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="15%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#B5C7C5" />
          <stop offset="100%" stopColor="#6E8684" />
        </linearGradient>

        <linearGradient id="rm-3d-rocket-body" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF7B54" />
          <stop offset="55%" stopColor="#FF4D6D" />
          <stop offset="100%" stopColor="#9B1D42" />
        </linearGradient>

        <linearGradient id="rm-3d-rocket-fin" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4CC9F0" />
          <stop offset="100%" stopColor="#3A86FF" />
        </linearGradient>

        <linearGradient id="rm-3d-tab-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.1)" />
        </linearGradient>

        <radialGradient id="rm-3d-glass-lens" cx="30%" cy="25%" r="75%">
          <stop offset="15%" stopColor="rgba(255,255,255,0.92)" />
          <stop offset="70%" stopColor="rgba(173,232,244,0.48)" />
          <stop offset="100%" stopColor="rgba(36,106,115,0.68)" />
        </radialGradient>

        <radialGradient id="rm-3d-globe-surface" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#C8D8D6" />
          <stop offset="100%" stopColor="#7C9491" />
        </radialGradient>

        <linearGradient id="rm-3d-arrow-teal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E6B73" />
          <stop offset="100%" stopColor="#09363D" />
        </linearGradient>

        <filter id="rm-3d-bevel-shadow" x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#072227" floodOpacity="0.32" />
        </filter>
      </defs>
    </svg>
  );
}

export function FolderTabClipboard3DIcon({ size = 48 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#rm-3d-bevel-shadow)", flexShrink: 0 }}
    >
      {/* Back 3D folder leaf */}
      <path
        d="M8 14.5C8 12.6 9.6 11 11.5 11H19l2.4 2.8H35.5C37.4 13.8 39 15.4 39 17.3V36.5C39 38.4 37.4 40 35.5 40H11.5C9.6 40 8 38.4 8 36.5V14.5Z"
        fill="url(#rm-3d-folder-teal)"
        stroke="#082A2F"
        strokeWidth="0.9"
      />

      {/* Golden clipboard protruding from folder */}
      <g transform="rotate(-7 24 22)">
        <rect
          x="13.5"
          y="7"
          width="21"
          height="24"
          rx="3.6"
          fill="url(#rm-3d-clipboard-gold)"
          stroke="#9A6C17"
          strokeWidth="0.9"
        />
        <rect x="16.4" y="10.8" width="15.2" height="17" rx="1.8" fill="#FFFFFF" />
        <path
          d="M19 14.6h10M19 18h8.5M19 21.4h6.5"
          stroke="#899F9D"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Metallic clasp */}
        <rect
          x="19.5"
          y="4.8"
          width="9"
          height="4.4"
          rx="2"
          fill="url(#rm-3d-cloud-silver)"
          stroke="#4F686A"
          strokeWidth="0.8"
        />
        <circle cx="24" cy="7" r="1" fill="#09363D" />
      </g>

      {/* Front 3D dark-teal folder flap */}
      <path
        d="M7.5 22.8C7.5 21.2 8.8 19.9 10.4 19.9H37.6C39.2 19.9 40.5 21.2 40.5 22.8L39 36.6C38.8 38.5 37.2 40 35.3 40H12.7C10.8 40 9.2 38.5 9 36.6L7.5 22.8Z"
        fill="url(#rm-3d-folder-teal)"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="0.9"
      />
      <path
        d="M10.4 20.6H37.6"
        stroke="url(#rm-3d-tab-rim)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Small golden crest badge on front flap */}
      <path
        d="M21 27.6c1.5.5 3 .5 3 2.5 0-2 1.5-2 3-2.5l-.9 3.6c-.8-.3-1.4-.1-2.1.6-.7-.7-1.3-.9-2.1-.6l-.9-3.6Z"
        fill="url(#rm-3d-clipboard-gold)"
        stroke="#8C6014"
        strokeWidth="0.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ResourceFolderTabHeaderCutout() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: 54,
        background: "#09363D",
        overflow: "hidden",
      }}
    >
      <svg
        width="100%"
        height="54"
        viewBox="0 0 660 54"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{ display: "block", width: "100%", height: "100%" }}
      >
        <defs>
          <linearGradient id="rm-tab-surface" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8FAEA9" />
            <stop offset="58%" stopColor="#C6D4D2" />
            <stop offset="100%" stopColor="#EEF2F1" />
          </linearGradient>
        </defs>
        <path
          d="M 0 0 L 215 0 C 228 0 238 40 265 40 L 636 40 C 650 40 660 46 660 54 L 0 54 Z"
          fill="url(#rm-tab-surface)"
        />
        <path
          d="M 0 1 L 215 1 C 228 1 238 40.6 265 40.6 L 660 40.6"
          fill="none"
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="1"
        />
      </svg>

      <div
        style={{
          position: "absolute",
          left: 82,
          top: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <FolderTabClipboard3DIcon size={46} />
      </div>
    </div>
  );
}

export function CloudUpload3DIcon({ size = 44 }: { size?: number }) {
  const height = Math.round((size * 32) / 44);
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 44 32"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#rm-3d-bevel-shadow)", flexShrink: 0 }}
    >
      {/* Sculpted 3D cloud */}
      <path
        d="M12.5 27.5h20.4c4.3 0 7.6-3.1 7.6-7.1 0-3.6-2.7-6.5-6.2-7C33.4 7.7 28.7 3.5 22.9 3.5c-5.4 0-9.9 3.6-11.2 8.6-4.1.6-7.2 4-7.2 8.1 0 4.2 3.5 7.3 8 7.3Z"
        fill="url(#rm-3d-cloud-silver)"
        stroke="#6B8280"
        strokeWidth="0.9"
      />
      {/* Top specular highlight */}
      <path
        d="M13.5 13c1.2-4 4.9-7 9.4-7 4.7 0 8.5 3.1 9.6 7.3"
        stroke="rgba(255,255,255,0.88)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Dark-teal 3D upward arrow */}
      <path
        d="M22 12.2 17 17.4h3.2v7h3.6v-7H27L22 12.2Z"
        fill="url(#rm-3d-arrow-teal)"
        stroke="#FFFFFF"
        strokeWidth="0.65"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Globe3DLanguageIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0 }}
    >
      <circle
        cx="10"
        cy="10"
        r="8.2"
        fill="url(#rm-3d-globe-surface)"
        stroke="#1C3D42"
        strokeWidth="1.2"
      />
      <ellipse cx="10" cy="10" rx="3.7" ry="8.2" stroke="#1C3D42" strokeWidth="1.15" />
      <path d="M2.2 10h15.6M3.6 6.2h12.8M3.6 13.8h12.8" stroke="#1C3D42" strokeWidth="1.05" />
      <path
        d="M5.5 4.8a6.2 6.2 0 0 1 4.2-1.7"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Rocket3DShareIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, filter: "url(#rm-3d-bevel-shadow)" }}
    >
      <path d="m7.2 14.5-3.2 1.2 1.2 3.2 2.9-.8" fill="url(#rm-3d-rocket-fin)" />
      <path d="m14.8 18.8 1.2 3.2 3.2-1.2-.8-2.9" fill="url(#rm-3d-rocket-fin)" />
      <path
        d="M20.2 3.8c-4.6.2-9 2.5-11.8 6.3l-2 2.8 4.7 4.7 2.8-2c3.8-2.8 6.1-7.2 6.3-11.8Z"
        fill="url(#rm-3d-rocket-body)"
        stroke="rgba(255,255,255,0.7)"
        strokeWidth="0.9"
      />
      <circle
        cx="14.5"
        cy="9.5"
        r="2.2"
        fill="url(#rm-3d-glass-lens)"
        stroke="#FFFFFF"
        strokeWidth="0.9"
      />
      <path d="M5.6 15.8 3.2 20.8l5-2.4-2.6-2.6Z" fill="url(#rm-3d-clipboard-gold)" />
    </svg>
  );
}

export function Close3DCircleButton({
  onClick,
  size = 32,
}: {
  onClick: () => void;
  size?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close share resource modal"
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        border: "none",
        padding: 0,
        background: "transparent",
        cursor: "pointer",
        flexShrink: 0,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        style={{ filter: "url(#rm-3d-bevel-shadow)" }}
      >
        <circle cx="16" cy="16" r="15" fill="#89A5A2" />
        <circle cx="16" cy="16" r="14.3" stroke="url(#rm-3d-tab-rim)" strokeWidth="1.2" />
        <path
          d="m11.8 11.8 8.4 8.4M20.2 11.8l-8.4 8.4"
          stroke="#102024"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}

export function ProjectLogo({ size = 34 }: { size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/yuinx-logo.webp"
      alt="Yuinx"
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
        borderRadius: 9,
        display: "block",
      }}
    />
  );
}

export function NavRail3DGridToggle({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 38 38"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#rm-3d-bevel-shadow)", flexShrink: 0 }}
    >
      <rect x="1" y="1" width="36" height="36" rx="11" fill="#09363D" />
      <rect
        x="1.6"
        y="1.6"
        width="34.8"
        height="34.8"
        rx="10.4"
        stroke="url(#rm-3d-tab-rim)"
        strokeWidth="1"
      />
      <rect x="10.5" y="10.5" width="7" height="7" rx="2" fill="#E6F5F3" />
      <rect x="20.5" y="10.5" width="7" height="7" rx="2" fill="#A6DDD6" />
      <rect x="10.5" y="20.5" width="7" height="7" rx="2" fill="#A6DDD6" />
      <rect x="20.5" y="20.5" width="7" height="7" rx="2" fill="#48D8B8" />
    </svg>
  );
}
