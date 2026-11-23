import type { Metadata } from "next";
import { Suspense } from "react";
import OnboardingWizard from "../../components/onboarding/OnboardingWizard";

export const metadata: Metadata = {
  title: "Set up your path",
  description: "Personalize your Yuinx learning path in a few quick steps.",
};

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "#070A10" }} />}>
      <OnboardingWizard />
    </Suspense>
  );
}
