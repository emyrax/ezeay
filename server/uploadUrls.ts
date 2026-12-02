import crypto from "crypto";

function signingSecret(): string {
  return (
    process.env.UPLOAD_SIGNING_SECRET ||
    process.env.CLERK_SECRET_KEY ||
    "yuinx-upload-signing"
  );
}

function ttlSeconds(): number {
  const parsed = Number(process.env.UPLOAD_URL_TTL_SECONDS ?? 60 * 60);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 60 * 60;
}

function publicApiBase(): string {
  return (process.env.PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
}

export function uploadSignature(filename: string, expires: number): string {
  return crypto
    .createHmac("sha256", signingSecret())
    .update(`${filename}:${expires}`)
    .digest("base64url");
}

export function buildSignedUploadUrl(filename: string): { url: string; expiresAt: number } {
  const expiresAt = Math.floor(Date.now() / 1000) + ttlSeconds();
  const token = uploadSignature(filename, expiresAt);
  return {
    url: `${publicApiBase()}/uploads/${encodeURIComponent(filename)}?expires=${expiresAt}&token=${token}`,
    expiresAt,
  };
}

export function uploadTokenValid(filename: string, expiresRaw: string, token: string): boolean {
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || expires < Math.floor(Date.now() / 1000)) return false;
  const expected = uploadSignature(filename, expires);
  const a = Buffer.from(expected);
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function signUploadUri(uri: string): string {
  if (!uri.startsWith("/uploads/")) return uri;
  const raw = uri.split("?")[0].split("/").filter(Boolean).pop() ?? "";
  if (!raw) return uri;
  let filename = raw;
  try {
    filename = decodeURIComponent(raw);
  } catch {
    // Keep the raw segment if it is not valid percent-encoding.
  }
  return buildSignedUploadUrl(filename).url;
}
