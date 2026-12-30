/** @type {import('next').NextConfig} */
const path = require("path");
const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

function hasValidClerkPublishableKey(raw) {
  if (!raw || !/^pk_(test|live)_/.test(raw)) return false;
  const payload = raw.split("_")[2];
  if (!payload || payload.includes("...")) return false;
  try {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const decoded = Buffer.from(padded, "base64").toString("utf8");
    return decoded.endsWith("$") && decoded.length > 4 && decoded.includes(".");
  } catch {
    return false;
  }
}

const isVercel = process.env.VERCEL === "1";
const hasValidClerkKey = hasValidClerkPublishableKey(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
);

if (isVercel) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "";
  if (!apiUrl || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(apiUrl)) {
    console.warn(
      "[Vercel build] NEXT_PUBLIC_API_URL is unset or points to localhost — API calls will fail in the browser until set and rebuilt.",
    );
  }
  if (!hasValidClerkKey) {
    console.warn(
      "[Vercel build] NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is missing or invalid — authentication will fall back to disabled mode.",
    );
  }
}

module.exports = function createNextConfig(phase) {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    ...(isVercel ? {} : { output: "standalone" }),
    outputFileTracingRoot: __dirname,
    transpilePackages: ["react-native-web"],
    images: {
      remotePatterns: [
        {
          protocol: "https",
          hostname: "flagcdn.com",
          pathname: "/**",
        },
        {
          protocol: "https",
          hostname: "res.cloudinary.com",
          pathname: "/**",
        },
        {
          protocol: "https",
          hostname: "img.clerk.com",
          pathname: "/**",
        },
      ],
    },
    webpack: (config) => {
      config.resolve.alias = {
        ...(config.resolve.alias || {}),
        "react-native$": "react-native-web",
        ...(!hasValidClerkKey
          ? {
              "@clerk/nextjs$": path.resolve(
                __dirname,
                "lib/auth/clerkShim.tsx",
              ),
              "@clerk/nextjs/legacy$": path.resolve(
                __dirname,
                "lib/auth/clerkShim.tsx",
              ),
            }
          : {}),
      };
      config.resolve.extensions = [
        ".web.tsx",
        ".web.ts",
        ".web.js",
        ...config.resolve.extensions,
      ];
      return config;
    },
  };
};
