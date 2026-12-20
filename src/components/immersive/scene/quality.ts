/**
 * Quality tiers for the immersive scene (IMMERSIVE_PLAN §10). Chosen once on
 * mount; a low-end device notice forces the low tier.
 */
export type QualityTier = "high" | "medium" | "low";

export type QualityConfig = {
  dpr: number;
  antialias: boolean;
  /** One low-res directional shadow map (Home only). */
  shadows: boolean;
  /** Ambient light in addition to hemisphere + directional. */
  ambient: boolean;
  /** Selective bloom (high only, loaded as its own chunk). */
  post: boolean;
  /** Mesh-sea pulses; low keeps the plain grid. */
  seaDetail: boolean;
  /** Extra decorative rings/segments. */
  detail: boolean;
  fov: number;
};

export const QUALITY: Record<QualityTier, QualityConfig> = {
  high: {
    dpr: 2,
    antialias: true,
    shadows: true,
    ambient: true,
    post: true,
    seaDetail: true,
    detail: true,
    fov: 50,
  },
  medium: {
    dpr: 1.5,
    antialias: true,
    shadows: false,
    ambient: false,
    post: false,
    seaDetail: true,
    detail: true,
    fov: 54,
  },
  low: {
    dpr: 1,
    antialias: false,
    shadows: false,
    ambient: false,
    post: false,
    seaDetail: false,
    detail: false,
    fov: 62,
  },
};

export function detectQ(self: Window = window): QualityTier {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const memory = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  const coarse = self.matchMedia("(pointer: coarse)").matches;

  if (self.innerWidth < 768 || coarse || memory <= 4 || cores <= 4) {
    return "low";
  }
  if (self.innerWidth < 1200 || memory <= 8 || cores <= 8) {
    return "medium";
  }
  return "high";
}
