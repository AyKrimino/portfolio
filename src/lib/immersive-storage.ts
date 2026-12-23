import { IMMERSIVE_ENABLED } from "@/lib/features";

const MODE_KEY = "portfolio:mode";
const CARD_KEY = "portfolio:3d-card-dismissed";

export type StoredMode = "normal" | "3d";

/** Read the last chosen display mode. Never throws (private mode, blocked storage). */
export function getStoredMode(): StoredMode | null {
  if (!IMMERSIVE_ENABLED) return null;
  try {
    const value = window.localStorage.getItem(MODE_KEY);
    return value === "normal" || value === "3d" ? value : null;
  } catch {
    return null;
  }
}

/** Remember the last chosen display mode. Never throws. */
export function setStoredMode(mode: StoredMode): void {
  if (!IMMERSIVE_ENABLED) return;
  try {
    window.localStorage.setItem(MODE_KEY, mode);
  } catch {
    // storage unavailable: mode choice simply is not remembered
  }
}

/** True when the first-visit 3D card was dismissed. Never throws. */
export function is3dCardDismissed(): boolean {
  try {
    return window.localStorage.getItem(CARD_KEY) === "1";
  } catch {
    return false;
  }
}

/** Mark the first-visit 3D card as dismissed. Never throws. */
export function dismiss3dCard(): void {
  try {
    window.localStorage.setItem(CARD_KEY, "1");
  } catch {
    // storage unavailable: the card stays dismissible for this visit only
  }
}
