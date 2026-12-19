import { STATION_COUNT } from "../stations";

/** Smooth 0..1 approach factor around a scroll-progress centre. */
export function approachAt(p: number, center: number, spread = 0.11): number {
  const t = Math.min(1, Math.max(0, 1 - Math.abs(p - center) / spread));
  return t * t * (3 - 2 * t);
}

/** Approach factor for station index (0..7) at scroll progress p. */
export function stationApproach(p: number, index: number, spread = 0.11): number {
  return approachAt(p, index / (STATION_COUNT - 1), spread);
}
