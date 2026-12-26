const DEFAULT_FALLBACK = "/app";

function firstValue(raw: string | string[] | null | undefined): string | null {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function safeRedirectPath(
  raw: string | string[] | null | undefined,
  fallback = DEFAULT_FALLBACK,
): string {
  const value = firstValue(raw);
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return fallback;
  }
  return value;
}

export function onboardingUrlFor(
  raw: string | string[] | null | undefined,
): string {
  const value = firstValue(raw);
  if (!value) return "/onboarding";
  const target = safeRedirectPath(value, "/app");
  return `/onboarding?redirect=${encodeURIComponent(target)}`;
}

export function signupUrlFor(redirectTo: string): string {
  const target = safeRedirectPath(redirectTo, "/app");
  return `/onboarding?utm_content=login-page&redirect=${encodeURIComponent(target)}`;
}

export function loginUrlFor(redirectTo: string): string {
  const target = safeRedirectPath(redirectTo, "/app");
  if (target === "/app") return "/login";
  return `/login?redirect_url=${encodeURIComponent(target)}`;
}
