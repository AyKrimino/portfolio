"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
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
import { Antenna, Crate, Rock } from "./props";

const STATION_INDEX = 7;

/** Pedestal + post box body parts. */
const BODY_PARTS: Part[] = [
  { p: [0, 0.6, 0], s: [1.6, 1.2, 1.6], tone: "surface" }, // base
  { p: [0, 1.5, 0], s: [1.2, 0.9, 1.2], tone: "surfaceAlt" }, // post box body
  { p: [0, 2.05, 0.62], s: [1.0, 0.12, 0.18], tone: "surfaceAlt" }, // slot lip
  { p: [0, 1.15, 0.72], s: [0.18, 0.18, 0.06], tone: "paper" }, // flag
];

/** Three beacons: email, github, linkedin. */
const BEACONS: { id: string; pos: [number, number, number] }[] = [
  { id: "email", pos: [-1.6, ISLAND_TOP + 0.5, 0] },
  { id: "github", pos: [0, ISLAND_TOP + 0.5, -1.6] },
  { id: "linkedin", pos: [1.6, ISLAND_TOP + 0.5, 0] },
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
 * Contact station: an endpoint pedestal / post box with three signal beacons
 * (email, GitHub, LinkedIn) that blink in sequence as the camera arrives,
 * plus a small demo screen.
 */
export default function ContactStation({
  palette,
  tier,
  reduced,
  shadow,
  progressRef,
  onInteract,
}: Props) {
  const beaconMats = useRef<THREE.MeshStandardMaterial[]>([]);
  const glowMats = useRef<THREE.MeshBasicMaterial[]>([]);
  const screenRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    const p = progressRef.current ?? 0;
    const a = stationApproach(p, STATION_INDEX, 0.12);
    const t = state.clock.elapsedTime;
    BEACONS.forEach((_, index) => {
      const mat = beaconMats.current[index];
      const glow = glowMats.current[index];
      const phase = t * 1.6 + index * 2.1;
      const blink = reduced ? 1 : 0.6 + 0.4 * Math.sin(phase);
      if (mat) mat.emissiveIntensity = (0.6 + a * 1.2) * blink;
      if (glow) glow.opacity = (0.15 + a * 0.5) * blink;
    });
    if (screenRef.current) {
      screenRef.current.emissiveIntensity = 0.4 + a * 0.8;
    }
  });

  return (
    <group position={[0, 0, -118]}>
      <StationIsland palette={palette} tier={tier} shadow={shadow} />

      <InstancedParts parts={BODY_PARTS} palette={palette} castShadow={shadow} receiveShadow={shadow}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.75} metalness={0.15} />
      </InstancedParts>

      {/* Three signal beacons */}
      {BEACONS.map((beacon, index) => (
        <group key={beacon.id} position={beacon.pos}>
          <mesh position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 1.2, 8]} />
            <meshStandardMaterial
              color={palette.surfaceAlt}
              roughness={0.6}
              metalness={0.2}
            />
          </mesh>
          <mesh
            position={[0, 1.35, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onInteract?.(`contact-${beacon.id}`);
            }}
            onPointerOver={() => {
              if (typeof document !== "undefined") document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              if (typeof document !== "undefined") document.body.style.cursor = "";
            }}
          >
            <sphereGeometry args={[0.22, 16, 12]} />
            <meshStandardMaterial
              ref={(mat) => {
                if (mat) beaconMats.current[index] = mat;
              }}
              color={palette.signal}
              emissive={palette.signal}
              emissiveIntensity={0.6}
              toneMapped={false}
              roughness={0.4}
            />
          </mesh>
          <mesh position={[0, 1.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.55, 24]} />
            <meshBasicMaterial
              ref={(mat) => {
                if (mat) glowMats.current[index] = mat;
              }}
              color={palette.signal}
              transparent
              opacity={0.15}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Demo screen on the pedestal */}
      <mesh position={[0, 1.7, -0.95]}>
        <planeGeometry args={[1.5, 1.0]} />
        <meshStandardMaterial
          ref={screenRef}
          color={palette.paper}
          emissive={palette.signal}
          emissiveIntensity={0.4}
          toneMapped={false}
          roughness={0.5}
        />
      </mesh>
      <mesh position={[0, 1.7, -0.96]}>
        <planeGeometry args={[1.62, 1.12]} />
        <meshStandardMaterial color={palette.surface} roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Base glow pool */}
      <mesh position={[0, ISLAND_TOP + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.8, 24]} />
        <meshBasicMaterial
          color={palette.signal}
          transparent
          opacity={0.08}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {/* Dressing */}
      <Rock position={[-2.2, ISLAND_TOP, 1.6]} palette={palette} tier={tier} />
      <Crate position={[2.2, ISLAND_TOP + 0.25, -1.6]} palette={palette} tier={tier} />
      <Antenna position={[0, ISLAND_TOP, 2.2]} palette={palette} tier={tier} />

      {/* Station zone hit target */}
      <mesh
        position={[0, 1.5, 0]}
        onClick={(e) => { e.stopPropagation(); onInteract?.("zone-station-7"); }}
      >
        <boxGeometry args={[6, 3, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
