import * as THREE from "three";
import { ISLAND_TOP } from "./instancing";

/**
 * Projects station layout. Index order matches `src/data/projects.ts`:
 * 0 POSIFY, 1 SysAct, 2 AyatAlHaqq, 3 Classroom LMS (featured, front arc),
 * 4 ResumeGen, 5 ClassicPhp Store, 6 Donation System (back row).
 */
export const PROJECTS_STATION: [number, number, number] = [-30, 0, -58];

/** Top surface of the diorama pads (local y). */
export const DIORAMA_FLOOR_Y = ISLAND_TOP + 0.12;

export const PROJECTS_ISLAND_RADIUS = 5.8;

export type DioramaSlot = { x: number; z: number; featured: boolean };

export const DIORAMA_SLOTS: DioramaSlot[] = [
  { x: -3.9, z: 1.0, featured: true },
  { x: -1.3, z: 1.0, featured: true },
  { x: 1.3, z: 1.0, featured: true },
  { x: 3.9, z: 1.0, featured: true },
  { x: -3.0, z: -2.6, featured: false },
  { x: 0, z: -2.6, featured: false },
  { x: 3.0, z: -2.6, featured: false },
];

export const FEATURED_DIORAMAS: number[] = DIORAMA_SLOTS.map((slot, index) =>
  slot.featured ? index : -1,
).filter((index) => index >= 0);

const focusPosition = new THREE.Vector3();
const focusTarget = new THREE.Vector3();

/**
 * Camera focus shot for one diorama (world coordinates, reused vectors).
 * Aimed slightly right of the diorama so it sits left of the desktop panel.
 */
export function dioramaFocus(
  index: number,
  outPosition: THREE.Vector3,
  outTarget: THREE.Vector3,
): void {
  const slot = DIORAMA_SLOTS[index];
  const cx = PROJECTS_STATION[0] + (slot?.x ?? 0);
  const cz = PROJECTS_STATION[2] + (slot?.z ?? 0);
  const cy = DIORAMA_FLOOR_Y;
  focusPosition.set(cx + (slot?.x ?? 0) * 0.16, cy + 3.3, cz + 6.0);
  focusTarget.set(cx + 0.7, cy + 0.85, cz);
  outPosition.copy(focusPosition);
  outTarget.copy(focusTarget);
}
