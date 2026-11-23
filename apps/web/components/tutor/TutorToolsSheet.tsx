"use client";

import { useEffect } from "react";
import Link from "next/link";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { useResponsive } from "../../hooks/useResponsive";

export type TutorToolKey = "chat" | "plan" | "quiz" | "settings";

const TOOLS: {
  key: TutorToolKey;
  label: string;
  description: string;
  href: string;
  icon: NavIconName;
}[] = [
  {
    key: "chat",
    label: "Ask the tutor",
    description: "Chat about any topic",
    href: "/app/tutor",
    icon: "tutor",
  },
  {
    key: "plan",
    label: "Study plan",
    description: "Build a schedule to exam day",
    href: "/app/tutor/plan",
    icon: "calendar",
  },
  {
    key: "quiz",
    label: "Practice quiz",
    description: "Test yourself with AI questions",
    href: "/app/tutor/quiz",
    icon: "help-circle",
  },
  {
    key: "settings",
    label: "Tutor settings",
    description: "Persona, exam, and limits",
    href: "/app/tutor/settings",
    icon: "settings",
  },
];

interface TutorToolsSheetProps {
  open: boolean;
  current: TutorToolKey;
  onClose: () => void;
}

export default function TutorToolsSheet({
  open,
  current,
  onClose,
}: TutorToolsSheetProps) {
  const theme = useThemeColors();
  const { width } = useResponsive();
  const isDesktop = width >= 768;

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tutor tools"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: isDesktop ? "center" : "flex-end",
        justifyContent: "center",
        padding: isDesktop ? 24 : 0,
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: isDesktop ? 420 : "100%",
          borderRadius: isDesktop ? 22 : "22px 22px 0 0",
          border: `1px solid ${theme.border}`,
          background: theme.surface,
          padding: 18,
          paddingBottom: isDesktop ? 18 : "calc(env(safe-area-inset-bottom) + 18px)",
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <h2
            style={{
              flex: 1,
              margin: 0,
              color: theme.text,
              fontSize: 18,
              fontWeight: 800,
            }}
          >
            Tutor tools
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tools"
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              color: theme.text,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <NavIcon name="close" size={16} />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {TOOLS.map((tool) => {
            const active = tool.key === current;
            return (
              <Link
                key={tool.key}
                href={tool.href}
                onClick={onClose}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 14px",
                  borderRadius: 14,
                  border: `1px solid ${active ? theme.primary : theme.border}`,
                  background: active ? `${theme.primary}14` : theme.surfaceAlt,
                  textDecoration: "none",
                }}
              >
                <span
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 12,
                    background: active ? `${theme.primary}22` : theme.surface,
                    color: active ? theme.primary : theme.textSecondary,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <NavIcon name={tool.icon} size={18} />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span
                    style={{
                      display: "block",
                      color: theme.text,
                      fontSize: 14,
                      fontWeight: 700,
                    }}
                  >
                    {tool.label}
                  </span>
                  <span
                    style={{
                      display: "block",
                      color: theme.textMuted,
                      fontSize: 12,
                    }}
                  >
                    {tool.description}
                  </span>
                </span>
                <NavIcon name="chevron-right" size={16} color={theme.textMuted} />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
