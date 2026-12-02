import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { ProfileProvider } from "../lib/profile";
import { ThemeProvider } from "../components/theme/ThemeProvider";
import "./globals.css";

const themeScript = `(function(){try{var raw=localStorage.getItem("@yuinx_theme_v1");var mode="dark";if(raw){var parsed=JSON.parse(raw);if(parsed&&parsed.state&&parsed.state.mode){mode=parsed.state.mode;}}var resolved=mode==="light"?"light":mode==="system"?(window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"):"dark";document.documentElement.dataset.theme=resolved;document.documentElement.style.colorScheme=resolved;}catch(e){document.documentElement.dataset.theme="dark";}})();`;

export const metadata: Metadata = {
  metadataBase: new URL("https://yuinx.xyz"),
  title: {
    default:
      "Yuinx — An AI-powered adaptive learning platform built around your curiosity",
    template: "%s — Yuinx",
  },
  description:
    "Yuinx is an AI-powered adaptive learning platform that builds personalized learning paths around your curiosity, with streaks, trophies, AI study tools, and offline learning.",
  applicationName: "Yuinx",
  openGraph: {
    title: "Yuinx — AI-powered adaptive learning",
    description:
      "Personalized learning paths built around your curiosity, with progress that adapts to your stage.",
    type: "website",
    siteName: "Yuinx",
  },
  twitter: {
    card: "summary_large_image",
    title: "Yuinx — AI-powered adaptive learning",
  },
};

export const viewport: Viewport = {
  themeColor: "#070A10",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider afterSignOutUrl="/">
      <html lang="en" suppressHydrationWarning>
        <body>
          <script dangerouslySetInnerHTML={{ __html: themeScript }} />
          <ThemeProvider>
            <ProfileProvider>{children}</ProfileProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}