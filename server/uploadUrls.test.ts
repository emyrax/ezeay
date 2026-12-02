import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildSignedUploadUrl,
  signUploadUri,
  uploadTokenValid,
} from "./uploadUrls";

function withPublicApiUrl<T>(value: string | undefined, run: () => T): T {
  const previous = process.env.PUBLIC_API_URL;
  if (value === undefined) delete process.env.PUBLIC_API_URL;
  else process.env.PUBLIC_API_URL = value;
  try {
    return run();
  } finally {
    if (previous === undefined) delete process.env.PUBLIC_API_URL;
    else process.env.PUBLIC_API_URL = previous;
  }
}

test("builds a relative signed URL when PUBLIC_API_URL is unset", () => {
  withPublicApiUrl(undefined, () => {
    const { url, expiresAt } = buildSignedUploadUrl("note image.pdf");
    assert.match(url, /^\/uploads\/note%20image\.pdf\?expires=\d+&token=/);
    assert.ok(expiresAt > Math.floor(Date.now() / 1000));
  });
});

test("prefixes signed URLs with PUBLIC_API_URL and avoids double slashes", () => {
  withPublicApiUrl("https://api.yuinx.xyz/", () => {
    const { url } = buildSignedUploadUrl("note.pdf");
    assert.match(url, /^https:\/\/api\.yuinx\.xyz\/uploads\/note\.pdf\?expires=/);
  });
});

test("validates a signed upload token", () => {
  withPublicApiUrl(undefined, () => {
    const { url, expiresAt } = buildSignedUploadUrl("file.pdf");
    const token = new URL(url, "http://localhost").searchParams.get("token");
    assert.ok(token);
    assert.equal(uploadTokenValid("file.pdf", String(expiresAt), token), true);
    assert.equal(uploadTokenValid("other.pdf", String(expiresAt), token), false);
  });
});

test("leaves absolute URLs untouched and signs legacy paths", () => {
  withPublicApiUrl("https://api.yuinx.xyz", () => {
    const absolute = "https://res.cloudinary.com/demo/raw/upload/v1/file.pdf";
    assert.equal(signUploadUri(absolute), absolute);
    assert.match(
      signUploadUri("/uploads/legacy.pdf"),
      /^https:\/\/api\.yuinx\.xyz\/uploads\/legacy\.pdf\?expires=/,
    );
  });
});
