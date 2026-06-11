/**
 * Shared ambient-score controller. A single <audio> element is owned here so
 * both the scroll-driven cinematic (auto start when the book opens / stop at the
 * throne) and the manual Sound toggle drive the same track without fighting.
 *
 * Browser autoplay needs a user gesture, so we "unlock" the element on the first
 * interaction (a muted play/pause) — after that, scroll-triggered play() works.
 */

type Listener = (playing: boolean) => void;

let audio: HTMLAudioElement | null = null;
let fadeRaf = 0;
let playing = false;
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
  a.volume = 0;
  a.hidden = true;
  document.body.appendChild(a);
  audio = a;

  const unlock = () => {
    a.play()
      .then(() => {
        if (!playing) {
          a.pause();
          a.currentTime = 0;
        }
      })
      .catch(() => {});
    window.removeEventListener("pointerdown", unlock);
    window.removeEventListener("keydown", unlock);
    window.removeEventListener("touchstart", unlock);
  };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
  window.addEventListener("touchstart", unlock, { once: true });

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
      a.pause();
    }
  };
  fadeRaf = requestAnimationFrame(step);
};

let armed = false;
const armRetry = (vol: number) => {
  if (armed) return;
  armed = true;
  const retry = () => {
    armed = false;
    window.removeEventListener("pointerdown", retry);
    window.removeEventListener("keydown", retry);
    window.removeEventListener("touchstart", retry);
    void ambient.start(vol);
  };
  window.addEventListener("pointerdown", retry, { once: true });
  window.addEventListener("keydown", retry, { once: true });
  window.addEventListener("touchstart", retry, { once: true });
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

  /** Auto/scroll start. Respects a manual "off" until the user re-enables. */
  async start(vol = 0.55) {
    const a = ensure();
    if (!a || userDisabled) return;
    try {
      await a.play();
    } catch {
      armRetry(vol);
      return;
    }
    setPlaying(true);
    fadeTo(vol, 1400);
  },

  /** Auto/scroll stop (does not flip the manual preference). */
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
