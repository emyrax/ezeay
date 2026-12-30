import Link from "next/link";
import { MASCOT_IMAGES } from "../lib/mascot/catalog";

export default function NotFound() {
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
          src={MASCOT_IMAGES.lookingThroughBinoculars}
          alt="Yuinx mascot searching for the page"
          width={132}
          height={132}
          style={{
            width: 132,
            height: 132,
            objectFit: "contain",
            borderRadius: 24,
            background: "#FFFFFF",
            margin: "0 auto 16px",
            display: "block",
          }}
        />
        <p
          style={{
            margin: 0,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--primary)",
          }}
        >
          404
        </p>
        <h1 style={{ margin: "8px 0 0", fontSize: 24, fontWeight: 700 }}>
          Page not found
        </h1>
        <p
          style={{
            margin: "12px 0 24px",
            fontSize: 15,
            lineHeight: 1.5,
            color: "var(--text-secondary)",
          }}
        >
          The page you’re looking for doesn’t exist or may have moved.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            padding: "10px 20px",
            borderRadius: 12,
            border: "none",
            background: "var(--primary)",
            color: "#ffffff",
            fontSize: 14,
            fontWeight: 600,
          }}
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
