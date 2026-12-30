"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useProfile } from "../lib/profile";
import { MASCOT_IMAGES } from "../lib/mascot/catalog";
import { styles } from "./onboarding/styles";

export default function ProfileGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, loading, error, reload } = useProfile();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading || !profile) return;
    if (pathname === "/onboarding" && profile.onBoarded) {
      router.replace("/app");
    } else if (pathname.startsWith("/app") && !profile.onBoarded) {
      router.replace("/onboarding");
    }
  }, [loading, profile, pathname, router]);

  if (loading) {
    return (
      <main style={styles.page}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MASCOT_IMAGES.sleepingZzz}
            alt="Loading your profile"
            width={116}
            height={116}
            style={{
              width: 116,
              height: 116,
              objectFit: "contain",
              borderRadius: 24,
              background: "#FFFFFF",
            }}
          />
          <div style={styles.subtitle}>Loading your profile…</div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main style={styles.page}>
        <div style={{ ...styles.card, maxWidth: 480, textAlign: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MASCOT_IMAGES.disconnectedUnpluggedCord}
            alt="Disconnected"
            width={120}
            height={120}
            style={{
              width: 120,
              height: 120,
              objectFit: "contain",
              borderRadius: 24,
              background: "#FFFFFF",
              margin: "0 auto 16px",
              display: "block",
            }}
          />
          <h1 style={styles.title}>We couldn’t load your account</h1>
          <p style={styles.subtitle}>{error}</p>
          <button
            type="button"
            onClick={reload}
            style={{ ...styles.button, ...styles.primary, marginTop: 24 }}
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  if (!profile) return null;

  return <>{children}</>;
}
