"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import NavIcon from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { useResponsive } from "../../hooks/useResponsive";

interface TutorScreenHeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  actions?: ReactNode;
}

export default function TutorScreenHeader({
  title,
  subtitle,
  backHref,
  actions,
}: TutorScreenHeaderProps) {
  const theme = useThemeColors();
  const { showSidebar } = useResponsive();

  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 16px",
        paddingRight: showSidebar ? 16 : 60,
        borderBottom: `1px solid ${theme.border}`,
        background: theme.bg,
        flexShrink: 0,
      }}
    >
      {backHref ? (
        <Link
          href={backHref}
          aria-label="Go back"
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            border: `1px solid ${theme.border}`,
            background: theme.surface,
            color: theme.text,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <NavIcon name="chevron-left" size={20} />
        </Link>
      ) : null}

      <div style={{ flex: 1, minWidth: 0 }}>
        <h1
          style={{
            margin: 0,
            color: theme.text,
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: -0.3,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {title}
        </h1>
        {subtitle ? (
          <p
            style={{
              margin: "2px 0 0",
              color: theme.textSecondary,
              fontSize: 12,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {subtitle}
          </p>
        ) : null}
      </div>

      {actions ? (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {actions}
        </div>
      ) : null}
    </header>
  );
}
