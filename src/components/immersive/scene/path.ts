import * as THREE from "three";
import { STATION_COUNT } from "../stations";

/**
 * World layout ("Signal Archipelago"): one floating island per station, spaced
 * along -Z and alternating left/right of the scroll path.
 */
export const STATION_CENTERS: [number, number, number][] = [
  [0, 0, 0], // Home
  [8, 0.4, -16], // About
  [-7, -0.2, -32], // Experience
  [7, 0.5, -48], // Education
  [-8, 0, -66], // Projects
  [8, 1.2, -84], // Skills
  [-6, 0.3, -100], // Resume
  [0, 0, -118], // Contact
];

/** Camera position at each station anchor. */
const CAMERA_POINTS: [number, number, number][] = [
  [0, 3.0, 10.5], // Home
  [4, 5.4, -3.0], // guide point (Home -> About)
  [8, 4.5, -6.0], // About
  [-7, 4.0, -21.0], // Experience
  [7, 4.4, -37.0], // Education
  [-6.6, 4.2, -55.6], // Projects (framed left of the panel)
  [8, 5.5, -72.0], // Skills
  [-6, 4.2, -89.0], // Resume
  [-4, 5.2, -105.0], // guide point (Resume -> Contact)
  [0, 4.0, -108.0], // Contact
];

/** Look-at target at each station anchor. */
const TARGETS: [number, number, number][] = [
  [0, 2.0, 0],
  [8, 2.0, -16],
  [-7, 2.0, -32],
  [7, 2.0, -48],
  [-6.4, 1.8, -66],
  [8, 3.0, -84],
  [-6, 2.2, -100],
  [0, 2.0, -118],
];

/** Index of each station's camera point inside CAMERA_POINTS. */
const STATION_POINT_INDEX = [0, 2, 3, 4, 5, 6, 7, 9];

const CAMERA_CURVE = new THREE.CatmullRomCurve3(
  CAMERA_POINTS.map((point) => new THREE.Vector3(...point)),
  false,
  "catmullrom",
  0.5,
);

const STATION_U = STATION_POINT_INDEX.map(
  (index) => index / (CAMERA_POINTS.length - 1),
);

const TARGET_VECTORS = TARGETS.map((target) => new THREE.Vector3(...target));

/**
 * Sample the camera position and look-at target for scroll progress p (0..1).
 * Station i sits exactly at p = i / (STATION_COUNT - 1). Writes into the
 * provided vectors: no allocation per call.
 */
export function sampleCamera(
  p: number,
  outPosition: THREE.Vector3,
  outTarget: THREE.Vector3,
): void {
  const clamped = Math.min(1, Math.max(0, p));
  const scaled = clamped * (STATION_COUNT - 1);
  const segment = Math.min(STATION_COUNT - 2, Math.floor(scaled));
  const local = scaled - segment;

  const u =
    STATION_U[segment] + (STATION_U[segment + 1] - STATION_U[segment]) * local;
  CAMERA_CURVE.getPoint(u, outPosition);
  outTarget.lerpVectors(TARGET_VECTORS[segment], TARGET_VECTORS[segment + 1], local);
}

export const HOME_CAMERA_POSITION: [number, number, number] = CAMERA_POINTS[0];
export const HOME_TARGET: [number, number, number] = TARGETS[0];
