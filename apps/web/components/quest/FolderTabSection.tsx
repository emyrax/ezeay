"use client";

import type { ReactNode } from "react";

interface FolderTabSectionProps {
  tabLabel: ReactNode;
  folderSide?: ReactNode;
  children: ReactNode;
  surfaceColor?: string;
}

export default function FolderTabSection({
  tabLabel,
  folderSide,
  children,
  surfaceColor = "#C7D3D1",
}: FolderTabSectionProps) {
  return (
    <section style={{ minWidth: 0 }}>
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 12,
          minHeight: 38,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", height: 38, minWidth: 0 }}>
          <div
            style={{
              height: 38,
              padding: "0 18px",
              borderTopLeftRadius: 16,
              borderTopRightRadius: 8,
              background: surfaceColor,
              color: "#102024",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 0.4,
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              whiteSpace: "nowrap",
            }}
          >
            {tabLabel}
          </div>
          <svg
            width={38}
            height={38}
            viewBox="0 0 38 38"
            fill="none"
            aria-hidden="true"
            style={{ display: "block", flexShrink: 0, marginLeft: -2 }}
          >
            <path
              d="M0 0 C14 0 22 38 38 38 L0 38 Z"
              fill={surfaceColor}
            />
          </svg>
        </div>

        {folderSide ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 8,
              paddingBottom: 6,
              flexShrink: 0,
            }}
          >
            {folderSide}
          </div>
        ) : null}
      </div>

      <div
        style={{
          background: surfaceColor,
          borderRadius: "0 18px 18px 18px",
          padding: 20,
          boxShadow: "0 10px 26px rgba(8, 42, 48, 0.06)",
        }}
      >
        {children}
      </div>
    </section>
  );
}
