import type { Metadata } from "next";
import Link from "next/link";
import { SignIn } from "@clerk/nextjs";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Yuinx account to continue your learning path.",
};

export default function LoginPage() {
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

      <SignIn
        routing="hash"
        fallbackRedirectUrl="/app"
        signUpUrl="/signup"
        signUpFallbackRedirectUrl="/onboarding"
      />
    </main>
  );
}