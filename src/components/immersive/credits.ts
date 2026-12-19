/**
 * In-app Credits panel entries for immersive mode.
 * Keep in sync with docs/ai/CREDITS.md. All geometry is procedural for now,
 * so the register is empty until an external asset is added.
 */
export type CreditEntry = {
  asset: string;
  author: string;
  url: string;
  license: string;
  attributionRequired: boolean;
};

export const CREDITS: CreditEntry[] = [];
