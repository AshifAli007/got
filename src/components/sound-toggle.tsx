"use client";

import { useEffect, useState } from "react";
import { ambient } from "@/lib/audio";

/**
 * Manual control for the background score. The track also auto-starts when the
 * book opens and stops at the end of the cinematic (see CinematicVideo); this
 * button shares the same audio via the `ambient` controller and reflects its
 * live playing state.
 */
export function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => ambient.subscribe(setOn), []);

  return (
    <button
      onClick={() => ambient.toggle()}
      data-cursor
      aria-pressed={on}
      className="fixed bottom-6 right-6 z-[80] flex items-center gap-2 rounded-full border border-accent/30 bg-bg/60 px-4 py-2 backdrop-blur transition-colors hover:border-accent"
    >
      <span className="flex h-3 items-end gap-[2px]">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`w-[2px] bg-accent ${on ? "animate-pulse" : ""}`}
            style={{ height: on ? `${6 + i * 3}px` : "3px" }}
          />
        ))}
      </span>
      <span className="font-display text-[10px] tracking-[0.3em] text-fg uppercase">
        {on ? "Sound On" : "Sound"}
      </span>
    </button>
  );
}
