import { webApi } from "../api";

export interface TutorNoteText {
  title: string;
  content: string;
}

export async function fetchTutorNoteTexts(
  token: string,
): Promise<TutorNoteText[]> {
  const res = await webApi.notes.list(token, 50);
  return res.notes
    .filter((note) => typeof note.body === "string" && note.body.trim())
    .slice(0, 20)
    .map((note) => ({
      title: note.title?.trim() || "Note",
      content: note.body,
    }));
}
