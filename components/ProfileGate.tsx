"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useProfile } from "../lib/profile";
import { styles } from "./onboarding/styles";

export default function ProfileGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, loading, error, isDemo, enterDemo, reload } = useProfile();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading || !profile || isDemo) return;
    if (pathname === "/onboarding" && profile.onBoarded) {
      router.replace("/app");
    } else if (pathname.startsWith("/app") && !profile.onBoarded) {
      router.replace("/onboarding");
    }
  }, [loading, profile, isDemo, pathname, router]);

  if (loading) {
    return (
      <main style={styles.page}>
        <div style={styles.subtitle}>Loading your profile…</div>
      </main>
    );
  }

  if (error) {
    return (
      <main style={styles.page}>
        <div style={{ ...styles.card, maxWidth: 480 }}>
          <h1 style={styles.title}>We couldn’t load your account</h1>
          <p style={styles.subtitle}>{error}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 24 }}>
            <button
              type="button"
              onClick={reload}
              style={{ ...styles.button, ...styles.primary }}
            >
              Try again
            </button>
            <button
              type="button"
              onClick={() => {
                enterDemo();
                router.replace("/app?demo=1");
              }}
              style={{
                ...styles.button,
                background: "rgba(37, 99, 235, 0.1)",
                color: "#2563EB",
                border: "1px solid rgba(37, 99, 235, 0.3)",
              }}
            >
              Explore guided demo →
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main style={styles.page}>
        <div style={{ ...styles.card, maxWidth: 480 }}>
          <h1 style={styles.title}>Preview Yuinx without signing in</h1>
          <p style={styles.subtitle}>
            Authentication or the API server isn’t configured in this environment. Jump into the guided demo to explore the Camp dashboard, interactive lesson slides, and chapter quiz.
          </p>
          <button
            type="button"
            onClick={() => {
              enterDemo();
              router.replace("/app?demo=1");
            }}
            style={{ ...styles.button, ...styles.primary, marginTop: 24 }}
          >
            Explore guided demo →
          </button>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
