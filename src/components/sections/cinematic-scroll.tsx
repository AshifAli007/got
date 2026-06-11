"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { ASSETS } from "@/lib/assets";
import { FireOverlay } from "@/components/fire-overlay";
import { ChapterLabel } from "@/components/ui/chapter";

type Scene = { src: string; chapter: number; kicker: string; title: string; sub: string };

const SCENES: Scene[] = [
  { src: ASSETS.map, chapter: 2, kicker: "The Known World", title: "Eldria", sub: "From the Frozen Wall in the north to the Sunscorched Wastes in the south \u2014 the world the book remembers." },
  { src: ASSETS.wall, chapter: 3, kicker: "The Edge of the World", title: "The Wall", sub: "Seven hundred feet of ice, raised against the coming of the long night." },
];

export function CinematicScroll() {
  const root = useRef<HTMLElement>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => setReduced(prefersReducedMotion()), []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      gsap.set(".cine-layer", { autoAlpha: 0, scale: 1.08 });
      gsap.set(".cine-layer-0", { autoAlpha: 1 });
      gsap.set(".cine-cap", { autoAlpha: 0, y: 30 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: `+=${SCENES.length * 110}%`,
          scrub: true,
          pin: ".cine-stage",
          anticipatePin: 1,
        },
      });

      SCENES.forEach((_, i) => {
        const at = i;
        // Ken Burns push on the active layer
        tl.fromTo(`.cine-layer-${i}`, { scale: 1.08 }, { scale: 1.22, duration: 1 }, at);
        if (i > 0) {
          tl.to(`.cine-layer-${i}`, { autoAlpha: 1, duration: 0.45 }, at - 0.1);
          tl.to(`.cine-layer-${i - 1}`, { autoAlpha: 0, duration: 0.45 }, at - 0.1);
        }
        // caption in/out
        tl.fromTo(`.cine-cap-${i}`, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.3 }, at + 0.08);
        if (i < SCENES.length - 1)
          tl.to(`.cine-cap-${i}`, { autoAlpha: 0, y: -30, duration: 0.3 }, at + 0.72);
      });
    },
    { scope: root }
  );

  // Reduced-motion: simple stacked gallery, no pin/scrub.
  if (reduced) {
    return (
      <section className="relative">
        {SCENES.map((s, i) => (
          <div key={i} className="relative flex min-h-[70vh] items-end overflow-hidden">
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${s.src})` }} />
            <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-transparent" />
            <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-3 px-6 pb-16">
              <ChapterLabel index={s.chapter} />
              <p className="font-display text-accent text-xs tracking-[0.4em] uppercase">{s.kicker}</p>
              <h2 className="font-display mt-1 text-4xl font-black text-glow">{s.title}</h2>
              <p className="text-muted max-w-md text-sm">{s.sub}</p>
            </div>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section ref={root} className="relative" style={{ minHeight: `${SCENES.length * 110}vh` }}>
      <div className="cine-stage relative h-screen w-full overflow-hidden">
        {SCENES.map((s, i) => (
          <div
            key={i}
            className={`cine-layer cine-layer-${i} absolute inset-[-6%] bg-cover bg-center will-change-transform`}
            style={{ backgroundImage: `url(${s.src})` }}
          />
        ))}

        {/* readability + grade scrims */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_35%,rgba(3,4,6,0.8)_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-transparent to-bg/40" />

        <FireOverlay className="absolute inset-x-0 bottom-0 h-2/5" intensity={0.3} />

        {/* captions (stacked, one shown at a time) */}
        <div className="absolute inset-0">
          {SCENES.map((s, i) => (
            <div
              key={i}
              className={`cine-cap cine-cap-${i} absolute bottom-[12vh] left-0 w-full px-6 sm:px-10`}
            >
              <div className="mx-auto flex max-w-7xl flex-col gap-3">
                <ChapterLabel index={s.chapter} />
                <p className="font-display text-accent text-xs tracking-[0.4em] uppercase">{s.kicker}</p>
                <h2 className="font-display text-[clamp(2.2rem,7vw,5.5rem)] leading-none font-black text-glow">
                  {s.title}
                </h2>
                <p className="text-fg/80 max-w-lg text-sm sm:text-base">{s.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
