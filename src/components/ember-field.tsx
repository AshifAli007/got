"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

type Ember = { x: number; y: number; vy: number; vx: number; r: number; a: number; hot: boolean };

/** Canvas 2D field of drifting embers + ash. Cheap, GPU-friendly, capped count. */
export function EmberField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const isSmall = window.matchMedia("(max-width: 640px)").matches;
    const COUNT = isSmall ? 40 : 90;
    const embers: Ember[] = [];

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const spawn = (): Ember => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: -(0.15 + Math.random() * 0.5),
      vx: (Math.random() - 0.5) * 0.3,
      r: 0.6 + Math.random() * 1.8,
      a: 0.1 + Math.random() * 0.6,
      hot: Math.random() > 0.45,
    });

    resize();
    for (let i = 0; i < COUNT; i++) embers.push(spawn());

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const e of embers) {
        e.x += e.vx;
        e.y += e.vy;
        e.vx += (Math.random() - 0.5) * 0.02;
        if (e.y < -10 || e.x < -10 || e.x > w + 10) Object.assign(e, spawn(), { y: h + 8 });
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = e.hot
          ? `rgba(240, 180, 90, ${e.a})`
          : `rgba(159, 199, 232, ${e.a * 0.5})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    tick();

    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}
