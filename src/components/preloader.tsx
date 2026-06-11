"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { PRELOAD } from "@/lib/assets";
import { Sigil } from "@/components/sigil";

function preloadImage(src: string) {
  return new Promise<void>((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    let done = 0;
    const start = performance.now();
    const minMs = prefersReducedMotion() ? 200 : 1500;

    const finish = () => {
      const wait = Math.max(0, minMs - (performance.now() - start));
      window.setTimeout(() => {
        (window as Window & { __gotLoaded?: boolean }).__gotLoaded = true;
        window.dispatchEvent(new Event("got:loaded"));
        const el = root.current;
        if (!el || prefersReducedMotion()) return setGone(true);
        gsap.to(el, {
          yPercent: -100,
          duration: 1,
          ease: "power4.inOut",
          onComplete: () => setGone(true),
        });
      }, wait);
    };

    Promise.all(
      PRELOAD.map((src) =>
        preloadImage(src).then(() => {
          done += 1;
          setPct(Math.round((done / PRELOAD.length) * 100));
        })
      )
    ).then(finish);
  }, []);

  if (gone) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bg"
    >
      <div className="w-24 animate-pulse">
        <Sigil className="h-full w-full" />
      </div>
      <p className="font-display mt-8 text-xs tracking-[0.5em] text-accent uppercase">
        Opening the Chronicles
      </p>
      <div className="mt-5 h-px w-56 overflow-hidden bg-accent/15">
        <div
          className="h-full bg-accent transition-[width] duration-300 ease-out"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="font-display mt-3 text-[10px] tracking-[0.3em] text-muted">
        {pct}%
      </p>
    </div>
  );
}
