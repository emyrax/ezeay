import React from "react";

type LessonProgressProps = {
  index: number;
  total: number;
  preset?: string;
};

export const LessonProgress = ({ index, total, preset }: LessonProgressProps) => {
  const percent = ((index + 1) / total) * 100;

  return (
    <div
      style={{
        width: "100%",
        height: 8,
        background: "#F0F2F5",
        borderRadius: 4,
        marginTop: 8,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          height: "100%",
          width: `${percent}%`,
          background: "#27D436",
          transition: "width 0.3s ease",
        }}
      />
    </div>
  );
};