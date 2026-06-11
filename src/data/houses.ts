export type House = {
  id: string;
  name: string;
  words: string;
  region: string;
  /** signature color for procedural placeholder visuals */
  color: string;
  /** optional: drop a real transparent sigil PNG here, e.g. "/assets/stark.png" */
  image?: string;
  /** optional: revealed banner image behind the sigil on hover */
  reveal?: string;
};

// The great houses of Westeros. Colors drive placeholder heraldry until real
// sigil PNGs are sourced into /public/assets (see assets-manifest.json).
export const houses: House[] = [
  { id: "stark", name: "Stark", words: "Winter is Coming", region: "The North", color: "#9aa3ab" },
  { id: "lannister", name: "Lannister", words: "Hear Me Roar", region: "The Westerlands", color: "#c8102e" },
  { id: "targaryen", name: "Targaryen", words: "Fire and Blood", region: "Dragonstone", color: "#b11212" },
  { id: "baratheon", name: "Baratheon", words: "Ours is the Fury", region: "The Stormlands", color: "#e0a92a" },
  { id: "greyjoy", name: "Greyjoy", words: "We Do Not Sow", region: "Iron Islands", color: "#3f7d6e" },
  { id: "tyrell", name: "Tyrell", words: "Growing Strong", region: "The Reach", color: "#2f9e44" },
  { id: "martell", name: "Martell", words: "Unbowed, Unbent, Unbroken", region: "Dorne", color: "#e8731c" },
  { id: "arryn", name: "Arryn", words: "As High as Honor", region: "The Vale", color: "#7fb4e8" },
  { id: "tully", name: "Tully", words: "Family, Duty, Honor", region: "The Riverlands", color: "#3a6fb0" },
  { id: "bolton", name: "Bolton", words: "Our Blades Are Sharp", region: "The Dreadfort", color: "#b0455e" },
];
