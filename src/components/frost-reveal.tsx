"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

type Props = {
  /** the "ice" image painted on top (e.g. the queen) */
  coverSrc: string;
  /** the image revealed underneath when wiped (e.g. the dragon) */
  revealSrc: string;
  className?: string;
  /** fraction of the smaller side used as the wipe radius */
  radius?: number;
  /** 0..1 per-frame re-freeze strength (higher = heals back faster) */
  healRate?: number;
  /** vertical framing of the cover/reveal images: 0 = top, 0.5 = center, 1 = bottom */
  coverAnchorY?: number;
  /** mirror the revealed image horizontally (e.g. make the dragon face right) */
  revealFlipX?: boolean;
  onActiveChange?: (active: boolean) => void;
};

/**
 * "Clean the ice off a mirror" reveal. The dragon sits behind; the queen is
 * painted onto a canvas on top. Moving the cursor erases the queen locally
 * (destination-out) to show the dragon, while every frame re-paints the queen
 * at low alpha so wiped areas slowly re-freeze once the cursor leaves.
 */
export function FrostReveal({
  coverSrc,
  revealSrc,
  className = "",
  radius = 0.16,
  healRate = 0.045,
  coverAnchorY = 0.5,
  revealFlipX = false,
  onActiveChange,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cbRef = useRef(onActiveChange);
  cbRef.current = onActiveChange;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const reduce = prefersReducedMotion();
    let w = 0;
    let h = 0;
    let raf = 0;
    let loaded = false;

    const img = new Image();
    img.onload = () => {
      loaded = true;
      resize();
    };
    img.src = coverSrc;

    const p = { x: 0, y: 0, px: 0, py: 0, active: false, seeded: false };

    const drawCover = (alpha: number) => {
      if (!loaded) return;
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = alpha;
      const ir = img.width / img.height;
      const cr = w / h;
      let dw: number, dh: number;
      if (cr > ir) {
        dw = w; dh = w / ir;
      } else {
        dh = h; dw = h * ir;
      }
      const dx = (w - dw) / 2;
      const dy = (h - dh) * coverAnchorY;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.globalAlpha = 1;
    };

    function resize() {
      w = cv!.clientWidth;
      h = cv!.clientHeight;
      cv!.width = Math.max(1, w * dpr);
      cv!.height = Math.max(1, h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawCover(1); // start fully frosted
    }

    const eraseStroke = (r: number) => {
      ctx.globalCompositeOperation = "destination-out";
      const dist = Math.hypot(p.x - p.px, p.y - p.py);
      const steps = Math.max(1, Math.floor(dist / (r / 3)));
      for (let i = 0; i <= steps; i++) {
        const t = steps === 0 ? 0 : i / steps;
        const ex = p.px + (p.x - p.px) * t;
        const ey = p.py + (p.y - p.py) * t;
        const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, r);
        g.addColorStop(0, "rgba(0,0,0,1)");
        g.addColorStop(0.65, "rgba(0,0,0,0.5)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ex, ey, r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      if (loaded && !reduce) {
        drawCover(healRate); // re-freeze gradually
        if (p.active) eraseStroke(Math.min(w, h) * radius);
        p.px = p.x;
        p.py = p.y;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    // Track the pointer on window so overlay layers (embers, fire, scrims)
    // stacked above the canvas don't swallow the interaction. Active state is
    // derived from whether the pointer is within the canvas bounds.
    const move = (e: MouseEvent) => {
      const r = cv!.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const inside = x >= 0 && x <= r.width && y >= 0 && y <= r.height;
      if (inside) {
        p.x = x;
        p.y = y;
        if (!p.seeded) { p.px = x; p.py = y; p.seeded = true; }
      }
      if (inside !== p.active) {
        p.active = inside;
        if (inside) { p.px = p.x; p.py = p.y; }
        cbRef.current?.(inside);
      }
    };

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("resize", resize);
    };
  }, [coverSrc, radius, healRate, coverAnchorY]);

  return (
    <div className={className}>
      <div
        className="absolute inset-0 bg-cover"
        style={{
          backgroundImage: `url(${revealSrc})`,
          backgroundPosition: `50% ${coverAnchorY * 100}%`,
          transform: revealFlipX ? "scaleX(-1)" : undefined,
        }}
      />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
