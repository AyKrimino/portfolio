"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import type { ScenePalette } from "./palette";
import type { QualityTier } from "./quality";

const VERTEX = /* glsl */ `
  varying vec2 vXZ;
  varying float vDist;

  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vXZ = world.xz;
    vec4 mv = viewMatrix * world;
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uEdge;
  uniform vec3 uSignal;
  uniform float uTime;
  uniform float uDetail;

  varying vec2 vXZ;
  varying float vDist;

  float gridLine(vec2 p, float step) {
    vec2 scaled = p / step;
    vec2 g = abs(fract(scaled - 0.5) - 0.5) / max(fwidth(scaled), vec2(0.0001));
    return 1.0 - min(min(g.x, g.y), 1.0);
  }

  void main() {
    float fine = gridLine(vXZ, 4.0) * 0.5;
    float coarse = gridLine(vXZ, 16.0);
    float gridAlpha = fine * 0.8 + coarse * 0.55;

    // Thin amber pulses spread from the Home island across the sea.
    float r = length(vXZ);
    float wave = sin(r * 0.32 - uTime * 1.15) * 0.5 + 0.5;
    float pulse = smoothstep(0.98, 1.0, wave) * uDetail;

    float fade = smoothstep(2.0, 12.0, vDist)
      * (1.0 - smoothstep(24.0, 78.0, vDist))
      * (1.0 - smoothstep(70.0, 110.0, r));
    float pulseFade = smoothstep(5.0, 16.0, vDist);

    float alpha = (gridAlpha * 0.28 * fade + pulse * 0.3 * fade * pulseFade);
    if (alpha < 0.004) discard;

    vec3 color = mix(uEdge, uSignal, clamp(pulse * 1.6 + coarse * 0.12, 0.0, 1.0));
    gl_FragColor = vec4(color, alpha);
  }
`;

type Props = {
  palette: ScenePalette;
  tier: QualityTier;
  reduced: boolean;
};

/** The calm mesh sea: one shader plane, hairline grid and amber pulses. */
export default function MeshSea({ palette, tier, reduced }: Props) {
  const uniforms = useMemo(
    () => ({
      uEdge: { value: palette.edge.clone() },
      uSignal: { value: palette.signal.clone() },
      uTime: { value: 0 },
      uDetail: { value: tier === "low" ? 0 : 1 },
    }),
    // The palette and tier are applied in the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    uniforms.uEdge.value.copy(palette.edge);
    uniforms.uSignal.value.copy(palette.signal);
    uniforms.uDetail.value = tier === "low" ? 0 : 1;
  }, [palette, tier, uniforms]);

  useFrame((state) => {
    if (!reduced) uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -1.35, -58]}
      frustumCulled={false}
    >
      <planeGeometry args={[220, 220, 1, 1]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={VERTEX}
        fragmentShader={FRAGMENT}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}
