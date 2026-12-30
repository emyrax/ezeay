"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSignIn } from "@clerk/nextjs";
import AuthField from "./AuthField";
import OAuthButtons from "./OAuthButtons";
import styles from "./AuthForm.module.css";
import { authErrorMessage } from "../../lib/auth/errors";
import { signupUrlFor } from "../../lib/auth/redirect";
import {
  hasErrors,
  validateCode,
  validateCredentials,
  validateEmail,
  validateNewPassword,
  type AuthFieldErrors,
} from "../../lib/auth/validation";

type SignInResource = NonNullable<ReturnType<typeof useSignIn>["signIn"]>;
type Step = "credentials" | "mfa" | "reset-email" | "reset-code" | "reset-password";
type MfaMethod = "email_code" | "totp" | "phone_code" | "backup_code";

const MFA_LABELS: Record<MfaMethod, string> = {
  email_code: "Email code",
  totp: "Authenticator app",
  phone_code: "SMS code",
  backup_code: "Backup code",
};

const LOADING_MESSAGE =
  process.env.NEXT_PUBLIC_CLERK_DISABLED === "1"
    ? "Authentication is not configured on this deployment. Add NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and CLERK_SECRET_KEY in Vercel, then redeploy."
    : "Sign-in is still loading. Please try again in a moment.";

export default function SignInForm({ redirectTo = "/app" }: { redirectTo?: string }) {
  const router = useRouter();
  const { signIn, fetchStatus } = useSignIn();

  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [mfaMethod, setMfaMethod] = useState<MfaMethod>("email_code");
  const [mfaMethods, setMfaMethods] = useState<MfaMethod[]>([]);
  const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isBusy = busy || fetchStatus === "fetching";

  const finalizeSignIn = async (resource: SignInResource, destination: string) => {
    const { error } = await resource.finalize({
      navigate: ({ decorateUrl }) => {
        const url = decorateUrl(destination);
        if (url.startsWith("http")) {
          window.location.href = url;
          return;
        }
        router.replace(url);
      },
    });
    if (error) {
      setBanner(
        authErrorMessage(error, "We couldn't complete sign-in. Please try again."),
      );
      return false;
    }
    return true;
  };

  const sendMfaCode = async (
    resource: SignInResource,
    method: "email_code" | "phone_code",
  ) => {
    const { error } =
      method === "email_code"
        ? await resource.mfa.sendEmailCode()
        : await resource.mfa.sendPhoneCode();
    if (error) {
      setInfo(null);
      setBanner(
        authErrorMessage(
          error,
          "We couldn't send a verification code. Please try again.",
        ),
      );
      return false;
    }
    setInfo(
      method === "email_code"
        ? "We sent a verification code to your email."
        : "We sent a verification code to your phone.",
    );
    return true;
  };

  const beginMfa = async (resource: SignInResource) => {
    const factors = resource.supportedSecondFactors ?? [];
    const methods: MfaMethod[] = [];
    if (factors.some((factor) => factor.strategy === "totp")) {
      methods.push("totp");
    }
    if (factors.some((factor) => factor.strategy === "email_code")) {
      methods.push("email_code");
    }
    if (factors.some((factor) => factor.strategy === "phone_code")) {
      methods.push("phone_code");
    }
    if (factors.some((factor) => factor.strategy === "backup_code")) {
      methods.push("backup_code");
    }
    if (methods.length === 0) methods.push("email_code");

    const initial = methods[0];
    setMfaMethods(methods);
    setMfaMethod(initial);
    setCode("");
    setFieldErrors({});
    setBanner(null);
    setInfo(null);
    setStep("mfa");

    if (initial === "email_code" || initial === "phone_code") {
      await sendMfaCode(resource, initial);
    }
  };

  const handleCredentialsSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBanner(null);
    setInfo(null);

    const errors = validateCredentials(email, password);
    setFieldErrors(errors);
    if (hasErrors(errors)) return;

    if (!signIn) {
      setBanner(LOADING_MESSAGE);
      return;
    }

    setBusy(true);
    try {
      const { error } = await signIn.password({
        emailAddress: email.trim(),
        password,
      });
      if (error) {
        setBanner(
          authErrorMessage(
            error,
            "We couldn't sign you in. Check your details and try again.",
          ),
        );
        return;
      }
      if (signIn.status === "complete") {
        await finalizeSignIn(signIn, redirectTo);
        return;
      }
      if (
        signIn.status === "needs_second_factor" ||
        signIn.status === "needs_client_trust"
      ) {
        await beginMfa(signIn);
        return;
      }
      setBanner("We couldn't complete sign-in. Please try again.");
    } catch (error) {
      setBanner(
        authErrorMessage(error, "We couldn't sign you in. Please try again."),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleMfaSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBanner(null);

    const trimmed = code.trim();
    const codeError =
      mfaMethod === "backup_code"
        ? trimmed
          ? null
          : "Enter a backup code."
        : validateCode(trimmed);
    if (codeError) {
      setFieldErrors({ code: codeError });
      return;
    }
    setFieldErrors({});

    if (!signIn) {
      setBanner(LOADING_MESSAGE);
      return;
    }

    setBusy(true);
    try {
      const result =
        mfaMethod === "email_code"
          ? await signIn.mfa.verifyEmailCode({ code: trimmed })
          : mfaMethod === "phone_code"
            ? await signIn.mfa.verifyPhoneCode({ code: trimmed })
            : mfaMethod === "totp"
              ? await signIn.mfa.verifyTOTP({ code: trimmed })
              : await signIn.mfa.verifyBackupCode({ code: trimmed });
      if (result.error) {
        setBanner(
          authErrorMessage(result.error, "We couldn't verify that code. Try again."),
        );
        return;
      }
      if (signIn.status === "complete") {
        await finalizeSignIn(signIn, redirectTo);
        return;
      }
      setBanner("That verification didn't complete. Please try again.");
    } catch (error) {
      setBanner(
        authErrorMessage(error, "We couldn't verify that code. Try again."),
      );
    } finally {
      setBusy(false);
    }
  };

  const selectMfaMethod = async (method: MfaMethod) => {
    if (isBusy || method === mfaMethod) return;
    setMfaMethod(method);
    setCode("");
    setFieldErrors({});
    setBanner(null);
    setInfo(null);
    if (!signIn) return;
    if (method === "email_code" || method === "phone_code") {
      setBusy(true);
      try {
        await sendMfaCode(signIn, method);
      } catch (error) {
        setBanner(
          authErrorMessage(
            error,
            "We couldn't send a verification code. Please try again.",
          ),
        );
      } finally {
        setBusy(false);
      }
    }
  };

  const resendMfaCode = async () => {
    if (isBusy || !signIn) return;
    if (mfaMethod !== "email_code" && mfaMethod !== "phone_code") return;
    setBanner(null);
    setBusy(true);
    try {
      await sendMfaCode(signIn, mfaMethod);
    } catch (error) {
      setBanner(
        authErrorMessage(error, "We couldn't resend the code. Please try again."),
      );
    } finally {
      setBusy(false);
    }
  };

  const startReset = () => {
    if (signIn) void signIn.reset();
    setStep("reset-email");
    setPassword("");
    setCode("");
    setNewPassword("");
    setConfirmPassword("");
    setFieldErrors({});
    setBanner(null);
    setInfo(null);
  };

  const handleResetEmailSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBanner(null);
    setInfo(null);

    const emailError = validateEmail(email);
    if (emailError) {
      setFieldErrors({ email: emailError });
      return;
    }
    setFieldErrors({});

    if (!signIn) {
      setBanner(LOADING_MESSAGE);
      return;
    }

    setBusy(true);
    try {
      const { error: createError } = await signIn.create({
        identifier: email.trim(),
      });
      if (createError) {
        setBanner(
          authErrorMessage(
            createError,
            "We couldn't find an account with that email address.",
          ),
        );
        return;
      }
      const { error } = await signIn.resetPasswordEmailCode.sendCode();
      if (error) {
        setBanner(
          authErrorMessage(
            error,
            "We couldn't send the reset code. Please try again.",
          ),
        );
        return;
      }
      setCode("");
      setInfo(`We sent a password reset code to ${email.trim()}.`);
      setStep("reset-code");
    } catch (error) {
      setBanner(
        authErrorMessage(error, "We couldn't send the reset code. Please try again."),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleResetCodeSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBanner(null);
    setInfo(null);

    const codeError = validateCode(code);
    if (codeError) {
      setFieldErrors({ code: codeError });
      return;
    }
    setFieldErrors({});

    if (!signIn) {
      setBanner(LOADING_MESSAGE);
      return;
    }

    setBusy(true);
    try {
      const { error } = await signIn.resetPasswordEmailCode.verifyCode({
        code: code.trim(),
      });
      if (error) {
        setBanner(
          authErrorMessage(error, "We couldn't verify that code. Try again."),
        );
        return;
      }
      if (signIn.status === "needs_new_password") {
        setNewPassword("");
        setConfirmPassword("");
        setStep("reset-password");
        return;
      }
      setBanner("That code was verified, but the reset couldn't continue. Please try again.");
    } catch (error) {
      setBanner(
        authErrorMessage(error, "We couldn't verify that code. Try again."),
      );
    } finally {
      setBusy(false);
    }
  };

  const resendResetCode = async () => {
    if (isBusy || !signIn) return;
    setBanner(null);
    setBusy(true);
    try {
      const { error } = await signIn.resetPasswordEmailCode.sendCode();
      if (error) {
        setBanner(
          authErrorMessage(error, "We couldn't resend the code. Please try again."),
        );
        return;
      }
      setInfo(`We sent a new reset code to ${email.trim()}.`);
    } catch (error) {
      setBanner(
        authErrorMessage(error, "We couldn't resend the code. Please try again."),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleResetPasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBanner(null);
    setInfo(null);

    const errors = validateNewPassword(newPassword, confirmPassword);
    setFieldErrors(errors);
    if (hasErrors(errors)) return;

    if (!signIn) {
      setBanner(LOADING_MESSAGE);
      return;
    }

    setBusy(true);
    try {
      const { error } = await signIn.resetPasswordEmailCode.submitPassword({
        password: newPassword,
        signOutOfOtherSessions: true,
      });
      if (error) {
        setBanner(
          authErrorMessage(error, "We couldn't update your password. Please try again."),
        );
        return;
      }
      if (signIn.status === "complete") {
        await finalizeSignIn(signIn, redirectTo);
        return;
      }
      if (
        signIn.status === "needs_second_factor" ||
        signIn.status === "needs_client_trust"
      ) {
        await beginMfa(signIn);
        return;
      }
      setPassword("");
      setStep("credentials");
      setBanner("Your password was updated. Sign in with your new password.");
    } catch (error) {
      setBanner(
        authErrorMessage(error, "We couldn't update your password. Please try again."),
      );
    } finally {
      setBusy(false);
    }
  };

  const backToCredentials = () => {
    if (signIn) void signIn.reset();
    setStep("credentials");
    setPassword("");
    setCode("");
    setNewPassword("");
    setConfirmPassword("");
    setFieldErrors({});
    setBanner(null);
    setInfo(null);
  };

  const copy =
    step === "credentials"
      ? {
          eyebrow: "Welcome back",
          title: "Sign in to Yuinx",
          subtitle: "Pick up where you left off and keep your streak going.",
        }
      : step === "mfa"
        ? {
            eyebrow: "Security check",
            title: "Verify it's you",
            subtitle: "One more step to keep your account secure.",
          }
        : step === "reset-email"
          ? {
              eyebrow: "Forgot password",
              title: "Reset your password",
              subtitle: "Enter your account email and we'll send you a reset code.",
            }
          : step === "reset-code"
            ? {
                eyebrow: "Check your inbox",
                title: "Enter your reset code",
                subtitle: `We sent a reset code to ${email.trim() || "your email"}.`,
              }
            : {
                eyebrow: "Almost there",
                title: "Choose a new password",
                subtitle: "Use at least 8 characters and something hard to guess.",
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
            mode="signin"
            redirectTo={redirectTo}
            onError={setBanner}
            disabled={isBusy}
          />
          <div className={styles.divider}>
            <span>or continue with email</span>
          </div>
          <form
            className={styles.form}
            onSubmit={(event) => void handleCredentialsSubmit(event)}
            noValidate
          >
            <AuthField
              id="signin-email"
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
              id="signin-password"
              label="Password"
              type="password"
              value={password}
              onChange={setPassword}
              placeholder="Enter your password"
              autoComplete="current-password"
              disabled={isBusy}
              error={fieldErrors.password}
              labelAccessory={
                <button
                  type="button"
                  className={styles.labelAction}
                  onClick={startReset}
                  disabled={isBusy}
                >
                  Forgot password?
                </button>
              }
            />
            <button type="submit" className={styles.submit} disabled={isBusy}>
              {isBusy ? (
                <>
                  <span className={styles.spinner} aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
          <p className={styles.footer}>
            New to Yuinx?{" "}
            <Link href={signupUrlFor(redirectTo)} className={styles.footerLink}>
              Create an account
            </Link>
            {" · "}
            <Link href="/app?demo=1" className={styles.footerLink}>
              Try guided demo
            </Link>
          </p>
        </>
      )}

      {step === "mfa" && (
        <form
          className={styles.form}
          onSubmit={(event) => void handleMfaSubmit(event)}
          noValidate
        >
          {mfaMethods.length > 1 && (
            <div className={styles.methodRow} role="group" aria-label="Verification method">
              {mfaMethods.map((method) => (
                <button
                  key={method}
                  type="button"
                  className={`${styles.methodChip} ${
                    method === mfaMethod ? styles.methodChipActive : ""
                  }`}
                  aria-pressed={method === mfaMethod}
                  onClick={() => void selectMfaMethod(method)}
                  disabled={isBusy}
                >
                  {MFA_LABELS[method]}
                </button>
              ))}
            </div>
          )}
          <AuthField
            id="signin-mfa-code"
            label={mfaMethod === "backup_code" ? "Backup code" : "Verification code"}
            value={code}
            onChange={setCode}
            placeholder={mfaMethod === "backup_code" ? "Enter a backup code" : "Enter code"}
            autoComplete={mfaMethod === "backup_code" ? "off" : "one-time-code"}
            inputMode={mfaMethod === "backup_code" ? "text" : "numeric"}
            maxLength={mfaMethod === "backup_code" ? 64 : 8}
            autoFocus
            disabled={isBusy}
            error={fieldErrors.code}
            hint={
              mfaMethod === "totp"
                ? "Open your authenticator app to get the current code."
                : mfaMethod === "backup_code"
                  ? "Use one of the backup codes you saved when enabling two-factor authentication."
                  : undefined
            }
            inputClassName={mfaMethod === "backup_code" ? undefined : styles.inputCode}
          />
          <button type="submit" className={styles.submit} disabled={isBusy}>
            {isBusy ? (
              <>
                <span className={styles.spinner} aria-hidden="true" />
                Verifying…
              </>
            ) : (
              "Verify and sign in"
            )}
          </button>
          <div className={styles.inlineActions}>
            {(mfaMethod === "email_code" || mfaMethod === "phone_code") && (
              <button
                type="button"
                className={styles.textButton}
                onClick={() => void resendMfaCode()}
                disabled={isBusy}
              >
                Resend code
              </button>
            )}
            <button
              type="button"
              className={styles.textButton}
              onClick={backToCredentials}
              disabled={isBusy}
            >
              Start over
            </button>
          </div>
        </form>
      )}

      {step === "reset-email" && (
        <form
          className={styles.form}
          onSubmit={(event) => void handleResetEmailSubmit(event)}
          noValidate
        >
          <AuthField
            id="reset-email"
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
          <button type="submit" className={styles.submit} disabled={isBusy}>
            {isBusy ? (
              <>
                <span className={styles.spinner} aria-hidden="true" />
                Sending code…
              </>
            ) : (
              "Send reset code"
            )}
          </button>
          <div className={styles.inlineActions}>
            <button
              type="button"
              className={styles.textButton}
              onClick={backToCredentials}
              disabled={isBusy}
            >
              Back to sign in
            </button>
          </div>
        </form>
      )}

      {step === "reset-code" && (
        <form
          className={styles.form}
          onSubmit={(event) => void handleResetCodeSubmit(event)}
          noValidate
        >
          <AuthField
            id="reset-code"
            label="Reset code"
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
              "Verify code"
            )}
          </button>
          <div className={styles.inlineActions}>
            <button
              type="button"
              className={styles.textButton}
              onClick={() => void resendResetCode()}
              disabled={isBusy}
            >
              Resend code
            </button>
            <button
              type="button"
              className={styles.textButton}
              onClick={() => {
                setStep("reset-email");
                setCode("");
                setInfo(null);
                setBanner(null);
                setFieldErrors({});
              }}
              disabled={isBusy}
            >
              Change email
            </button>
            <button
              type="button"
              className={styles.textButton}
              onClick={backToCredentials}
              disabled={isBusy}
            >
              Back to sign in
            </button>
          </div>
        </form>
      )}

      {step === "reset-password" && (
        <form
          className={styles.form}
          onSubmit={(event) => void handleResetPasswordSubmit(event)}
          noValidate
        >
          <AuthField
            id="reset-new-password"
            label="New password"
            type="password"
            value={newPassword}
            onChange={setNewPassword}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            autoFocus
            disabled={isBusy}
            error={fieldErrors.password}
            hint="Use at least 8 characters."
          />
          <AuthField
            id="reset-confirm-password"
            label="Confirm new password"
            type="password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            disabled={isBusy}
            error={fieldErrors.confirmPassword}
          />
          <button type="submit" className={styles.submit} disabled={isBusy}>
            {isBusy ? (
              <>
                <span className={styles.spinner} aria-hidden="true" />
                Updating…
              </>
            ) : (
              "Update password"
            )}
          </button>
          <div className={styles.inlineActions}>
            <button
              type="button"
              className={styles.textButton}
              onClick={backToCredentials}
              disabled={isBusy}
            >
              Back to sign in
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
