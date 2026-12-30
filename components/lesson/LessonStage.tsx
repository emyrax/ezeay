"use client";

import React, { useMemo } from "react";
import { useThemeColors } from "@/hooks/useTheme";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import type { LessonDiagramNode, LessonSlide, LessonVisual } from "@/types/lesson";

type LessonStageProps = {
  slide: LessonSlide;
  index: number;
  total: number;
};

const REVEAL_LABELS: Record<LessonSlide["visual"]["kind"], string> = {
  title: "Overview",
  bullets: "Key Takeaways",
  equation: "Formula",
  diagram: "Concept Map",
  callout: "Insight",
};

function DiagramCanvas({
  nodes,
  edges,
  caption,
}: {
  nodes: LessonDiagramNode[];
  edges: [string, string][];
  caption?: string;
}) {
  const theme = useThemeColors();

  const layout = useMemo(() => {
    if (nodes.length === 0) return null;
    const xs = nodes.map((n) => n.x);
    const ys = nodes.map((n) => n.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const rangeX = Math.max(1, maxX - minX);
    const rangeY = Math.max(1, maxY - minY);

    const width = 680;
    const height = 270;
    const padX = 96;
    const padY = 58;

    const mapPoint = (node: LessonDiagramNode) => ({
      cx:
        maxX === minX
          ? width / 2
          : padX + ((node.x - minX) / rangeX) * (width - padX * 2),
      cy:
        maxY === minY
          ? height / 2
          : padY + ((node.y - minY) / rangeY) * (height - padY * 2),
    });

    const positioned = nodes.map((node) => ({
      ...node,
      ...mapPoint(node),
    }));
    const byId = new Map(positioned.map((n) => [n.id, n]));

    return { width, height, positioned, byId };
  }, [nodes]);

  if (!layout) return null;

  const markerId = `lesson-arrow-${nodes.map((n) => n.id).join("-").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "node"}`;

  return (
    <div
      style={{
        borderRadius: 18,
        background: theme.surfaceAlt,
        border: `1px solid ${theme.border}`,
        padding: "18px 14px 14px",
        overflow: "hidden",
      }}
    >
      <svg
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        width="100%"
        role="img"
        aria-label={caption || "Concept diagram"}
        style={{ display: "block", maxHeight: 300 }}
      >
        <defs>
          <marker
            id={markerId}
            viewBox="0 0 10 10"
            refX="8.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.2 L 8.5 5 L 0 8.8 z" fill={theme.primary} />
          </marker>
        </defs>

        {edges.map(([fromId, toId], idx) => {
          const from = layout.byId.get(fromId);
          const to = layout.byId.get(toId);
          if (!from || !to) return null;
          const dx = to.cx - from.cx;
          const dy = to.cy - from.cy;
          const dist = Math.hypot(dx, dy) || 1;
          const startPad = 56;
          const endPad = 60;
          const x1 = dist > startPad + endPad ? from.cx + (dx / dist) * startPad : from.cx;
          const y1 = dist > startPad + endPad ? from.cy + (dy / dist) * Math.min(28, dist * 0.25) : from.cy;
          const x2 = dist > startPad + endPad ? to.cx - (dx / dist) * endPad : to.cx;
          const y2 = dist > startPad + endPad ? to.cy - (dy / dist) * Math.min(28, dist * 0.25) : to.cy;

          return (
            <line
              key={`${fromId}-${toId}-${idx}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={theme.primary}
              strokeOpacity={0.72}
              strokeWidth={2.25}
              strokeLinecap="round"
              markerEnd={`url(#${markerId})`}
            />
          );
        })}

        {layout.positioned.map((node, idx) => {
          const label = node.label.length > 22 ? `${node.label.slice(0, 20)}…` : node.label;
          const boxWidth = Math.max(118, Math.min(182, label.length * 8.1 + 28));
          const boxHeight = 46;
          const isLead = idx === 0;
          return (
            <g key={node.id} transform={`translate(${node.cx - boxWidth / 2}, ${node.cy - boxHeight / 2})`}>
              <rect
                width={boxWidth}
                height={boxHeight}
                rx={12}
                fill={isLead ? theme.primary : theme.surface}
                stroke={isLead ? theme.primary : theme.border}
                strokeWidth={1.6}
              />
              <text
                x={boxWidth / 2}
                y={boxHeight / 2 + 4.5}
                textAnchor="middle"
                fill={isLead ? "#FFFFFF" : theme.text}
                fontSize={13}
                fontWeight={700}
                style={{ fontFamily: "inherit" }}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>

      {caption && (
        <p
          style={{
            margin: "10px 4px 0",
            fontSize: 12.5,
            lineHeight: 1.5,
            color: theme.textSecondary,
            textAlign: "center",
          }}
        >
          {caption}
        </p>
      )}
    </div>
  );
}

function renderVisualBody(visual: LessonVisual, theme: ReturnType<typeof useThemeColors>) {
  switch (visual.kind) {
    case "title":
      return (
        <div
          style={{
            padding: "32px 26px",
            borderRadius: 20,
            background: `linear-gradient(135deg, ${theme.primary}1F 0%, ${theme.accent}14 55%, ${theme.surfaceAlt} 100%)`,
            border: `1px solid ${theme.primary}40`,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            aria-hidden="true"
            style={{
              width: 52,
              height: 5,
              borderRadius: 99,
              background: `linear-gradient(90deg, ${theme.primary}, ${theme.accent})`,
              marginBottom: 16,
            }}
          />
          <h2
            style={{
              margin: 0,
              fontSize: 28,
              lineHeight: 1.2,
              fontWeight: 800,
              letterSpacing: -0.6,
              color: theme.text,
            }}
          >
            {visual.text}
          </h2>
          {visual.subtitle && (
            <p
              style={{
                margin: "12px 0 0",
                fontSize: 15.5,
                lineHeight: 1.6,
                color: theme.textSecondary,
                maxWidth: 640,
              }}
            >
              {visual.subtitle}
            </p>
          )}
        </div>
      );

    case "bullets":
      return (
        <div style={{ display: "grid", gap: 10 }}>
          {visual.items.map((item, idx) => (
            <div
              key={`${idx}-${item.slice(0, 24)}`}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                padding: "13px 15px",
                borderRadius: 14,
                background: theme.surfaceAlt,
                border: `1px solid ${theme.border}`,
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 8,
                  background: `${theme.primary}20`,
                  border: `1px solid ${theme.primary}45`,
                  color: theme.primary,
                  fontSize: 12,
                  fontWeight: 800,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  marginTop: 1,
                }}
              >
                {idx + 1}
              </span>
              <span
                style={{
                  fontSize: 14.5,
                  lineHeight: 1.55,
                  color: theme.text,
                  fontWeight: 500,
                }}
              >
                {item}
              </span>
            </div>
          ))}
        </div>
      );

    case "equation":
      return (
        <div
          style={{
            borderRadius: 18,
            padding: "24px 20px",
            background: theme.surfaceAlt,
            border: `1.5px solid ${theme.primary}44`,
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "inline-block",
              padding: "12px 20px",
              borderRadius: 12,
              background: theme.surface,
              border: `1px solid ${theme.border}`,
              color: theme.text,
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 0.3,
              lineHeight: 1.45,
              maxWidth: "100%",
              overflowX: "auto",
            }}
          >
            {visual.latex}
          </div>
          {visual.caption && (
            <p
              style={{
                margin: "12px auto 0",
                fontSize: 13,
                lineHeight: 1.55,
                color: theme.textSecondary,
                maxWidth: 560,
              }}
            >
              {visual.caption}
            </p>
          )}
        </div>
      );

    case "diagram":
      return (
        <DiagramCanvas
          nodes={visual.nodes}
          edges={visual.edges}
          caption={visual.caption}
        />
      );

    case "callout": {
      const toneMap = {
        key: {
          color: theme.primary,
          label: "Key Concept",
          icon: "★",
        },
        tip: {
          color: theme.success,
          label: "Pro Tip",
          icon: "✓",
        },
        warn: {
          color: theme.warning,
          label: "Watch Out",
          icon: "!",
        },
      } as const;
      const meta = toneMap[visual.tone] ?? toneMap.key;
      return (
        <div
          style={{
            borderRadius: 18,
            padding: "18px 20px",
            background: `${meta.color}14`,
            border: `1.5px solid ${meta.color}55`,
            display: "flex",
            alignItems: "flex-start",
            gap: 14,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              background: meta.color,
              color: "#FFFFFF",
              fontSize: 15,
              fontWeight: 900,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              marginTop: 1,
            }}
          >
            {meta.icon}
          </span>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: 0.7,
                color: meta.color,
                marginBottom: 4,
              }}
            >
              {meta.label}
            </div>
            <p
              style={{
                margin: 0,
                fontSize: 15,
                lineHeight: 1.6,
                color: theme.text,
                fontWeight: 500,
              }}
            >
              {visual.text}
            </p>
          </div>
        </div>
      );
    }
  }
}

export const LessonStage = ({ slide, index, total }: LessonStageProps) => {
  const theme = useThemeColors();
  const reducedMotion = usePrefersReducedMotion();
  const visualKind = slide.visual?.kind ?? "title";
  const heading =
    visualKind === "title"
      ? undefined
      : slide.title ?? `Slide ${index + 1}`;

  return (
    <section
      key={slide.id}
      aria-label={`Slide ${index + 1} of ${total}`}
      style={{
        marginBottom: 20,
        padding: 22,
        borderRadius: 22,
        background: theme.surface,
        border: `1px solid ${theme.border}`,
        animation: reducedMotion ? "none" : "yuinx-slide-in 260ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      <style>{`
        @keyframes yuinx-slide-in {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.992);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          marginBottom: heading ? 10 : 14,
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "4px 10px",
            borderRadius: 999,
            background: `${theme.primary}18`,
            border: `1px solid ${theme.primary}38`,
            color: theme.primary,
            fontSize: 10.5,
            fontWeight: 800,
            letterSpacing: 0.65,
            textTransform: "uppercase",
          }}
        >
          {REVEAL_LABELS[visualKind]}
        </span>

        <span
          style={{
            fontSize: 11.5,
            fontWeight: 600,
            color: theme.textMuted,
          }}
        >
          {index + 1} / {total}
        </span>
      </div>

      {heading && (
        <h3
          style={{
            margin: "0 0 14px",
            fontSize: 21,
            lineHeight: 1.25,
            fontWeight: 800,
            letterSpacing: -0.35,
            color: theme.text,
          }}
        >
          {heading}
        </h3>
      )}

      {slide.visual && renderVisualBody(slide.visual, theme)}
    </section>
  );
};
