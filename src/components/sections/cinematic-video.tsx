"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { ChapterLabel, GhostButtons } from "@/components/ui/chapter";
import { ambient } from "@/lib/audio";

/**
 * Scroll-scrubbed cinematic. A single pre-rendered video is pinned and its
 * `currentTime` is driven by scroll progress (the technique pro motion sites
 * use instead of real-time WebGL). The book hands off here: we start the scrub
 * at ~5.4s, exactly where the video's book is open on the map.
 */

// Scrub the whole clip — it opens on the sealed book and ends on the throne.
const START = 0;
const FALLBACK_DURATION = 37.13;

type Chapter = {
  index: number;
  kicker: string;
  title: React.ReactNode;
  sub: string;
  /** progress window [fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd] */
  win: [number, number, number, number];
};

const CHAPTERS: Chapter[] = [
  {
    index: 1,
    kicker: "The Ancient Chronicles",
    title: (
      <>
        Break the <span className="text-accent">Seal</span>
      </>
    ),
    sub: "A tome bound in dragonleather, sealed for a thousand years. Scroll to break the seal and turn the pages.",
    win: [0.0, 0.03, 0.1, 0.14],
  },
  {
    index: 2,
    kicker: "The Known World",
    title: (
      <>
        Into the <span className="text-accent">Realm</span>
      </>
    ),
    sub: "The map breathes to life — mountains, rivers and the cold edge of the world rising from the page.",
    win: [0.16, 0.19, 0.27, 0.31],
  },
  {
    index: 3,
    kicker: "The Edge of the World",
    title: (
      <>
        The <span className="text-accent">Wall</span>
      </>
    ),
    sub: "Seven hundred feet of ice rises from the page — the border between the realms of men and what lies beyond.",
    win: [0.33, 0.37, 0.45, 0.49],
  },
  {
    index: 4,
    kicker: "The North Remembers",
    title: "Winterfell",
    sub: "The ancient seat of House Stark unfolds from the parchment, walls and weirwood and all.",
    win: [0.5, 0.53, 0.59, 0.62],
  },
  {
    index: 5,
    kicker: "Fire and Gold",
    title: (
      <>
        King&apos;s <span className="text-accent">Landing</span>
      </>
    ),
    sub: "The land turns green and golden, and the capital of the realm rises beneath the Red Keep.",
    win: [0.63, 0.66, 0.72, 0.75],
  },
  {
    index: 6,
    kicker: "A Thousand Blades",
    title: (
      <>
        The Swords <span className="text-accent">Gather</span>
      </>
    ),
    sub: "The blades of the fallen tear free of the earth and swarm, melted by dragonfire into a single shape.",
    win: [0.76, 0.79, 0.88, 0.91],
  },
  {
    index: 6,
    kicker: "Forged in Conquest",
    title: (
      <>
        The Iron <span className="text-accent">Throne</span>
      </>
    ),
    sub: "One seat for the one who would rule them all. The realm holds its breath.",
    win: [0.92, 0.95, 1.2, 1.4],
  },
];

/** trapezoid alpha + rise/fall offset for a chapter window at progress p */
function caption(p: number, [a, b, c, d]: Chapter["win"]) {
  if (p < a || p > d) return { alpha: 0, y: p < a ? 28 : -28 };
  if (p < b) {
    const t = (p - a) / (b - a);
    return { alpha: t, y: (1 - t) * 28 };
  }
  if (p > c) {
    const t = (p - c) / (d - c);
    return { alpha: 1 - t, y: -t * 28 };
  }
  return { alpha: 1, y: 0 };
}

export function CinematicVideo() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const caps = useRef<(HTMLDivElement | null)[]>([]);
  const ticks = useRef<(HTMLSpanElement | null)[]>([]);
  const scoreOn = useRef(false);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      const v = video.current;
      if (!v) return;

      let end = FALLBACK_DURATION;
      const onMeta = () => {
        end = v.duration || FALLBACK_DURATION;
      };
      v.addEventListener("loadedmetadata", onMeta);
      if (v.readyState >= 1) onMeta();

      // Prime decoding so seeks paint immediately (muted autoplay is allowed).
      v.play().then(() => v.pause()).catch(() => {});

      const apply = (p: number) => {
        // drive the video
        const t = START + p * (end - START);
        if (Number.isFinite(t) && !v.seeking) v.currentTime = t;

        // crossfade captions
        CHAPTERS.forEach((c, i) => {
          const el = caps.current[i];
          if (!el) return;
          const { alpha, y } = caption(p, c.win);
          el.style.opacity = String(alpha);
          el.style.transform = `translate3d(0, ${y}px, 0)`;
        });

        // light up the active chapter tick
        const active = CHAPTERS.reduce(
          (acc, c, i) => (p >= c.win[0] ? i : acc),
          0
        );
        ticks.current.forEach((tk, i) => {
          if (tk) tk.style.transform = `scaleX(${i <= active ? 1 : 0.001})`;
        });

        // background score: start as the book begins to open, stop at the throne
        const wantScore = p > 0.004 && p < 0.985;
        if (wantScore !== scoreOn.current) {
          scoreOn.current = wantScore;
          if (wantScore) ambient.start();
          else ambient.stop();
        }
      };

      apply(0);

      gsap.to(
        {},
        {
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=560%",
            scrub: 1,
            pin: ".cine-stage",
            onUpdate: (self) => apply(self.progress),
          },
        }
      );

      return () => v.removeEventListener("loadedmetadata", onMeta);
    },
    { scope: root }
  );

  return (
    <section
      id="world"
      ref={root}
      className="cine-root relative"
      style={{ minHeight: "660vh" }}
    >
      <div className="cine-stage relative flex h-screen items-center justify-center overflow-hidden bg-black">
        {/* the pre-rendered cinematic, scrubbed by scroll */}
        <video
          ref={video}
          className="cine-video absolute inset-0 h-full w-full object-cover"
          src="/video/cinematic-scrub.mp4"
          poster="/assets/got-cine-poster.webp"
          muted
          playsInline
          preload="auto"
          disableRemotePlayback
        />

        {/* reduced-motion / no-JS fallback */}
        <div className="cine-fallback absolute inset-0 hidden">
          <Image
            src="/assets/got-cine-throne.webp"
            alt="The Iron Throne, forged from a thousand surrendered swords"
            fill
            className="object-cover"
          />
        </div>

        {/* filmic letterbox + vignette for legibility */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_45%,rgba(0,0,0,0.55)_100%)]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

        {/* crossfading chapter captions */}
        <div className="pointer-events-none absolute bottom-[12vh] left-0 right-0 z-10 px-6 sm:px-10">
          <div className="relative mx-auto h-52 max-w-7xl">
            {CHAPTERS.map((c, i) => (
              <div
                key={i}
                ref={(el) => {
                  caps.current[i] = el;
                }}
                className="absolute left-0 top-0 flex flex-col gap-3 will-change-transform"
                style={{ opacity: 0 }}
              >
                <ChapterLabel index={c.index} />
                <p className="font-display text-accent text-xs tracking-[0.4em] uppercase">
                  {c.kicker}
                </p>
                <h2 className="font-heading text-[clamp(2rem,6.5vw,5rem)] leading-[0.9] font-black text-glow">
                  {c.title}
                </h2>
                <p className="text-fg/80 max-w-md text-sm sm:text-base">{c.sub}</p>
                {i === CHAPTERS.length - 1 && (
                  <GhostButtons
                    className="mt-3"
                    primary="Claim the Throne"
                    secondary="The Noble Houses"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* chapter scrubber */}
        <div className="pointer-events-none absolute bottom-[6vh] left-0 right-0 z-10 px-6 sm:px-10">
          <div className="mx-auto flex max-w-7xl gap-2">
            {CHAPTERS.map((_, i) => (
              <span
                key={i}
                className="relative h-px flex-1 overflow-hidden bg-fg/15"
              >
                <span
                  ref={(el) => {
                    ticks.current[i] = el;
                  }}
                  className="absolute inset-0 origin-left bg-accent"
                  style={{ transform: "scaleX(0.001)" }}
                />
              </span>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @media (prefers-reduced-motion: reduce) {
          .cine-root { min-height: auto !important; }
          .cine-stage { position: static; height: 86vh; }
          .cine-video { display: none; }
          .cine-fallback { display: block !important; }
        }
      `}</style>
    </section>
  );
}
