"use client";

import { usePathname, useRouter } from "next/navigation";
import { useThemeColors } from "../../hooks/useTheme";
import { NAV } from "../../lib/layout";
import {
  COACH_HREF,
  TAB_ITEMS,
  isCoachRoute,
  isTabActive,
  isTabBarHidden,
} from "../../lib/navigation";
import NavIcon from "./NavIcon";

/**
 * Floating bottom tab bar spec from AGENTS.md. The dock stays dark in both
 * themes so the gamified chrome reads the same as mobile.
 */
const TAB_BAR = {
  background: "#121826",
  border: "#1F293D",
  active: "#38BDF8",
  inactive: "#64748B",
  shadow: "0 4px 4.65px rgba(0, 0, 0, 0.3)",
} as const;

export default function TabBar() {
  const theme = useThemeColors();
  const router = useRouter();
  const pathname = usePathname();

  if (isTabBarHidden(pathname)) return null;

  const coachActive = isCoachRoute(pathname);
  const left = TAB_ITEMS.slice(0, 2);
  const right = TAB_ITEMS.slice(2);
  const gradient = `linear-gradient(135deg, ${TAB_BAR.active}, ${theme.accent})`;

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
          padding: "8px 0",
          border: "none",
          background: "transparent",
          cursor: "pointer",
        }}
      >
        <span
          style={{
            width: 40,
            height: 40,
            borderRadius: 14,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: active
              ? gradient
              : "rgba(100, 116, 139, 0.2)",
            boxShadow: active
              ? `0 0 12px rgba(56, 189, 248, 0.4)`
              : undefined,
          }}
        >
          <NavIcon
            name={item.icon}
            size={22}
            color={active ? "#FFFFFF" : TAB_BAR.inactive}
          />
        </span>
        <span
          style={{
            fontSize: 10,
            marginTop: 4,
            fontWeight: active ? 700 : 500,
            color: active ? TAB_BAR.active : TAB_BAR.inactive,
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
      <div
        style={{
          width: "100%",
          maxWidth: NAV.tabBarMaxWidth,
          height: NAV.tabBarHeight,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          paddingLeft: 12,
          paddingRight: 12,
          borderRadius: NAV.tabBarRadius,
          border: `1px solid ${TAB_BAR.border}`,
          background: TAB_BAR.background,
          boxShadow: TAB_BAR.shadow,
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
            padding: "8px 0",
            border: "none",
            background: "transparent",
            cursor: "pointer",
          }}
        >
          <span
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: `1.5px solid ${
                coachActive ? TAB_BAR.active : "rgba(56, 189, 248, 0.35)"
              }`,
              background: coachActive
                ? gradient
                : "rgba(18, 32, 54, 0.9)",
              boxShadow: coachActive
                ? `0 0 14px rgba(56, 189, 248, 0.6)`
                : undefined,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/yuinx-logo.webp"
              alt=""
              width={26}
              height={26}
              style={{
                objectFit: "contain",
                borderRadius: 6,
                opacity: coachActive ? 1 : 0.88,
              }}
            />
          </span>
          <span
            style={{
              fontSize: 10,
              marginTop: 4,
              fontWeight: coachActive ? 700 : 500,
              color: coachActive ? TAB_BAR.active : TAB_BAR.inactive,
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
