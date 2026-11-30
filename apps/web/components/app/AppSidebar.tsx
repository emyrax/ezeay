"use client";

import type { CSSProperties } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useProfile } from "../../lib/profile";
import { useResponsive } from "../../hooks/useResponsive";
import { useThemeColors } from "../../hooks/useTheme";
import { NAV } from "../../lib/layout";
import {
  COACH_HREF,
  TAB_ITEMS,
  isCoachRoute,
  isTabActive,
  type TabItem,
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
  const { profile, loading } = useProfile();

  const coachActive = isCoachRoute(pathname);
  const handle = profile
    ? deriveHandle(profile.displayName, profile.uid)
    : "";
  const role = profile?.isPro ? "PRO" : "LEARNER";

  const gradient = `linear-gradient(135deg, ${theme.tabActive}, ${theme.accent})`;

  const sidebarVars = {
    "--sidebar-hover": withAlpha(theme.text, 0.055),
    "--sidebar-active-bg": withAlpha(theme.tabActive, 0.12),
    "--sidebar-active-hover": withAlpha(theme.tabActive, 0.17),
    "--sidebar-ring": theme.tabActive,
    "--sidebar-tooltip-bg": theme.surface,
    "--sidebar-tooltip-border": theme.border,
    "--sidebar-tooltip-text": theme.text,
  } as CSSProperties;

  return (
    <aside
      style={{
        ...sidebarVars,
        position: "sticky",
        top: 0,
        height: "100vh",
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: sidebarExpanded ? "stretch" : "center",
        width: sidebarExpanded ? NAV.sidebarExpandedWidth : NAV.sidebarWidth,
        paddingTop: 18,
        paddingBottom: 14,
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
          alignItems: "center",
          justifyContent: sidebarExpanded ? "flex-start" : "center",
          gap: 10,
          padding: sidebarExpanded ? "2px 8px" : 0,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: 13,
            background: gradient,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            boxShadow: `0 6px 18px ${withAlpha(theme.tabActive, 0.25)}`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/yuinx-logo.webp"
            alt=""
            width={28}
            height={28}
            style={{ objectFit: "contain", borderRadius: 6 }}
          />
        </div>
        {sidebarExpanded ? (
          <div
            style={{
              minWidth: 0,
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: -0.3,
              color: theme.text,
            }}
          >
            Yuinx
          </div>
        ) : null}
      </div>

      <nav
        aria-label="Primary"
        className="sidebar-scroll"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: sidebarExpanded ? "stretch" : "center",
          gap: 2,
          width: "100%",
          marginTop: 18,
          minHeight: 0,
          overflowY: sidebarExpanded ? "auto" : "visible",
          overflowX: "visible",
          flexShrink: 1,
        }}
      >
        {TAB_ITEMS.map((item) => (
          <SidebarNavItem
            key={item.name}
            item={item}
            active={isTabActive(pathname, item.href)}
            expanded={sidebarExpanded}
            onNavigate={() => router.push(item.href)}
          />
        ))}
      </nav>

      <div style={{ flex: 1, minHeight: 12 }} />

      <button
        type="button"
        onClick={() => router.push(COACH_HREF)}
        aria-label="Open AI Coach"
        aria-current={coachActive ? "page" : undefined}
        className={`sidebar-cta${sidebarExpanded ? "" : " sidebar-compact"}`}
        style={{
          width: sidebarExpanded ? "100%" : 52,
          height: NAV.sidebarItemHeight,
          borderRadius: 999,
          border: `1px solid ${withAlpha("#FFFFFF", 0.12)}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          flexShrink: 0,
          background: gradient,
          color: "#FFFFFF",
          fontSize: 15,
          fontWeight: 700,
          letterSpacing: 0.1,
          cursor: "pointer",
          boxShadow: `0 10px 24px ${withAlpha(theme.tabActive, 0.28)}`,
          marginBottom: 12,
        }}
      >
        <NavIcon name="sparkles" size={20} color="#FFFFFF" />
        {sidebarExpanded ? <span>Coach</span> : null}
        {sidebarExpanded ? null : (
          <span className="sidebar-tooltip" aria-hidden>
            Coach
          </span>
        )}
      </button>

      <div
        style={{
          height: 1,
          flexShrink: 0,
          background: theme.borderLight,
          margin: sidebarExpanded ? "0 8px 8px" : "0 22px 8px",
        }}
      />

      <div style={{ flexShrink: 0 }}>
        <ThemeToggle compact={!sidebarExpanded} variant="ghost" />
      </div>

      {loading && !profile ? (
        <AccountSkeleton expanded={sidebarExpanded} />
      ) : profile ? (
        <button
          type="button"
          onClick={() => router.push("/app/profile")}
          aria-label={`Account: ${profile.displayName || "Scholar"} (@${handle})`}
          className={`sidebar-item${sidebarExpanded ? "" : " sidebar-compact"}`}
          style={{
            width: sidebarExpanded ? "100%" : 52,
            height: 56,
            marginTop: 6,
            padding: sidebarExpanded ? "0 6px" : 0,
            borderRadius: sidebarExpanded ? 999 : 16,
            border: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: sidebarExpanded ? "flex-start" : "center",
            gap: 10,
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <span
            style={{
              display: "flex",
              flexShrink: 0,
              borderRadius: "50%",
              boxShadow: `0 0 0 2px ${theme.tabBg}, 0 0 0 3px ${withAlpha(
                theme.tabActive,
                0.45,
              )}`,
            }}
          >
            <Avatar
              uid={profile.uid}
              photoURL={profile.photoURL}
              size={40}
              alt={profile.displayName || "Scholar"}
            />
          </span>

          {sidebarExpanded ? (
            <>
              <span style={{ flex: 1, minWidth: 0, textAlign: "left" }}>
                <span
                  style={{
                    display: "block",
                    fontSize: 14,
                    fontWeight: 700,
                    color: theme.text,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {profile.displayName || "Scholar"}
                </span>
                <span
                  style={{
                    display: "block",
                    fontSize: 13,
                    marginTop: 1,
                    color: theme.textMuted,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  @{handle}
                </span>
              </span>
              {role === "PRO" ? (
                <span
                  style={{
                    padding: "3px 7px",
                    borderRadius: 999,
                    background: withAlpha(theme.tabActive, 0.14),
                    color: theme.tabActive,
                    fontSize: 9,
                    fontWeight: 800,
                    letterSpacing: 0.5,
                    flexShrink: 0,
                  }}
                >
                  PRO
                </span>
              ) : null}
              <NavIcon name="more" size={18} color={theme.textMuted} />
            </>
          ) : (
            <span className="sidebar-tooltip" aria-hidden>
              {profile.displayName || "Scholar"}
            </span>
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => router.push("/login")}
          aria-label="Sign in"
          className={`sidebar-item${sidebarExpanded ? "" : " sidebar-compact"}`}
          style={{
            width: sidebarExpanded ? "100%" : 52,
            height: 56,
            marginTop: 6,
            padding: sidebarExpanded ? "0 12px" : 0,
            borderRadius: sidebarExpanded ? 999 : 16,
            border: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: sidebarExpanded ? "flex-start" : "center",
            gap: 10,
            cursor: "pointer",
            color: theme.textSecondary,
            fontSize: 14,
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          <span
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: withAlpha(theme.text, 0.08),
              flexShrink: 0,
            }}
          >
            <NavIcon name="profile" size={20} color={theme.textSecondary} />
          </span>
          {sidebarExpanded ? <span>Sign in</span> : null}
          {sidebarExpanded ? null : (
            <span className="sidebar-tooltip" aria-hidden>
              Sign in
            </span>
          )}
        </button>
      )}
    </aside>
  );
}

interface SidebarNavItemProps {
  item: TabItem;
  active: boolean;
  expanded: boolean;
  onNavigate: () => void;
}

function SidebarNavItem({
  item,
  active,
  expanded,
  onNavigate,
}: SidebarNavItemProps) {
  const theme = useThemeColors();

  return (
    <button
      type="button"
      onClick={onNavigate}
      aria-label={item.accessibilityLabel}
      aria-current={active ? "page" : undefined}
      data-active={active ? "true" : "false"}
      className={`sidebar-item${expanded ? "" : " sidebar-compact"}`}
      style={{
        width: expanded ? "100%" : 52,
        height: NAV.sidebarItemHeight,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: expanded ? "flex-start" : "center",
        gap: 14,
        padding: expanded ? "0 10px" : 0,
        borderRadius: 14,
        border: "none",
        cursor: "pointer",
      }}
    >
      <span
        style={{
          width: 32,
          height: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <NavIcon
          name={item.icon}
          size={NAV.sidebarIconSize}
          color={active ? theme.tabActive : theme.textSecondary}
          strokeWidth={active ? 2 : 1.8}
        />
      </span>
      {expanded ? (
        <span
          style={{
            fontSize: 15,
            fontWeight: active ? 700 : 500,
            color: active ? theme.tabActive : theme.textSecondary,
            letterSpacing: 0.1,
          }}
        >
          {item.label}
        </span>
      ) : (
        <span className="sidebar-tooltip" aria-hidden>
          {item.label}
        </span>
      )}
    </button>
  );
}

function AccountSkeleton({ expanded }: { expanded: boolean }) {
  const theme = useThemeColors();

  return (
    <div
      aria-hidden
      className="sidebar-skeleton"
      style={{
        width: expanded ? "100%" : 52,
        height: 56,
        marginTop: 6,
        padding: expanded ? "0 8px" : 0,
        borderRadius: expanded ? 999 : 16,
        display: "flex",
        alignItems: "center",
        justifyContent: expanded ? "flex-start" : "center",
        gap: 10,
        flexShrink: 0,
      }}
    >
      <span
        style={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          background: theme.surfaceAlt,
          flexShrink: 0,
        }}
      />
      {expanded ? (
        <span style={{ flex: 1, minWidth: 0 }}>
          <span
            style={{
              display: "block",
              width: "68%",
              height: 10,
              borderRadius: 6,
              background: theme.surfaceAlt,
              marginBottom: 6,
            }}
          />
          <span
            style={{
              display: "block",
              width: "44%",
              height: 8,
              borderRadius: 6,
              background: theme.surfaceAlt,
            }}
          />
        </span>
      ) : null}
    </div>
  );
}
