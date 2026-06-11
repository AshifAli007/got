export const tokens = {
  color: {
    bg: "#07080a",
    fg: "#ece3d0",
    muted: "#8a8475",
    accent: "#c9a227", // weathered Westerosi gold
    accentDim: "#7a611a",
    accentGlow: "#f0d27a",
    ice: "#9fc7e8", // cold blue (the North / White Walkers)
  },
  ease: {
    expoOut: [0.16, 1, 0.3, 1] as const,
    quintInOut: [0.83, 0, 0.17, 1] as const,
  },
  gsapEase: {
    expoOut: "expo.out",
    quintInOut: "power4.inOut",
  },
  dur: { fast: 0.3, base: 0.6, slow: 1.0 },
} as const;
