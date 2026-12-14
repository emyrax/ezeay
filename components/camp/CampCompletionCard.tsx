"use client";

import { useId, useMemo } from "react";
import { useRouter } from "next/navigation";
import FolderCard from "./FolderCard";
import { CampHeaderIcon3D } from "./CampIcons3D";
import NavIcon from "../app/NavIcon";
import { buildCompletionSummary } from "../../lib/camp/dashboardMetrics";
import type { Course } from "../../types/course";
import type { CourseEnrollment } from "../../types/courseEnrollment";

interface CampCompletionCardProps {
  courses: Course[];
  enrollments: CourseEnrollment[];
  passedQuizzes: Record<string, boolean>;
}

interface SegmentSpec {
  label: string;
  pct: number;
  startAngle: number;
  endAngle: number;
  gradId: string;
  textColor: string;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function arcPath(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? "0" : "1";
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export default function CampCompletionCard({
  courses,
  enrollments,
  passedQuizzes,
}: CampCompletionCardProps) {
  const router = useRouter();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const summary = useMemo(
    () => buildCompletionSummary(courses, enrollments, passedQuizzes),
    [courses, enrollments, passedQuizzes],
  );

  const segments = useMemo<SegmentSpec[]>(() => {
    const raw = [
      {
        label: "Completed",
        pct: summary.completedPct,
        gradId: `${uid}-teal`,
        textColor: "#FFFFFF",
      },
      {
        label: "Inactive",
        pct: summary.inactivePct,
        gradId: `${uid}-gray`,
        textColor: "#111827",
      },
      {
        label: "Pending",
        pct: summary.pendingPct,
        gradId: `${uid}-dark`,
        textColor: "#FFFFFF",
      },
    ].filter((item) => item.pct > 0);

    const gapDeg = raw.length > 1 ? 7 : 0;
    const usable = 360 - gapDeg * raw.length;
    let cursor = -142;

    return raw.map((item) => {
      const span = Math.max(12, (item.pct / 100) * usable);
      const startAngle = cursor;
      const endAngle = cursor + span;
      cursor = endAngle + gapDeg;
      return {
        ...item,
        startAngle,
        endAngle,
      };
    });
  }, [summary, uid]);

  return (
    <FolderCard
      className="camp-card-lift"
      notchWidth={56}
      notchHeight={50}
      notchAction={
        <button
          type="button"
          onClick={() => router.push("/app/quests")}
          aria-label="Open quests completion details"
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            border: "none",
            background: "#DDE1DF",
            color: "#111827",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            boxShadow: "0 2px 6px rgba(6, 45, 48, 0.06)",
          }}
        >
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: 12,
              border: "1.5px solid #111827",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <NavIcon name="arrow-up-right" size={13} color="#111827" strokeWidth={2.2} />
          </span>
        </button>
      }
      style={{ minHeight: 332 }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          paddingRight: 52,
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
          <CampHeaderIcon3D name="completion" size={20} />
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
            Completion
          </h2>
          <p style={{ margin: "3px 0 0", fontSize: 12, color: "#6B7280" }}>
            Overall Assignment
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
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#35B5A2" }} />
          Completed
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#111827" }} />
          Pending
        </span>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#9CA3AF" }} />
          Inactive
        </span>
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 4,
        }}
      >
        <svg
          width={186}
          height={186}
          viewBox="0 0 186 186"
          role="img"
          aria-label={`Completion summary: ${summary.completedPct}% completed, ${summary.pendingPct}% pending, ${summary.inactivePct}% inactive`}
        >
          <defs>
            <linearGradient id={`${uid}-teal`} x1="20" y1="20" x2="155" y2="155" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#46CEBA" />
              <stop offset="0.55" stopColor="#35B5A2" />
              <stop offset="1" stopColor="#1E8A7A" />
            </linearGradient>
            <linearGradient id={`${uid}-dark`} x1="35" y1="100" x2="150" y2="170" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#1B2A2C" />
              <stop offset="0.5" stopColor="#062D30" />
              <stop offset="1" stopColor="#040B0C" />
            </linearGradient>
            <linearGradient id={`${uid}-gray`} x1="120" y1="40" x2="170" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#B8BEBC" />
              <stop offset="1" stopColor="#9CA3AF" />
            </linearGradient>
            <filter id={`${uid}-drop`} x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#062D30" floodOpacity="0.18" />
            </filter>
          </defs>

          <circle
            cx={93}
            cy={93}
            r={64}
            fill="none"
            stroke="rgba(255, 255, 255, 0.35)"
            strokeWidth={32}
          />

          <g filter={`url(#${uid}-drop)`}>
            {segments.map((seg) => {
              const midAngle = (seg.startAngle + seg.endAngle) / 2;
              const labelPos = polarToCartesian(93, 93, 64, midAngle);
              return (
                <g key={seg.label}>
                  <path
                    d={arcPath(93, 93, 64, seg.startAngle, seg.endAngle)}
                    fill="none"
                    stroke={`url(#${seg.gradId})`}
                    strokeWidth={30}
                    strokeLinecap="round"
                  />
                  {seg.pct >= 8 ? (
                    <text
                      x={labelPos.x}
                      y={labelPos.y + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill={seg.textColor}
                      fontFamily="var(--font-app), sans-serif"
                    >
                      {seg.pct}%
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>

          <circle cx={93} cy={93} r={44} fill="#DDE1DF" />
          <circle
            cx={93}
            cy={93}
            r={44}
            fill="none"
            stroke="rgba(255, 255, 255, 0.45)"
            strokeWidth="1"
          />

          <text
            x={93}
            y={89}
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="#111827"
            fontFamily="var(--font-app), sans-serif"
          >
            Total
          </text>
          <text
            x={93}
            y={104}
            textAnchor="middle"
            fontSize="12"
            fontWeight="700"
            fill="#111827"
            fontFamily="var(--font-app), sans-serif"
          >
            Summary
          </text>
        </svg>
      </div>
    </FolderCard>
  );
}
