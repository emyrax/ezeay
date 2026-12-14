"use client";

import { useEffect, useState } from "react";

const DEFAULT_WIDTH = 1200;
const DEFAULT_HEIGHT = 900;

export function useViewport() {
  const [size, setSize] = useState({
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
  });

  useEffect(() => {
    const update = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return {
    width: size.width,
    height: size.height,
    isWide: size.width >= 980,
    isCompact: size.width < 720,
  };
}

export function contentWidth(width: number) {
  return Math.max(0, Math.min(width - 32, 1180));
}

export function columnsFor(
  width: number,
  narrow: number,
  mid: number,
  wide: number,
) {
  if (width >= 1080) return wide;
  if (width >= 760) return mid;
  return narrow;
}
