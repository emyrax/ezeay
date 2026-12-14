import assert from "node:assert/strict";
import test from "node:test";
import {
  normalizeReelChallenge,
  normalizeResourceChallenge,
} from "./challenge";
import type { ExploreResourcePost } from "../../types/community";

test("normalizeReelChallenge fills safe defaults", () => {
  const challenge = normalizeReelChallenge(undefined, "Cell division");

  assert.equal(challenge.hook, "The key insight in Cell division");
  assert.equal(challenge.hookTone, "curious");
  assert.equal(challenge.challengeType, "multiple-choice");
  assert.equal(challenge.options.length, 3);
  assert.equal(challenge.correctChoiceIndex, 0);
  assert.equal(challenge.xpReward, 20);
});

test("normalizeReelChallenge clamps rewards and answer index", () => {
  const challenge = normalizeReelChallenge({
    challengeOptions: ["A", "B", "C"],
    correctChoiceIndex: 9,
    xpReward: 100,
  });

  assert.equal(challenge.correctChoiceIndex, 2);
  assert.equal(challenge.xpReward, 30);
});

test("normalizeReelChallenge keeps single-option input out of the UI", () => {
  const challenge = normalizeReelChallenge({
    challengeOptions: ["Only option"],
  });

  assert.equal(challenge.options.length, 3);
});

test("normalizeResourceChallenge maps resource metadata", () => {
  const resource = {
    id: "r1",
    authorId: "u1",
    authorName: "Scholar",
    createdAt: new Date().toISOString(),
    type: "resource",
    title: "Algebra notes",
    summary: "Quadratics",
    hook: "Quadratics unlock motion",
    hookTone: "challenge",
    challengeType: "prediction",
    challengePrompt: "What comes next?",
    challengeOptions: ["Factor", "Guess"],
    correctChoiceIndex: 1,
    revealText: "Factor first.",
    shareCopy: "Try this",
    resourceType: "pdf",
    fileName: "notes.pdf",
    fileSizeBytes: 1024,
    mimeType: "application/pdf",
    storageUrl: "https://example.com/notes.pdf",
    isPublic: true,
    tags: ["math"],
    likes: 0,
    saves: 0,
    shares: 0,
    views: 0,
  } satisfies ExploreResourcePost;

  const challenge = normalizeResourceChallenge(resource);

  assert.equal(challenge.hook, "Quadratics unlock motion");
  assert.equal(challenge.hookTone, "challenge");
  assert.equal(challenge.challengeType, "prediction");
  assert.equal(challenge.correctChoiceIndex, 1);
  assert.equal(challenge.options[0], "Factor");
});
