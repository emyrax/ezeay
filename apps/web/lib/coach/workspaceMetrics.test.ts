import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { TutorConversation } from "../../types/tutor";
import {
  applyCoachModeToPrompt,
  computeDailyLimits,
  detectDocKind,
  groupConversationsByRecency,
} from "./workspaceMetrics";

function makeConversation(
  id: string,
  title: string,
  updatedAt: string,
): TutorConversation {
  return {
    id,
    title,
    persona: "patient_tutor",
    mode: "general",
    createdAt: updatedAt,
    updatedAt,
  };
}

describe("detectDocKind", () => {
  it("classifies docx, xls, fig, sketch, pdf, and generic files", () => {
    assert.equal(detectDocKind("Project Brief.docx"), "docx");
    assert.equal(detectDocKind("Project Details.xls"), "xls");
    assert.equal(detectDocKind("Cloud Dashboard.fig"), "fig");
    assert.equal(detectDocKind("KDS Dashboard.sketch"), "sketch");
    assert.equal(detectDocKind("notes.pdf", "application/pdf"), "pdf");
    assert.equal(detectDocKind("readme.txt", "text/plain"), "generic");
  });
});

describe("groupConversationsByRecency", () => {
  it("groups conversations into TODAY, YESTERDAY, and EARLIER sorted newest first", () => {
    const now = new Date(2026, 11, 2, 16, 30, 0);
    const items = [
      makeConversation("1", "Older thread", new Date(2026, 10, 28, 10, 15).toISOString()),
      makeConversation("2", "Yesterday thread", new Date(2026, 11, 1, 9, 17).toISOString()),
      makeConversation("3", "Today thread", new Date(2026, 11, 2, 14, 22).toISOString()),
    ];

    const grouped = groupConversationsByRecency(items, now);
    assert.deepEqual(
      grouped.map((g) => g.label),
      ["TODAY", "YESTERDAY", "EARLIER"],
    );
    assert.equal(grouped[0]?.items[0]?.conversation.id, "3");
    assert.match(grouped[0]?.items[0]?.timeLabel ?? "", /^Today, 2:22 pm$/);
    assert.match(grouped[1]?.items[0]?.timeLabel ?? "", /^Yesterday, 9:17 am$/);
  });
});

describe("computeDailyLimits", () => {
  it("caps credit usage cleanly between 0 and total", () => {
    assert.deepEqual(computeDailyLimits(12, 2, false), {
      used: 20,
      total: 100,
      percent: 20,
    });
    assert.deepEqual(computeDailyLimits(999, 20, false), {
      used: 100,
      total: 100,
      percent: 100,
    });
    assert.equal(computeDailyLimits(0, 0, true).total, 500);
  });
});

describe("applyCoachModeToPrompt", () => {
  it("leaves default prompts unmodified and tags specialized modes", () => {
    assert.equal(applyCoachModeToPrompt("  Explain photosynthesis  ", "default"), "Explain photosynthesis");
    assert.match(applyCoachModeToPrompt("Explain closures", "think"), /Think step-by-step/);
    assert.match(applyCoachModeToPrompt("RAG systems", "research"), /Deep research mode/);
  });
});
