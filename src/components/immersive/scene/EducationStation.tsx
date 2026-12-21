"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { stationApproach } from "./approach";
import {
  ISLAND_TOP,
  InstancedParts,
  StationIsland,
  type Part,
} from "./instancing";
import type { ScenePalette } from "./palette";
import type { QualityTier } from "./quality";
import { Flower, Rock, Tree } from "./props";

const STATION_INDEX = 3;
const DESK_TOP = ISLAND_TOP + 0.8;
const DUST_COUNT = 8;

/** Desk, blackboard with frame, and lamp. */
const BODY_PARTS: Part[] = [
  { p: [-0.3, 1.28, -0.5], s: [3.0, 0.14, 1.4], tone: "surfaceAlt" }, // desk top
  { p: [-1.65, 0.915, -1.08], s: [0.14, 0.73, 0.14], tone: "surface" },
  { p: [1.05, 0.915, -1.08], s: [0.14, 0.73, 0.14], tone: "surface" },
  { p: [-1.65, 0.915, 0.08], s: [0.14, 0.73, 0.14], tone: "surface" },
  { p: [1.05, 0.915, 0.08], s: [0.14, 0.73, 0.14], tone: "surface" },
  { p: [0.2, 2.65, -1.55], s: [2.8, 1.5, 0.08], tone: "ink" }, // blackboard
  { p: [0.2, 3.44, -1.55], s: [2.96, 0.08, 0.12], tone: "surfaceAlt" },
  { p: [0.2, 1.86, -1.55], s: [2.96, 0.08, 0.12], tone: "surfaceAlt" },
  { p: [-1.24, 2.65, -1.55], s: [0.08, 1.66, 0.12], tone: "surfaceAlt" },
  { p: [1.64, 2.65, -1.55], s: [0.08, 1.66, 0.12], tone: "surfaceAlt" },
  { p: [-1.55, 1.38, -0.85], s: [0.28, 0.05, 0.28], tone: "surfaceAlt" }, // lamp
  { p: [-1.55, 1.8, -0.85], s: [0.06, 0.8, 0.06], tone: "surfaceAlt" },
  { p: [-1.38, 2.2, -0.85], s: [0.45, 0.06, 0.06], tone: "surfaceAlt" },
  { p: [-1.15, 2.16, -0.85], s: [0.32, 0.12, 0.28], tone: "surfaceAlt" },
];

/** Two stacks of books: master's (in progress) and bachelor's (completed). */
const BOOKS: Part[] = [
  { p: [-0.35, 1.43, -0.35], s: [0.95, 0.16, 0.68], r: [0, 0.08, 0], tone: "surface" },
  { p: [-0.33, 1.58, -0.34], s: [0.88, 0.14, 0.62], r: [0, -0.06, 0], tone: "warm" },
  { p: [-0.36, 1.71, -0.35], s: [0.8, 0.12, 0.56], r: [0, 0.12, 0], tone: "paper" },
  { p: [0.95, 1.42, -0.3], s: [0.9, 0.14, 0.66], r: [0, -0.1, 0], tone: "surfaceAlt" },
  { p: [0.97, 1.55, -0.3], s: [0.84, 0.12, 0.6], r: [0, 0.07, 0], tone: "surface" },
  { p: [0.94, 1.67, -0.29], s: [0.78, 0.12, 0.56], r: [0, -0.04, 0], tone: "warm" },
  { p: [0.96, 1.78, -0.3], s: [0.7, 0.1, 0.5], r: [0, 0.1, 0], tone: "paper" },
];

/** Slow drifting dust motes above the desk (medium/high, not reduced motion). */
function DustMotes({ palette }: { palette: ScenePalette }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < DUST_COUNT; i++) {
      dummy.position.set(
        -1.4 + ((i * 0.37) % 1) * 2.8 + Math.sin(t * 0.3 + i * 2.1) * 0.12,
        1.75 + ((i * 0.23) % 1) * 1.3 + Math.sin(t * 0.5 + i * 1.3) * 0.12,
        -1.0 + ((i * 0.61) % 1) * 1.3 + Math.cos(t * 0.4 + i) * 0.08,
      );
      dummy.scale.setScalar(0.7 + (i % 3) * 0.25);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, DUST_COUNT]}
      frustumCulled={false}
    >
      <octahedronGeometry args={[0.035, 0]} />
      <meshBasicMaterial
        color={palette.paper}
        transparent
        opacity={0.35}
        depthWrite={false}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

type Props = {
  palette: ScenePalette;
  tier: QualityTier;
  reduced: boolean;
  shadow: boolean;
  progressRef: RefObject<number>;
  onInteract?: (id: string) => void;
  highlightAll?: boolean;
};

/**
 * Education station: desk with a lamp, two stacks of books and a blackboard.
 * The in-progress (master's) stack carries a pulsing signal ring; the
 * completed stack stays still.
 */
export default function EducationStation({
  palette,
  tier,
  reduced,
  shadow,
  progressRef,
  onInteract,
}: Props) {
  const ringRef = useRef<THREE.Mesh>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const glowRef = useRef<THREE.MeshBasicMaterial>(null);
  const poolRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state) => {
    const p = progressRef.current ?? 0;
    const a = stationApproach(p, STATION_INDEX, 0.12);
    const t = state.clock.elapsedTime;
    const flicker = reduced
      ? 1
      : 0.9 + 0.1 * Math.sin(t * 9.1) * Math.sin(t * 2.7);

    if (glowRef.current) {
      glowRef.current.opacity = (0.12 + a * 0.78) * flicker;
    }
    if (poolRef.current) {
      poolRef.current.opacity = (0.02 + a * 0.13) * flicker;
    }
    if (ringRef.current && ringMatRef.current) {
      const pulse = reduced ? 0 : Math.sin(t * 2.2);
      ringRef.current.scale.setScalar(1 + pulse * 0.1);
      ringMatRef.current.opacity = 0.65 + pulse * 0.3;
    }
  });

  return (
    <group position={[14, 0.5, -40]}>
      <StationIsland palette={palette} tier={tier} shadow={shadow} />

      <InstancedParts
        parts={BODY_PARTS}
        palette={palette}
        castShadow={shadow}
        receiveShadow={shadow}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} metalness={0.1} />
      </InstancedParts>

      <InstancedParts parts={BOOKS} palette={palette} castShadow={shadow}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.7} metalness={0.02} />
      </InstancedParts>

      {/* In-progress pulse ring around the master's stack */}
      <mesh
        ref={ringRef}
        position={[-0.35, 1.8, -0.35]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <torusGeometry args={[0.68, 0.028, 6, tier === "low" ? 28 : 44]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color={palette.signal}
          transparent
          opacity={0.8}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Desk lamp: glow disc under the head + light pool on the desk */}
      <mesh position={[-1.15, 2.09, -0.85]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.14, 16]} />
        <meshBasicMaterial
          ref={glowRef}
          color={palette.signal}
          transparent
          opacity={0.12}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh
        position={[-1.0, DESK_TOP + 0.005, -0.55]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.85, 24]} />
        <meshBasicMaterial
          ref={poolRef}
          color={palette.signal}
          transparent
          opacity={0.02}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {tier !== "low" && !reduced && <DustMotes palette={palette} />}
      {/* Book stack hit targets */}
      <mesh
        position={[-0.35, DESK_TOP + 0.3, -0.35]}
        onClick={(e) => { e.stopPropagation(); onInteract?.("education-masters"); }}
        onPointerOver={() => { if (typeof document !== "undefined") document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { if (typeof document !== "undefined") document.body.style.cursor = ""; }}
      >
        <boxGeometry args={[1.2, 0.6, 0.9]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh
        position={[0.95, DESK_TOP + 0.3, -0.3]}
        onClick={(e) => { e.stopPropagation(); onInteract?.("education-bachelors"); }}
        onPointerOver={() => { if (typeof document !== "undefined") document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { if (typeof document !== "undefined") document.body.style.cursor = ""; }}
      >
        <boxGeometry args={[1.2, 0.6, 0.9]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Dressing */}
      <Rock position={[-2.2, ISLAND_TOP, 1.6]} palette={palette} tier={tier} />
      <Tree position={[2.4, ISLAND_TOP, -1.6]} palette={palette} tier={tier} />
      <Flower position={[1.8, ISLAND_TOP, 1.8]} palette={palette} tier={tier} />

      {/* Station zone hit target */}
      <mesh
        position={[0, 1.5, -0.5]}
        onClick={(e) => { e.stopPropagation(); onInteract?.("zone-station-3"); }}
        onPointerOver={() => { if (typeof document !== "undefined") document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { if (typeof document !== "undefined") document.body.style.cursor = ""; }}
      >
        <boxGeometry args={[6, 3, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
