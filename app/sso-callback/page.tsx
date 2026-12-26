"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useClerk } from "@clerk/nextjs";
import AuthShell from "../../components/auth/AuthShell";
import { authErrorMessage } from "../../lib/auth/errors";
import styles from "./sso-callback.module.css";

export default function SsoCallbackPage() {
  const clerk = useClerk();
  const startedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!clerk.loaded || startedRef.current) return;
    startedRef.current = true;

    const search = new URLSearchParams(window.location.search);
    const hasClerkParams = Array.from(search.keys()).some((key) =>
      key.startsWith("__clerk"),
    );
    if (!hasClerkParams) {
      setError("No sign-in response was found. Please start again.");
      return;
    }

    let active = true;
    void (async () => {
      try {
        await clerk.handleRedirectCallback({
          signInFallbackRedirectUrl: "/app",
          signUpFallbackRedirectUrl: "/onboarding",
          signInUrl: "/login",
          signUpUrl: "/signup",
        });
      } catch (err) {
        if (active) {
          setError(
            authErrorMessage(
              err,
              "We couldn't complete sign-in. Please try again.",
            ),
          );
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [clerk, clerk.loaded]);

  return (
    <AuthShell>
      <div className={styles.root}>
        {error ? (
          <>
            <span className={styles.badge}>Sign-in interrupted</span>
            <h1 className={styles.title}>We couldn&apos;t finish signing you in</h1>
            <p className={styles.subtitle}>{error}</p>
            <div className={styles.actions}>
              <Link href="/login" className={styles.primaryLink}>
                Back to sign in
              </Link>
              <Link href="/signup" className={styles.secondaryLink}>
                Create an account
              </Link>
            </div>
          </>
        ) : (
          <>
            <span className={styles.spinner} aria-hidden="true" />
            <h1 className={styles.title}>Finishing sign-in…</h1>
            <p className={styles.subtitle}>
              Hang tight while we connect your Yuinx account.
            </p>
          </>
        )}
      </div>
    </AuthShell>
  );
}
