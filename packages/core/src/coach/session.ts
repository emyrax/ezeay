export type CoachView = "idle" | "chat";
export type CoachMascotState = "idle" | "listening" | "thinking" | "responding";
export type CoachStepStatus =
  | "running"
  | "done"
  | "error"
  | "awaiting_approval";

export interface CoachStep {
  id: string;
  label: string;
  status: CoachStepStatus;
  detail?: string;
}

export interface CoachSessionState {
  view: CoachView;
  mascot: CoachMascotState;
  draft: string;
  pendingPrompt: string | null;
  activeConversationId: string | null;
  activeConversationTitle: string | null;
  steps: CoachStep[];
  error: string | null;
}

export type CoachSessionAction =
  | { type: "setDraft"; value: string }
  | { type: "submit"; prompt: string }
  | { type: "selectTopic"; prompt: string }
  | { type: "selectQuickAction"; prompt: string }
  | { type: "openRecent"; conversationId: string; title?: string }
  | { type: "newChat" }
  | { type: "streamStart" }
  | { type: "streamStep"; step: CoachStep }
  | { type: "streamDone"; conversationId?: string; title?: string }
  | { type: "streamError"; message: string }
  | { type: "setError"; message: string | null }
  | { type: "setListening"; listening: boolean }
  | { type: "clearError" };

export function createCoachSessionState(): CoachSessionState {
  return {
    view: "idle",
    mascot: "idle",
    draft: "",
    pendingPrompt: null,
    activeConversationId: null,
    activeConversationTitle: null,
    steps: [],
    error: null,
  };
}

function startPrompt(
  state: CoachSessionState,
  prompt: string,
  resetConversation: boolean,
): CoachSessionState {
  const trimmed = prompt.trim();
  if (!trimmed) return state;
  return {
    ...state,
    view: "chat",
    mascot: "thinking",
    draft: "",
    pendingPrompt: trimmed,
    activeConversationId: resetConversation
      ? null
      : state.activeConversationId,
    activeConversationTitle: resetConversation
      ? null
      : state.activeConversationTitle,
    steps: [],
    error: null,
  };
}

function upsertStep(steps: CoachStep[], step: CoachStep): CoachStep[] {
  const index = steps.findIndex((item) => item.id === step.id);
  if (index === -1) return [...steps, step];
  return steps.map((item, itemIndex) =>
    itemIndex === index ? { ...item, ...step } : item,
  );
}

export function coachSessionReducer(
  state: CoachSessionState,
  action: CoachSessionAction,
): CoachSessionState {
  switch (action.type) {
    case "setDraft":
      return { ...state, draft: action.value };
    case "submit":
      return startPrompt(state, action.prompt, false);
    case "selectTopic":
    case "selectQuickAction":
      return startPrompt(state, action.prompt, true);
    case "openRecent":
      return {
        ...state,
        view: "chat",
        mascot: "idle",
        pendingPrompt: null,
        activeConversationId: action.conversationId,
        activeConversationTitle: action.title || "Untitled chat",
        steps: [],
        error: null,
      };
    case "newChat":
      return createCoachSessionState();
    case "streamStart":
      return {
        ...state,
        view: "chat",
        mascot: "thinking",
        steps: [],
        error: null,
      };
    case "streamStep":
      return {
        ...state,
        mascot: "thinking",
        steps: upsertStep(state.steps, action.step),
      };
    case "streamDone":
      return {
        ...state,
        mascot: "idle",
        pendingPrompt: null,
        activeConversationId:
          action.conversationId ?? state.activeConversationId,
        activeConversationTitle:
          action.title ?? state.activeConversationTitle,
        steps: [],
        error: null,
      };
    case "streamError":
      return {
        ...state,
        mascot: "idle",
        pendingPrompt: null,
        error: action.message,
      };
    case "setError":
      return state.error === action.message
        ? state
        : { ...state, error: action.message };
    case "setListening":
      if (action.listening) {
        if (state.mascot === "thinking" || state.mascot === "responding") {
          return state;
        }
        return { ...state, mascot: "listening" };
      }
      return state.mascot === "listening"
        ? { ...state, mascot: "idle" }
        : state;
    case "clearError":
      return state.error === null ? state : { ...state, error: null };
    default:
      return state;
  }
}
