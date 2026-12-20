import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import AuthShell, { clerkAuthAppearance } from "../../components/auth/AuthShell";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your Yuinx account to start your learning path.",
};

export default function SignupPage() {
  return (
    <AuthShell>
      <SignUp
        routing="hash"
        fallbackRedirectUrl="/onboarding"
        signInFallbackRedirectUrl="/app"
        signInUrl="/login"
        appearance={clerkAuthAppearance}
      />
    </AuthShell>
  );
}
