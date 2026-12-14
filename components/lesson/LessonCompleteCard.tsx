"use client";

import { useThemeColors } from "@/hooks/useTheme";
import { savannahNodeForChapter } from "@/lib/course/chapterProgress";
import { NodeArt } from "@/components/course/NodeArt";
import QuestGlyph3D from "@/components/quest/QuestGlyph3D";
import { cardDepth, glassSurface, iconTile3D } from "@/components/quest/questVisuals";
import Mascot from "@/components/onboarding/Mascot";

type LessonCompleteCardProps = {
  total: number;
  chapterIndex?: number;
  totalChapters?: number;
  chapterTitle?: string;
  quizPassed?: boolean;
  onReplay: () => void;
  onDone: () => void;
  onTestKnowledge?: () => void;
};

export const LessonCompleteCard = ({
  total,
  chapterIndex = 0,
  totalChapters = 1,
  chapterTitle,
  quizPassed = false,
  onReplay,
  onDone,
  onTestKnowledge,
}: LessonCompleteCardProps) => {
  const theme = useThemeColors();
  const nodeKey = savannahNodeForChapter(chapterIndex, Math.max(1, totalChapters));

  return (
    <div
      style={{
        borderRadius: 26,
        border: `1.5px solid ${
          quizPassed ? `${theme.success}66` : `${theme.primary}55`
        }`,
        padding: "28px 22px 24px",
        textAlign: "center",
        position: "relative",
        overflow: "hidden",
        ...glassSurface(theme),
        ...cardDepth(theme),
      }}
    >
      <style>{`
        @keyframes yuinx-quiz-bob {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
      `}</style>

      {/* Ambient radial glow */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 50% 18%, ${
            quizPassed ? `${theme.success}24` : `${theme.primary}26`
          }, transparent 68%)`,
          pointerEvents: "none",
        }}
      />

      <div style={{ position: "relative" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "5px 12px",
            borderRadius: 999,
            background: quizPassed
              ? `${theme.success}22`
              : `${theme.primary}20`,
            border: `1px solid ${
              quizPassed ? `${theme.success}55` : `${theme.primary}44`
            }`,
            color: quizPassed ? theme.success : theme.primary,
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: 0.6,
            textTransform: "uppercase",
          }}
        >
          <QuestGlyph3D name={quizPassed ? "trophy" : "spark"} size={14} />
          <span>
            {quizPassed
              ? "Mastery Verified"
              : "Final Step · Complete Quiz to Finish"}
          </span>
        </div>

        {/* 3D Hero Stage */}
        <div
          style={{
            marginTop: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              ...iconTile3D("#60A5FA", "#2563EB", 48, 15),
              animation: "yuinx-quiz-bob 3s ease-in-out infinite",
            }}
          >
            <QuestGlyph3D name="compass" size={26} />
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              animation: "yuinx-quiz-bob 2.6s ease-in-out 0.15s infinite",
            }}
          >
            <Mascot action={quizPassed ? "celebrating" : "posing"} size={88} />
            <div style={{ marginTop: -10 }}>
              <NodeArt
                name={nodeKey}
                size={68}
                state={quizPassed ? "passed" : "current"}
              />
            </div>
          </div>

          <div
            style={{
              ...iconTile3D("#FACC15", "#EA580C", 48, 15),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              animation: "yuinx-quiz-bob 3s ease-in-out 0.3s infinite",
            }}
          >
            <QuestGlyph3D name="trophy" size={28} />
          </div>
        </div>

        <h3
          style={{
            margin: "14px 0 6px",
            fontSize: 23,
            fontWeight: 900,
            letterSpacing: -0.5,
            color: theme.text,
          }}
        >
          {quizPassed
            ? "Chapter Quiz Completed!"
            : "Ready for Your Mastery Quiz?"}
        </h3>
        <p
          style={{
            margin: "0 auto",
            fontSize: 13.5,
            color: theme.textSecondary,
            maxWidth: 440,
            lineHeight: 1.55,
          }}
        >
          {quizPassed
            ? `You finished all ${total} slides and mastered ${
                chapterTitle ?? "this lesson"
              }. Head to the Savannah Map or retake anytime.`
            : `You completed all ${total} lesson slides! Pass the 3–5 question chapter quiz to mark ${
                chapterTitle ? `"${chapterTitle}"` : "this chapter"
              } complete and celebrate.`}
        </p>

        {/* Visual quiz format pills */}
        <div
          style={{
            marginTop: 16,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {[
            { icon: "spark" as const, text: "3–5 Mixed Questions" },
            { icon: "layers" as const, text: "Choice · Select All · Voice/Text" },
            { icon: "trophy" as const, text: "AI Graded + 3D Celebration" },
          ].map((pill) => (
            <span
              key={pill.text}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 11px",
                borderRadius: 999,
                background: theme.surfaceAlt,
                border: `1px solid ${theme.border}`,
                fontSize: 11.5,
                fontWeight: 700,
                color: theme.textSecondary,
              }}
            >
              <QuestGlyph3D name={pill.icon} size={13} />
              {pill.text}
            </span>
          ))}
        </div>

        <div
          style={{
            marginTop: 22,
            display: "flex",
            flexDirection: "column",
            gap: 10,
            maxWidth: 400,
            marginLeft: "auto",
            marginRight: "auto",
          }}
        >
          {onTestKnowledge && (
            <button
              type="button"
              onClick={onTestKnowledge}
              style={{
                padding: "13px 20px",
                border: "none",
                borderRadius: 15,
                background: `linear-gradient(135deg, ${theme.accent}, ${theme.primary})`,
                color: "#FFFFFF",
                fontSize: 14.5,
                fontWeight: 900,
                cursor: "pointer",
                boxShadow: `0 12px 26px ${theme.primary}44, inset 0 1px 0 rgba(255,255,255,0.32)`,
              }}
            >
              {quizPassed
                ? "Retake Chapter Quiz →"
                : "Take Chapter Quiz · Unlock Completion →"}
            </button>
          )}

          <div style={{ display: "flex", gap: 10 }}>
            <button
              type="button"
              onClick={onReplay}
              style={{
                flex: 1,
                padding: "10px 14px",
                border: `1px solid ${theme.border}`,
                borderRadius: 13,
                background: theme.surfaceAlt,
                color: theme.text,
                fontSize: 12.5,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Replay Slides
            </button>
            <button
              type="button"
              onClick={onDone}
              style={{
                flex: 1,
                padding: "10px 14px",
                border: `1px solid ${theme.border}`,
                borderRadius: 13,
                background: "transparent",
                color: theme.textSecondary,
                fontSize: 12.5,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Savannah Map
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
