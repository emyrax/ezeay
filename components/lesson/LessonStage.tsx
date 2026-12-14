"use client";

import React from "react";
import type { LessonSlide } from "@/types/lesson";

type LessonStageProps = {
  slide: LessonSlide;
  index: number;
  total: number;
};

export const LessonStage = ({ slide, index }: LessonStageProps) => {
  const heading =
    slide.title ??
    (slide.visual?.kind === "title" ? slide.visual.text : undefined) ??
    `Slide ${index + 1}`;

  return (
    <div
      style={{
        marginBottom: 32,
        paddingBottom: 24,
        borderBottom: "1px solid var(--border, #E0E0E0)",
      }}
    >
      <h3
        style={{
          margin: 0,
          fontSize: 20,
          fontWeight: 700,
          color: "#1A1F3A",
        }}
      >
        {heading}
      </h3>
      <p
        style={{
          margin: "8px 0 0",
          fontSize: 14,
          color: "#64748B",
          lineHeight: 1.6,
        }}
      >
        {slide.narration}
      </p>
    </div>
  );
};
