"use client";

import { useEffect } from "react";
import { resolveThemeMode } from "../../lib/theme/resolve";
import { useSystemScheme } from "../../hooks/useSystemScheme";
import { useThemeStore } from "../../store/themeStore";

/**
 * Applies the resolved theme to the document root. The inline script in the
 * root layout sets the initial `data-theme` before paint to avoid a flash; this
 * provider keeps it in sync afterwards and rehydrates the persisted preference.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const mode = useThemeStore((state) => state.mode);
  const systemScheme = useSystemScheme();
  const resolved = resolveThemeMode(mode, systemScheme);

  useEffect(() => {
    useThemeStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolved;
    root.style.colorScheme = resolved;
  }, [resolved]);

  return <>{children}</>;
}
