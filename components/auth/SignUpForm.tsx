"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignUp } from "@clerk/nextjs";
import AuthField from "./AuthField";
import OAuthButtons from "./OAuthButtons";
import styles from "./AuthForm.module.css";
import { authErrorMessage } from "../../lib/auth/errors";
import {
  hasErrors,
  validateCode,
  validateSignUp,
  type AuthFieldErrors,
} from "../../lib/auth/validation";

type SignUpResource = NonNullable<ReturnType<typeof useSignUp>["signUp"]>;
type Step = "credentials" | "complete" | "verify";

const LOADING_MESSAGE =
  process.env.NEXT_PUBLIC_CLERK_DISABLED === "1"
    ? "Authentication is not configured on this deployment. Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY in Vercel, then redeploy."
    : "Sign-up is still loading. Please try again in a moment.";

interface SignUpFormProps {
  redirectTo?: string;
  signInHref?: string;
}

export default function SignUpForm({
  redirectTo = "/onboarding",
  signInHref = "/login",
}: SignUpFormProps) {
  const router = useRouter();
  const { signUp, fetchStatus } = useSignUp();

  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [code, setCode] = useState("");
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isBusy = busy || fetchStatus === "fetching";

  const missingFields = signUp?.missingFields ?? [];
  const needsFirstName = missingFields.includes("first_name");
  const needsLastName = missingFields.includes("last_name");
  const needsLegalAccepted = missingFields.includes("legal_accepted");

  const finalizeSignUp = async (resource: SignUpResource) => {
    const { error } = await resource.finalize({
      navigate: ({ decorateUrl }) => {
        const url = decorateUrl(redirectTo);
        if (url.startsWith("http")) {
          window.location.href = url;
          return;
        }
        router.replace(url);
      },
    });
    if (error) {
      setBanner(
        authErrorMessage(
          error,
          "We couldn't finish creating your account. Please try again.",
        ),
      );
      return false;
    }
    return true;
  };

  const sendSignupCode = async (resource: SignUpResource) => {
    const { error } = await resource.verifications.sendEmailCode();
    if (error) {
      setInfo(null);
      setBanner(
        authErrorMessage(
          error,
          "We couldn't send your verification code. Please try again.",
        ),
      );
      return false;
    }
    setInfo(
      `We sent a verification code to ${email.trim() || resource.emailAddress || "your email"}.`,
    );
    return true;
  };

  const advance = async (resource: SignUpResource) => {
    if (resource.status === "complete") {
      await finalizeSignUp(resource);
      return;
    }
    const missing = resource.missingFields;
    if (
      missing.includes("first_name") ||
      missing.includes("last_name") ||
      missing.includes("legal_accepted")
    ) {
      setStep("complete");
      setFieldErrors({});
      return;
    }
    if (resource.unverifiedFields.includes("email_address")) {
      setStep("verify");
      setCode("");
      setFieldErrors({});
      await sendSignupCode(resource);
      return;
    }
    setBanner(
      "Your account needs additional details that aren't supported here yet. Please contact support.",
    );
  };

  const handleCredentialsSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBanner(null);
    setInfo(null);

    const errors = validateSignUp(email, password);
    setFieldErrors(errors);
    if (hasErrors(errors)) return;

    if (!signUp) {
      setBanner(LOADING_MESSAGE);
      return;
    }

    setBusy(true);
    try {
      const { error } = await signUp.password({
        emailAddress: email.trim(),
        password,
      });
      if (error) {
        setBanner(
          authErrorMessage(
            error,
            "We couldn't create your account. Check your details and try again.",
          ),
        );
        return;
      }
      await advance(signUp);
    } catch (error) {
      setBanner(
        authErrorMessage(error, "We couldn't create your account. Please try again."),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBanner(null);
    setInfo(null);

    if (!signUp) {
      setBanner(LOADING_MESSAGE);
      return;
    }

    const errors: AuthFieldErrors = {};
    if (needsFirstName && !firstName.trim()) {
      errors.firstName = "First name is required.";
    }
    if (needsLastName && !lastName.trim()) {
      errors.lastName = "Last name is required.";
    }
    if (needsLegalAccepted && !legalAccepted) {
      errors.legalAccepted = "Please accept the terms to continue.";
    }
    setFieldErrors(errors);
    if (hasErrors(errors)) return;

    const updates: {
      firstName?: string;
      lastName?: string;
      legalAccepted?: boolean;
    } = {};
    if (needsFirstName) updates.firstName = firstName.trim();
    if (needsLastName) updates.lastName = lastName.trim();
    if (needsLegalAccepted) updates.legalAccepted = legalAccepted;

    setBusy(true);
    try {
      if (Object.keys(updates).length > 0) {
        const { error } = await signUp.update(updates);
        if (error) {
          setBanner(
            authErrorMessage(error, "We couldn't save your details. Please try again."),
          );
          return;
        }
      }
      await advance(signUp);
    } catch (error) {
      setBanner(
        authErrorMessage(error, "We couldn't save your details. Please try again."),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleVerifySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBanner(null);
    setInfo(null);

    const codeError = validateCode(code);
    if (codeError) {
      setFieldErrors({ code: codeError });
      return;
    }
    setFieldErrors({});

    if (!signUp) {
      setBanner(LOADING_MESSAGE);
      return;
    }

    setBusy(true);
    try {
      const { error } = await signUp.verifications.verifyEmailCode({
        code: code.trim(),
      });
      if (error) {
        setBanner(
          authErrorMessage(error, "We couldn't verify that code. Try again."),
        );
        return;
      }
      await advance(signUp);
    } catch (error) {
      setBanner(
        authErrorMessage(error, "We couldn't verify that code. Try again."),
      );
    } finally {
      setBusy(false);
    }
  };

  const resendSignupCode = async () => {
    if (isBusy || !signUp) return;
    setBanner(null);
    setBusy(true);
    try {
      await sendSignupCode(signUp);
    } catch (error) {
      setBanner(
        authErrorMessage(error, "We couldn't resend the code. Please try again."),
      );
    } finally {
      setBusy(false);
    }
  };

  const resetSignup = () => {
    if (signUp) void signUp.reset();
    setStep("credentials");
    setPassword("");
    setCode("");
    setFirstName("");
    setLastName("");
    setLegalAccepted(false);
    setFieldErrors({});
    setBanner(null);
    setInfo(null);
  };

  const copy =
    step === "credentials"
      ? {
          eyebrow: "Get started",
          title: "Create your Yuinx account",
          subtitle:
            "Build a learning path around your curiosity — it only takes a minute.",
        }
      : step === "complete"
        ? {
            eyebrow: "One last step",
            title: "Tell us about you",
            subtitle: "We need a few more details to finish setting up your account.",
          }
        : {
            eyebrow: "Check your inbox",
            title: "Verify your email",
            subtitle: `Enter the verification code we sent to ${email.trim() || "your email"}.`,
          };

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <span className={styles.eyebrow}>{copy.eyebrow}</span>
        <h1 className={styles.title}>{copy.title}</h1>
        <p className={styles.subtitle}>{copy.subtitle}</p>
      </header>

      {banner && (
        <div role="alert" className={`${styles.banner} ${styles.bannerError}`}>
          {banner}
        </div>
      )}
      {info && (
        <div role="status" className={`${styles.banner} ${styles.bannerInfo}`}>
          {info}
        </div>
      )}

      {step === "credentials" && (
        <>
          <OAuthButtons
            mode="signup"
            redirectTo={redirectTo}
            onError={setBanner}
            disabled={isBusy}
          />
          <div className={styles.divider}>
            <span>or sign up with email</span>
          </div>
          <form
            className={styles.form}
            onSubmit={(event) => void handleCredentialsSubmit(event)}
            noValidate
          >
            <AuthField
              id="signup-email"
              label="Email address"
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
              autoComplete="email"
              inputMode="email"
              autoFocus
              disabled={isBusy}
              error={fieldErrors.email}
            />
            <AuthField
              id="signup-password"
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="At least 8 characters"
              autoComplete="new-password"
              disabled={isBusy}
              error={fieldErrors.password}
              hint="Use at least 8 characters."
            />
            <button type="submit" className={styles.submit} disabled={isBusy}>
              {isBusy ? (
                <>
                  <span className={styles.spinner} aria-hidden="true" />
                  Creating account…
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>
          <p className={styles.footer}>
            Already have an account?{" "}
            <Link href={signInHref} className={styles.footerLink}>
              Sign in
            </Link>
            {" · "}
            <Link href="/app?demo=1" className={styles.footerLink}>
              Try guided demo
            </Link>
          </p>
        </>
      )}

      {step === "complete" && (
        <form
          className={styles.form}
          onSubmit={(event) => void handleCompleteSubmit(event)}
          noValidate
        >
          {needsFirstName && (
            <AuthField
              id="signup-first-name"
              label="First name"
              value={firstName}
              onChange={setFirstName}
              placeholder="Your first name"
              autoComplete="given-name"
              autoFocus
              disabled={isBusy}
              error={fieldErrors.firstName}
            />
          )}
          {needsLastName && (
            <AuthField
              id="signup-last-name"
              label="Last name"
              value={lastName}
              onChange={setLastName}
              placeholder="Your last name"
              autoComplete="family-name"
              disabled={isBusy}
              error={fieldErrors.lastName}
            />
          )}
          {needsLegalAccepted && (
            <div className={styles.field}>
              <label className={styles.checkboxRow} htmlFor="signup-legal">
                <input
                  id="signup-legal"
                  type="checkbox"
                  className={styles.checkbox}
                  checked={legalAccepted}
                  onChange={(event) => setLegalAccepted(event.target.checked)}
                  disabled={isBusy}
                />
                <span className={styles.checkboxLabel}>
                  I agree to the Terms of Service and Privacy Policy.
                </span>
              </label>
              {fieldErrors.legalAccepted && (
                <p className={styles.fieldError}>{fieldErrors.legalAccepted}</p>
              )}
            </div>
          )}
          <button type="submit" className={styles.submit} disabled={isBusy}>
            {isBusy ? (
              <>
                <span className={styles.spinner} aria-hidden="true" />
                Saving…
              </>
            ) : (
              "Continue"
            )}
          </button>
          <div className={styles.inlineActions}>
            <button
              type="button"
              className={styles.textButton}
              onClick={resetSignup}
              disabled={isBusy}
            >
              Use a different email
            </button>
          </div>
        </form>
      )}

      {step === "verify" && (
        <form
          className={styles.form}
          onSubmit={(event) => void handleVerifySubmit(event)}
          noValidate
        >
          <AuthField
            id="signup-code"
            label="Verification code"
            value={code}
            onChange={setCode}
            placeholder="Enter code"
            autoComplete="one-time-code"
            inputMode="numeric"
            maxLength={8}
            autoFocus
            disabled={isBusy}
            error={fieldErrors.code}
            inputClassName={styles.inputCode}
          />
          <button type="submit" className={styles.submit} disabled={isBusy}>
            {isBusy ? (
              <>
                <span className={styles.spinner} aria-hidden="true" />
                Verifying…
              </>
            ) : (
              "Verify email"
            )}
          </button>
          <div className={styles.inlineActions}>
            <button
              type="button"
              className={styles.textButton}
              onClick={() => void resendSignupCode()}
              disabled={isBusy}
            >
              Resend code
            </button>
            <button
              type="button"
              className={styles.textButton}
              onClick={resetSignup}
              disabled={isBusy}
            >
              Use a different email
            </button>
          </div>
        </form>
      )}

      <div id="clerk-captcha" />
    </div>
  );
}
