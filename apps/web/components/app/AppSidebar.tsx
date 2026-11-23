"use client";

import { usePathname, useRouter } from "next/navigation";
import { useProfile } from "../../lib/profile";
import { useResponsive } from "../../hooks/useResponsive";
import { useThemeColors } from "../../hooks/useTheme";
import { NAV } from "../../lib/layout";
import {
  TAB_ITEMS,
  TUTOR_HREF,
  isTabActive,
} from "../../lib/navigation";
import { withAlpha } from "../../lib/color";
import { createShadow } from "../../lib/shadow";
import { deriveHandle } from "../../lib/identity";
import Avatar from "./Avatar";
import NavIcon from "./NavIcon";
import ThemeToggle from "./ThemeToggle";

export default function AppSidebar() {
  const theme = useThemeColors();
  const router = useRouter();
  const pathname = usePathname();
  const { sidebarExpanded } = useResponsive();
  const { profile } = useProfile();

  const isTutorActive =
    pathname === TUTOR_HREF || pathname.startsWith(`${TUTOR_HREF}/`);
  const handle = profile
    ? deriveHandle(profile.displayName, profile.uid)
    : "scholar";
  const role = profile?.isPro ? "PRO" : "LEARNER";

  const gradient = `linear-gradient(135deg, ${theme.tabActive}, ${theme.accent})`;

  return (
    <aside
      style={{
        position: "sticky",
        top: 0,
        height: "100vh",
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: sidebarExpanded ? "stretch" : "center",
        width: sidebarExpanded ? NAV.sidebarExpandedWidth : NAV.sidebarWidth,
        paddingTop: 20,
        paddingBottom: 20,
        paddingLeft: sidebarExpanded ? 14 : 0,
        paddingRight: sidebarExpanded ? 14 : 0,
        background: theme.tabBg,
        borderRight: `1px solid ${theme.tabBorder}`,
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        zIndex: 30,
        ...createShadow(theme.shadow, 2, 0, 12, 0.18),
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          padding: sidebarExpanded ? "0 6px" : 0,
          marginBottom: 28,
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 16,
            background: gradient,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/yuinx-logo.webp"
            alt=""
            width={32}
            height={32}
            style={{ objectFit: "contain", borderRadius: 6 }}
          />
        </div>
        {sidebarExpanded ? (
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 18,
                fontWeight: 800,
                letterSpacing: -0.3,
                color: theme.text,
              }}
            >
              Yuinx
            </div>
            <div
              style={{
                fontSize: 11,
                marginTop: 1,
                color: theme.textMuted,
              }}
            >
              Learning with Uinx
            </div>
          </div>
        ) : null}
      </div>

      {sidebarExpanded && profile ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            border: `1px solid ${theme.border}`,
            borderRadius: 16,
            padding: 10,
            marginBottom: 16,
            background: theme.surface,
          }}
        >
          <Avatar uid={profile.uid} photoURL={profile.photoURL} size={42} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: theme.text,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {profile.displayName || "Scholar"}
            </div>
            <div
              style={{
                fontSize: 11,
                marginTop: 1,
                color: theme.textMuted,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              @{handle}
            </div>
          </div>
          <div
            style={{
              padding: "3px 6px",
              borderRadius: 6,
              background: withAlpha(theme.primary, 0.12),
              color: theme.primary,
              fontSize: 9,
              fontWeight: 800,
              letterSpacing: 0.4,
              flexShrink: 0,
            }}
          >
            {role}
          </div>
        </div>
      ) : null}

      <nav
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: sidebarExpanded ? "stretch" : "center",
          gap: 6,
          width: "100%",
        }}
      >
        {TAB_ITEMS.map((item) => {
          const active = isTabActive(pathname, item.href);
          return (
            <button
              key={item.name}
              type="button"
              onClick={() => router.push(item.href)}
              aria-label={item.accessibilityLabel}
              aria-current={active ? "page" : undefined}
              style={{
                display: "flex",
                flexDirection: sidebarExpanded ? "row" : "column",
                alignItems: "center",
                justifyContent: "center",
                gap: sidebarExpanded ? 12 : 0,
                width: sidebarExpanded ? "100%" : 76,
                minHeight: sidebarExpanded ? 48 : undefined,
                padding: sidebarExpanded ? "8px 10px" : "8px 0",
                borderRadius: 16,
                border: "none",
                cursor: "pointer",
                background:
                  sidebarExpanded && active ? theme.surface : "transparent",
              }}
            >
              <span
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 15,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: active
                    ? gradient
                    : withAlpha(theme.tabInactive, 0.14),
                  boxShadow: active
                    ? `0 0 12px ${withAlpha(theme.tabActive, 0.35)}`
                    : undefined,
                  flexShrink: 0,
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
                  fontSize: sidebarExpanded ? 13 : 10,
                  letterSpacing: 0.4,
                  fontWeight: active ? 700 : 500,
                  color: active ? theme.tabActive : theme.tabInactive,
                  marginTop: sidebarExpanded ? 0 : 4,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {item.title}
              </span>
            </button>
          );
        })}
      </nav>

      <div style={{ flex: 1 }} />

      <button
        type="button"
        onClick={() => router.push(TUTOR_HREF)}
        aria-label="Open AI Tutor"
        aria-current={isTutorActive ? "page" : undefined}
        style={{
          display: "flex",
          flexDirection: sidebarExpanded ? "row" : "column",
          alignItems: "center",
          justifyContent: "center",
          gap: sidebarExpanded ? 12 : 0,
          width: sidebarExpanded ? "100%" : 76,
          minHeight: sidebarExpanded ? 48 : undefined,
          padding: sidebarExpanded ? "8px 10px" : "8px 0",
          marginBottom: 12,
          borderRadius: 16,
          border: "none",
          cursor: "pointer",
          background:
            sidebarExpanded && isTutorActive ? theme.surface : "transparent",
        }}
      >
        <span
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: `1.5px solid ${
              isTutorActive ? theme.tabActive : "rgba(56, 189, 248, 0.35)"
            }`,
            background: isTutorActive
              ? gradient
              : "rgba(18, 32, 54, 0.9)",
            boxShadow: isTutorActive
              ? `0 0 14px ${withAlpha(theme.tabActive, 0.6)}`
              : undefined,
            flexShrink: 0,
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
            display: "flex",
            alignItems: "center",
            gap: 6,
            flex: sidebarExpanded ? 1 : undefined,
            justifyContent: "space-between",
            fontSize: sidebarExpanded ? 13 : 10,
            letterSpacing: 0.4,
            fontWeight: isTutorActive ? 700 : 500,
            color: isTutorActive ? theme.tabActive : theme.tabInactive,
            marginTop: sidebarExpanded ? 0 : 4,
          }}
        >
          TUTOR
          {sidebarExpanded ? (
            <span
              style={{
                padding: "2px 6px",
                borderRadius: 6,
                border: `1px solid ${withAlpha(theme.tabActive, 0.33)}`,
                background: withAlpha(theme.tabActive, 0.13),
                color: theme.tabActive,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 0.5,
              }}
            >
              AI
            </span>
          ) : null}
        </span>
      </button>

      <ThemeToggle compact={!sidebarExpanded} />
    </aside>
  );
}
