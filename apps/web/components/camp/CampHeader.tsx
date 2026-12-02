"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import Avatar from "../app/Avatar";
import NavIcon from "../app/NavIcon";
import { CampSearchIcon3D } from "./CampIcons3D";
import type { ApiUserProfile } from "../../lib/api";

interface CampHeaderProps {
  title?: string;
  profile: ApiUserProfile;
  onOpenSearch: () => void;
  onOpenCheckIn?: () => void;
}

export default function CampHeader({
  title = "Profile",
  profile,
  onOpenSearch,
  onOpenCheckIn,
}: CampHeaderProps) {
  const router = useRouter();
  const { signOut } = useClerk();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const displayName = profile.displayName?.trim() || "Scholar";
  const firstName = displayName.split(/\s+/)[0] || "Scholar";

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "f") {
        event.preventDefault();
        onOpenSearch();
      } else if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onOpenSearch]);

  useEffect(() => {
    if (!menuOpen) return;
    const onClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [menuOpen]);

  const menuActions: {
    label: string;
    icon: Parameters<typeof NavIcon>[0]["name"];
    onClick: () => void;
    danger?: boolean;
  }[] = [
    {
      label: "View Profile",
      icon: "profile",
      onClick: () => router.push("/app/profile"),
    },
    {
      label: "My Quests & Courses",
      icon: "quests",
      onClick: () => router.push("/app/quests"),
    },
    {
      label: "AI Coach",
      icon: "sparkles",
      onClick: () => router.push("/app/coach"),
    },
    {
      label: "AI Tutor",
      icon: "tutor",
      onClick: () => router.push("/app/tutor"),
    },
    ...(onOpenCheckIn
      ? [
          {
            label: "Daily Check-in",
            icon: "calendar" as const,
            onClick: onOpenCheckIn,
          },
        ]
      : []),
    {
      label: "Settings",
      icon: "settings",
      onClick: () => router.push("/app/tutor/settings"),
    },
    {
      label: "Sign out",
      icon: "logout",
      danger: true,
      onClick: () => {
        void signOut({ redirectUrl: "/login" });
      },
    },
  ];

  return (
    <header className="camp-header">
      <div style={{ minWidth: 0 }}>
        <h1
          style={{
            margin: 0,
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: -0.7,
            color: "#111827",
            lineHeight: 1.15,
          }}
        >
          {title}
        </h1>
        <p
          style={{
            margin: "6px 0 0",
            fontSize: 14,
            fontWeight: 400,
            color: "#6B7280",
          }}
        >
          Hello {firstName}, Welcome back to your learning platform!
        </p>
      </div>

      <div className="camp-header-actions" style={{ flexShrink: 0 }}>
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Global search (Command F)"
          className="camp-search-pill"
          style={{
            height: 44,
            borderRadius: 9999,
            border: "1px solid rgba(17, 24, 39, 0.06)",
            background: "#E5E8E7",
            padding: "0 10px 0 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            cursor: "pointer",
            color: "#6B7280",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <CampSearchIcon3D size={17} />
            <span style={{ fontSize: 13, fontWeight: 500, color: "#6B7280" }}>
              Global search
            </span>
          </span>
          <span
            style={{
              padding: "4px 9px",
              borderRadius: 9999,
              background: "#FFFFFF",
              color: "#111827",
              fontSize: 11,
              fontWeight: 700,
              boxShadow: "0 1px 3px rgba(0, 0, 0, 0.08)",
            }}
          >
            ⌘ F
          </span>
        </button>

        <div ref={menuRef} style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              border: "none",
              background: "transparent",
              padding: "4px 6px",
              borderRadius: 9999,
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <span
              style={{
                borderRadius: "50%",
                padding: 2,
                background: "linear-gradient(135deg, #35B5A2, #062D30)",
                display: "flex",
              }}
            >
              <Avatar
                uid={profile.uid}
                photoURL={profile.photoURL}
                size={38}
                alt={displayName}
              />
            </span>
            <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: "#6B7280",
                  lineHeight: 1.2,
                }}
              >
                Hey, Welcome!
              </span>
              <span
                style={{
                  fontSize: 13.5,
                  fontWeight: 700,
                  color: "#111827",
                  lineHeight: 1.25,
                  maxWidth: 140,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {displayName}
              </span>
            </span>
            <NavIcon name="chevron-down" size={16} color="#6B7280" />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              style={{
                position: "absolute",
                right: 0,
                top: "calc(100% + 8px)",
                width: 216,
                borderRadius: 16,
                background: "#FFFFFF",
                border: "1px solid rgba(17, 24, 39, 0.08)",
                boxShadow: "0 18px 40px rgba(6, 45, 48, 0.16)",
                padding: 6,
                zIndex: 50,
              }}
            >
              {menuActions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    action.onClick();
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "9px 10px",
                    borderRadius: 10,
                    border: "none",
                    background: "transparent",
                    color: action.danger ? "#DC2626" : "#111827",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <NavIcon
                    name={action.icon}
                    size={15}
                    color={action.danger ? "#DC2626" : "#115D63"}
                  />
                  <span>{action.label}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
