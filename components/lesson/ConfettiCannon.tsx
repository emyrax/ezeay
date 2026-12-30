"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

type ParticleShape = "ribbon" | "circle" | "diamond" | "star";

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  shape: ParticleShape;
  rotation: number;
  rotationSpeed: number;
  tiltAngle: number;
  tiltSpeed: number;
  swayPhase: number;
  swaySpeed: number;
  swayAmplitude: number;
  gravity: number;
  drag: number;
  opacity: number;
  age: number;
  maxAge: number;
}

const CONFETTI_COLORS = [
  "#FACC15",
  "#27D436",
  "#34D399",
  "#38BDF8",
  "#2D8DFC",
  "#F472B6",
  "#A78BFA",
  "#FB923C",
  "#FFFFFF",
];

const SHAPES: ParticleShape[] = [
  "ribbon",
  "ribbon",
  "ribbon",
  "circle",
  "diamond",
  "star",
];

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function createBurstParticles(
  originX: number,
  originY: number,
  baseAngleDeg: number,
  spreadDeg: number,
  count: number,
  speedMin: number,
  speedMax: number,
): ConfettiParticle[] {
  const particles: ConfettiParticle[] = [];
  for (let i = 0; i < count; i++) {
    const angleRad =
      ((baseAngleDeg + randomBetween(-spreadDeg / 2, spreadDeg / 2)) *
        Math.PI) /
      180;
    const speed = randomBetween(speedMin, speedMax);
    const shape = pickRandom(SHAPES);
    const isRibbon = shape === "ribbon";

    particles.push({
      x: originX + randomBetween(-10, 10),
      y: originY + randomBetween(-10, 10),
      vx: Math.cos(angleRad) * speed,
      vy: Math.sin(angleRad) * speed,
      width: isRibbon ? randomBetween(7, 13) : randomBetween(6, 10),
      height: isRibbon ? randomBetween(4, 7) : randomBetween(6, 10),
      color: pickRandom(CONFETTI_COLORS),
      shape,
      rotation: randomBetween(0, Math.PI * 2),
      rotationSpeed: randomBetween(-6, 6),
      tiltAngle: randomBetween(0, Math.PI * 2),
      tiltSpeed: randomBetween(5, 11),
      swayPhase: randomBetween(0, Math.PI * 2),
      swaySpeed: randomBetween(2.2, 4.4),
      swayAmplitude: randomBetween(26, 70),
      gravity: randomBetween(460, 660),
      drag: randomBetween(0.975, 0.99),
      opacity: 1,
      age: 0,
      maxAge: randomBetween(2.8, 4.4),
    });
  }
  return particles;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  outerRadius: number,
  innerRadius: number,
): void {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (Math.PI / 4) * i;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawParticle(
  ctx: CanvasRenderingContext2D,
  p: ConfettiParticle,
): void {
  const tumbleScale = Math.cos(p.tiltAngle);
  const absTumble = Math.max(0.18, Math.abs(tumbleScale));

  ctx.save();
  ctx.globalAlpha = p.opacity;
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.fillStyle = p.color;

  if (p.shape === "star") {
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 10;
    ctx.scale(absTumble, 1);
    drawFourPointStar(ctx, p.width * 0.65, p.width * 0.26);
  } else if (p.shape === "circle") {
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      p.width * 0.45,
      p.width * 0.45 * absTumble,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  } else if (p.shape === "diamond") {
    ctx.scale(1, absTumble);
    ctx.beginPath();
    ctx.moveTo(0, -p.height * 0.6);
    ctx.lineTo(p.width * 0.48, 0);
    ctx.lineTo(0, p.height * 0.6);
    ctx.lineTo(-p.width * 0.48, 0);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.scale(1, tumbleScale === 0 ? 0.1 : tumbleScale);
    ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
  }

  ctx.restore();
}

interface ConfettiCannonProps {
  active: boolean;
  /** Extra-lush burst used when an entire chapter is completed. */
  intense?: boolean;
  /** Increment to replay the confetti burst while active remains true. */
  burstKey?: number;
}

export function ConfettiCannon({
  active,
  intense = false,
  burstKey = 0,
}: ConfettiCannonProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!active || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const particles: ConfettiParticle[] = [];

    const launchSalvo = (multiplier: number) => {
      const sideCount = Math.round((intense ? 44 : 32) * multiplier);
      const centerCount = Math.round((intense ? 40 : 28) * multiplier);
      const baseSpeed = Math.max(520, Math.min(width, height) * 0.85);

      // Left & right celebratory side cannons
      particles.push(
        ...createBurstParticles(
          width * 0.06,
          height * 0.72,
          -58,
          44,
          sideCount,
          baseSpeed * 0.65,
          baseSpeed * 1.18,
        ),
        ...createBurstParticles(
          width * 0.94,
          height * 0.72,
          -122,
          44,
          sideCount,
          baseSpeed * 0.65,
          baseSpeed * 1.18,
        ),
        // Upper-center crown burst over the trophy centerpiece
        ...createBurstParticles(
          width * 0.5,
          height * 0.28,
          -90,
          140,
          centerCount,
          260,
          560,
        ),
      );
    };

    launchSalvo(1);

    const timers: number[] = [];
    let pendingSalvos = intense ? 2 : 1;

    timers.push(
      window.setTimeout(() => {
        pendingSalvos -= 1;
        launchSalvo(0.65);
      }, 420),
    );
    if (intense) {
      timers.push(
        window.setTimeout(() => {
          pendingSalvos -= 1;
          particles.push(
            ...createBurstParticles(
              width * 0.5,
              height * 0.16,
              90,
              110,
              36,
              120,
              300,
            ),
          );
        }, 900),
      );
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        const lifeRatio = p.age / p.maxAge;

        if (lifeRatio >= 1 || p.y > height + 48) {
          particles.splice(i, 1);
          continue;
        }

        const dragFactor = Math.pow(p.drag, dt * 60);
        p.vx *= dragFactor;
        p.vy = p.vy * dragFactor + p.gravity * dt;

        const sway =
          Math.sin(p.swayPhase + p.age * p.swaySpeed) * p.swayAmplitude * dt;
        p.x += p.vx * dt + sway;
        p.y += p.vy * dt;

        p.rotation += p.rotationSpeed * dt;
        p.tiltAngle += p.tiltSpeed * dt;

        if (lifeRatio > 0.68) {
          p.opacity = Math.max(0, 1 - (lifeRatio - 0.68) / 0.32);
        }

        drawParticle(ctx, p);
      }

      if (particles.length > 0 || pendingSalvos > 0) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
      ctx.clearRect(0, 0, width, height);
    };
  }, [active, intense, burstKey, reducedMotion]);

  if (!active || reducedMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 2,
      }}
    />
  );
}
