"use client";

import { useEffect } from "react";
import { MASCOT_IMAGES } from "../lib/mascot/catalog";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error boundary:", {
      name: error.name,
      digest: error.digest,
    });
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          background: "#152a4d",
          color: "#ffffff",
          fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 460,
            background: "#1b3560",
            border: "1px solid #2d4e7f",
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
              color: "#b5cee2",
            }}
          >
            The application hit an unexpected error. Please retry or reload the
            page.
          </p>
          {error.digest ? (
            <p
              style={{
                margin: "0 0 20px",
                fontSize: 12,
                color: "#a2aab3",
                fontFamily: "monospace",
              }}
            >
              Ref: {error.digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            style={{
              padding: "10px 20px",
              borderRadius: 12,
              border: "none",
              background: "#2d8dfc",
              color: "#ffffff",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
