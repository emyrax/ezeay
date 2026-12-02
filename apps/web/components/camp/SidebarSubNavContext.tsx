"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

export type SubNavTheme = "dark" | "light";

interface SidebarSubNavState {
  subNavOpen: boolean;
  setSubNavOpen: (open: boolean) => void;
  toggleSubNav: () => void;
  panel: ReactNode | null;
  variant: SubNavTheme;
  handlesOwnDrawer: boolean;
  registerPanel: (
    panel: ReactNode | null,
    options?: { variant?: SubNavTheme; handlesOwnDrawer?: boolean },
  ) => void;
}

const SidebarSubNavContext = createContext<SidebarSubNavState | null>(null);

export function SidebarSubNavProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [subNavOpen, setSubNavOpen] = useState(false);
  const [panel, setPanel] = useState<ReactNode | null>(null);
  const [variant, setVariant] = useState<SubNavTheme>("dark");
  const [handlesOwnDrawer, setHandlesOwnDrawer] = useState(false);

  // Always start collapsed when navigating to another screen
  useEffect(() => {
    setSubNavOpen(false);
  }, [pathname]);

  const toggleSubNav = useCallback(() => {
    setSubNavOpen((prev) => !prev);
  }, []);

  const registerPanel = useCallback(
    (
      nextPanel: ReactNode | null,
      options?: { variant?: SubNavTheme; handlesOwnDrawer?: boolean },
    ) => {
      setPanel(nextPanel);
      setVariant(options?.variant ?? "dark");
      setHandlesOwnDrawer(Boolean(options?.handlesOwnDrawer));
    },
    [],
  );

  const value = useMemo<SidebarSubNavState>(
    () => ({
      subNavOpen,
      setSubNavOpen,
      toggleSubNav,
      panel,
      variant,
      handlesOwnDrawer,
      registerPanel,
    }),
    [subNavOpen, toggleSubNav, panel, variant, handlesOwnDrawer, registerPanel],
  );

  return (
    <SidebarSubNavContext.Provider value={value}>
      {children}
    </SidebarSubNavContext.Provider>
  );
}

export function useSidebarSubNav() {
  return useContext(SidebarSubNavContext);
}

/**
 * Registers a screen's collapsible secondary sub-navigation panel inside AppShell
 * without toggling its open/collapsed state.
 */
export function useRegisterSidebarSubNav(
  buildPanel: () => ReactNode,
  deps: readonly unknown[],
  options?: { variant?: SubNavTheme; handlesOwnDrawer?: boolean },
) {
  const ctx = useSidebarSubNav();
  const registerPanel = ctx?.registerPanel;
  const variant = options?.variant ?? "dark";
  const handlesOwnDrawer = Boolean(options?.handlesOwnDrawer);

  useEffect(() => {
    if (!registerPanel) return;
    registerPanel(buildPanel(), { variant, handlesOwnDrawer });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registerPanel, variant, handlesOwnDrawer, ...deps]);

  useEffect(() => {
    if (!registerPanel) return;
    return () => registerPanel(null);
  }, [registerPanel]);
}
