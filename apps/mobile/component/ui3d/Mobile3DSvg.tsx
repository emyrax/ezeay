import React from "react";
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";

export type MobileNav3DKind =
  | "camp"
  | "quests"
  | "explore"
  | "profile"
  | "coach"
  | "tutor"
  | "notes";

export function MobileNav3DIcon({
  kind,
  active = false,
  size = 21,
}: {
  kind: MobileNav3DKind;
  active?: boolean;
  size?: number;
}) {
  const uid = `mn_${kind}_${active ? "1" : "0"}`;

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Defs>
        <LinearGradient id={`${uid}_mint`} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#92F3DF" />
          <Stop offset="55%" stopColor="#35B5A2" />
          <Stop offset="100%" stopColor="#115D63" />
        </LinearGradient>
        <LinearGradient id={`${uid}_ice`} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFFFFF" />
          <Stop offset="65%" stopColor="#DCECEB" />
          <Stop offset="100%" stopColor="#9BB4B1" />
        </LinearGradient>
        <LinearGradient id={`${uid}_coral`} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FF9776" />
          <Stop offset="60%" stopColor="#F43F5E" />
          <Stop offset="100%" stopColor="#9F1239" />
        </LinearGradient>
        <LinearGradient id={`${uid}_gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFE68C" />
          <Stop offset="60%" stopColor="#F5A623" />
          <Stop offset="100%" stopColor="#B86008" />
        </LinearGradient>
      </Defs>

      {kind === "camp" ? (
        <>
          <Rect x="3" y="3" width="8" height="8" rx="2.4" fill={`url(#${uid}_ice)`} />
          <Rect
            x="13"
            y="3"
            width="8"
            height="8"
            rx="2.4"
            fill={active ? `url(#${uid}_ice)` : `url(#${uid}_mint)`}
            opacity={active ? 0.95 : 0.72}
          />
          <Rect
            x="3"
            y="13"
            width="8"
            height="8"
            rx="2.4"
            fill={active ? `url(#${uid}_ice)` : `url(#${uid}_mint)`}
            opacity={active ? 0.95 : 0.72}
          />
          <Rect x="13" y="13" width="8" height="8" rx="2.4" fill={`url(#${uid}_mint)`} />
        </>
      ) : null}

      {kind === "quests" ? (
        <>
          <Circle
            cx="12"
            cy="12"
            r="9.2"
            fill={active ? `url(#${uid}_ice)` : `url(#${uid}_mint)`}
            stroke="rgba(255,255,255,0.65)"
            strokeWidth={0.9}
          />
          <Circle cx="12" cy="12" r="5.5" fill="#082A30" />
          <Circle cx="12" cy="12" r="3" fill={`url(#${uid}_coral)`} />
          <Circle cx="11.1" cy="11.1" r="0.9" fill="#FFFFFF" opacity={0.85} />
        </>
      ) : null}

      {kind === "explore" ? (
        <>
          <Circle cx="9.2" cy="8.4" r="3.1" fill={`url(#${uid}_ice)`} />
          <Path
            d="M3.4 18.6c0-3 2.6-5.1 5.8-5.1s5.8 2.1 5.8 5.1"
            fill={active ? `url(#${uid}_ice)` : `url(#${uid}_mint)`}
          />
          <Circle cx="16.4" cy="9.4" r="2.4" fill={`url(#${uid}_gold)`} />
          <Path
            d="M14.8 18.6c1-2.1 2.5-3.4 4.7-3.7"
            stroke={`url(#${uid}_ice)`}
            strokeWidth={2.1}
            strokeLinecap="round"
          />
        </>
      ) : null}

      {kind === "profile" ? (
        <>
          <Circle
            cx="12"
            cy="8.2"
            r="3.8"
            fill={`url(#${uid}_ice)`}
            stroke="rgba(255,255,255,0.7)"
            strokeWidth={0.8}
          />
          <Path
            d="M4.8 19.6c0-3.3 3.2-5.4 7.2-5.4s7.2 2.1 7.2 5.4"
            fill={active ? `url(#${uid}_ice)` : `url(#${uid}_mint)`}
            stroke="rgba(255,255,255,0.7)"
            strokeWidth={0.8}
          />
          <Circle cx="17.8" cy="6.6" r="2.1" fill={`url(#${uid}_gold)`} />
        </>
      ) : null}

      {kind === "tutor" || kind === "coach" ? (
        <>
          <Rect
            x="4"
            y="5"
            width="16"
            height="14"
            rx="5"
            fill={`url(#${uid}_ice)`}
            stroke="rgba(255,255,255,0.8)"
            strokeWidth={0.9}
          />
          <Rect x="6.5" y="8" width="11" height="7" rx="2.5" fill="#082A30" />
          <Circle cx="9.6" cy="11.5" r="1.4" fill="#4BE1C8" />
          <Circle cx="14.4" cy="11.5" r="1.4" fill="#4BE1C8" />
        </>
      ) : null}

      {kind === "notes" ? (
        <>
          <Rect x="5" y="4" width="14" height="16" rx="3" fill={`url(#${uid}_ice)`} />
          <Path
            d="M8.5 9h7M8.5 12.5h7M8.5 16h4.5"
            stroke="#082A30"
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        </>
      ) : null}
    </Svg>
  );
}

export type MobileBadge3DKind =
  | "analytics"
  | "completion"
  | "schedule"
  | "challenges"
  | "quests"
  | "explore"
  | "streak"
  | "sparkle"
  | "play"
  | "cloudUpload"
  | "clipboardFolder"
  | "globe"
  | "rocket"
  | "mic"
  | "close"
  | "gem"
  | "search"
  | "plus"
  | "credits";

export function MobileBadge3DIcon({
  kind,
  size = 24,
}: {
  kind: MobileBadge3DKind;
  size?: number;
}) {
  const uid = `mb_${kind}`;

  if (kind === "cloudUpload") {
    const height = Math.round((size * 32) / 44);
    return (
      <Svg width={size} height={height} viewBox="0 0 44 32" fill="none">
        <Defs>
          <LinearGradient id={`${uid}_silver`} x1="15%" y1="0%" x2="85%" y2="100%">
            <Stop offset="15%" stopColor="#FFFFFF" />
            <Stop offset="65%" stopColor="#B5C7C5" />
            <Stop offset="100%" stopColor="#6E8684" />
          </LinearGradient>
          <LinearGradient id={`${uid}_teal`} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#1E6B73" />
            <Stop offset="100%" stopColor="#09363D" />
          </LinearGradient>
        </Defs>
        <Path
          d="M12.5 27.5h20.4c4.3 0 7.6-3.1 7.6-7.1 0-3.6-2.7-6.5-6.2-7C33.4 7.7 28.7 3.5 22.9 3.5c-5.4 0-9.9 3.6-11.2 8.6-4.1.6-7.2 4-7.2 8.1 0 4.2 3.5 7.3 8 7.3Z"
          fill={`url(#${uid}_silver)`}
          stroke="#6B8280"
          strokeWidth={0.9}
        />
        <Path
          d="M22 12.2 17 17.4h3.2v7h3.6v-7H27L22 12.2Z"
          fill={`url(#${uid}_teal)`}
          stroke="#FFFFFF"
          strokeWidth={0.65}
        />
      </Svg>
    );
  }

  if (kind === "clipboardFolder") {
    return (
      <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
        <Defs>
          <LinearGradient id={`${uid}_gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#FFE89E" />
            <Stop offset="65%" stopColor="#E5B54F" />
            <Stop offset="100%" stopColor="#B58324" />
          </LinearGradient>
          <LinearGradient id={`${uid}_folder`} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor="#48B8B0" />
            <Stop offset="70%" stopColor="#19646B" />
            <Stop offset="100%" stopColor="#0A353A" />
          </LinearGradient>
        </Defs>
        <Path
          d="M8 14.5C8 12.6 9.6 11 11.5 11H19l2.4 2.8H35.5C37.4 13.8 39 15.4 39 17.3V36.5C39 38.4 37.4 40 35.5 40H11.5C9.6 40 8 38.4 8 36.5V14.5Z"
          fill={`url(#${uid}_folder)`}
        />
        <Rect
          x="13.5"
          y="7"
          width="21"
          height="24"
          rx="3.6"
          fill={`url(#${uid}_gold)`}
          stroke="#9A6C17"
          strokeWidth={0.9}
        />
        <Rect x="16.4" y="10.8" width="15.2" height="17" rx="1.8" fill="#FFFFFF" />
        <Path
          d="M19 14.6h10M19 18h8.5"
          stroke="#899F9D"
          strokeWidth={1.4}
          strokeLinecap="round"
        />
        <Path
          d="M7.5 22.8C7.5 21.2 8.8 19.9 10.4 19.9H37.6C39.2 19.9 40.5 21.2 40.5 22.8L39 36.6C38.8 38.5 37.2 40 35.3 40H12.7C10.8 40 9.2 38.5 9 36.6L7.5 22.8Z"
          fill={`url(#${uid}_folder)`}
          stroke="rgba(255,255,255,0.45)"
          strokeWidth={0.9}
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Defs>
        <LinearGradient id={`${uid}_teal`} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#48D8B8" />
          <Stop offset="55%" stopColor="#16838A" />
          <Stop offset="100%" stopColor="#082A30" />
        </LinearGradient>
        <LinearGradient id={`${uid}_ice`} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFFFFF" />
          <Stop offset="65%" stopColor="#D6E8E6" />
          <Stop offset="100%" stopColor="#8CA8A5" />
        </LinearGradient>
        <LinearGradient id={`${uid}_gold`} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFE89E" />
          <Stop offset="60%" stopColor="#F5A623" />
          <Stop offset="100%" stopColor="#B86008" />
        </LinearGradient>
        <LinearGradient id={`${uid}_coral`} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FF7B54" />
          <Stop offset="55%" stopColor="#FF4D6D" />
          <Stop offset="100%" stopColor="#9B1D42" />
        </LinearGradient>
      </Defs>

      {kind === "analytics" ? (
        <>
          <Circle cx="12" cy="12" r="10.5" fill={`url(#${uid}_teal)`} />
          <Rect x="7" y="12.5" width="2.5" height="5" rx="1" fill="#FFFFFF" />
          <Rect x="10.75" y="8" width="2.5" height="9.5" rx="1" fill="#4BE1C8" />
          <Rect x="14.5" y="10.5" width="2.5" height="7" rx="1" fill="#FFFFFF" />
        </>
      ) : null}

      {kind === "completion" ? (
        <>
          <Circle cx="12" cy="12" r="10.5" fill={`url(#${uid}_teal)`} />
          <Rect x="7" y="6.5" width="10" height="11.5" rx="2" fill="#FFFFFF" />
          <Path d="M9.5 12.2l1.8 1.8 3.6-3.8" stroke="#16838A" strokeWidth={1.8} strokeLinecap="round" />
        </>
      ) : null}

      {kind === "schedule" ? (
        <>
          <Circle cx="12" cy="12" r="10.5" fill={`url(#${uid}_teal)`} />
          <Circle cx="12" cy="12" r="5.5" stroke="#FFFFFF" strokeWidth={1.6} />
          <Path d="M12 9v3.2l2.2 1.4" stroke="#4BE1C8" strokeWidth={1.6} strokeLinecap="round" />
        </>
      ) : null}

      {kind === "challenges" || kind === "quests" ? (
        <>
          <Circle cx="12" cy="12" r="10.5" fill={`url(#${uid}_teal)`} />
          <Rect x={7} y={7.5} width={10} height={9} rx={1.5} fill="#FFFFFF" opacity={0.92} />
          <Path d="M9.5 10.5h5M9.5 13.5h3.5" stroke="#082A30" strokeWidth={1.5} strokeLinecap="round" />
        </>
      ) : null}

      {kind === "explore" ? (
        <>
          <Circle cx="12" cy="12" r="10.5" fill={`url(#${uid}_teal)`} />
          <Circle cx="9.8" cy="10" r="2.2" fill="#FFFFFF" />
          <Circle cx="14.8" cy="10.6" r="1.8" fill="#4BE1C8" />
          <Path d="M6.8 16.4c0-1.9 1.4-3.1 3.2-3.1s3.2 1.2 3.2 3.1" fill="#FFFFFF" />
        </>
      ) : null}

      {kind === "streak" ? (
        <>
          <Circle cx="12" cy="12" r="10.5" fill={`url(#${uid}_teal)`} />
          <Path
            d="M12.5 5.5c2 2.4 4.2 4.6 4.2 7.5a4.7 4.7 0 0 1-9.4 0c0-1.8.8-3.4 1.9-4.7 0 1.4.8 2.2 1.6 2.5-.2-2 .7-3.8 1.7-5.3Z"
            fill={`url(#${uid}_gold)`}
          />
        </>
      ) : null}

      {kind === "sparkle" ? (
        <>
          <Circle cx="12" cy="12" r="10.5" fill={`url(#${uid}_teal)`} />
          <Path
            d="M12 5.2 13.8 10.2 18.8 12 13.8 13.8 12 18.8 10.2 13.8 5.2 12 10.2 10.2 12 5.2Z"
            fill="#FFFFFF"
          />
        </>
      ) : null}

      {kind === "play" ? (
        <>
          <Circle cx="12" cy="12" r="10" fill="rgba(8,42,48,0.58)" stroke="#FFFFFF" strokeWidth={1.2} />
          <Path d="M9.8 7.8 16.8 12l-7 4.2V7.8Z" fill={`url(#${uid}_ice)`} />
        </>
      ) : null}

      {kind === "globe" ? (
        <>
          <Circle cx="12" cy="12" r="8.5" fill={`url(#${uid}_ice)`} stroke="#1C3D42" strokeWidth={1.2} />
          <Path d="M4 12h16M12 3.5v17M6 7.5h12M6 16.5h12" stroke="#1C3D42" strokeWidth={1.1} />
        </>
      ) : null}

      {kind === "rocket" ? (
        <>
          <Path
            d="M20 4c-4.5.2-8.8 2.4-11.5 6l-2 2.8 4.6 4.6 2.8-2c3.6-2.7 5.8-7 6-11.4Z"
            fill={`url(#${uid}_coral)`}
            stroke="#FFFFFF"
            strokeWidth={0.8}
          />
          <Circle cx="14.5" cy="9.5" r="2" fill={`url(#${uid}_ice)`} />
          <Path d="M5.8 15.8 3.5 20.5l4.7-2.3-2.4-2.4Z" fill={`url(#${uid}_gold)`} />
        </>
      ) : null}

      {kind === "mic" ? (
        <>
          <Rect x="8.8" y="3.5" width="6.4" height="10.5" rx="3.2" fill={`url(#${uid}_ice)`} />
          <Path
            d="M5.5 11.4a6.5 6.5 0 0 0 13 0M12 17.8V21M9 21h6"
            stroke={`url(#${uid}_teal)`}
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        </>
      ) : null}

      {kind === "close" ? (
        <>
          <Circle cx="12" cy="12" r="10.5" fill="#89A5A2" />
          <Path d="M8.8 8.8l6.4 6.4M15.2 8.8l-6.4 6.4" stroke="#102024" strokeWidth={2} strokeLinecap="round" />
        </>
      ) : null}

      {kind === "gem" || kind === "credits" ? (
        <>
          <Circle cx="12" cy="12" r="10" fill={`url(#${uid}_gold)`} stroke="#FFFFFF" strokeWidth={1} />
          <Path d="M12.6 6.8 8.4 13h3.2l-.7 4.2 4.7-6.2h-3.4l.4-4.2Z" fill="#FFFFFF" />
        </>
      ) : null}

      {kind === "search" ? (
        <>
          <Circle cx="10.8" cy="10.8" r="6" fill={`url(#${uid}_ice)`} stroke={`url(#${uid}_teal)`} strokeWidth={2} />
          <Path d="M15.4 15.4 20 20" stroke={`url(#${uid}_teal)`} strokeWidth={2.3} strokeLinecap="round" />
        </>
      ) : null}

      {kind === "plus" ? (
        <>
          <Circle cx="12" cy="12" r="10" fill={`url(#${uid}_teal)`} />
          <Path d="M12 8v8M8 12h8" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
        </>
      ) : null}
    </Svg>
  );
}

export function CoachMascot3DRN({
  state = "idle",
  size = 156,
}: {
  state?: "idle" | "listening" | "thinking" | "responding";
  size?: number;
}) {
  const accent =
    state === "listening"
      ? "#4BE1C8"
      : state === "thinking"
        ? "#38BDF8"
        : "#2ED4C0";

  return (
    <Svg width={size} height={size} viewBox="0 0 220 220" fill="none">
      <Defs>
        <RadialGradient id="rn_bot_aura" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="rgba(28, 163, 158, 0.28)" />
          <Stop offset="100%" stopColor="rgba(28, 163, 158, 0)" />
        </RadialGradient>
        <RadialGradient id="rn_bot_obsidian" cx="32%" cy="24%" r="78%">
          <Stop offset="0%" stopColor="#2B464B" />
          <Stop offset="50%" stopColor="#0E2024" />
          <Stop offset="100%" stopColor="#040B0D" />
        </RadialGradient>
        <LinearGradient id="rn_bot_ice" x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor="#FFFFFF" />
          <Stop offset="60%" stopColor="#E4EFEF" />
          <Stop offset="100%" stopColor="#B8CCCA" />
        </LinearGradient>
      </Defs>

      <Circle cx="110" cy="110" r="100" fill="url(#rn_bot_aura)" />
      <Circle cx="110" cy="110" r="56" stroke="#C5D9D7" strokeWidth={1.2} strokeDasharray="4 4" />
      <Circle cx="110" cy="110" r="76" stroke="#D2E4E2" strokeWidth={1} />
      <Path
        d="M110 54V32l-10-10M149 71l18-18h14M166 110h24l10-8M149 149l18 18v12M110 166v24l10 10M71 149l-18 18H36M54 110H28l-8 8M71 71 53 53V38"
        stroke="#BDD4D2"
        strokeWidth={1.35}
        strokeLinecap="round"
      />
      <Circle cx="110" cy="110" r="42" fill="url(#rn_bot_obsidian)" stroke="#FFFFFF" strokeWidth={3.2} />
      <Rect x="108.2" y="80" width="3.6" height="8" rx="1.8" fill="url(#rn_bot_ice)" />
      <Circle cx="110" cy="78" r="4.2" fill={accent} stroke="#FFFFFF" strokeWidth={1.1} />
      <Rect x="80" y="102" width="6.5" height="16" rx="3.2" fill="url(#rn_bot_ice)" />
      <Rect x="133.5" y="102" width="6.5" height="16" rx="3.2" fill="url(#rn_bot_ice)" />
      <Rect x="85" y="87" width="50" height="42" rx="14" fill="url(#rn_bot_ice)" />
      <Rect x="91" y="94" width="38" height="25" rx="8.5" fill="#082428" stroke="#1CA39E" strokeWidth={1.1} />
      <Rect x="98" y="102.5" width="6" height="7.5" rx="3" fill="#FFFFFF" />
      <Circle cx="101" cy="106.2" r="1.4" fill={accent} />
      <Rect x="116" y="102.5" width="6" height="7.5" rx="3" fill="#FFFFFF" />
      <Circle cx="119" cy="106.2" r="1.4" fill={accent} />
      <Path d="M104 114.2c3.5 2 8.5 2 12 0" stroke={accent} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}
