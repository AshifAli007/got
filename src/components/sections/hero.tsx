"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { tokens } from "@/lib/tokens";
import { ASSETS } from "@/lib/assets";
import { EmberField } from "@/components/ember-field";
import { FrostReveal } from "@/components/frost-reveal";
import { ChapterLabel } from "@/components/ui/chapter";

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [awake, setAwake] = useState(false);

  useGSAP(
    () => {
      const play = () => {
        const tl = gsap.timeline({ defaults: { ease: tokens.gsapEase.expoOut } });
        tl.from(".hero-img", { scale: 1.18, autoAlpha: 0, duration: 1.8 })
          .from(".hero-kicker", { autoAlpha: 0, y: 16, duration: 1 }, "-=1.1")
          .from(".hero-line span", { yPercent: 120, autoAlpha: 0, stagger: 0.12, duration: 1.1 }, "-=0.8")
          .from(".hero-sub", { autoAlpha: 0, y: 20, duration: 0.8 }, "-=0.6")
          .from(".hero-cue", { autoAlpha: 0, duration: 0.6 }, "-=0.3");
      };

      // Wait for the preloader to lift before the entrance plays.
      if ((window as Window & { __gotLoaded?: boolean }).__gotLoaded) play();
      else window.addEventListener("got:loaded", play, { once: true });

      if (!prefersReducedMotion()) {
        // scroll parallax out
        gsap.to(".hero-stage", {
          yPercent: 18, scale: 1.08, autoAlpha: 0.2,
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
        gsap.to(".hero-copy", {
          yPercent: 60, autoAlpha: 0,
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      }
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      data-cursor
      className="relative flex min-h-screen items-end overflow-hidden"
    >
      <div className="hero-stage absolute inset-0">
        {/* Frost reveal: queen is the "ice", dragon is revealed under the cursor */}
        <FrostReveal
          coverSrc={ASSETS.heroQueen}
          revealSrc={ASSETS.dragon}
          className="hero-img absolute inset-0"
          healRate={0.004}
          coverAnchorY={0.12}
          revealFlipX
          onActiveChange={setAwake}
        />
        {/* grading + readability scrims (above images, must not eat pointer) */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_55%_32%,transparent_40%,rgba(3,4,6,0.7)_100%)]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg via-bg/15 to-transparent" />
      </div>

      <EmberField className="absolute inset-0" />

      <div className="hero-copy pointer-events-none relative z-10 mx-auto w-full max-w-7xl px-6 pb-[14vh] sm:px-10">
        <div className="hero-kicker flex items-center gap-5">
          <ChapterLabel index={1} />
          <span className="font-display text-xs tracking-[0.6em] text-accent uppercase">
            A Song of Ice and Fire
          </span>
        </div>
        <h1 className="font-heading mt-5 text-[clamp(2.2rem,7vw,5.5rem)] leading-[0.9] font-black tracking-tight">
          <span className="hero-line block overflow-hidden">
            <span className="text-glow block">WINTER IS</span>
          </span>
          <span className="hero-line block overflow-hidden">
            <span className="block text-accent text-glow">COMING</span>
          </span>
        </h1>
        <p className="hero-sub text-muted mt-6 max-w-md text-base">
          {awake
            ? "Fire stirs beneath the frost \u2014 wipe the ice to wake the dragon."
            : "The realm lies frozen. Brush your hand across the queen to melt the frost."}
        </p>
      </div>

      <div className="hero-cue absolute bottom-8 left-1/2 -translate-x-1/2 text-center">
        <div className="mx-auto h-10 w-6 rounded-full border border-accent/40">
          <div className="mx-auto mt-1.5 h-2 w-1 animate-bounce rounded-full bg-accent" />
        </div>
        <span className="font-display mt-2 block text-[10px] tracking-[0.3em] text-muted uppercase">
          Descend
        </span>
      </div>
    </section>
  );
}
