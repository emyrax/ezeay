export const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
export type UtmParams = Partial<Record<UtmKey, string>>;

interface QueryReader {
  get(name: string): string | null;
}

const PLACEHOLDER_ORIGIN = "https://yuinx.local";
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/;
const MAX_UTM_LENGTH = 200;

function parseRelativePath(raw: unknown): URL | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    CONTROL_CHARS.test(trimmed)
  ) {
    return null;
  }

  try {
    const parsed = new URL(trimmed, PLACEHOLDER_ORIGIN);
    if (parsed.origin !== PLACEHOLDER_ORIGIN) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isAuthPage(pathname: string): boolean {
  return (
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/signup" ||
    pathname.startsWith("/signup/")
  );
}

function isOnboardingPage(pathname: string): boolean {
  return pathname === "/onboarding" || pathname.startsWith("/onboarding/");
}

export function sanitizeRedirectPath(
  raw: unknown,
  fallback = "/app",
): string {
  const parsed = parseRelativePath(raw);
  if (!parsed) return fallback;
  if (isAuthPage(parsed.pathname) || isOnboardingPage(parsed.pathname)) {
    return fallback;
  }
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function sanitizeAuthReturnTo(
  raw: string | string[] | null | undefined,
  fallback = "/onboarding",
): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const parsed = parseRelativePath(value);
  if (!parsed || isAuthPage(parsed.pathname)) return fallback;
  return `${parsed.pathname}${parsed.search}${parsed.hash}`;
}

export function sanitizeUtmParams(
  params: QueryReader | null | undefined,
): UtmParams {
  if (!params) return {};
  const result: UtmParams = {};
  for (const key of UTM_KEYS) {
    const raw = params.get(key);
    if (typeof raw !== "string") continue;
    const cleaned = raw.trim();
    if (!cleaned || cleaned.length > MAX_UTM_LENGTH) continue;
    if (CONTROL_CHARS.test(cleaned)) continue;
    result[key] = cleaned;
  }
  return result;
}

export function buildOnboardingReturnPath(input: {
  redirectTo?: string | null;
  utmParams?: UtmParams | null;
}): string {
  const redirectTo = sanitizeRedirectPath(input.redirectTo);
  const search = new URLSearchParams();
  search.set("redirect", redirectTo);
  for (const key of UTM_KEYS) {
    const value = input.utmParams?.[key];
    if (typeof value === "string" && value) search.set(key, value);
  }
  return `/onboarding?${search.toString()}`;
}

function buildAuthHref(path: "/signup" | "/login", returnTo: string): string {
  const safeReturn = sanitizeAuthReturnTo(returnTo);
  return `${path}?return_to=${encodeURIComponent(safeReturn)}`;
}

export function buildSignupHref(returnTo: string): string {
  return buildAuthHref("/signup", returnTo);
}

export function buildLoginHref(returnTo: string): string {
  return buildAuthHref("/login", returnTo);
}
