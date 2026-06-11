/**
 * Shared ambient-score controller. A single <audio> element is owned here so
 * both the scroll-driven cinematic (auto start when the book opens / stop at the
 * throne) and the manual Sound toggle drive the same track without fighting.
 *
 * Autoplay policy blocks an *unmuted* play() until the user performs a gesture —
 * and scrolling with a wheel/trackpad does NOT count as a gesture. So we start a
 * MUTED loop immediately on load (muted autoplay is always allowed) and simply
 * unmute + fade in the instant the book opens. No click required.
 */

type Listener = (playing: boolean) => void;

const TARGET_VOL = 0.55;

let audio: HTMLAudioElement | null = null;
let fadeRaf = 0;
let playing = false; // audible (unmuted + fading/at volume)
let userDisabled = false;
const listeners = new Set<Listener>();

const setPlaying = (v: boolean) => {
  playing = v;
  listeners.forEach((l) => l(v));
};

const ensure = (): HTMLAudioElement | null => {
  if (typeof window === "undefined") return null;
  if (audio) return audio;

  const a = new Audio("/audio/ambient.mp3");
  a.loop = true;
  a.preload = "auto";
  a.muted = true;
  a.volume = 0;
  a.hidden = true;
  document.body.appendChild(a);
  audio = a;

  // Muted autoplay is allowed without a gesture — keep a silent loop running so
  // we can unmute the instant the book opens.
  a.play().catch(() => {});

  // If even muted autoplay was blocked, kick it off on the first interaction.
  // play() on muted media is allowed in any of these handlers (incl. wheel).
  const kick = () => {
    if (a.paused) a.play().catch(() => {});
    ["pointerdown", "keydown", "touchstart", "wheel"].forEach((e) =>
      window.removeEventListener(e, kick)
    );
  };
  ["pointerdown", "keydown", "touchstart", "wheel"].forEach((e) =>
    window.addEventListener(e, kick, { once: true, passive: true })
  );

  return a;
};

const fadeTo = (target: number, ms: number) => {
  const a = audio;
  if (!a) return;
  if (fadeRaf) cancelAnimationFrame(fadeRaf);
  const from = a.volume;
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    a.volume = from + (target - from) * t;
    if (t < 1) {
      fadeRaf = requestAnimationFrame(step);
    } else if (target === 0) {
      // Re-mute but keep the loop alive so the next start is gesture-free.
      a.muted = true;
    }
  };
  fadeRaf = requestAnimationFrame(step);
};

export const ambient = {
  subscribe(fn: Listener) {
    ensure();
    listeners.add(fn);
    fn(playing);
    return () => {
      listeners.delete(fn);
    };
  },

  /** Auto/scroll start (book opens). Respects a manual "off". */
  async start(vol = TARGET_VOL) {
    const a = ensure();
    if (!a || userDisabled) return;
    a.muted = false;
    // Begin the theme from the top so it "starts with the book" rather than
    // joining the muted loop wherever it happens to be.
    try {
      a.currentTime = 0;
    } catch {
      /* ignore seek errors before metadata */
    }
    if (a.paused) {
      // muted loop never got going — try once (works if a gesture has happened)
      try {
        await a.play();
      } catch {
        a.muted = true;
        return;
      }
    }
    setPlaying(true);
    fadeTo(vol, 1400);
  },

  /** Auto/scroll stop (throne reached). Mutes but keeps the loop alive. */
  stop() {
    if (!ensure()) return;
    setPlaying(false);
    fadeTo(0, 800);
  },

  /** Manual toggle from the Sound button. */
  async toggle() {
    if (playing) {
      userDisabled = true;
      this.stop();
    } else {
      userDisabled = false;
      await this.start();
    }
  },
};
