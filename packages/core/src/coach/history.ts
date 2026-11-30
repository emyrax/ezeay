export type CoachHistoryFilter = "all" | "general" | "materials";

export interface CoachHistoryFilterOption {
  value: CoachHistoryFilter;
  label: string;
}

export const COACH_HISTORY_FILTERS: readonly CoachHistoryFilterOption[] = [
  { value: "all", label: "All" },
  { value: "general", label: "General" },
  { value: "materials", label: "Materials" },
] as const;

export interface CoachHistoryConversation {
  id: string;
  title: string;
  mode?: string;
}

export function filterCoachConversations<T extends CoachHistoryConversation>(
  conversations: readonly T[],
  query: string,
  filter: CoachHistoryFilter,
): T[] {
  const needle = query.trim().toLowerCase();
  return conversations.filter((conversation) => {
    if (filter !== "all" && conversation.mode !== filter) return false;
    if (!needle) return true;
    const title = (conversation.title || "Untitled chat").toLowerCase();
    return title.includes(needle);
  });
}
