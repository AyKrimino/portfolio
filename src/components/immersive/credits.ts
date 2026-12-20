/**
 * In-app Credits panel entries for immersive mode.
 * Keep in sync with docs/ai/CREDITS.md. Geometry is procedural; mascots are
 * original renderings of the credited characters.
 */
export type CreditEntry = {
  text: string;
  url?: string;
};

export const CREDITS: CreditEntry[] = [
  {
    text: "Go gopher: designed by Renee French (CC BY 3.0).",
    url: "https://go.dev/blog/gopher",
  },
  {
    text: "Tux: created by Larry Ewing using The GIMP.",
    url: "https://github.com/garrett/Tux",
  },
  {
    text: "Everything else is original procedural work, no credit needed.",
  },
];
