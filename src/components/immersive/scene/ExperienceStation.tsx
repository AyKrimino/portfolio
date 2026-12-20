"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { STATION_COUNT } from "../stations";
import { approachAt, stationApproach } from "./approach";
import {
  ISLAND_TOP,
  InstancedParts,
  StationIsland,
  type Part,
} from "./instancing";
import type { ScenePalette } from "./palette";
import type { QualityTier } from "./quality";
import { Antenna, Crate, Rock } from "./props";
import Tux from "./Tux";

const STATION_INDEX = 2;
const STATION_P = STATION_INDEX / (STATION_COUNT - 1);
const RACK_X = [-2.4, 2.4];
const RACK_Z = -0.5;
const LED_COLS = 3;

/** Two server racks: body, recessed front, top cap and plinth. */
const RACK_PARTS: Part[] = RACK_X.flatMap((x): Part[] => [
  { p: [x, 1.95, RACK_Z], s: [1.7, 2.8, 1.0], tone: "surface" },
  { p: [x, 1.95, 0.02], s: [1.4, 2.35, 0.08], tone: "surfaceAlt" },
  { p: [x, 3.42, RACK_Z], s: [1.85, 0.14, 1.15], tone: "surfaceAlt" },
  { p: [x, 0.62, RACK_Z], s: [1.85, 0.14, 1.15], tone: "surfaceAlt" },
]);

type LedProps = {
  palette: ScenePalette;
  tier: QualityTier;
  reduced: boolean;
  progressRef: RefObject<number>;
};

/**
 * Rack LEDs (one instanced mesh). Each rack lights up amber as the camera
 * approaches its station, with a slight stagger between rack 1 and rack 2.
 */
function RackLeds({ palette, tier, reduced, progressRef }: LedProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const rows = tier === "low" ? 4 : 7;
  const count = RACK_X.length * rows * LED_COLS;
  const off = useMemo(() => new THREE.Color(), []);
  const on = useMemo(() => new THREE.Color(), []);
  const tmp = useMemo(() => new THREE.Color(), []);
  const last = useRef<[number, number]>([-1, -1]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    off.copy(palette.surfaceAlt).lerp(palette.ink, 0.55);
    on.copy(palette.signal);
    const dummy = new THREE.Object3D();
    let i = 0;
    for (let r = 0; r < RACK_X.length; r++) {
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < LED_COLS; col++) {
          dummy.position.set(
            RACK_X[r] + (col - 1) * 0.42,
            (rows === 4 ? 1.05 : 0.95) + row * (rows === 4 ? 0.55 : 0.32),
            0.085,
          );
          dummy.scale.set(0.3, 0.06, 0.04);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          mesh.setColorAt(i, off);
          i++;
        }
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    last.current = [-1, -1];
  }, [palette, rows, off, on]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh || !mesh.instanceColor) return;
    const p = progressRef.current ?? 0;
    const a1 = approachAt(p, STATION_P - 0.015, 0.12);
    const a2 = approachAt(p, STATION_P + 0.015, 0.12);
    const t = state.clock.elapsedTime;
    const idle = reduced || (a1 < 0.02 && a2 < 0.02);
    if (
      Math.abs(a1 - last.current[0]) < 0.004 &&
      Math.abs(a2 - last.current[1]) < 0.004 &&
      idle
    ) {
      return;
    }
    last.current = [a1, a2];
    let i = 0;
    for (let r = 0; r < RACK_X.length; r++) {
      const a = r === 0 ? a1 : a2;
      for (let k = 0; k < rows * LED_COLS; k++) {
        const blink = reduced ? 1 : 0.78 + 0.22 * Math.sin(t * 3.1 + i * 1.7);
        tmp.copy(off).lerp(on, Math.min(1, a * blink));
        mesh.setColorAt(i, tmp);
        i++;
      }
    }
    mesh.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, count]}
      frustumCulled={false}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#ffffff" toneMapped={false} />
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
 * Experience station: a corridor of two server racks linked by an amber trace
 * rail. Racks light up as the camera approaches; a pulse runs along the rail.
 */
export default function ExperienceStation({
  palette,
  tier,
  reduced,
  shadow,
  progressRef,
  onInteract,
}: Props) {
  const railRef = useRef<THREE.MeshStandardMaterial>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const litUntil = useRef(0);
  const clicked = useRef(new Set<number>());

  const handleRackClick = (index: number) => {
    clicked.current.add(index);
    if (clicked.current.size >= 2) {
      litUntil.current = performance.now() / 1000 + 10;
      clicked.current.clear();
    }
  };

  useFrame((state) => {
    const p = progressRef.current ?? 0;
    const a = stationApproach(p, STATION_INDEX, 0.12);
    if (railRef.current) {
      const now = performance.now() / 1000;
      const full = now < litUntil.current ? 1 : 0;
      railRef.current.emissiveIntensity = full
        ? 2.6
        : 0.25 + a * 1.15;
    }
    if (pulseRef.current && !reduced) {
      pulseRef.current.position.x =
        -2.4 + ((state.clock.elapsedTime * 0.9) % 1) * 4.8;
    }
  });

  return (
    <group position={[-24, -0.2, -26]}>
      <StationIsland palette={palette} tier={tier} radius={5} shadow={shadow} />

      <InstancedParts
        parts={RACK_PARTS}
        palette={palette}
        castShadow={shadow}
        receiveShadow={shadow}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.75} metalness={0.2} />
      </InstancedParts>

      <RackLeds
        palette={palette}
        tier={tier}
        reduced={reduced}
        progressRef={progressRef}
      />

      {/* Rack hit boxes */}
      {RACK_X.map((x, i) => (
        <mesh
          key={i}
          position={[x, 1.95, 0.02]}
          onClick={(e) => {
            e.stopPropagation();
            onInteract?.(
              i === 0 ? "role-asteroidea-freelance" : "role-asteroidea-internship",
            );
            handleRackClick(i);
          }}
          onPointerOver={() => {
            if (typeof document !== "undefined")
              document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            if (typeof document !== "undefined")
              document.body.style.cursor = "";
          }}
        >
          <boxGeometry args={[1.7, 2.8, 1.0]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}

      {/* Trace rail linking the two racks */}
      <mesh position={[0, ISLAND_TOP + 0.03, 0.95]}>
        <boxGeometry args={[6.9, 0.05, 0.16]} />
        <meshStandardMaterial
          ref={railRef}
          color={palette.signal}
          emissive={palette.signal}
          emissiveIntensity={0.25}
          toneMapped={false}
          roughness={0.4}
        />
      </mesh>
      {tier !== "low" && (
        <mesh ref={pulseRef} position={[0, ISLAND_TOP + 0.07, 0.95]}>
          <boxGeometry args={[0.34, 0.07, 0.22]} />
          <meshBasicMaterial
            color={palette.signal}
            toneMapped={false}
            transparent
            opacity={0.9}
          />
        </mesh>
      )}
      {/* Tux mascot */}
      <group position={[2.0, ISLAND_TOP, 1.6]} onClick={(e) => { e.stopPropagation(); onInteract?.("char-tux-experience"); }} onPointerOver={() => { if (typeof document !== "undefined") document.body.style.cursor = "pointer"; }} onPointerOut={() => { if (typeof document !== "undefined") document.body.style.cursor = ""; }}>
        <Tux reducedMotion={reduced} />
      </group>

      {/* Dressing */}
      <Rock position={[-2.6, ISLAND_TOP, 1.6]} palette={palette} tier={tier} />
      <Crate position={[2.4, ISLAND_TOP + 0.25, -1.4]} palette={palette} tier={tier} />
      <Antenna position={[0, ISLAND_TOP, 2.4]} palette={palette} tier={tier} />

      {/* Station zone hit target */}
      <mesh
        position={[0, 1.5, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInteract?.("zone-station-2");
        }}
        onPointerOver={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "";
        }}
      >
        <boxGeometry args={[8, 3, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
