"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { tokens } from "@/lib/tokens";
import { Sigil } from "@/components/sigil";

export function FooterCta() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from(".cta-sigil", {
        scale: 0.5,
        autoAlpha: 0,
        rotate: -90,
        duration: 1,
        ease: tokens.gsapEase.expoOut,
        scrollTrigger: { trigger: root.current, start: "top 80%" },
      });
      gsap.from(".cta-text", {
        autoAlpha: 0,
        y: 40,
        duration: 0.8,
        ease: tokens.gsapEase.expoOut,
        scrollTrigger: { trigger: root.current, start: "top 75%" },
      });
    },
    { scope: root }
  );

  return (
    <footer
      ref={root}
      className="tech-grid relative flex min-h-[80vh] flex-col items-center justify-center gap-8 overflow-hidden px-6 py-24 text-center"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--bg)_85%)]" />
      <div className="cta-sigil w-28">
        <Sigil color={tokens.color.accent} className="h-full w-full" />
      </div>
      <h2 className="cta-text font-heading text-[clamp(2.2rem,9vw,7rem)] leading-none font-black text-glow">
        YOU WIN
        <br />
        <span className="text-accent">OR YOU DIE</span>
      </h2>
      <p className="cta-text text-[11px] tracking-[0.3em] text-muted/60 uppercase">
        Fan project &middot; Game of Thrones &copy; HBO
      </p>
    </footer>
  );
}
