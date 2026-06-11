"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { ASSETS } from "@/lib/assets";
import { EmberField } from "@/components/ember-field";
import { ChapterLabel } from "@/components/ui/chapter";

type Diorama = {
  src: string;
  chapter: number;
  kicker: string;
  title: string;
  sub: string;
  glow: string;
};

const DIORAMAS: Diorama[] = [
  {
    src: ASSETS.dioramaWinterfell,
    chapter: 3,
    kicker: "The North",
    title: "Winterfell",
    sub: "The pages rise into stone and snow. Beneath the ancient keep, the old gods still watch and wait.",
    glow: "rgba(120,170,220,0.35)",
  },
  {
    src: ASSETS.dioramaKingsLanding,
    chapter: 4,
    kicker: "The Crown",
    title: "Where Crowns Are Won",
    sub: "The capital unfolds from the book in gold and fire \u2014 the city that swallows kings whole.",
    glow: "rgba(240,160,60,0.4)",
  },
];

export function RealmDioramas() {
  const root = useRef<HTMLElement>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => setReduced(prefersReducedMotion()), []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      // start each diorama lying flat in the "book", scaled down
      gsap.set(".diorama-card", {
        rotateX: 32,
        scale: 0.62,
        yPercent: 16,
        autoAlpha: 0,
        transformPerspective: 1500,
        transformOrigin: "50% 70%",
      });
      gsap.set(".diorama-card-0", { autoAlpha: 1 });
      gsap.set(".diorama-cap", { autoAlpha: 0, y: 30 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: `+=${DIORAMAS.length * 130}%`,
          scrub: true,
          pin: ".dioramas-stage",
          anticipatePin: 1,
        },
      });

      DIORAMAS.forEach((_, i) => {
        const at = i;
        // pop up: tilt toward upright + scale in
        tl.fromTo(
          `.diorama-card-${i}`,
          { rotateX: 32, scale: 0.62, yPercent: 16, autoAlpha: i === 0 ? 1 : 0 },
          { rotateX: 7, scale: 1, yPercent: 0, autoAlpha: 1, duration: 0.6 },
          at
        );
        // slow drift while settled (gives the "revolving" feel)
        tl.to(`.diorama-card-${i}`, { rotateY: 10, duration: 1 }, at + 0.1);

        if (i < DIORAMAS.length - 1) {
          tl.to(
            `.diorama-card-${i}`,
            { autoAlpha: 0, scale: 1.12, yPercent: -8, duration: 0.4 },
            at + 0.75
          );
        }

        tl.fromTo(
          `.diorama-cap-${i}`,
          { autoAlpha: 0, y: 30 },
          { autoAlpha: 1, y: 0, duration: 0.3 },
          at + 0.1
        );
        if (i < DIORAMAS.length - 1)
          tl.to(`.diorama-cap-${i}`, { autoAlpha: 0, y: -30, duration: 0.3 }, at + 0.72);
      });
    },
    { scope: root }
  );

  // Reduced-motion: simple stacked gallery.
  if (reduced) {
    return (
      <section className="relative">
        {DIORAMAS.map((d, i) => (
          <div key={i} className="relative flex min-h-[80vh] flex-col items-center justify-center gap-6 px-6 py-16">
            <Image src={d.src} alt={d.title} width={820} height={547} className="w-full max-w-3xl" />
            <div className="max-w-md text-center">
              <ChapterLabel index={d.chapter} className="justify-center" />
              <h2 className="font-display mt-3 text-4xl font-black text-glow">{d.title}</h2>
              <p className="text-muted mt-3 text-sm">{d.sub}</p>
            </div>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section ref={root} className="relative" style={{ minHeight: `${DIORAMAS.length * 130}vh` }}>
      <div className="dioramas-stage relative flex h-screen items-center justify-center overflow-hidden">
        {/* candle/forge ambience behind */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,rgba(40,28,14,0.5),rgba(3,4,6,1)_72%)]" />
        <EmberField className="absolute inset-0" />

        {/* the pop-up dioramas (one shown at a time), flex-centered so GSAP
            transforms pivot around the centre */}
        <div className="absolute inset-0" style={{ perspective: 1500 }}>
          {DIORAMAS.map((d, i) => (
            <div key={i} className="absolute inset-0 flex items-center justify-center">
              <div className={`diorama-card diorama-card-${i} will-change-transform`}>
                <div
                  className="diorama-float relative"
                  style={{ filter: `drop-shadow(0 40px 60px ${d.glow})` }}
                >
                  <Image
                    src={d.src}
                    alt={d.title}
                    width={900}
                    height={600}
                    priority={i === 0}
                    className="w-[min(82vw,950px)] select-none"
                    draggable={false}
                  />
                  {/* soft ground glow beneath the floating island */}
                  <div
                    className="pointer-events-none absolute -bottom-6 left-1/2 h-16 w-3/4 -translate-x-1/2 rounded-[100%] blur-2xl"
                    style={{ background: d.glow }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* captions */}
        <div className="pointer-events-none absolute bottom-[10vh] left-0 right-0 z-10 px-6 sm:px-10">
          <div className="relative mx-auto h-40 max-w-7xl">
            {DIORAMAS.map((d, i) => (
              <div key={i} className={`diorama-cap diorama-cap-${i} absolute left-0 top-0 flex flex-col gap-3`}>
                <ChapterLabel index={d.chapter} />
                <p className="font-display text-accent text-xs tracking-[0.4em] uppercase">{d.kicker}</p>
                <h2 className="font-display text-[clamp(2rem,6.5vw,5rem)] leading-none font-black text-glow">
                  {d.title}
                </h2>
                <p className="text-fg/80 max-w-md text-sm sm:text-base">{d.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .diorama-float { animation: dioramaBob 9s ease-in-out infinite; }
        @keyframes dioramaBob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-14px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .diorama-float { animation: none; }
        }
      `}</style>
    </section>
  );
}
