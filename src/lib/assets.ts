const base = "/assets";

export const ASSETS = {
  heroQueen: `${base}/got-hero-queen.webp`,
  dragon: `${base}/got-dragon.webp`,
  firePlate: `${base}/got-fire-plate.webp`,
  bookClosed: `${base}/got-book-closed.webp`,
  bookOpen: `${base}/got-book-open.webp`,
  coverFlat: `${base}/got-cover-flat.webp`,
  parchment: `${base}/got-parchment.webp`,
  map: `${base}/got-map.webp`,
  winterfell: `${base}/got-winterfell.webp`,
  kingsLanding: `${base}/got-kingslanding.webp`,
  wall: `${base}/got-wall.webp`,
  throne: `${base}/got-throne.webp`,
  dioramaWinterfell: `${base}/got-diorama-winterfell.webp`,
  dioramaKingsLanding: `${base}/got-diorama-kingslanding.webp`,
} as const;

/** Images that must be ready before the preloader lifts. */
export const PRELOAD = [
  ASSETS.heroQueen,
  ASSETS.dragon,
  ASSETS.firePlate,
  ASSETS.bookClosed,
];

/** All scene images (preloaded in the background for the scrubbed sequence). */
export const ALL_IMAGES = Object.values(ASSETS);
