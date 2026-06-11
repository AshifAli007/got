"use client";

const fmt = (n: number) => String(n).padStart(2, "0");

/** "01 / 06" chapter counter used across every scene. */
export function ChapterLabel({
  index,
  total = 6,
  className = "",
}: {
  index: number;
  total?: number;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="font-display text-accent text-xs font-bold tracking-[0.4em]">
        {fmt(index)}
      </span>
      <span className="h-px w-12 bg-accent/40" />
      <span className="font-display text-muted text-xs tracking-[0.4em]">
        {fmt(total)}
      </span>
    </div>
  );
}

/** Two gold ghost buttons; the primary fills on hover. */
export function GhostButtons({
  primary = "Begin the Journey",
  secondary = "Explore the Realm",
  className = "",
}: {
  primary?: string;
  secondary?: string;
  className?: string;
}) {
  return (
    <div className={`pointer-events-auto flex flex-wrap items-center gap-4 ${className}`}>
      <button
        data-cursor
        className="group relative overflow-hidden border border-accent/70 px-7 py-3"
      >
        <span className="absolute inset-0 origin-left scale-x-0 bg-accent transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100" />
        <span className="font-display relative z-10 text-[11px] font-bold tracking-[0.3em] text-accent uppercase transition-colors duration-300 group-hover:text-bg">
          {primary}
        </span>
      </button>
      <button
        data-cursor
        className="font-display border border-fg/20 px-7 py-3 text-[11px] tracking-[0.3em] text-fg/80 uppercase transition-colors duration-300 hover:border-fg/50 hover:text-fg"
      >
        {secondary}
      </button>
    </div>
  );
}
