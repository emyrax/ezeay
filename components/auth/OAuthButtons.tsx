"use client";

import { useState } from "react";
import { useSignIn, useSignUp } from "@clerk/nextjs";
import { authErrorMessage } from "../../lib/auth/errors";
import { safeRedirectPath } from "../../lib/auth/redirect";
import styles from "./AuthForm.module.css";

type OAuthProviderStrategy = "oauth_google" | "oauth_apple";

const PROVIDERS: {
  strategy: OAuthProviderStrategy;
  label: string;
  icon: "google" | "apple";
}[] = [
  { strategy: "oauth_google", label: "Continue with Google", icon: "google" },
  { strategy: "oauth_apple", label: "Continue with Apple", icon: "apple" },
];

interface OAuthButtonsProps {
  mode: "signin" | "signup";
  redirectTo: string;
  onError: (message: string | null) => void;
  disabled?: boolean;
}

function ProviderIcon({ icon }: { icon: "google" | "apple" }) {
  if (icon === "google") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
        <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.53 4.09l-.01-.01ZM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25Z" />
    </svg>
  );
}

export default function OAuthButtons({
  mode,
  redirectTo,
  onError,
  disabled,
}: OAuthButtonsProps) {
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const [pending, setPending] = useState<OAuthProviderStrategy | null>(null);
  const destination = safeRedirectPath(
    redirectTo,
    mode === "signup" ? "/onboarding" : "/app",
  );

  const startOAuth = async (strategy: OAuthProviderStrategy) => {
    if (pending || disabled) return;
    onError(null);

    if (process.env.NEXT_PUBLIC_CLERK_DISABLED === "1") {
      onError(
        "Authentication is not configured on this deployment. Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY in Vercel, then redeploy.",
      );
      return;
    }

    if (mode === "signin" && !signIn) {
      onError("Sign-in is still loading. Please try again in a moment.");
      return;
    }
    if (mode === "signup" && !signUp) {
      onError("Sign-up is still loading. Please try again in a moment.");
      return;
    }

    const intent = mode === "signup" ? "signUp" : "signIn";
    const callbackUrl = `/sso-callback?intent=${intent}&redirect=${encodeURIComponent(destination)}`;

    setPending(strategy);
    try {
      const result =
        mode === "signin"
          ? await signIn!.sso({
              strategy,
              redirectUrl: destination,
              redirectCallbackUrl: callbackUrl,
            })
          : await signUp!.sso({
              strategy,
              redirectUrl: destination,
              redirectCallbackUrl: callbackUrl,
            });

      if (result.error) {
        setPending(null);
        onError(
          authErrorMessage(
            result.error,
            mode === "signin"
              ? "Could not start sign-in. Please try again."
              : "Could not start sign-up. Please try again.",
          ),
        );
      }
    } catch (error) {
      setPending(null);
      onError(
        authErrorMessage(
          error,
          mode === "signin"
            ? "Could not start sign-in. Please try again."
            : "Could not start sign-up. Please try again.",
        ),
      );
    }
  };

  return (
    <div className={styles.oauthStack}>
      {PROVIDERS.map((provider) => (
        <button
          key={provider.strategy}
          type="button"
          className={styles.oauthButton}
          onClick={() => void startOAuth(provider.strategy)}
          disabled={disabled || pending !== null}
        >
          {pending === provider.strategy ? (
            <span className={styles.spinner} aria-hidden="true" />
          ) : (
            <ProviderIcon icon={provider.icon} />
          )}
          <span>
            {pending === provider.strategy
              ? "Redirecting…"
              : provider.label}
          </span>
        </button>
      ))}
    </div>
  );
}
