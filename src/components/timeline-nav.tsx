"use client";

import { useEffect, useRef } from "react";
import type Lenis from "lenis";

const LINKS: { label: string; target: string }[] = [
  { label: "The Chronicle", target: "world" },
  { label: "The Houses", target: "houses" },
];

export function TimelineNav() {
  const fill = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      if (fill.current) fill.current.style.transform = `scaleX(${p})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (e: React.MouseEvent, target: string) => {
    e.preventDefault();
    const el = document.getElementById(target);
    if (!el) return;
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 });
    else el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-[80] px-6 py-5">
      <div className="flex items-center justify-between">
        <span className="font-display text-xs font-bold tracking-[0.35em] text-fg uppercase sm:text-sm">
          Game of Thrones
        </span>
        <nav className="hidden gap-8 sm:flex">
          {LINKS.map((l) => (
            <a
              key={l.label}
              href={`#${l.target}`}
              onClick={(e) => go(e, l.target)}
              data-cursor
              className="font-display text-[11px] tracking-[0.25em] text-muted uppercase transition-colors hover:text-accent"
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>
      {/* gold dashed scroll-progress timeline */}
      <div className="relative mt-4 h-px w-full bg-[repeating-linear-gradient(90deg,var(--accent-dim)_0_10px,transparent_10px_20px)] opacity-40">
        <div
          ref={fill}
          className="absolute inset-0 origin-left bg-[repeating-linear-gradient(90deg,var(--accent)_0_10px,transparent_10px_20px)]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
    </header>
  );
}
