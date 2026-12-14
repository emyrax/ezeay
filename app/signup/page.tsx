import type { Metadata } from "next";
import Link from "next/link";
import { SignUp } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your Yuinx account to start your learning path.",
};

export default function SignupPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 28,
        padding: 24,
        background: "linear-gradient(180deg, #07111F 0%, #070A10 100%)",
      }}
    >
      <Link
        href="/"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/yuinx-mark.webp"
          alt=""
          width={44}
          height={44}
          style={{ objectFit: "contain" }}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/yuinx-wordmark.webp"
          alt="Yuinx"
          width={104}
          height={52}
          style={{ objectFit: "contain" }}
        />
      </Link>

      <SignUp
        routing="hash"
        fallbackRedirectUrl="/onboarding"
        signInFallbackRedirectUrl="/app"
        signInUrl="/login"
      />
    </main>
  );
}
