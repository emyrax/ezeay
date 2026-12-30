"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth, useClerk, useSignIn, useSignUp } from "@clerk/nextjs";
import AuthShell from "../../components/auth/AuthShell";
import { authErrorMessage } from "../../lib/auth/errors";
import { safeRedirectPath } from "../../lib/auth/redirect";
import styles from "./sso-callback.module.css";

function hasPossibleCallbackParams(search: string, hash: string): boolean {
  const query = new URLSearchParams(search);
  const hashQuery = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash);
  const keys = [...Array.from(query.keys()), ...Array.from(hashQuery.keys())];
  return keys.some(
    (key) =>
      key.startsWith("__clerk") ||
      key === "code" ||
      key === "state" ||
      key === "status" ||
      key === "redirect_status" ||
      key === "oauth_token",
  );
}

interface ClerkWithInternals {
  session?: unknown;
  user?: unknown;
  setActive?: (params: {
    session: string;
    navigate?: (opts: { decorateUrl: (url: string) => string }) => void;
  }) => Promise<unknown>;
  __internal_resolvePendingProtectCheck?: (
    flow?: "signIn" | "signUp",
  ) => Promise<unknown>;
}

export default function SsoCallbackPage() {
  const router = useRouter();
  const clerk = useClerk();
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const startedRef = useRef(false);
  const mountedRef = useRef(true);
  const fallbackTimerRef = useRef<number | undefined>(undefined);
  const initialUrlRef = useRef<{ search: string; hash: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    if (initialUrlRef.current === null) {
      initialUrlRef.current = {
        search: window.location.search,
        hash: window.location.hash,
      };
    }
    return () => {
      mountedRef.current = false;
      if (fallbackTimerRef.current !== undefined) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = undefined;
      }
    };
  }, []);

  useEffect(() => {
    if (!clerk.loaded || !authLoaded) return;

    const initial = initialUrlRef.current ?? {
      search: window.location.search,
      hash: window.location.hash,
    };
    const searchParams = new URLSearchParams(initial.search);
    const intentParam = searchParams.get("intent");
    const flow =
      intentParam === "signIn" || intentParam === "signUp"
        ? intentParam
        : undefined;
    const targetDestination = safeRedirectPath(
      searchParams.get("redirect"),
      flow === "signUp" ? "/onboarding" : "/app",
    );

    const clerkInternals = clerk as ClerkWithInternals;
    if (isSignedIn || clerkInternals.session || clerkInternals.user) {
      if (fallbackTimerRef.current !== undefined) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = undefined;
      }
      window.location.replace(targetDestination);
      return;
    }

    if (startedRef.current) return;
    if (process.env.NEXT_PUBLIC_CLERK_DISABLED === "1") {
      startedRef.current = true;
      setError(
        "Authentication is not configured on this deployment. Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY, then redeploy.",
      );
      return;
    }

    if (!signIn || !signUp) return;
    startedRef.current = true;

    const navigateTo = (
      destination: string,
      decorateUrl?: (url: string) => string,
    ) => {
      const safe = safeRedirectPath(destination, "/app");
      const url = decorateUrl ? decorateUrl(safe) : safe;
      if (url.startsWith("http")) {
        window.location.href = url;
        return;
      }
      router.replace(url);
    };

    const sawCallbackParams = hasPossibleCallbackParams(
      initial.search,
      initial.hash,
    );

    void (async () => {
      try {
        if (typeof clerkInternals.__internal_resolvePendingProtectCheck === "function") {
          try {
            await clerkInternals.__internal_resolvePendingProtectCheck(flow);
          } catch {
            if (mountedRef.current) {
              router.replace(flow === "signUp" ? "/signup" : "/login");
            }
            return;
          }
        }

        // 1. Handle Clerk v7 Core 3 signIn / signUp SSO states first.
        if (signIn.status === "complete") {
          const { error: finErr } = await signIn.finalize({
            navigate: ({ decorateUrl }) => navigateTo(targetDestination, decorateUrl),
          });
          if (finErr && mountedRef.current) {
            setError(authErrorMessage(finErr, "We couldn't complete sign-in."));
          }
          return;
        }

        if (signUp.isTransferable) {
          const { error: trErr } = await signIn.create({ transfer: true });
          if (trErr) {
            if (mountedRef.current) {
              setError(authErrorMessage(trErr, "We couldn't complete sign-in."));
            }
            return;
          }
          if ((signIn.status as string) === "complete") {
            const { error: finErr } = await signIn.finalize({
              navigate: ({ decorateUrl }) => navigateTo("/app", decorateUrl),
            });
            if (finErr && mountedRef.current) {
              setError(authErrorMessage(finErr, "We couldn't complete sign-in."));
            }
            return;
          }
          router.replace("/login");
          return;
        }

        if (
          signIn.status === "needs_first_factor" &&
          !signIn.supportedFirstFactors?.every((f) => f.strategy === "enterprise_sso")
        ) {
          router.replace("/login");
          return;
        }

        if (signIn.isTransferable) {
          const { error: trErr } = await signUp.create({ transfer: true });
          if (trErr) {
            if (mountedRef.current) {
              setError(authErrorMessage(trErr, "We couldn't create your account."));
            }
            return;
          }
          if ((signUp.status as string) === "complete") {
            const { error: finErr } = await signUp.finalize({
              navigate: ({ decorateUrl }) => navigateTo("/onboarding", decorateUrl),
            });
            if (finErr && mountedRef.current) {
              setError(authErrorMessage(finErr, "We couldn't create your account."));
            }
            return;
          }
          router.replace("/signup");
          return;
        }

        if (signUp.status === "complete") {
          const { error: finErr } = await signUp.finalize({
            navigate: ({ decorateUrl }) => navigateTo(targetDestination, decorateUrl),
          });
          if (finErr && mountedRef.current) {
            setError(authErrorMessage(finErr, "We couldn't finish creating your account."));
          }
          return;
        }

        if (
          signIn.status === "needs_second_factor" ||
          signIn.status === "needs_new_password"
        ) {
          router.replace("/login");
          return;
        }

        const existingSessionId =
          signIn.existingSession?.sessionId || signUp.existingSession?.sessionId;
        if (existingSessionId && typeof clerkInternals.setActive === "function") {
          await clerkInternals.setActive({
            session: existingSessionId,
            navigate: ({ decorateUrl }) => navigateTo(targetDestination, decorateUrl),
          });
          return;
        }

        if (
          flow !== "signIn" &&
          signUp.id &&
          signUp.status === "missing_requirements" &&
          signUp.verifications.externalAccount.status
        ) {
          router.replace("/signup");
          return;
        }

        // 2. Fallback for any in-flight legacy redirect callback.
        await clerk.handleRedirectCallback({
          signInFallbackRedirectUrl: targetDestination,
          signUpFallbackRedirectUrl: "/onboarding",
          signInUrl: "/login",
          signUpUrl: "/signup",
        });

        fallbackTimerRef.current = window.setTimeout(() => {
          if (!mountedRef.current) return;
          if (clerkInternals.session || clerkInternals.user) {
            window.location.replace(targetDestination);
            return;
          }
          setError(
            sawCallbackParams
              ? "We couldn't finish connecting your account. Please try signing in again."
              : "No active sign-in session was found. Please start again.",
          );
        }, 1500);
      } catch (err) {
        if (mountedRef.current) {
          setError(
            authErrorMessage(
              err,
              "We couldn't complete sign-in. Please try again.",
            ),
          );
        }
      }
    })();
  }, [authLoaded, clerk, clerk.loaded, isSignedIn, router, signIn, signUp]);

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
        <div id="clerk-captcha" />
      </div>
    </AuthShell>
  );
}
