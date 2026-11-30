"use client";

import type { ReactNode } from "react";
import NavIcon, { type NavIconName } from "../app/NavIcon";

interface MetricCardProps {
  label: string;
  value: string;
  icon: NavIconName;
  tint: string;
  iconColor: string;
  visual?: ReactNode;
}

export default function MetricCard({
  label,
  value,
  icon,
  tint,
  iconColor,
  visual,
}: MetricCardProps) {
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        borderRadius: 16,
        background: tint,
        padding: 10,
      }}
    >
      <div
        style={{
          height: 34,
          display: "flex",
          alignItems: "center",
          marginBottom: 5,
        }}
      >
        {visual ?? (
          <span
            style={{
              width: 26,
              height: 26,
              borderRadius: 9,
              background: "rgba(255,255,255,0.66)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <NavIcon name={icon} size={15} color={iconColor} />
          </span>
        )}
      </div>
      <div
        style={{
          fontSize: 10,
          fontWeight: 500,
          color: "#6B7280",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </div>
      <div
        style={{
          marginTop: 2,
          fontSize: 12,
          fontWeight: 600,
          color: "#111827",
          letterSpacing: -0.15,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </div>
    </div>
  );
}
