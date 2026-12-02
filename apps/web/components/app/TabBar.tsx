"use client";

import { usePathname, useRouter } from "next/navigation";
import { NAV } from "../../lib/layout";
import {
  COACH_HREF,
  TAB_ITEMS,
  isCoachRoute,
  isTabActive,
  isTabBarHidden,
  type TabIconKey,
} from "../../lib/navigation";

/**
 * Restructured floating bottom navigation dock matching the #082A30 deep pine-teal
 * desktop side navigation rail and 3D layered SVG visual system.
 */
const DOCK_TOKENS = {
  background: "linear-gradient(180deg, #093037 0%, #062228 100%)",
  border: "rgba(75, 225, 200, 0.24)",
  activeBg: "#1B4950",
  activeBorder: "rgba(72, 216, 184, 0.55)",
  activeGlow: "0 0 0 3px rgba(72, 216, 184, 0.14), 0 6px 14px rgba(4, 24, 28, 0.45)",
  activeText: "#74E8CF",
  inactiveBg: "rgba(255, 255, 255, 0.06)",
  inactiveText: "#94B3AF",
  shadow: "0 14px 36px rgba(4, 24, 28, 0.38)",
} as const;

function TabBar3DDefs() {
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
        <linearGradient id="tb-3d-mint" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#92F3DF" />
          <stop offset="55%" stopColor="#35B5A2" />
          <stop offset="100%" stopColor="#115D63" />
        </linearGradient>
        <linearGradient id="tb-3d-ice" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#DCECEB" />
          <stop offset="100%" stopColor="#9BB4B1" />
        </linearGradient>
        <linearGradient id="tb-3d-coral" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF9776" />
          <stop offset="60%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#9F1239" />
        </linearGradient>
        <linearGradient id="tb-3d-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE68C" />
          <stop offset="60%" stopColor="#F5A623" />
          <stop offset="100%" stopColor="#B86008" />
        </linearGradient>
        <linearGradient id="tb-3d-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.85)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.12)" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function TabIcon3D({
  kind,
  active,
  size = 21,
}: {
  kind: TabIconKey;
  active: boolean;
  size?: number;
}) {
  const mainFill = active ? "url(#tb-3d-ice)" : "url(#tb-3d-mint)";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ display: "block" }}
    >
      {kind === "compass" ? (
        <>
          <rect x="3" y="3" width="8" height="8" rx="2.4" fill="url(#tb-3d-ice)" />
          <rect x="13" y="3" width="8" height="8" rx="2.4" fill={mainFill} opacity={active ? 0.95 : 0.72} />
          <rect x="3" y="13" width="8" height="8" rx="2.4" fill={mainFill} opacity={active ? 0.95 : 0.72} />
          <rect x="13" y="13" width="8" height="8" rx="2.4" fill="url(#tb-3d-mint)" />
        </>
      ) : null}

      {kind === "quests" ? (
        <>
          <circle cx="12" cy="12" r="9.2" fill={mainFill} stroke="url(#tb-3d-rim)" strokeWidth="0.9" />
          <circle cx="12" cy="12" r="5.6" fill="#082A30" />
          <circle cx="12" cy="12" r="3" fill="url(#tb-3d-coral)" />
          <circle cx="11.2" cy="11.2" r="0.9" fill="#FFFFFF" opacity="0.85" />
        </>
      ) : null}

      {kind === "explore" ? (
        <>
          <circle cx="9.2" cy="8.4" r="3.1" fill="url(#tb-3d-ice)" />
          <path d="M3.4 18.6c0-3 2.6-5.1 5.8-5.1s5.8 2.1 5.8 5.1" fill={mainFill} />
          <circle cx="16.4" cy="9.4" r="2.4" fill="url(#tb-3d-gold)" />
          <path
            d="M14.8 18.6c1-2.1 2.5-3.4 4.7-3.7"
            stroke="url(#tb-3d-ice)"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </>
      ) : null}

      {kind === "profile" ? (
        <>
          <circle cx="12" cy="8.2" r="3.8" fill="url(#tb-3d-ice)" stroke="url(#tb-3d-rim)" strokeWidth="0.8" />
          <path
            d="M4.8 19.6c0-3.3 3.2-5.4 7.2-5.4s7.2 2.1 7.2 5.4"
            fill={mainFill}
            stroke="url(#tb-3d-rim)"
            strokeWidth="0.8"
          />
          <circle cx="17.8" cy="6.6" r="2.1" fill="url(#tb-3d-gold)" />
        </>
      ) : null}
    </svg>
  );
}

export default function TabBar() {
  const router = useRouter();
  const pathname = usePathname();

  if (isTabBarHidden(pathname)) return null;

  const coachActive = isCoachRoute(pathname);
  const left = TAB_ITEMS.slice(0, 2);
  const right = TAB_ITEMS.slice(2);

  const renderTab = (item: (typeof TAB_ITEMS)[number]) => {
    const active = isTabActive(pathname, item.href);
    return (
      <button
        key={item.name}
        type="button"
        onClick={() => router.push(item.href)}
        aria-label={item.accessibilityLabel}
        aria-current={active ? "page" : undefined}
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "6px 0",
          border: "none",
          background: "transparent",
          cursor: "pointer",
        }}
      >
        <span
          style={{
            width: 40,
            height: 40,
            borderRadius: active ? 20 : 13,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: active
              ? `1.5px solid ${DOCK_TOKENS.activeBorder}`
              : "1px solid rgba(255, 255, 255, 0.08)",
            background: active ? DOCK_TOKENS.activeBg : DOCK_TOKENS.inactiveBg,
            boxShadow: active ? DOCK_TOKENS.activeGlow : undefined,
            transition: "transform 160ms ease, background-color 160ms ease",
          }}
        >
          <TabIcon3D kind={item.icon} active={active} size={20} />
        </span>
        <span
          style={{
            fontSize: 9.5,
            marginTop: 4,
            letterSpacing: 0.4,
            fontWeight: active ? 700 : 500,
            color: active ? DOCK_TOKENS.activeText : DOCK_TOKENS.inactiveText,
          }}
        >
          {item.title}
        </span>
      </button>
    );
  };

  return (
    <div
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: NAV.tabBarBottomInset,
        display: "flex",
        justifyContent: "center",
        paddingLeft: NAV.tabBarSideInset,
        paddingRight: NAV.tabBarSideInset,
        paddingBottom: "env(safe-area-inset-bottom)",
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      <TabBar3DDefs />

      <div
        style={{
          width: "100%",
          maxWidth: NAV.tabBarMaxWidth,
          height: NAV.tabBarHeight,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          paddingLeft: 10,
          paddingRight: 10,
          borderRadius: 24,
          border: `1px solid ${DOCK_TOKENS.border}`,
          background: DOCK_TOKENS.background,
          boxShadow: DOCK_TOKENS.shadow,
          pointerEvents: "auto",
        }}
      >
        {left.map(renderTab)}

        <button
          type="button"
          onClick={() => {
            if (!coachActive) router.push(COACH_HREF);
          }}
          aria-label="Open AI Coach"
          aria-current={coachActive ? "page" : undefined}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "4px 0",
            border: "none",
            background: "transparent",
            cursor: "pointer",
          }}
        >
          <span
            style={{
              width: 46,
              height: 46,
              borderRadius: 15,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginTop: -10,
              border: "1.5px solid rgba(116, 232, 207, 0.55)",
              background:
                "linear-gradient(145deg, #1FA89A 0%, #115D63 60%, #082A30 100%)",
              boxShadow:
                "0 8px 20px rgba(4, 24, 28, 0.52), 0 0 0 3px rgba(72, 216, 184, 0.16), inset 0 1px 0 rgba(255,255,255,0.45)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/yuinx-logo.webp"
              alt="Yuinx AI Coach"
              width={28}
              height={28}
              style={{
                objectFit: "contain",
                borderRadius: 7,
                display: "block",
              }}
            />
          </span>
          <span
            style={{
              fontSize: 9.5,
              marginTop: 3,
              letterSpacing: 0.4,
              fontWeight: 700,
              color: coachActive ? DOCK_TOKENS.activeText : "#D4ECE8",
            }}
          >
            COACH
          </span>
        </button>

        {right.map(renderTab)}
      </div>
    </div>
  );
}
