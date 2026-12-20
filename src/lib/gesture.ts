/** Tap detection thresholds for gesture arbitration. */
export const TAP_MAX_DURATION_MS = 250;
export const TAP_MAX_MOVE_PX = 8;

export type PointerStart = { x: number; y: number; t: number };

export function isTap(start: PointerStart, end: { x: number; y: number; t: number }): boolean {
  const dt = end.t - start.t;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy);
  return dt <= TAP_MAX_DURATION_MS && dist <= TAP_MAX_MOVE_PX;
}
