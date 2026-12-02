"use client";

import { useMemo, useState } from "react";
import FolderCard from "./FolderCard";
import { CampHeaderIcon3D } from "./CampIcons3D";
import NavIcon from "../app/NavIcon";
import {
  buildAnalyticsSummary,
  type AnalyticsRange,
} from "../../lib/camp/dashboardMetrics";
import type { DayActivity } from "../../data/stats";

interface CampAnalyticsCardProps {
  days: DayActivity[];
}

const RANGE_LABELS: Record<AnalyticsRange, string> = {
  last_week: "Last Week",
  this_week: "This Week",
  last_month: "Last Month",
};

export default function CampAnalyticsCard({ days }: CampAnalyticsCardProps) {
  const [range, setRange] = useState<AnalyticsRange>("last_week");
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const summary = useMemo(
    () => buildAnalyticsSummary(days, range),
    [days, range],
  );

  const barGradient = (tone: "teal" | "charcoal" | "gray") => {
    if (tone === "teal") {
      return "linear-gradient(180deg, #42C9B5 0%, #35B5A2 52%, #1E8879 100%)";
    }
    if (tone === "charcoal") {
      return "linear-gradient(180deg, #747A78 0%, #585E5C 60%, #434947 100%)";
    }
    return "linear-gradient(180deg, #C7CCCA 0%, #B4BAB7 55%, #9DA3A0 100%)";
  };

  return (
    <FolderCard
      className="camp-card-lift"
      notchWidth={124}
      notchHeight={50}
      notchAction={
        <div style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            style={{
              height: 40,
              padding: "0 14px",
              borderRadius: 9999,
              border: "none",
              background: "#DDE1DF",
              color: "#111827",
              fontSize: 12,
              fontWeight: 600,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              cursor: "pointer",
              whiteSpace: "nowrap",
              boxShadow: "0 2px 6px rgba(6, 45, 48, 0.06)",
            }}
          >
            <span>{RANGE_LABELS[range]}</span>
            <NavIcon name="chevron-down" size={13} color="#111827" />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              style={{
                position: "absolute",
                right: 0,
                top: "calc(100% + 6px)",
                minWidth: 130,
                borderRadius: 12,
                background: "#FFFFFF",
                border: "1px solid rgba(17, 24, 39, 0.08)",
                boxShadow: "0 12px 28px rgba(6, 45, 48, 0.16)",
                padding: 4,
                zIndex: 20,
              }}
            >
              {(Object.keys(RANGE_LABELS) as AnalyticsRange[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setRange(opt);
                    setMenuOpen(false);
                  }}
                  style={{
                    width: "100%",
                    border: "none",
                    borderRadius: 8,
                    padding: "7px 10px",
                    textAlign: "left",
                    background: range === opt ? "#EEF5F4" : "transparent",
                    color: range === opt ? "#062D30" : "#374151",
                    fontSize: 12,
                    fontWeight: range === opt ? 700 : 500,
                    cursor: "pointer",
                  }}
                >
                  {RANGE_LABELS[opt]}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      }
      style={{ minHeight: 332 }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          paddingRight: 112,
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            background: "#062D30",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            boxShadow: "0 6px 14px rgba(6, 45, 48, 0.24)",
          }}
        >
          <CampHeaderIcon3D name="analytics" size={20} />
        </div>
        <div style={{ minWidth: 0 }}>
          <h2
            style={{
              margin: 0,
              fontSize: 16.5,
              fontWeight: 700,
              color: "#111827",
              lineHeight: 1.2,
            }}
          >
            Analytics statistics
          </h2>
          <p
            style={{
              margin: "3px 0 0",
              fontSize: 12,
              color: "#6B7280",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            Time you spend daily for learning
          </p>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 6,
          marginTop: 18,
          fontSize: 12,
          fontWeight: 500,
          color: "#374151",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "#35B5A2",
            }}
          />
          Progress
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: "#111827",
            }}
          />
          Losses
        </span>
      </div>

      <div
        style={{
          position: "relative",
          flex: 1,
          minHeight: 170,
          marginTop: 10,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 10,
          paddingLeft: 10,
          paddingRight: 8,
          paddingTop: 14,
        }}
      >
        {summary.bars.map((bar) => {
          const isHovered = hoveredKey === bar.key;
          return (
            <div
              key={bar.key}
              onMouseEnter={() => setHoveredKey(bar.key)}
              onMouseLeave={() => setHoveredKey(null)}
              style={{
                position: "relative",
                flex: 1,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "flex-end",
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: 0,
                  bottom: 0,
                  left: "50%",
                  transform: "translateX(-50%)",
                  borderLeft: "1.5px dashed rgba(17, 24, 39, 0.14)",
                  pointerEvents: "none",
                }}
              />

              {isHovered ? (
                <div
                  style={{
                    position: "absolute",
                    bottom: `calc(${bar.heightPct}% + 8px)`,
                    padding: "4px 8px",
                    borderRadius: 8,
                    background: "#062D30",
                    color: "#FFFFFF",
                    fontSize: 10.5,
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    boxShadow: "0 6px 14px rgba(6, 45, 48, 0.28)",
                    zIndex: 4,
                  }}
                >
                  {bar.label}: {bar.value} {summary.isFallback ? "min" : "pts"}
                </div>
              ) : null}

              <div
                style={{
                  position: "relative",
                  width: 24,
                  maxWidth: "100%",
                  height: `${bar.heightPct}%`,
                  borderRadius: 9999,
                  background: barGradient(bar.tone),
                  boxShadow:
                    bar.tone === "teal"
                      ? "inset 0 2px 3px rgba(255,255,255,0.45), 0 8px 18px rgba(53, 181, 162, 0.32)"
                      : "inset 0 2px 3px rgba(255,255,255,0.4), 0 4px 10px rgba(17, 24, 39, 0.08)",
                  transition: "height 260ms ease, transform 160ms ease",
                  transform: isHovered ? "scaleY(1.03)" : "scaleY(1)",
                  transformOrigin: "bottom",
                  zIndex: 1,
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    top: 4,
                    left: 5,
                    right: 5,
                    height: 8,
                    borderRadius: 9999,
                    background:
                      "linear-gradient(180deg, rgba(255,255,255,0.42), rgba(255,255,255,0))",
                  }}
                />
              </div>
            </div>
          );
        })}

        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 4,
            width: 152,
            borderRadius: 14,
            padding: "10px 12px",
            background: "rgba(227, 231, 229, 0.88)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.55)",
            boxShadow: "0 10px 22px rgba(6, 45, 48, 0.1)",
            zIndex: 3,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 4,
            }}
          >
            <span
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: "#111827",
                letterSpacing: -0.3,
              }}
            >
              {summary.deltaPercent}%
            </span>
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: 9,
                background: "#062D30",
                color: "#FFFFFF",
                fontSize: 10.5,
                fontWeight: 800,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title="Compared to previous period"
            >
              i
            </span>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: 10,
              lineHeight: 1.35,
              color: "#374151",
              fontWeight: 500,
            }}
          >
            {summary.calloutText}
          </p>
        </div>
      </div>
    </FolderCard>
  );
}
