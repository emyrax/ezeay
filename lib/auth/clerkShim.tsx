"use client";

import type { ReactNode } from "react";

const AUTH_UNCONFIGURED_MESSAGE =
  "Authentication is not configured yet. Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY to enable sign-in.";

export interface ClerkProviderProps {
  children: ReactNode;
  afterSignOutUrl?: string;
  [key: string]: unknown;
}

export function ClerkProvider({ children }: ClerkProviderProps) {
  return <>{children}</>;
}

export function useAuth() {
  return {
    isLoaded: true,
    isSignedIn: false,
    userId: null as string | null,
    sessionId: null as string | null,
    getToken: async () => null as string | null,
    signOut: async () => undefined,
  };
}

export function useUser() {
  return {
    isLoaded: true,
    isSignedIn: false,
    user: null,
  };
}

export function useClerk() {
  return {
    loaded: true,
    signOut: async () => undefined,
    handleRedirectCallback: async () => {
      throw new Error(AUTH_UNCONFIGURED_MESSAGE);
    },
  };
}

export function useSignIn() {
  return {
    isLoaded: true,
    fetchStatus: "idle" as const,
    signIn: null,
    setActive: async () => undefined,
  };
}

export function useSignUp() {
  return {
    isLoaded: true,
    fetchStatus: "idle" as const,
    signUp: null,
    setActive: async () => undefined,
  };
}
