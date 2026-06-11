"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const WORDS =
  "When you play the game of thrones, you win or you die. There is no middle ground. Nine noble houses fight for control of the Seven Kingdoms while an ancient enemy stirs in the frozen North."
    .split(" ");

export function Intro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from(".word", {
        autoAlpha: 0.08,
        stagger: 0.04,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top 72%",
          end: "bottom 62%",
          scrub: true,
        },
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="mx-auto max-w-5xl px-6 py-32 sm:py-44">
      <p className="font-display text-accent mb-8 text-xs tracking-[0.4em] uppercase">
        // The Histories
      </p>
      <p className="text-balance font-display text-2xl leading-snug font-medium sm:text-4xl sm:leading-snug">
        {WORDS.map((w, i) => (
          <span key={i} className="word reveal-init inline-block">
            {w}&nbsp;
          </span>
        ))}
      </p>
    </section>
  );
}
