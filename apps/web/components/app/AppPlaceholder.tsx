"use client";

import Link from "next/link";
import NavIcon, { type NavIconName } from "./NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { useTabBarInset } from "../../hooks/useTabBarInset";

interface AppPlaceholderProps {
  title: string;
  subtitle: string;
  icon: NavIconName;
}

export default function AppPlaceholder({
  title,
  subtitle,
  icon,
}: AppPlaceholderProps) {
  const theme = useThemeColors();
  const tabBarInset = useTabBarInset(98);

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 720,
        margin: "0 auto",
        padding: "24px 16px",
        paddingBottom: tabBarInset + 24,
      }}
    >
      <div
        style={{
          borderRadius: 26,
          border: `1px solid ${theme.border}`,
          background: theme.surface,
          padding: 28,
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            margin: "0 auto 16px",
            borderRadius: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: `linear-gradient(140deg,${theme.tabActive},${theme.accent})`,
            color: "#FFFFFF",
          }}
        >
          <NavIcon name={icon} size={28} color="#FFFFFF" strokeWidth={2} />
        </div>
        <h1
          style={{
            margin: 0,
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: -0.6,
            color: theme.text,
          }}
        >
          {title}
        </h1>
        <p
          style={{
            margin: "8px auto 0",
            maxWidth: 420,
            fontSize: 13,
            lineHeight: 1.55,
            color: theme.textSecondary,
          }}
        >
          {subtitle}
        </p>
        <Link
          href="/app"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginTop: 20,
            padding: "10px 16px",
            borderRadius: 14,
            background: theme.tabActive,
            color: "#FFFFFF",
            fontSize: 12.5,
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          Back to Camp
        </Link>
      </div>
    </div>
  );
}
