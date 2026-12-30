"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { lessonHasCompleteAudio } from "@/lib/core";
import { ApiError, friendlyError, webApi } from "@/lib/api";
import { isDemoCourseId } from "@/lib/demo/demoMode";
import { getDemoLesson } from "@/data/demoCourse";
import type { LessonScript } from "@/types/lesson";

export function useLesson(
  courseId: string,
  chapterIndex: number,
  subtopicIndex: number,
  explicitToken?: string | null,
) {
  const { getToken } = useAuth();
  const [data, setData] = useState<LessonScript | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [building, setBuilding] = useState(false);
  const [stageLabel, setStageLabel] = useState<string>("Opening lesson…");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) {
      setIsLoading(false);
      return;
    }

    if (isDemoCourseId(courseId)) {
      setData(getDemoLesson(chapterIndex, subtopicIndex));
      setIsLoading(false);
      setBuilding(false);
      setError(null);
      return;
    }

    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      setBuilding(false);
      setStageLabel("Opening lesson…");
      setError(null);
      try {
        const authToken = explicitToken || (await getToken());
        if (!authToken) throw new Error("Not authenticated");

        let lesson: LessonScript;
        try {
          lesson = await webApi.lessons.get(
            courseId,
            chapterIndex,
            subtopicIndex,
            authToken,
          );
        } catch (err) {
          const missing =
            err instanceof ApiError &&
            (err.code === "lesson_missing" ||
              err.code === "lesson_stale" ||
              err.status === 404);
          if (!missing) throw err;

          if (!cancelled) {
            setBuilding(true);
            setStageLabel("Crafting interactive slides & visuals…");
          }
          lesson = await webApi.lessons.generate(
            courseId,
            chapterIndex,
            subtopicIndex,
            authToken,
          );
        }

        if (!cancelled && !lessonHasCompleteAudio(lesson)) {
          setBuilding(true);
          setStageLabel("Synthesizing voice narration audio…");
          try {
            lesson = await webApi.lessons.generateAudio(lesson.id, authToken);
          } catch {
            // Slides remain readable even if TTS fails
          }
        }

        if (!cancelled) {
          setData(lesson);
          setIsLoading(false);
          setBuilding(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(friendlyError(err, "Failed to load lesson"));
          setIsLoading(false);
          setBuilding(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [courseId, chapterIndex, subtopicIndex, explicitToken, getToken]);

  return { data, isLoading, building, stageLabel, error };
}
