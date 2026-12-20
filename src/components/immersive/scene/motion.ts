import * as THREE from "three";

/**
 * Motion tokens and helpers for the immersive v4 motion system (D42).
 *
 * All 3D motion uses frame-rate-independent damping or critically damped
 * springs. No per-frame increments; helpers operate on refs and dt.
 */

/** Durations in seconds. */
export const MOTION = {
  instant: 0.09,
  fast: 0.15,
  base: 0.24,
  slow: 0.42,
  scene: 0.8,
  flyTo: 1.2,
} as const;

/** Easing curves as cubic-bezier tuples (for DOM/CSS). */
export const EASE = {
  standard: [0.22, 0.61, 0.24, 1] as const,
  out: [0.16, 1, 0.3, 1] as const,
  in: [0.4, 0, 1, 1] as const,
  spring: [0.34, 1.56, 0.64, 1] as const,
} as const;

/** Spring parameters for critically damped motion. */
export const SPRING = {
  /** Camera pan/zoom: stiff, critically damped. */
  camera: { omega: 10, zeta: 1 },
  /** UI dock/sheet: slightly softer. */
  ui: { omega: 12, zeta: 0.9 },
  /** Object hover/press: snappy. */
  object: { omega: 18, zeta: 0.85 },
  /** Idle bob: very soft. */
  idle: { omega: 2, zeta: 0.6 },
} as const;

/**
 * Frame-rate-independent exponential damping factor.
 * Returns a 0..1 blend amount for the given rate (1/s) and dt (s).
 */
export function dampFactor(rate: number, dt: number): number {
  return 1 - Math.exp(-rate * Math.min(dt, 0.1));
}

/**
 * Critically damped spring step (1D). Mutates state via returned values.
 * omega: natural frequency (rad/s). zeta: damping ratio (1 = critically damped).
 */
export function springStep(
  pos: number,
  vel: number,
  target: number,
  omega: number,
  zeta: number,
  dt: number,
): { pos: number; vel: number } {
  const c = 2 * zeta * omega;
  const k = omega * omega;
  const dtc = Math.min(dt, 0.1);
  const a = -k * (pos - target) - c * vel;
  const newVel = vel + a * dtc;
  const newPos = pos + newVel * dtc;
  return { pos: newPos, vel: newVel };
}

/**
 * 3D vector critically damped spring step. Mutates pos/vel vectors.
 */
export function springStep3(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  target: THREE.Vector3,
  omega: number,
  zeta: number,
  dt: number,
): void {
  const c = 2 * zeta * omega;
  const k = omega * omega;
  const dtc = Math.min(dt, 0.1);
  // x
  let a = -k * (pos.x - target.x) - c * vel.x;
  vel.x += a * dtc;
  pos.x += vel.x * dtc;
  // y
  a = -k * (pos.y - target.y) - c * vel.y;
  vel.y += a * dtc;
  pos.y += vel.y * dtc;
  // z
  a = -k * (pos.z - target.z) - c * vel.z;
  vel.z += a * dtc;
  pos.z += vel.z * dtc;
}

/**
 * Overshoot pop-in: returns scale for an entrance animation.
 * t: 0..1 progress.
 */
export function popInScale(t: number): number {
  if (t >= 1) return 1;
  const e = 1 - Math.pow(1 - t, 3);
  const overshoot = Math.sin(t * Math.PI) * 0.12;
  return Math.min(1.12, e + overshoot);
}

/**
 * Phase offset for idle loops: returns a 0..1 phase given time and offset.
 */
export function idlePhase(time: number, offset: number, period: number): number {
  return ((time + offset) % period) / period;
}
