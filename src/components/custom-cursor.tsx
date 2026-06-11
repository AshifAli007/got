"use client";

import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";

export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    if (window.matchMedia("(pointer: coarse)").matches) return; // touch -> skip

    const dotEl = dot.current!;
    const ringEl = ring.current!;
    const dx = gsap.quickTo(dotEl, "x", { duration: 0.15, ease: "power3" });
    const dy = gsap.quickTo(dotEl, "y", { duration: 0.15, ease: "power3" });
    const rx = gsap.quickTo(ringEl, "x", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(ringEl, "y", { duration: 0.5, ease: "power3" });

    const move = (e: MouseEvent) => {
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
    };
    const grow = () => gsap.to(ringEl, { scale: 1.8, opacity: 0.9, duration: 0.3 });
    const shrink = () => gsap.to(ringEl, { scale: 1, opacity: 0.5, duration: 0.3 });

    window.addEventListener("mousemove", move);
    const interactive = () =>
      document.querySelectorAll("a, button, [data-cursor]");
    interactive().forEach((el) => {
      el.addEventListener("mouseenter", grow);
      el.addEventListener("mouseleave", shrink);
    });

    document.documentElement.style.cursor = "none";
    return () => {
      window.removeEventListener("mousemove", move);
      document.documentElement.style.cursor = "";
    };
  }, []);

  return (
    <>
      <div
        ref={ring}
        className="pointer-events-none fixed top-0 left-0 z-[90] hidden h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent/70 opacity-50 md:block"
        aria-hidden
      />
      <div
        ref={dot}
        className="pointer-events-none fixed top-0 left-0 z-[90] hidden h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent md:block"
        aria-hidden
      />
    </>
  );
}
