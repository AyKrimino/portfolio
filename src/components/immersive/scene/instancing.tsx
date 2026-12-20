"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ScenePalette } from "./palette";
import type { QualityTier } from "./quality";
import { popInScale } from "./motion";

export type Vec3 = [number, number, number];

export type Part = {
  p: Vec3;
  s: Vec3;
  r?: Vec3;
  tone: keyof ScenePalette;
};

type InstancedPartsProps = {
  parts: Part[];
  palette: ScenePalette;
  castShadow?: boolean;
  receiveShadow?: boolean;
  children: ReactNode;
};

/** One instanced mesh with per-instance transforms and palette colors. */
export function InstancedParts({
  parts,
  palette,
  castShadow = false,
  receiveShadow = false,
  children,
}: InstancedPartsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    parts.forEach((part, index) => {
      dummy.position.set(part.p[0], part.p[1], part.p[2]);
      const r = part.r ?? [0, 0, 0];
      dummy.rotation.set(r[0], r[1], r[2]);
      dummy.scale.set(part.s[0], part.s[1], part.s[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, palette[part.tone]);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [parts, palette]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, parts.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled={false}
    >
      {children}
    </instancedMesh>
  );
}

/** Top surface of every station island (local y). */
export const ISLAND_TOP = 0.55;

type IslandProps = {
  palette: ScenePalette;
  tier: QualityTier;
  radius?: number;
  shadow?: boolean;
  /** Inner hairline ring on medium/high. */
  detail?: boolean;
};

/** Floating station island: cylinder body, rim torus and optional inner ring. Pops in on mount. */
export function StationIsland({
  palette,
  tier,
  radius = 4.3,
  shadow = false,
  detail = true,
}: IslandProps) {
  const radial = tier === "low" ? 24 : 40;
  const ringSegments = tier === "low" ? 40 : 64;
  const groupRef = useRef<THREE.Group>(null);
  const startRef = useRef<number | null>(null);
  const reducedRef = useRef(
    typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useFrame((state) => {
    const g = groupRef.current;
    if (!g) return;
    if (reducedRef.current) {
      g.scale.setScalar(1);
      return;
    }
    if (startRef.current === null) startRef.current = state.clock.elapsedTime;
    const t = Math.min(1, (state.clock.elapsedTime - startRef.current) / 0.5);
    const s = popInScale(t);
    g.scale.setScalar(s);
  });

  return (
    <group ref={groupRef}>
      <mesh receiveShadow={shadow}>
        <cylinderGeometry args={[radius, radius * 0.7, 1.1, radial, 1]} />
        <meshStandardMaterial
          color={palette.surface}
          roughness={0.9}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[0, ISLAND_TOP + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.02, 0.045, 6, ringSegments]} />
        <meshStandardMaterial
          color={palette.edge}
          roughness={0.5}
          metalness={0.2}
        />
      </mesh>
      {detail && tier !== "low" && (
        <mesh
          position={[0, ISLAND_TOP + 0.015, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <torusGeometry args={[radius * 0.62, 0.02, 4, ringSegments]} />
          <meshBasicMaterial
            color={palette.edge}
            transparent
            opacity={0.4}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
}
