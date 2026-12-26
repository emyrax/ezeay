import type { Metadata } from "next";
import AuthShell from "../../components/auth/AuthShell";
import SignInForm from "../../components/auth/SignInForm";
import { safeRedirectPath } from "../../lib/auth/redirect";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Yuinx account to continue your learning path.",
};

type LoginPageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const redirectTo = safeRedirectPath(
    params.redirect_url ?? params.redirect,
    "/app",
  );

  return (
    <AuthShell>
      <SignInForm redirectTo={redirectTo} />
    </AuthShell>
  );
}
