"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

interface FolderCardProps {
  children: ReactNode;
  notchAction?: ReactNode;
  notchWidth?: number;
  notchHeight?: number;
  surfaceColor?: string;
  style?: CSSProperties;
  className?: string;
}

function buildFolderPath(
  width: number,
  height: number,
  notchWidth: number,
  notchHeight: number,
): string {
  const r = 24;
  const nr = 16;
  const safeW = Math.max(width, notchWidth + r * 2);
  const safeH = Math.max(height, notchHeight + r * 2);
  const nw = Math.min(notchWidth, safeW - r * 2);
  const nh = Math.min(notchHeight, safeH - r * 2);

  const leftShoulderX = safeW - nw - nr;
  const stepX = safeW - nw;
  const stepInnerX = safeW - nw + nr;
  const rightInnerX = safeW - nr;

  return [
    `M 0 ${r}`,
    `Q 0 0 ${r} 0`,
    `L ${leftShoulderX} 0`,
    `Q ${stepX} 0 ${stepX} ${nr}`,
    `L ${stepX} ${nh - nr}`,
    `Q ${stepX} ${nh} ${stepInnerX} ${nh}`,
    `L ${rightInnerX} ${nh}`,
    `Q ${safeW} ${nh} ${safeW} ${nh + nr}`,
    `L ${safeW} ${safeH - r}`,
    `Q ${safeW} ${safeH} ${safeW - r} ${safeH}`,
    `L ${r} ${safeH}`,
    `Q 0 ${safeH} 0 ${safeH - r}`,
    "Z",
  ].join(" ");
}

export default function FolderCard({
  children,
  notchAction,
  notchWidth = 122,
  notchHeight = 52,
  surfaceColor = "#DDE1DF",
  style,
  className,
}: FolderCardProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;

    const update = () => {
      const rect = node.getBoundingClientRect();
      const nextW = Math.round(rect.width);
      const nextH = Math.round(rect.height);
      setSize((prev) =>
        prev.width === nextW && prev.height === nextH
          ? prev
          : { width: nextW, height: nextH },
      );
    };

    update();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const hasMeasured = size.width > 0 && size.height > 0;
  const path = hasMeasured
    ? buildFolderPath(size.width, size.height, notchWidth, notchHeight)
    : null;

  return (
    <section
      ref={rootRef}
      className={className}
      style={{
        position: "relative",
        borderRadius: 24,
        background: hasMeasured ? "transparent" : surfaceColor,
        padding: 20,
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      {path ? (
        <svg
          width={size.width}
          height={size.height}
          viewBox={`0 0 ${size.width} ${size.height}`}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
            zIndex: 0,
            filter: "drop-shadow(0 8px 22px rgba(6, 45, 48, 0.05))",
          }}
        >
          <path d={path} fill={surfaceColor} />
        </svg>
      ) : null}

      {notchAction ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            height: notchHeight - 4,
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: 8,
            zIndex: 3,
          }}
        >
          {notchAction}
        </div>
      ) : null}

      <div
        style={{
          position: "relative",
          zIndex: 1,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        {children}
      </div>
    </section>
  );
}
