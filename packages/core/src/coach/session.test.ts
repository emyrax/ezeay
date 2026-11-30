import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  coachSessionReducer,
  createCoachSessionState,
  type CoachSessionState,
} from "./session";

function submit(state: CoachSessionState, prompt = "Help me study") {
  return coachSessionReducer(state, { type: "submit", prompt });
}

describe("coach session", () => {
  it("starts idle with an empty draft", () => {
    const state = createCoachSessionState();
    assert.equal(state.view, "idle");
    assert.equal(state.mascot, "idle");
    assert.equal(state.draft, "");
    assert.equal(state.pendingPrompt, null);
  });

  it("moves to chat and trims submitted prompts", () => {
    const state = submit(createCoachSessionState(), "  Help me study  ");
    assert.equal(state.view, "chat");
    assert.equal(state.mascot, "thinking");
    assert.equal(state.pendingPrompt, "Help me study");
    assert.equal(state.draft, "");
  });

  it("ignores empty prompts", () => {
    const initial = createCoachSessionState();
    assert.equal(submit(initial, "   "), initial);
  });

  it("tracks steps by id without duplicating them", () => {
    let state = submit(createCoachSessionState());
    state = coachSessionReducer(state, {
      type: "streamStep",
      step: { id: "plan", label: "Planning", status: "running" },
    });
    state = coachSessionReducer(state, {
      type: "streamStep",
      step: { id: "plan", label: "Planning", status: "done" },
    });
    state = coachSessionReducer(state, {
      type: "streamStep",
      step: { id: "read", label: "Reading", status: "running" },
    });
    assert.equal(state.steps.length, 2);
    assert.equal(state.steps[0].status, "done");
    assert.equal(state.steps[1].label, "Reading");
  });

  it("settles on done and clears progress", () => {
    let state = submit(createCoachSessionState());
    state = coachSessionReducer(state, {
      type: "streamStep",
      step: { id: "plan", label: "Planning", status: "running" },
    });
    state = coachSessionReducer(state, {
      type: "streamDone",
      conversationId: "conversation-1",
      title: "Study plan",
    });
    assert.equal(state.mascot, "idle");
    assert.equal(state.pendingPrompt, null);
    assert.equal(state.activeConversationId, "conversation-1");
    assert.equal(state.activeConversationTitle, "Study plan");
    assert.deepEqual(state.steps, []);
  });

  it("surfaces stream errors without losing the chat", () => {
    let state = submit(createCoachSessionState());
    state = coachSessionReducer(state, {
      type: "streamError",
      message: "Yui could not reach the server.",
    });
    assert.equal(state.view, "chat");
    assert.equal(state.mascot, "idle");
    assert.equal(state.error, "Yui could not reach the server.");
    assert.equal(state.pendingPrompt, null);
  });

  it("opens recents and starts fresh chats", () => {
    let state = coachSessionReducer(createCoachSessionState(), {
      type: "openRecent",
      conversationId: "conversation-1",
      title: "Cell biology",
    });
    assert.equal(state.view, "chat");
    assert.equal(state.activeConversationTitle, "Cell biology");

    state = coachSessionReducer(state, { type: "newChat" });
    assert.equal(state.view, "idle");
    assert.equal(state.activeConversationId, null);
  });

  it("listens only while idle and returns to idle", () => {
    let state = coachSessionReducer(createCoachSessionState(), {
      type: "setListening",
      listening: true,
    });
    assert.equal(state.mascot, "listening");
    state = coachSessionReducer(state, {
      type: "setListening",
      listening: false,
    });
    assert.equal(state.mascot, "idle");
  });

  it("does not interrupt thinking with listening", () => {
    const state = submit(createCoachSessionState());
    const next = coachSessionReducer(state, {
      type: "setListening",
      listening: true,
    });
    assert.equal(next.mascot, "thinking");
  });
});
