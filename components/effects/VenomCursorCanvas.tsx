"use client";

import { useEffect, useRef } from "react";

interface TendrilNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  life: number;
  maxLife: number;
  tone: "orange" | "yellow" | "forest";
}

interface VenomCursorCanvasProps {
  /** Scope to parent container instead of full viewport when true */
  contained?: boolean;
  /** Visual intensity: "bold" for landing, "subtle" for auth */
  intensity?: "bold" | "subtle";
}

const TONE_COLOR: Record<TendrilNode["tone"], string> = {
  orange: "rgba(253, 88, 10, 0.85)",
  yellow: "rgba(235, 255, 84, 0.8)",
  forest: "rgba(11, 108, 65, 0.9)",
};

export default function VenomCursorCanvas({
  contained = false,
  intensity = "bold",
}: VenomCursorCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      x: -999,
      y: -999,
      tx: -999,
      ty: -999,
      active: false,
      speed: 0,
    };

    const trail: { x: number; y: number }[] = [];
    const droplets: TendrilNode[] = [];
    const tones: TendrilNode["tone"][] = ["orange", "yellow", "forest"];

    const resize = () => {
      const rect = contained && canvas.parentElement
        ? canvas.parentElement.getBoundingClientRect()
        : { width: window.innerWidth, height: window.innerHeight };
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const updatePointer = (clientX: number, clientY: number) => {
      if (contained && canvas.parentElement) {
        const rect = canvas.parentElement.getBoundingClientRect();
        pointer.tx = clientX - rect.left;
        pointer.ty = clientY - rect.top;
        pointer.active =
          pointer.tx >= 0 &&
          pointer.tx <= rect.width &&
          pointer.ty >= 0 &&
          pointer.ty <= rect.height;
      } else {
        pointer.tx = clientX;
        pointer.ty = clientY;
        pointer.active = true;
      }
      if (pointer.x < -500) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
    };

    const onMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY);
    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    let tick = 0;
    const render = () => {
      tick += 0.04;
      ctx.clearRect(0, 0, width, height);

      const dx = pointer.tx - pointer.x;
      const dy = pointer.ty - pointer.y;
      pointer.x += dx * 0.24;
      pointer.y += dy * 0.24;
      pointer.speed = Math.min(40, Math.hypot(dx, dy));

      if (pointer.active) {
        trail.unshift({ x: pointer.x, y: pointer.y });
        if (trail.length > 18) trail.pop();

        if (pointer.speed > 2.2 && droplets.length < 36) {
          const count = pointer.speed > 14 ? 2 : 1;
          for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const spread = 0.6 + Math.random() * 1.8;
            droplets.push({
              x: pointer.x + (Math.random() - 0.5) * 10,
              y: pointer.y + (Math.random() - 0.5) * 10,
              vx: Math.cos(angle) * spread - dx * 0.04,
              vy: Math.sin(angle) * spread - dy * 0.04,
              radius: (intensity === "bold" ? 4.5 : 3.2) + Math.random() * 4.5,
              life: 0,
              maxLife: 24 + Math.random() * 20,
              tone: tones[(Math.random() * tones.length) | 0],
            });
          }
        }
      } else if (trail.length > 0) {
        trail.pop();
      }

      // Draw organic symbiote spine + tendrils
      if (trail.length > 2) {
        const baseAlpha = intensity === "bold" ? 0.9 : 0.72;
        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Outer mandarin/yellow glow spine
        for (let i = 0; i < trail.length - 1; i++) {
          const p0 = trail[i];
          const p1 = trail[i + 1];
          const progress = 1 - i / trail.length;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(253, 88, 10, ${progress * 0.55 * baseAlpha})`
              : `rgba(235, 255, 84, ${progress * 0.4 * baseAlpha})`;
          ctx.lineWidth = (intensity === "bold" ? 16 : 11) * progress;
          ctx.stroke();

          // Dark symbiote core
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(7, 18, 13, ${progress * 0.92})`;
          ctx.lineWidth = (intensity === "bold" ? 9 : 6) * progress;
          ctx.stroke();
        }

        // Dynamic venom tendrils branching from head
        const head = trail[0];
        const tendrilCount = intensity === "bold" ? 6 : 4;
        for (let t = 0; t < tendrilCount; t++) {
          const angle =
            tick * 1.4 + (t * Math.PI * 2) / tendrilCount + pointer.speed * 0.03;
          const reach =
            (intensity === "bold" ? 26 : 18) +
            Math.sin(tick * 2 + t) * 8 +
            pointer.speed * 0.75;
          const cx = head.x + Math.cos(angle + 0.45) * (reach * 0.55);
          const cy = head.y + Math.sin(angle + 0.45) * (reach * 0.55);
          const ex = head.x + Math.cos(angle) * reach;
          const ey = head.y + Math.sin(angle) * reach;

          ctx.beginPath();
          ctx.moveTo(head.x, head.y);
          ctx.quadraticCurveTo(cx, cy, ex, ey);
          ctx.strokeStyle =
            t % 2 === 0 ? "rgba(7, 18, 13, 0.88)" : "rgba(253, 88, 10, 0.7)";
          ctx.lineWidth = intensity === "bold" ? 2.6 : 2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(ex, ey, intensity === "bold" ? 2.2 : 1.7, 0, Math.PI * 2);
          ctx.fillStyle = t % 2 === 0 ? "#EBFF54" : "#FD580A";
          ctx.fill();
        }
        ctx.restore();
      }

      // Update & draw venom droplets
      for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vx *= 0.94;
        d.vy *= 0.94;
        d.life += 1;

        if (d.life >= d.maxLife) {
          droplets.splice(i, 1);
          continue;
        }

        const ratio = 1 - d.life / d.maxLife;
        const r = Math.max(0.5, d.radius * ratio);
        ctx.beginPath();
        ctx.arc(d.x, d.y, r + 1.4, 0, Math.PI * 2);
        ctx.fillStyle = TONE_COLOR[d.tone];
        ctx.globalAlpha = ratio * 0.55;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
        ctx.fillStyle = "#07120d";
        ctx.globalAlpha = ratio * 0.9;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [contained, intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: contained ? "absolute" : "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: contained ? 1 : 55,
      }}
    />
  );
}
