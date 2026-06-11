"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export function Marquee({ items }: { items: string[] }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.to(".mq-track", {
        xPercent: -50,
        repeat: -1,
        ease: "none",
        duration: 22,
      });
    },
    { scope: root }
  );

  const row = [...items, ...items];
  return (
    <div ref={root} className="border-y border-accent/15 py-6 overflow-hidden">
      <div className="mq-track flex w-max gap-10 whitespace-nowrap will-change-transform">
        {row.map((it, i) => (
          <span
            key={i}
            className="font-display text-2xl font-black tracking-wide text-muted/60 sm:text-4xl"
          >
            {it}
            <span className="text-accent"> // </span>
          </span>
        ))}
      </div>
    </div>
  );
}
