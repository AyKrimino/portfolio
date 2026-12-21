import * as THREE from "three";
import { STATION_COUNT } from "../stations";

/**
 * v4 world layout: an archipelago on the ground plane (y = 0). Stations are
 * islands scattered around a central hero island, connected by glowing paths.
 * Coordinates are in world units.
 */
export const STATION_CENTERS: [number, number, number][] = [
  [0, 0, 0], // Home (hero island, centre)
  [28, 0, -12], // About
  [-24, 0, -26], // Experience
  [14, 0, -40], // Education
  [-30, 0, -58], // Projects
  [32, 0, -52], // Skills
  [-8, 0, -78], // Resume
  [12, 0, -92], // Contact
];

/**
 * Camera fly-to shot for each station: position + look-at target. Used by the
 * open-world controller when the user taps a station or minimap entry.
 */
export const STATION_CAMERA: { position: [number, number, number]; target: [number, number, number] }[] =
  STATION_CENTERS.map((center) => ({
    position: [center[0] + 6, 7, center[2] + 9] as [number, number, number],
    target: [center[0], 1.5, center[2]] as [number, number, number],
  }));

/** Home camera defaults (used for the initial view and "fit all"). */
export const HOME_CAMERA_POSITION: [number, number, number] = STATION_CAMERA[0].position;
export const HOME_TARGET: [number, number, number] = STATION_CAMERA[0].target;

/** Fit-all view: pulled back so every station is visible. */
export const FIT_ALL_CAMERA: { position: [number, number, number]; target: [number, number, number] } = {
  position: [0, 46, 28],
  target: [4, 0, -46],
};

/**
 * Find the station index whose centre is closest to the given world point.
 * Used to derive the active station and progress from the free camera.
 */
export function nearestStationIndex(point: THREE.Vector3): number {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < STATION_CENTERS.length; i++) {
    const c = STATION_CENTERS[i];
    const dx = point.x - c[0];
    const dz = point.z - c[2];
    const d = dx * dx + dz * dz;
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

/** Convert a station index to a 0..1 progress value (for lighting/approach). */
export function stationToProgress(index: number): number {
  return index / (STATION_COUNT - 1);
}

// Keep a no-op sampleCamera for any lingering callers (returns home view).
export function sampleCamera(
  _p: number,
  outPosition: THREE.Vector3,
  outTarget: THREE.Vector3,
): void {
  outPosition.set(...HOME_CAMERA_POSITION);
  outTarget.set(...HOME_TARGET);
}