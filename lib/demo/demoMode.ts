"use client";

export const DEMO_STORAGE_KEY = "yuinx_demo_mode_v1";
export const DEMO_COOKIE_NAME = "yuinx_demo";
export const DEMO_COURSE_ID = "demo-course";

export function isDemoModeActive(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("demo") === "1") {
      enableDemoMode();
      return true;
    }
    if (window.localStorage.getItem(DEMO_STORAGE_KEY) === "1") {
      return true;
    }
    return document.cookie
      .split(";")
      .some((part) => part.trim() === `${DEMO_COOKIE_NAME}=1`);
  } catch {
    return false;
  }
}

export function enableDemoMode(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, "1");
  } catch {
    // Ignore storage errors
  }
  try {
    document.cookie = `${DEMO_COOKIE_NAME}=1; path=/; max-age=86400; SameSite=Lax`;
  } catch {
    // Ignore cookie errors
  }
}

export function disableDemoMode(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  try {
    document.cookie = `${DEMO_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
  } catch {
    // Ignore cookie errors
  }
}

export function isDemoCourseId(courseId: string | undefined | null): boolean {
  return courseId === DEMO_COURSE_ID;
}
