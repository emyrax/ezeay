import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  SHARE_RESOURCE_MAX_BYTES,
  formatResourceFileSize,
  mapModalTypeToResourceType,
  parseResourceTags,
  validateResourceAttachment,
} from "./shareResource";

describe("validateResourceAttachment", () => {
  it("accepts PDF, PNG, and JPG files within size limit", () => {
    assert.deepEqual(
      validateResourceAttachment({
        name: "biology-notes.pdf",
        size: 1024 * 400,
        type: "application/pdf",
      }),
      { ok: true, kind: "pdf" },
    );

    assert.deepEqual(
      validateResourceAttachment({
        name: "diagram.PNG",
        size: 51200,
        type: "image/png",
      }),
      { ok: true, kind: "image" },
    );

    assert.deepEqual(
      validateResourceAttachment({
        name: "whiteboard.jpg",
        size: SHARE_RESOURCE_MAX_BYTES,
        type: "image/jpeg",
      }),
      { ok: true, kind: "image" },
    );
  });

  it("rejects unsupported extensions and oversized files", () => {
    const badType = validateResourceAttachment({
      name: "archive.zip",
      size: 2048,
      type: "application/zip",
    });
    assert.equal(badType.ok, false);

    const tooLarge = validateResourceAttachment({
      name: "huge.pdf",
      size: SHARE_RESOURCE_MAX_BYTES + 1,
      type: "application/pdf",
    });
    assert.equal(tooLarge.ok, false);
  });
});

describe("mapModalTypeToResourceType", () => {
  it("maps modal types and uploaded attachments to canonical backend resource types", () => {
    assert.equal(mapModalTypeToResourceType("note", null, ""), "text");
    assert.equal(
      mapModalTypeToResourceType("note", null, "https://drive.google.com/doc"),
      "other",
    );
    assert.equal(
      mapModalTypeToResourceType("note", null, "https://example.com/guide.pdf"),
      "pdf",
    );
    assert.equal(mapModalTypeToResourceType("code", null, ""), "other");
    assert.equal(
      mapModalTypeToResourceType("note", {
        name: "diagram.png",
        size: 1000,
        type: "image/png",
      }),
      "image",
    );
    assert.equal(
      mapModalTypeToResourceType("note", {
        name: "notes.pdf",
        size: 1000,
        type: "application/pdf",
      }),
      "pdf",
    );
  });
});

describe("parseResourceTags", () => {
  it("deduplicates tags, includes code/slides marker, and tags non-English languages", () => {
    assert.deepEqual(parseResourceTags("biology, WAEC, biology, revision", "note", "en"), [
      "biology",
      "WAEC",
      "revision",
    ]);

    assert.deepEqual(parseResourceTags("react", "code", "fr"), [
      "react",
      "code",
      "French",
    ]);
  });
});

describe("formatResourceFileSize", () => {
  it("formats kilobytes and megabytes cleanly", () => {
    assert.equal(formatResourceFileSize(2048), "2 KB");
    assert.equal(formatResourceFileSize(2.5 * 1024 * 1024), "2.5 MB");
    assert.equal(formatResourceFileSize(0), "");
  });
});
