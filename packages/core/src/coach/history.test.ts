import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { filterCoachConversations } from "./history";

const conversations = [
  { id: "1", title: "Photosynthesis basics", mode: "general" },
  { id: "2", title: "Cell structure review", mode: "materials" },
  { id: "3", title: "", mode: "materials" },
];

describe("coach history", () => {
  it("returns every conversation for an empty query", () => {
    assert.equal(filterCoachConversations(conversations, "", "all").length, 3);
  });

  it("searches titles case-insensitively", () => {
    const result = filterCoachConversations(conversations, "PHOTO", "all");
    assert.deepEqual(result.map((item) => item.id), ["1"]);
  });

  it("matches the untitled fallback", () => {
    const result = filterCoachConversations(conversations, "untitled", "all");
    assert.deepEqual(result.map((item) => item.id), ["3"]);
  });

  it("filters by mode", () => {
    const result = filterCoachConversations(conversations, "", "materials");
    assert.deepEqual(result.map((item) => item.id), ["2", "3"]);
  });

  it("combines search and mode filters", () => {
    const result = filterCoachConversations(conversations, "cell", "materials");
    assert.deepEqual(result.map((item) => item.id), ["2"]);
  });

  it("returns an empty list when nothing matches", () => {
    assert.deepEqual(filterCoachConversations(conversations, "history", "all"), []);
  });
});
