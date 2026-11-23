import type { ReelHookMeta } from "./community";

export interface Chapter {
  title: string;
  description: string;
  order: number;
  subtopics: Subtopic[];
  isPrivate?: boolean;
}

export interface Subtopic extends ReelHookMeta {
  title: string;
  content: string;
  order: number;
}
