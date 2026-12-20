"use client";

import { Bloom, EffectComposer } from "@react-three/postprocessing";

/**
 * High-tier only: selective bloom on emissive accents. Loaded through
 * next/dynamic so medium/low tiers never download postprocessing.
 */
export default function Effects() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        luminanceThreshold={1}
        luminanceSmoothing={0.18}
        intensity={0.55}
        mipmapBlur
        radius={0.7}
      />
    </EffectComposer>
  );
}
