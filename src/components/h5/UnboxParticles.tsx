"use client";

import React, { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  rot: number;
  rotSpeed: number;
  kind: "confetti" | "spark" | "star";
};

interface Props {
  active: boolean;
  intensity?: number; // 0.5 normal, 1.5 legendary, 2.5 secret
  color?: string;
  className?: string;
  /** Keep a low trickle of sparks after the initial burst */
  continuous?: boolean;
}

export function UnboxParticles({
  active,
  intensity = 1,
  color,
  className,
  continuous = true,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const trickleRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.offsetWidth || 1;
      const h = canvas.offsetHeight || 1;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      // Reset transform every resize so scale never compounds
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    window.addEventListener("resize", fit);

    const palette = color
      ? [color, "#fff", "#ffe100", "#ffd6e8"]
      : ["#ffe100", "#ff6b9d", "#4facfe", "#a78bfa", "#fff", "#ff9f43"];

    const spawn = (count: number, burst = true) => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      for (let i = 0; i < count; i++) {
        const angle = burst
          ? (Math.random() - 0.5) * Math.PI * 1.35 - Math.PI / 2
          : Math.random() * Math.PI * 2;
        const speed = (burst ? 2.2 + Math.random() * 5.2 : 0.6 + Math.random() * 1.4) * intensity;
        const life = (burst ? 40 : 28) + Math.random() * 55 * Math.min(intensity, 2);
        const roll = Math.random();
        particlesRef.current.push({
          x: w / 2 + (Math.random() - 0.5) * (burst ? 48 : w * 0.7),
          y: h / 2 + (Math.random() - 0.5) * (burst ? 36 : h * 0.5),
          vx: Math.cos(angle) * speed * (burst ? 1 : 0.35),
          vy: Math.sin(angle) * speed - (burst ? 1.8 + Math.random() * 2.4 : 0.4) * intensity,
          size: (burst ? 2.2 : 1.4) + Math.random() * 5.2 * intensity,
          color: palette[Math.floor(Math.random() * palette.length)],
          life,
          maxLife: life,
          rot: Math.random() * 360,
          rotSpeed: (Math.random() - 0.5) * 22,
          kind: roll > 0.72 ? "star" : roll > 0.4 ? "spark" : "confetti",
        });
      }
    };

    const drawStar = (c: CanvasRenderingContext2D, r: number) => {
      c.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.closePath();
      c.fill();
    };

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      particlesRef.current = particlesRef.current.filter((p) => p.life > 0);

      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16; // gravity
        p.vx *= 0.986;
        p.life -= 1;
        p.rot += p.rotSpeed;

        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.globalAlpha = alpha * 0.95;
        ctx.fillStyle = p.color;

        if (p.kind === "star") {
          drawStar(ctx, p.size * 0.7);
        } else if (p.kind === "spark") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.35, 0, Math.PI * 2);
          ctx.fill();
          // cross sparkle
          ctx.globalAlpha = alpha * 0.7;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(-p.size * 0.55, -0.6, p.size * 1.1, 1.2);
          ctx.fillRect(-0.6, -p.size * 0.55, 1.2, p.size * 1.1);
        } else {
          // confetti rectangle with slight roundness feel
          ctx.fillRect(-p.size / 2, -p.size * 0.32, p.size, p.size * 0.64);
          if (Math.random() < 0.2) {
            ctx.fillStyle = "#ffffff";
            ctx.globalAlpha = alpha * 0.5;
            ctx.fillRect(-p.size * 0.2, -p.size * 0.2, p.size * 0.4, p.size * 0.4);
          }
        }
        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    particlesRef.current = [];
    spawn(Math.floor(28 * intensity), true);
    if (intensity > 1.4) spawn(Math.floor(14 * intensity), true);
    if (intensity > 2) spawn(10, true); // secret extra bloom
    draw();

    if (continuous) {
      trickleRef.current = window.setInterval(() => {
        if (particlesRef.current.length < 90 * intensity) {
          spawn(Math.max(2, Math.floor(3 * intensity)), false);
        }
      }, 180);
    }

    return () => {
      window.removeEventListener("resize", fit);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (trickleRef.current) clearInterval(trickleRef.current);
      particlesRef.current = [];
    };
  }, [active, intensity, color, continuous]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none absolute inset-0 z-40 ${className || ""}`}
      style={{ width: "100%", height: "100%" }}
    />
  );
}
