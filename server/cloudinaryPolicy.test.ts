import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CLOUDINARY_IMAGE_MAX_BYTES,
  CLOUDINARY_RAW_MAX_BYTES,
  CLOUDINARY_VIDEO_MAX_BYTES,
  cloudinaryPresetFor,
  cloudinaryUploadAvailable,
  maxUploadBytesForResource,
  resourceTypeForExtension,
} from "./cloudinaryPolicy";

test("maps image extensions to the image resource type", () => {
  for (const ext of [".png", ".JPG", ".jpeg", ".webp", ".gif"]) {
    assert.equal(resourceTypeForExtension(ext), "image");
  }
});

test("maps audio and video extensions to the video resource type", () => {
  for (const ext of [".m4a", ".mp4", ".mp3", ".WAV"]) {
    assert.equal(resourceTypeForExtension(ext), "video");
  }
});

test("maps documents to the raw resource type", () => {
  for (const ext of [".pdf", ".txt", ".md", ".doc", ".docx", ".json"]) {
    assert.equal(resourceTypeForExtension(ext), "raw");
  }
});

test("enforces Cloudinary free-plan size caps", () => {
  assert.equal(maxUploadBytesForResource("image"), CLOUDINARY_IMAGE_MAX_BYTES);
  assert.equal(maxUploadBytesForResource("raw"), CLOUDINARY_RAW_MAX_BYTES);
  assert.equal(maxUploadBytesForResource("video"), CLOUDINARY_VIDEO_MAX_BYTES);
  assert.equal(CLOUDINARY_IMAGE_MAX_BYTES, 10 * 1024 * 1024);
  assert.equal(CLOUDINARY_RAW_MAX_BYTES, 10 * 1024 * 1024);
  assert.equal(CLOUDINARY_VIDEO_MAX_BYTES, 100 * 1024 * 1024);
});

test("falls back to the image preset for audio and video", () => {
  assert.equal(cloudinaryPresetFor("image", { imagePreset: "img" }), "img");
  assert.equal(cloudinaryPresetFor("video", { imagePreset: "img" }), "img");
  assert.equal(
    cloudinaryPresetFor("video", { imagePreset: "img", audioPreset: "audio" }),
    "audio",
  );
  assert.equal(cloudinaryPresetFor("raw", { imagePreset: "img" }), "");
});

test("uses unsigned presets for media but requires signing for raw files", () => {
  const presetOnly = { cloudName: "cloud", imagePreset: "preset" };
  assert.equal(cloudinaryUploadAvailable("image", presetOnly), true);
  assert.equal(cloudinaryUploadAvailable("video", presetOnly), true);
  assert.equal(cloudinaryUploadAvailable("raw", presetOnly), false);

  const signed = { cloudName: "cloud", apiKey: "key", apiSecret: "secret" };
  assert.equal(cloudinaryUploadAvailable("image", signed), true);
  assert.equal(cloudinaryUploadAvailable("video", signed), true);
  assert.equal(cloudinaryUploadAvailable("raw", signed), true);

  assert.equal(cloudinaryUploadAvailable("image", { imagePreset: "preset" }), false);
});
