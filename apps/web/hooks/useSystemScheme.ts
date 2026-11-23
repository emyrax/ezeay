"use client";

import { useEffect, useState } from "react";
import type { SystemScheme } from "../lib/theme/resolve";

/**
 * Tracks the OS color scheme on the client. Returns "dark" during SSR and the
 * first render so hydration matches the default theme, then syncs to the media
 * query after mount.
 */
export function useSystemScheme(): SystemScheme {
  const [scheme, setScheme] = useState<SystemScheme>("dark");

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const query = window.matchMedia("(prefers-color-scheme: light)");
    const update = () => setScheme(query.matches ? "light" : "dark");
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return scheme;
}
