"use client";

import { useEffect } from "react";
import Link from "next/link";
import { MASCOT_IMAGES } from "../lib/mascot/catalog";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Route error boundary:", {
      name: error.name,
      digest: error.digest,
    });
  }, [error]);

  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        background: "var(--bg)",
        color: "var(--text)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 460,
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: 20,
          padding: 32,
          textAlign: "center",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={MASCOT_IMAGES.cryingBrokenGlasses}
          alt="Yuinx mascot upset over an error"
          width={128}
          height={128}
          style={{
            width: 128,
            height: 128,
            objectFit: "contain",
            borderRadius: 24,
            background: "#FFFFFF",
            margin: "0 auto 16px",
            display: "block",
          }}
        />
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>
          Something went wrong
        </h1>
        <p
          style={{
            margin: "12px 0 24px",
            fontSize: 15,
            lineHeight: 1.5,
            color: "var(--text-secondary)",
          }}
        >
          An unexpected error occurred while rendering this page. Please try
          again.
        </p>
        {error.digest ? (
          <p
            style={{
              margin: "0 0 20px",
              fontSize: 12,
              color: "var(--text-muted)",
              fontFamily: "monospace",
            }}
          >
            Ref: {error.digest}
          </p>
        ) : null}
        <div
          style={{
            display: "flex",
            gap: 12,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={reset}
            style={{
              padding: "10px 20px",
              borderRadius: 12,
              border: "none",
              background: "var(--primary)",
              color: "#ffffff",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          <Link
            href="/"
            style={{
              padding: "10px 20px",
              borderRadius: 12,
              border: "1px solid var(--border)",
              background: "var(--surface-alt)",
              color: "var(--text)",
              fontSize: 14,
              fontWeight: 600,
            }}
          >
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
