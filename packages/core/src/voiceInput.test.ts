import assert from "node:assert/strict";
import test from "node:test";
import { mergeVoiceTranscript } from "./voiceInput";

test("mergeVoiceTranscript fills empty text and cleanly appends to existing text", () => {
  assert.equal(mergeVoiceTranscript("", "  Learn backpropagation  "), "Learn backpropagation");
  assert.equal(mergeVoiceTranscript("   ", "Learn backpropagation"), "Learn backpropagation");
  assert.equal(
    mergeVoiceTranscript("Neural nets", "from scratch"),
    "Neural nets from scratch",
  );
  assert.equal(
    mergeVoiceTranscript("Neural nets ", "from scratch"),
    "Neural nets from scratch",
  );
  assert.equal(mergeVoiceTranscript("Keep existing", "   "), "Keep existing");
});
