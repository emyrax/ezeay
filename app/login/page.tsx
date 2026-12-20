import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import AuthShell, { clerkAuthAppearance } from "../../components/auth/AuthShell";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Yuinx account to continue your learning path.",
};

export default function LoginPage() {
  return (
    <AuthShell>
      <SignIn
        routing="hash"
        fallbackRedirectUrl="/app"
        signUpUrl="/onboarding?utm_content=login-page&redirect=%2Fapp"
        signUpFallbackRedirectUrl="/onboarding"
        appearance={clerkAuthAppearance}
      />
    </AuthShell>
  );
}
