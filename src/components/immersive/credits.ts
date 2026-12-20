/**
 * In-app Credits panel entries for immersive mode.
 * Keep in sync with docs/ai/CREDITS.md. Geometry is procedural; mascots are
 * inspired by the listed characters.
 */
export type CreditEntry = {
  asset: string;
  author: string;
  url: string;
  license: string;
  attributionRequired: boolean;
};

export const CREDITS: CreditEntry[] = [
  {
    asset: "Go gopher mascot (procedural)",
    author: "Renee French (original character)",
    url: "https://go.dev/blog/gopher",
    license: "CC BY 3.0 (to verify)",
    attributionRequired: true,
  },
  {
    asset: "Tux penguin mascot (procedural)",
    author: "Larry Ewing (original character)",
    url: "https://isc.tamu.edu/~lewing/linux/",
    license: "to verify",
    attributionRequired: true,
  },
  {
    asset: "Ferris crab mascot (procedural)",
    author: "Karen Rustad Tolva (original character)",
    url: "https://rustacean.net/",
    license: "CC0 (to verify)",
    attributionRequired: false,
  },
];