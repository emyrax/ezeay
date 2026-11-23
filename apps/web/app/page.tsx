import type { Metadata } from "next";
import LandingPage from "../components/landing/LandingPage";

export const metadata: Metadata = {
  title: {
    absolute:
      "Yuinx — An AI-powered adaptive learning platform built around your curiosity",
  },
  description:
    "Yuinx is an AI-powered adaptive learning platform that builds personalized learning paths around your curiosity, with streaks, trophies, AI study tools, and offline learning.",
  alternates: { canonical: "/" },
};

export default function Home() {
  return <LandingPage />;
}