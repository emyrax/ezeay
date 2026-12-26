import type { Metadata } from "next";
import AuthShell from "../../components/auth/AuthShell";
import SignUpForm from "../../components/auth/SignUpForm";
import {
  loginUrlFor,
  onboardingUrlFor,
  safeRedirectPath,
} from "../../lib/auth/redirect";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your Yuinx account to start your learning path.",
};

type SignupPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = await searchParams;
  const rawRedirect = params.redirect ?? params.redirect_url;
  const finalDestination = safeRedirectPath(rawRedirect, "/app");

  return (
    <AuthShell>
      <SignUpForm
        redirectTo={onboardingUrlFor(rawRedirect)}
        signInHref={loginUrlFor(finalDestination)}
      />
    </AuthShell>
  );
}
