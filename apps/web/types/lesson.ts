export interface LessonCheckpoint {
  question: string;
  options: Array<string | { id: number; text: string }>;
  correct?: number;
  correctAnswer?: number;
  explanation?: string;
}

export interface LessonSlide {
  id: string;
  title?: string;
  narration: string;
  audioUrl?: string;
  visual?: {
    kind: string;
    text?: string;
    subtitle?: string;
    items?: string[];
    caption?: string;
  };
  checkpoint?: LessonCheckpoint;
  isLast?: boolean;
}

export interface LessonAudioClip {
  slideId: string;
  url: string;
  durationMs: number;
  mimeType?: string;
}

export interface LessonScript {
  id: string;
  title: string;
  description?: string;
  slides: LessonSlide[];
  audio?: LessonAudioClip[];
  status?: string;
  audioError?: string;
}

export type LessonExplainAction = "simplify" | "example" | "why";

export interface LessonExplainResponse {
  text: string;
}

export interface LessonChapterMeta {
  chapterIndex: number;
  subtopicIndex: number;
  chapterTitle: string;
  subtopicTitle: string;
}
