"use client";

import { useEffect, useRef, useState } from "react";

type House = {
  id: string;
  name: string;
  seat: string;
  words: string;
  region: string;
  sigil: string;
  accent: string;
  borderColor: string;
  bg: string;
  description: string;
  sigil_url: string;
};

const HOUSES: House[] = [
  {
    id: "stark",
    name: "STARK",
    seat: "Winterfell",
    words: '"Winter Is Coming"',
    region: "The North",
    sigil: "Grey Direwolf",
    accent: "#8fafc4",
    borderColor: "#4a6380",
    bg: "linear-gradient(135deg, #0d1117 0%, #1a2332 60%, #0d1117 100%)",
    description:
      "Wardens of the North, the Starks trace their blood to the First Men. Honour is their sword and the frozen wind their banner. They endure where others fall — patient as winter itself.",
    sigil_url: "/images/one.jpg",
  },
  {
    id: "lannister",
    name: "LANNISTER",
    seat: "Casterly Rock",
    words: '"Hear Me Roar"',
    region: "The Westerlands",
    sigil: "Golden Lion",
    accent: "#d4a84b",
    borderColor: "#7a6130",
    bg: "linear-gradient(135deg, #1a1200 0%, #2a1f00 60%, #1a1200 100%)",
    description:
      "The wealthiest house in Westeros. Their lion does not merely roar — it devours. Power is their birthright, gold their language, and debt a weapon they wield with surgical precision.",
    sigil_url: "/images/two.jpg",
  },
  {
    id: "targaryen",
    name: "TARGARYEN",
    seat: "Dragonstone",
    words: '"Fire and Blood"',
    region: "The Crownlands",
    sigil: "Three-Headed Dragon",
    accent: "#c0392b",
    borderColor: "#7a1a1a",
    bg: "linear-gradient(135deg, #1a0000 0%, #2d0a0a 60%, #1a0000 100%)",
    description:
      "Blood of Old Valyria. They did not conquer Westeros — they burned it into submission. Dragon riders, dynasty builders, and the last of a world consumed by fire.",
    sigil_url: "/images/three.png",
  },
  {
    id: "baratheon",
    name: "BARATHEON",
    seat: "Storm's End",
    words: '"Ours Is The Fury"',
    region: "The Stormlands",
    sigil: "Crowned Black Stag",
    accent: "#c9a84c",
    borderColor: "#5a5020",
    bg: "linear-gradient(135deg, #0a0a00 0%, #1f1c00 60%, #0a0a00 100%)",
    description:
      "Born of storms, tempered by battle. The Baratheons seized the Iron Throne not through cunning but through iron will and a war hammer. Fury is not their weakness — it is their crown.",
    sigil_url: "/images/four.webp",
  },
  {
    id: "greyjoy",
    name: "GREYJOY",
    seat: "Pyke",
    words: '"We Do Not Sow"',
    region: "The Iron Islands",
    sigil: "Golden Kraken",
    accent: "#b8a040",
    borderColor: "#3a4a5a",
    bg: "linear-gradient(135deg, #050810 0%, #0a1020 60%, #050810 100%)",
    description:
      "Reavers of the sea. Iron men who bow to no king but the Drowned God. What they cannot make, they take. What they cannot take, they burn. The sea is their kingdom — all else is plunder.",
    sigil_url: "/images/five.jpg",
  },
  {
    id: "tyrell",
    name: "TYRELL",
    seat: "Highgarden",
    words: '"Growing Strong"',
    region: "The Reach",
    sigil: "Golden Rose",
    accent: "#5a9e48",
    borderColor: "#2a4a20",
    bg: "linear-gradient(135deg, #030a00 0%, #0a1800 60%, #030a00 100%)",
    description:
      "The richest lords of the Reach, whose roses feed the realm. Behind beauty and abundance lies a house of ruthless ambition — growing strong in gardens, and stronger still in schemes.",
    sigil_url: "/images/six.jpg",
  },
];

function HouseCard({ house, index }: { house: House; index: number }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sigilRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          window.setTimeout(() => el.classList.add("visible"), index * 120);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [index]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 14;
    if (sigilRef.current) {
      sigilRef.current.style.transform = `rotateY(${x}deg) rotateX(${-y}deg) scale(1.06)`;
    }
  };

  const handleMouseLeave = () => {
    if (sigilRef.current) sigilRef.current.style.transform = "";
    setHovered(false);
  };

  return (
    <div
      ref={cardRef}
      className={`house-card house-card--${house.id}`}
      style={
        {
          "--accent": house.accent,
          "--border": house.borderColor,
          background: house.bg,
        } as React.CSSProperties
      }
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
    >
      <span className="corner corner-tl" />
      <span className="corner corner-tr" />
      <span className="corner corner-bl" />
      <span className="corner corner-br" />

      <div className="card-glow" />

      <div ref={sigilRef} className="house-sigil-wrap">
        {!imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="house-sigil-img"
            src={house.sigil_url}
            alt={`House ${house.name} sigil`}
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="house-sigil-fallback">{house.sigil[0]}</div>
        )}
        <div className="sigil-ring" />
      </div>

      <div className={`house-content ${hovered ? "content-hidden" : ""}`}>
        <p className="house-region">{house.region}</p>
        <div className="house-divider">
          <span className="divider-line" />
          <span className="divider-diamond" />
          <span className="divider-line" />
        </div>
        <h3 className="house-name">
          HOUSE
          <br />
          {house.name}
        </h3>
        <p className="house-seat">{house.seat}</p>
        <p className="house-sigil-label">{house.sigil}</p>
      </div>

      <div className={`house-hover-content ${hovered ? "hover-visible" : ""}`}>
        <p className="hover-words">{house.words}</p>
        <div className="house-divider hover-divider">
          <span className="divider-line" />
          <span className="divider-diamond" />
          <span className="divider-line" />
        </div>
        <h3 className="hover-name">HOUSE {house.name}</h3>
        <p className="hover-desc">{house.description}</p>
      </div>

      <div className="card-accent-bar" />
    </div>
  );
}

export function Houses() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const els = [headingRef.current, subRef.current].filter(
      Boolean
    ) as HTMLElement[];
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          els.forEach((el, i) =>
            window.setTimeout(() => el.classList.add("visible"), i * 150)
          );
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    if (sectionRef.current) obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section id="houses" ref={sectionRef} className="section1">
      <div className="section1-bg-texture" />
      <div className="section1-bg-vignette" />

      <header className="section1-header">
        <p ref={subRef} className="section1-eyebrow fade-up">
          THE GREAT HOUSES OF WESTEROS
        </p>
        <div className="header-ornament">
          <span className="ornament-line" />
          <span className="ornament-rune">✦</span>
          <span className="ornament-line" />
        </div>
        <h2 ref={headingRef} className="section1-title fade-up">
          The Noble
          <br />
          <em>Houses</em>
        </h2>
        <p className="section1-subtitle fade-up">
          Seven kingdoms. Six great houses. One Iron Throne.
        </p>
      </header>

      <div className="houses-grid">
        {HOUSES.map((house, i) => (
          <HouseCard key={house.id} house={house} index={i} />
        ))}
      </div>

      <div className="section1-footer-ornament">
        <span className="footer-line" />
        <span className="footer-sigil">⚔</span>
        <span className="footer-line" />
      </div>

      <style>{`
        .section1 {
          position: relative;
          width: 100%;
          min-height: 100vh;
          background: #050403;
          padding: 100px 60px 120px;
          overflow: hidden;
        }
        .section1-bg-texture {
          position: absolute; inset: 0; z-index: 0; opacity: 0.045;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 300 300' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          background-size: 220px; pointer-events: none;
        }
        .section1-bg-vignette {
          position: absolute; inset: 0; z-index: 0;
          background: radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, rgba(0,0,0,0.65) 100%);
          pointer-events: none;
        }
        .section1-header { position: relative; z-index: 2; text-align: center; margin-bottom: 72px; }
        .section1-eyebrow {
          font-family: var(--font-cinzel), serif; font-size: 10px; letter-spacing: 0.5em;
          color: #c9a84c; text-transform: uppercase; margin-bottom: 18px;
        }
        .header-ornament { display: flex; align-items: center; justify-content: center; gap: 16px; margin-bottom: 24px; }
        .ornament-line { display: block; width: 80px; height: 1px; background: linear-gradient(to right, transparent, rgba(201,168,76,0.5)); }
        .ornament-line:last-child { background: linear-gradient(to left, transparent, rgba(201,168,76,0.5)); }
        .ornament-rune { font-size: 14px; color: #c9a84c; filter: drop-shadow(0 0 8px rgba(201,168,76,0.7)); }
        .section1-title {
          font-family: var(--font-cinzel-decorative), serif; font-size: clamp(38px, 6vw, 80px);
          font-weight: 700; line-height: 1.05; color: #f5e6c8;
          text-shadow: 0 0 60px rgba(201,168,76,0.12), 0 4px 30px rgba(0,0,0,0.9);
          margin-bottom: 16px; letter-spacing: 0.02em;
        }
        .section1-title em { font-style: italic; color: #c9a84c; font-family: var(--font-fell), serif; }
        .section1-subtitle {
          font-family: var(--font-fell), serif; font-size: clamp(14px, 1.6vw, 18px); font-style: italic;
          color: #8a8070; letter-spacing: 0.06em; margin-top: 4px;
        }
        .fade-up { opacity: 0; transform: translateY(30px); transition: opacity 0.9s cubic-bezier(0.22,1,0.36,1), transform 0.9s cubic-bezier(0.22,1,0.36,1); }
        .fade-up.visible { opacity: 1; transform: translateY(0); }
        .houses-grid { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(3, 1fr); gap: 28px; max-width: 1200px; margin: 0 auto; }
        .house-card {
          position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-end;
          min-height: 400px; padding: 32px 28px 36px; border: 1px solid var(--border, #3a3020); cursor: default; overflow: hidden;
          opacity: 0; transform: translateY(48px) scale(0.97);
          transition: opacity 0.8s cubic-bezier(0.22,1,0.36,1), transform 0.8s cubic-bezier(0.22,1,0.36,1), border-color 0.4s ease, box-shadow 0.4s ease;
        }
        .house-card.visible { opacity: 1; transform: translateY(0) scale(1); }
        .house-card:hover {
          border-color: var(--accent, #c9a84c);
          box-shadow: 0 0 0 1px var(--accent, #c9a84c) inset, 0 0 40px rgba(0,0,0,0.8), 0 0 60px color-mix(in srgb, var(--accent, #c9a84c) 12%, transparent);
          z-index: 3;
        }
        .corner { position: absolute; width: 18px; height: 18px; pointer-events: none; z-index: 4; opacity: 0.4; transition: opacity 0.3s; }
        .house-card:hover .corner { opacity: 0.9; }
        .corner::before, .corner::after { content: ''; position: absolute; background: var(--accent, #c9a84c); }
        .corner::before { width: 100%; height: 1px; top: 0; left: 0; }
        .corner::after { width: 1px; height: 100%; top: 0; left: 0; }
        .corner-tl { top: 10px; left: 10px; }
        .corner-tr { top: 10px; right: 10px; transform: scaleX(-1); }
        .corner-bl { bottom: 10px; left: 10px; transform: scaleY(-1); }
        .corner-br { bottom: 10px; right: 10px; transform: scale(-1); }
        .card-glow {
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 70% 50% at 50% 30%, color-mix(in srgb, var(--accent) 8%, transparent), transparent);
          opacity: 0; transition: opacity 0.5s ease; pointer-events: none; z-index: 1;
        }
        .house-card:hover .card-glow { opacity: 1; }
        .house-sigil-wrap {
          position: absolute; top: 28px; left: 50%; transform: translateX(-50%);
          width: 116px; height: 116px; display: flex; align-items: center; justify-content: center;
          transition: transform 0.3s cubic-bezier(0.34,1.56,0.64,1); z-index: 3; transform-style: preserve-3d;
        }
        .house-sigil-img {
          width: 100px; height: 100px; object-fit: cover; border-radius: 50%;
          border: 2px solid color-mix(in srgb, var(--accent) 35%, transparent);
          box-shadow: 0 4px 20px rgba(0,0,0,0.7), 0 0 0 4px rgba(0,0,0,0.4), 0 0 30px color-mix(in srgb, var(--accent) 20%, transparent);
          transition: box-shadow 0.4s ease, border-color 0.4s ease;
        }
        .house-card:hover .house-sigil-img {
          border-color: color-mix(in srgb, var(--accent) 70%, transparent);
          box-shadow: 0 4px 24px rgba(0,0,0,0.9), 0 0 0 4px rgba(0,0,0,0.5), 0 0 50px color-mix(in srgb, var(--accent) 45%, transparent);
        }
        .house-sigil-fallback { font-family: var(--font-cinzel-decorative), serif; font-size: 48px; color: var(--accent, #c9a84c); text-shadow: 0 0 30px var(--accent, #c9a84c); }
        .sigil-ring { position: absolute; inset: -4px; border-radius: 50%; border: 1px solid color-mix(in srgb, var(--accent) 20%, transparent); transition: border-color 0.4s; }
        .house-card:hover .sigil-ring { border-color: color-mix(in srgb, var(--accent) 50%, transparent); box-shadow: 0 0 16px color-mix(in srgb, var(--accent) 20%, transparent); }
        .house-content { position: relative; z-index: 3; text-align: center; width: 100%; transition: opacity 0.35s ease, transform 0.35s ease; margin-top: 130px; }
        .house-content.content-hidden { opacity: 0; transform: translateY(10px); pointer-events: none; }
        .house-region { font-family: var(--font-cinzel), serif; font-size: 8px; letter-spacing: 0.5em; color: var(--accent, #c9a84c); text-transform: uppercase; margin-bottom: 12px; opacity: 0.75; }
        .house-divider { display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 14px; }
        .divider-line { display: block; width: 40px; height: 1px; background: linear-gradient(to right, transparent, color-mix(in srgb, var(--accent) 50%, transparent)); }
        .divider-line:last-child { background: linear-gradient(to left, transparent, color-mix(in srgb, var(--accent) 50%, transparent)); }
        .divider-diamond { display: block; width: 5px; height: 5px; background: var(--accent, #c9a84c); transform: rotate(45deg); }
        .house-name { font-family: var(--font-cinzel-decorative), serif; font-size: clamp(16px, 2vw, 22px); font-weight: 700; color: #f5e6c8; line-height: 1.2; letter-spacing: 0.05em; margin-bottom: 10px; text-shadow: 0 2px 20px rgba(0,0,0,0.8); }
        .house-seat { font-family: var(--font-cinzel), serif; font-size: 9px; letter-spacing: 0.3em; color: #6a6050; text-transform: uppercase; margin-bottom: 6px; }
        .house-sigil-label { font-family: var(--font-fell), serif; font-size: 12px; font-style: italic; color: #5a5040; }
        .house-hover-content {
          position: absolute; inset: 0; z-index: 5; display: flex; flex-direction: column; align-items: center; justify-content: center;
          padding: 36px 28px; text-align: center; opacity: 0; transform: translateY(16px);
          transition: opacity 0.45s cubic-bezier(0.22,1,0.36,1), transform 0.45s cubic-bezier(0.22,1,0.36,1);
          pointer-events: none; background: rgba(0,0,0,0.45); backdrop-filter: blur(2px);
        }
        .house-hover-content.hover-visible { opacity: 1; transform: translateY(0); pointer-events: auto; }
        .hover-words {
          font-family: var(--font-cinzel-decorative), serif; font-size: clamp(15px, 2vw, 22px); font-weight: 700;
          color: var(--accent, #c9a84c); text-shadow: 0 0 24px color-mix(in srgb, var(--accent) 60%, transparent);
          margin-bottom: 16px; letter-spacing: 0.05em; animation: words-glow 2s ease-in-out infinite alternate;
        }
        @keyframes words-glow {
          from { text-shadow: 0 0 16px color-mix(in srgb, var(--accent) 40%, transparent); }
          to { text-shadow: 0 0 36px color-mix(in srgb, var(--accent) 80%, transparent), 0 0 60px color-mix(in srgb, var(--accent) 30%, transparent); }
        }
        .hover-divider { margin-bottom: 16px; }
        .hover-name { font-family: var(--font-cinzel), serif; font-size: 9px; font-weight: 600; letter-spacing: 0.45em; color: #6a6050; text-transform: uppercase; margin-bottom: 16px; }
        .hover-desc { font-family: var(--font-fell), serif; font-size: clamp(12px, 1.2vw, 14px); font-style: italic; color: #a89880; line-height: 1.8; max-width: 260px; }
        .card-accent-bar { position: absolute; bottom: 0; left: 0; right: 0; height: 2px; background: var(--accent, #c9a84c); transform: scaleX(0); transform-origin: left; transition: transform 0.5s cubic-bezier(0.22,1,0.36,1); }
        .house-card:hover .card-accent-bar { transform: scaleX(1); }
        .section1-footer-ornament { position: relative; z-index: 2; display: flex; align-items: center; justify-content: center; gap: 24px; margin-top: 80px; }
        .footer-line { display: block; width: 120px; height: 1px; background: linear-gradient(to right, transparent, rgba(201,168,76,0.3)); }
        .footer-line:last-child { background: linear-gradient(to left, transparent, rgba(201,168,76,0.3)); }
        .footer-sigil { font-size: 20px; color: rgba(201,168,76,0.4); }
        @media (max-width: 1024px) {
          .houses-grid { grid-template-columns: repeat(2, 1fr); gap: 22px; }
          .section1 { padding: 80px 40px 100px; }
        }
        @media (max-width: 640px) {
          .houses-grid { grid-template-columns: 1fr; gap: 20px; }
          .section1 { padding: 60px 20px 80px; }
          .house-card { min-height: 340px; }
        }
      `}</style>
    </section>
  );
}
