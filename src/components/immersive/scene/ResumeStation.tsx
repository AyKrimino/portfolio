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
import { Crate, Rock, Signpost } from "./props";

const STATION_INDEX = 6;
const SHEET_COUNT = 6;

/** Lectern body parts. */
const BODY_PARTS: Part[] = [
  { p: [0, 0.55, 0], s: [1.6, 1.1, 1.2], tone: "surface" }, // base
  { p: [0, 1.6, -0.15], s: [0.22, 2.0, 0.22], tone: "surfaceAlt" }, // stem
  { p: [0, 2.7, 0], s: [2.4, 0.14, 1.6], tone: "surfaceAlt" }, // top
  { p: [0, 2.85, 0.4], s: [2.0, 0.06, 0.9], tone: "surface" }, // lip
];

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
 * Resume station: a lectern holding a glowing document frame, with floating
 * page sheets that flutter as the camera approaches.
 */
export default function ResumeStation({
  palette,
  tier,
  reduced,
  shadow,
  progressRef,
  onInteract,
}: Props) {
  const frameRef = useRef<THREE.MeshStandardMaterial>(null);
  const glowRef = useRef<THREE.MeshBasicMaterial>(null);
  const sheetsRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const p = progressRef.current ?? 0;
    const a = stationApproach(p, STATION_INDEX, 0.12);
    const t = state.clock.elapsedTime;
    if (frameRef.current) {
      frameRef.current.emissiveIntensity = 0.6 + a * 1.4;
    }
    if (glowRef.current) {
      glowRef.current.opacity = 0.12 + a * 0.6;
    }
    const mesh = sheetsRef.current;
    if (mesh && !reduced) {
      for (let i = 0; i < SHEET_COUNT; i++) {
        const phase = t * 0.6 + i * 1.1;
        dummy.position.set(
          Math.sin(phase * 0.7 + i) * 1.5,
          ISLAND_TOP + 2.4 + Math.sin(phase) * 0.35 + (i % 3) * 0.2,
          Math.cos(phase * 0.5 + i * 0.7) * 1.0,
        );
        dummy.rotation.set(
          Math.sin(phase * 0.8) * 0.15,
          phase * 0.3 + i * 0.4,
          Math.cos(phase * 0.6) * 0.12,
        );
        dummy.scale.set(1.1, 0.03, 0.85);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group position={[-6, 0.3, -100]}>
      <StationIsland palette={palette} tier={tier} shadow={shadow} />

      <InstancedParts parts={BODY_PARTS} palette={palette} castShadow={shadow} receiveShadow={shadow}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.75} metalness={0.15} />
      </InstancedParts>

      {/* Glowing document frame */}
      <mesh position={[0, 3.15, 0.55]}>
        <planeGeometry args={[1.9, 2.5]} />
        <meshStandardMaterial
          ref={frameRef}
          color={palette.signal}
          emissive={palette.signal}
          emissiveIntensity={0.6}
          toneMapped={false}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, 3.15, 0.56]}>
        <planeGeometry args={[1.6, 2.2]} />
        <meshBasicMaterial color={palette.paper} toneMapped={false} />
      </mesh>

      {/* Glow disc behind the frame */}
      <mesh position={[0, 3.15, 0.3]} rotation={[0, 0, 0]}>
        <circleGeometry args={[1.6, 32]} />
        <meshBasicMaterial
          ref={glowRef}
          color={palette.signal}
          transparent
          opacity={0.12}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Floating page sheets */}
      <instancedMesh
        ref={sheetsRef}
        args={[undefined, undefined, SHEET_COUNT]}
        frustumCulled={false}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={palette.paper}
          roughness={0.8}
          metalness={0}
          transparent
          opacity={0.85}
        />
      </instancedMesh>

      {/* Base glow pool on island */}
      <mesh position={[0, ISLAND_TOP + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.6, 24]} />
        <meshBasicMaterial
          color={palette.signal}
          transparent
          opacity={0.08}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {/* Lectern hit target */}
      <mesh
        position={[0, 2.0, 0]}
        onClick={(e) => { e.stopPropagation(); onInteract?.("resume-main"); }}
        onPointerOver={() => { if (typeof document !== "undefined") document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { if (typeof document !== "undefined") document.body.style.cursor = ""; }}
      >
        <boxGeometry args={[2.6, 3.0, 1.8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Dressing */}
      <Rock position={[-2, ISLAND_TOP, 1.6]} palette={palette} tier={tier} />
      <Crate position={[2, ISLAND_TOP + 0.25, -1.4]} palette={palette} tier={tier} />
      <Signpost position={[0, ISLAND_TOP, 2.2]} palette={palette} tier={tier} />

      {/* Station zone hit target */}
      <mesh
        position={[0, 1.5, 0]}
        onClick={(e) => { e.stopPropagation(); onInteract?.("zone-station-6"); }}
      >
        <boxGeometry args={[6, 3, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
