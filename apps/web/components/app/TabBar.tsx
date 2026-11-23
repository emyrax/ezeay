"use client";

import { usePathname, useRouter } from "next/navigation";
import { useThemeColors } from "../../hooks/useTheme";
import { NAV } from "../../lib/layout";
import {
  TAB_ITEMS,
  TUTOR_HREF,
  isTabActive,
  isTabBarHidden,
} from "../../lib/navigation";
import { withAlpha } from "../../lib/color";
import { createShadow } from "../../lib/shadow";
import NavIcon from "./NavIcon";

export default function TabBar() {
  const theme = useThemeColors();
  const router = useRouter();
  const pathname = usePathname();

  if (isTabBarHidden(pathname)) return null;

  const gradient = `linear-gradient(135deg, ${theme.tabActive}, ${theme.accent})`;
  const left = TAB_ITEMS.slice(0, 2);
  const right = TAB_ITEMS.slice(2);
  const isTutorActive =
    pathname === TUTOR_HREF || pathname.startsWith(`${TUTOR_HREF}/`);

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
              : withAlpha(theme.tabInactive, 0.2),
            boxShadow: active
              ? `0 0 12px ${withAlpha(theme.tabActive, 0.4)}`
              : undefined,
          }}
        >
          <NavIcon
            name={item.icon}
            size={22}
            color={active ? "#FFFFFF" : theme.tabInactive}
          />
        </span>
        <span
          style={{
            fontSize: 10,
            marginTop: 4,
            fontWeight: active ? 700 : 500,
            color: active ? theme.tabActive : theme.tabInactive,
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
          paddingLeft: 8,
          paddingRight: 8,
          borderRadius: 34,
          border: `1px solid ${theme.tabBorder}`,
          background: theme.tabBg,
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          pointerEvents: "auto",
          ...createShadow(theme.shadow, 0, 4, 4.65, 0.3),
        }}
      >
        {left.map(renderTab)}

        <button
          type="button"
          onClick={() => {
            if (!isTutorActive) router.push(TUTOR_HREF);
          }}
          aria-label="Open AI Tutor"
          aria-current={isTutorActive ? "page" : undefined}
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
                isTutorActive ? theme.tabActive : "rgba(56, 189, 248, 0.35)"
              }`,
              background: isTutorActive ? gradient : "rgba(18, 32, 54, 0.9)",
              boxShadow: isTutorActive
                ? `0 0 14px ${withAlpha(theme.tabActive, 0.6)}`
                : undefined,
            }}
          >
            <NavIcon
              name="tutor"
              size={24}
              color={isTutorActive ? "#FFFFFF" : theme.tabActive}
            />
          </span>
          <span
            style={{
              fontSize: 10,
              marginTop: 4,
              fontWeight: isTutorActive ? 700 : 500,
              color: isTutorActive ? theme.tabActive : theme.tabInactive,
            }}
          >
            TUTOR
          </span>
        </button>

        {right.map(renderTab)}
      </div>
    </div>
  );
}
