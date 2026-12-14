"use client";

export function QuestModal3DDefs() {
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
        <linearGradient id="qm-3d-clipboard-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE89E" />
          <stop offset="65%" stopColor="#E5B54F" />
          <stop offset="100%" stopColor="#B58324" />
        </linearGradient>

        <linearGradient id="qm-3d-folder-teal" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#52B2B8" />
          <stop offset="70%" stopColor="#246A73" />
          <stop offset="100%" stopColor="#113E44" />
        </linearGradient>

        <radialGradient id="qm-3d-glass-lens" cx="30%" cy="25%" r="75%">
          <stop offset="15%" stopColor="rgba(255,255,255,0.9)" />
          <stop offset="70%" stopColor="rgba(173,232,244,0.45)" />
          <stop offset="100%" stopColor="rgba(36,106,115,0.65)" />
        </radialGradient>

        <linearGradient id="qm-3d-mic-silver" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#B8D4D8" />
          <stop offset="100%" stopColor="#6C9196" />
        </linearGradient>

        <linearGradient id="qm-3d-rocket-body" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF7B54" />
          <stop offset="55%" stopColor="#FF4D6D" />
          <stop offset="100%" stopColor="#9B1D42" />
        </linearGradient>

        <linearGradient id="qm-3d-rocket-fin" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4CC9F0" />
          <stop offset="100%" stopColor="#3A86FF" />
        </linearGradient>

        <linearGradient id="qm-3d-tab-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.1)" />
        </linearGradient>

        <filter id="qm-3d-bevel-shadow" x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#072227" floodOpacity="0.3" />
        </filter>
      </defs>
    </svg>
  );
}

export function FolderTabQuest3DIcon({ size = 48 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      style={{ filter: "url(#qm-3d-bevel-shadow)", flexShrink: 0 }}
    >
      <rect x="3" y="4" width="42" height="40" rx="11" fill="#8FB0AC" />
      <rect
        x="3.6"
        y="4.6"
        width="40.8"
        height="38.8"
        rx="10.4"
        stroke="url(#qm-3d-tab-rim)"
        strokeWidth="1.2"
      />
      <rect x="6" y="38" width="36" height="4" rx="2" fill="rgba(7, 34, 39, 0.22)" />

      {/* Extruded clipboard */}
      <rect
        x="11"
        y="10"
        width="24"
        height="28"
        rx="4"
        fill="url(#qm-3d-clipboard-gold)"
        stroke="#8F6214"
        strokeWidth="0.9"
      />
      <rect x="14.5" y="14" width="17" height="20" rx="2" fill="#FFFFFF" />
      <path d="M17.5 18.5h11M17.5 22.5h8" stroke="#94A9A6" strokeWidth="1.5" strokeLinecap="round" />

      {/* Metallic top clasp */}
      <rect x="18" y="7" width="10" height="5" rx="2.2" fill="url(#qm-3d-mic-silver)" stroke="#4E6F73" strokeWidth="0.8" />
      <circle cx="23" cy="9.5" r="1.2" fill="#113E44" />

      {/* 3D Magnifying Glass */}
      <path
        d="M28.5 29.5 34.5 35.5"
        stroke="url(#qm-3d-folder-teal)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle
        cx="25"
        cy="26"
        r="7.2"
        fill="url(#qm-3d-glass-lens)"
        stroke="url(#qm-3d-folder-teal)"
        strokeWidth="2.4"
      />
      <path
        d="M21.5 23.2a4.6 4.6 0 0 1 4.8-1.1"
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FolderTabHeaderCutout() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: 60,
        background: "#09363D",
        overflow: "hidden",
      }}
    >
      <svg
        width="100%"
        height="60"
        viewBox="0 0 680 60"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{ display: "block", width: "100%", height: "100%" }}
      >
        <defs>
          <linearGradient id="qm-tab-surface" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#9DB2B0" />
            <stop offset="55%" stopColor="#C8D5D3" />
            <stop offset="100%" stopColor="#EEF2F1" />
          </linearGradient>
        </defs>
        <path
          d="M 0 0 L 204 0 C 228 0 236 46 266 46 L 680 46 L 680 60 L 0 60 Z"
          fill="url(#qm-tab-surface)"
        />
        <path
          d="M 0 1 L 204 1 C 228 1 236 46.5 266 46.5 L 680 46.5"
          fill="none"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="1"
        />
      </svg>

      <div
        style={{
          position: "absolute",
          left: 84,
          top: 5,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <FolderTabQuest3DIcon size={48} />
      </div>
    </div>
  );
}

export function Mic3DRecordIcon({
  isRecording = false,
  size = 18,
}: {
  isRecording?: boolean;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, filter: "url(#qm-3d-bevel-shadow)" }}
    >
      <rect
        x="8.5"
        y="3"
        width="7"
        height="11.5"
        rx="3.5"
        fill={isRecording ? "url(#qm-3d-rocket-body)" : "url(#qm-3d-mic-silver)"}
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="0.9"
      />
      <path d="M10.4 5.5v4.5" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" opacity="0.8" />
      <path
        d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.2M8.8 21.2h6.4"
        stroke="url(#qm-3d-mic-silver)"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Rocket3DGenerateIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ flexShrink: 0, filter: "url(#qm-3d-bevel-shadow)" }}
    >
      <path d="m7.2 14.5-3.2 1.2 1.2 3.2 2.9-.8" fill="url(#qm-3d-rocket-fin)" />
      <path d="m14.8 18.8 1.2 3.2 3.2-1.2-.8-2.9" fill="url(#qm-3d-rocket-fin)" />
      <path
        d="M20.2 3.8c-4.6.2-9 2.5-11.8 6.3l-2 2.8 4.7 4.7 2.8-2c3.8-2.8 6.1-7.2 6.3-11.8Z"
        fill="url(#qm-3d-rocket-body)"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="0.9"
      />
      <circle cx="14.5" cy="9.5" r="2.2" fill="url(#qm-3d-glass-lens)" stroke="#FFFFFF" strokeWidth="0.9" />
      <path d="M5.6 15.8 3.2 20.8l5-2.4-2.6-2.6Z" fill="url(#qm-3d-clipboard-gold)" />
    </svg>
  );
}

export function Close3DCircleButton({
  onClick,
  size = 34,
}: {
  onClick: () => void;
  size?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close generate quest modal"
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
        viewBox="0 0 34 34"
        fill="none"
        aria-hidden="true"
        style={{ filter: "url(#qm-3d-bevel-shadow)" }}
      >
        <circle cx="17" cy="17" r="16" fill="#89A5A2" />
        <circle cx="17" cy="17" r="15.3" stroke="url(#qm-3d-tab-rim)" strokeWidth="1.2" />
        <path
          d="m12.5 12.5 9 9M21.5 12.5l-9 9"
          stroke="#102024"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
