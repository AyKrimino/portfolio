"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { stationApproach } from "./approach";
import Gopher from "./Gopher";
import {
  ISLAND_TOP,
  InstancedParts,
  StationIsland,
  type Part,
} from "./instancing";
import type { ScenePalette } from "./palette";
import type { QualityTier } from "./quality";
import { Crate, Mug, Rock, Tree } from "./props";

const STATION_INDEX = 1;
const DESK_TOP = ISLAND_TOP + 0.8;
const MUG: [number, number, number] = [1.7, DESK_TOP + 0.13, -0.05];
const STEAM_COUNT = 5;

/** Workbench body: desk, backboard, monitor frame, keyboard base, lamp. */
const BODY_PARTS: Part[] = [
  { p: [0.4, 1.28, -0.5], s: [3.4, 0.14, 1.5], tone: "surfaceAlt" }, // desk top
  { p: [-1.15, 0.915, -1.12], s: [0.14, 0.73, 0.14], tone: "surface" },
  { p: [1.95, 0.915, -1.12], s: [0.14, 0.73, 0.14], tone: "surface" },
  { p: [-1.15, 0.915, 0.12], s: [0.14, 0.73, 0.14], tone: "surface" },
  { p: [1.95, 0.915, 0.12], s: [0.14, 0.73, 0.14], tone: "surface" },
  { p: [0.4, 2.55, -1.5], s: [3.6, 2.2, 0.12], tone: "surface" }, // backboard
  { p: [1.15, 1.45, -1.05], s: [0.5, 0.2, 0.3], tone: "surface" }, // monitor stand
  { p: [1.15, 1.95, -1.1], s: [1.2, 0.8, 0.1], tone: "surfaceAlt" }, // frame
  { p: [-0.15, 1.38, -0.35], s: [1.5, 0.05, 0.62], tone: "surface" }, // keyboard
  { p: [-1.15, 1.38, -0.95], s: [0.3, 0.05, 0.3], tone: "surfaceAlt" }, // lamp
  { p: [-1.15, 1.82, -0.95], s: [0.06, 0.85, 0.06], tone: "surfaceAlt" },
  { p: [-0.95, 2.24, -0.95], s: [0.5, 0.06, 0.06], tone: "surfaceAlt" },
  { p: [-0.7, 2.2, -0.95], s: [0.34, 0.12, 0.3], tone: "surfaceAlt" },
];

/** Wall of notes on the backboard (two rows of four). */
const NOTE_TONES: (keyof ScenePalette)[] = ["signal", "paper", "warm", "paper"];
const NOTES: Part[] = [];
for (let row = 0; row < 2; row++) {
  for (let col = 0; col < 4; col++) {
    NOTES.push({
      p: [-0.8 + col * 0.8, 2.82 + row * 0.46, -1.42],
      s: [0.34, 0.36, 0.03],
      r: [0, 0, (col % 2 === 0 ? 1 : -1) * 0.05],
      tone: NOTE_TONES[(col + row) % NOTE_TONES.length],
    });
  }
}

function keyParts(rows: number, cols: number): Part[] {
  const parts: Part[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      parts.push({
        p: [
          -0.15 + (c - (cols - 1) / 2) * 0.22,
          1.43,
          -0.35 + (r - (rows - 1) / 2) * 0.2,
        ],
        s: [0.17, 0.05, 0.16],
        tone: "paper",
      });
    }
  }
  return parts;
}

const KEYS_FULL = keyParts(3, 6);
const KEYS_LOW = keyParts(2, 5);

/** Rising steam puffs above the mug (medium/high, not under reduced motion). */
function Steam({ palette }: { palette: ScenePalette }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < STEAM_COUNT; i++) {
      const phase = (t * 0.32 + i / STEAM_COUNT) % 1;
      dummy.position.set(
        MUG[0] + Math.sin(t * 1.1 + i * 1.9) * 0.09 * phase,
        MUG[1] + 0.16 + phase * 0.95,
        MUG[2] + Math.cos(t * 0.9 + i) * 0.05 * phase,
      );
      dummy.scale.setScalar(0.55 + phase * 1.1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, STEAM_COUNT]}
      frustumCulled={false}
    >
      <sphereGeometry args={[0.06, 8, 6]} />
      <meshBasicMaterial
        color={palette.paper}
        transparent
        opacity={0.2}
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
 * About station: workbench with a backboard of notes, a glowing monitor, a
 * keyboard, a coffee mug with steam, a bench lamp that switches on as the
 * camera approaches, and a small gopher copy.
 */
export default function AboutStation({
  palette,
  tier,
  reduced,
  shadow,
  progressRef,
  onInteract,
}: Props) {
  const screenRef = useRef<THREE.MeshStandardMaterial>(null);
  const lampGlowRef = useRef<THREE.MeshBasicMaterial>(null);
  const poolRef = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((state) => {
    const p = progressRef.current ?? 0;
    const a = stationApproach(p, STATION_INDEX, 0.12);
    const t = state.clock.elapsedTime;
    const flicker = reduced
      ? 1
      : 0.86 + 0.14 * Math.sin(t * 7.3) * Math.sin(t * 2.1);

    if (screenRef.current) {
      screenRef.current.emissiveIntensity = (0.7 + a * 0.9) * flicker;
    }
    if (lampGlowRef.current) {
      lampGlowRef.current.opacity = 0.12 + a * 0.78;
    }
    if (poolRef.current) {
      poolRef.current.opacity = 0.02 + a * 0.13;
    }
  });

  return (
    <group position={[28, 0.4, -12]}>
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

      <InstancedParts parts={NOTES} palette={palette}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.85} metalness={0} />
      </InstancedParts>

      <InstancedParts
        parts={tier === "low" ? KEYS_LOW : KEYS_FULL}
        palette={palette}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} metalness={0} />
      </InstancedParts>

      {/* Monitor screen glow */}
      <mesh position={[1.15, 1.95, -1.04]}>
        <planeGeometry args={[1.02, 0.62]} />
        <meshStandardMaterial
          ref={screenRef}
          color={palette.signal}
          emissive={palette.signal}
          emissiveIntensity={0.7}
          toneMapped={false}
          roughness={0.35}
        />
      </mesh>

      {/* Coffee mug */}
      <mesh position={MUG} castShadow={shadow}>
        <cylinderGeometry args={[0.14, 0.12, 0.26, 16]} />
        <meshStandardMaterial
          color={palette.warm}
          roughness={0.55}
          metalness={0.05}
        />
      </mesh>
      {tier !== "low" && !reduced && <Steam palette={palette} />}

      {/* Bench lamp: glow disc under the head + light pool on the desk */}
      <mesh position={[-0.7, 2.13, -0.95]} rotation={[Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.15, 16]} />
        <meshBasicMaterial
          ref={lampGlowRef}
          color={palette.signal}
          transparent
          opacity={0.12}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <mesh
        position={[-0.55, DESK_TOP + 0.005, -0.5]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.95, 24]} />
        <meshBasicMaterial
          ref={poolRef}
          color={palette.signal}
          transparent
          opacity={0.02}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Small gopher copy */}
      <group
        position={[-1.55, ISLAND_TOP + 0.02, 0.55]}
        rotation={[0, 0.35, 0]}
        scale={0.45}
        onClick={(e) => {
          e.stopPropagation();
          onInteract?.("char-gopher-about");
        }}
        onPointerOver={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "";
        }}
      >
        <Gopher reducedMotion={reduced} />
      </group>

      {/* Station zone hit target (workbench) */}
      {/* Dressing */}
      <Rock position={[-2.4, ISLAND_TOP, 1.8]} palette={palette} tier={tier} />
      <Crate position={[2.6, ISLAND_TOP + 0.25, -1.6]} palette={palette} tier={tier} />
      <Tree position={[-1.6, ISLAND_TOP, -2.2]} palette={palette} tier={tier} />
      <Mug position={[1.6, DESK_TOP + 0.15, -0.3]} palette={palette} tier={tier} />

      <mesh
        position={[0.4, ISLAND_TOP + 1.0, -0.5]}
        onClick={(e) => {
          e.stopPropagation();
          onInteract?.("zone-station-1");
        }}
        onPointerOver={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "";
        }}
      >
        <boxGeometry args={[4.0, 2.2, 2.0]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
