"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import ModelOrFallback from "../ModelOrFallback";
import Gopher from "./Gopher";
import { InstancedParts, type Part } from "./instancing";
import type { ScenePalette } from "./palette";
import type { QualityTier } from "./quality";

/** Gopher stand-in, sphere parts (one instanced draw call). */
const GOPHER_SPHERES: Part[] = [
  { p: [0, 1.16, 0.03], s: [0.38, 0.36, 0.36], tone: "warm" }, // head
  { p: [-0.27, 1.48, 0], s: [0.11, 0.11, 0.11], tone: "warm" }, // ear left
  { p: [0.27, 1.48, 0], s: [0.11, 0.11, 0.11], tone: "warm" }, // ear right
  { p: [-0.145, 1.2, 0.32], s: [0.095, 0.1, 0.07], tone: "paper" }, // eye left
  { p: [0.145, 1.2, 0.32], s: [0.095, 0.1, 0.07], tone: "paper" }, // eye right
  { p: [-0.14, 1.2, 0.38], s: [0.045, 0.048, 0.03], tone: "ink" }, // pupil left
  { p: [0.14, 1.2, 0.38], s: [0.045, 0.048, 0.03], tone: "ink" }, // pupil right
  { p: [0, 1.09, 0.385], s: [0.058, 0.045, 0.045], tone: "ink" }, // nose
  { p: [0, 0.58, 0.33], s: [0.3, 0.34, 0.16], tone: "paper" }, // belly
  { p: [-0.19, 0.05, 0.16], s: [0.15, 0.07, 0.22], tone: "warm" }, // foot left
  { p: [0.19, 0.05, 0.16], s: [0.15, 0.07, 0.22], tone: "warm" }, // foot right
  { p: [-0.47, 0.8, 0.1], s: [0.1, 0.1, 0.1], tone: "warm" }, // hand left
  { p: [0.47, 0.8, 0.1], s: [0.1, 0.1, 0.1], tone: "warm" }, // hand right
];

/** Gopher stand-in, capsule parts: body + two arms. */
const GOPHER_CAPSULES: Part[] = [
  { p: [0, 0.62, 0], s: [0.4, 0.34, 0.36], tone: "warm" }, // body
  { p: [-0.5, 0.74, 0.1], s: [0.085, 0.15, 0.085], r: [0, 0, -0.6], tone: "warm" },
  { p: [0.5, 0.74, 0.1], s: [0.085, 0.15, 0.085], r: [0, 0, 0.6], tone: "warm" },
];

/** Gopher stand-in, box parts: two front teeth. */
const GOPHER_TEETH: Part[] = [
  { p: [-0.05, 0.96, 0.335], s: [0.075, 0.11, 0.04], tone: "paper" },
  { p: [0.05, 0.96, 0.335], s: [0.075, 0.11, 0.04], tone: "paper" },
];

/** Procedural Go gopher stand-in (used until a GLB is provided). */
export function GopherStandin({
  palette,
  castShadow,
}: {
  palette: ScenePalette;
  castShadow: boolean;
}) {
  return (
    <group>
      <InstancedParts parts={GOPHER_SPHERES} palette={palette} castShadow={castShadow}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={0.72} metalness={0.02} />
      </InstancedParts>
      <InstancedParts parts={GOPHER_CAPSULES} palette={palette} castShadow={castShadow}>
        <capsuleGeometry args={[1, 1.1, 6, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.72} metalness={0.02} />
      </InstancedParts>
      <InstancedParts parts={GOPHER_TEETH} palette={palette} castShadow={castShadow}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} metalness={0} />
      </InstancedParts>
    </group>
  );
}

const ISLAND_TOP = 0.55;
const ARCH_Z = -1.1;
const GLYPH_Y = 2.72;

type HomeProps = {
  palette: ScenePalette;
  tier: QualityTier;
  reduced: boolean;
  shadow: boolean;
};

/** Footprint meshes left after the gopher easter egg. */
const FOOTPRINTS: [number, number, number][] = [
  [1.6, 0.56, 0.6],
  [1.2, 0.56, 0.9],
  [0.8, 0.56, 1.1],
  [0.4, 0.56, 1.2],
];

/**
 * Home station island: floating platform, signal arch with a floating amber
 * glyph, the procedural gopher mascot and a light pool on the floor.
 */
export default function HomeStation({ palette, tier, reduced, shadow }: HomeProps) {
  const gopherRef = useRef<THREE.Group>(null);
  const glyphRef = useRef<THREE.Mesh>(null);
  const topY = useRef(ISLAND_TOP + 0.02);
  const clicks = useRef(0);
  const spinUntil = useRef(0);
  const squashUntil = useRef(0);
  const runUntil = useRef(0);
  const runStart = useRef(0);
  const footprintsShown = useRef(false);
  const [showFootprints, setShowFootprints] = useState(false);

  // Easter egg 3: typing "go" makes the gopher run across the path.
  useEffect(() => {
    const onRun = () => {
      runStart.current = performance.now() / 1000;
      runUntil.current = runStart.current + 2.2;
    };
    window.addEventListener("immersive:gopher-run", onRun);
    return () => window.removeEventListener("immersive:gopher-run", onRun);
  }, []);

  const handleGopherClick = (event?: { stopPropagation?: () => void }) => {
    event?.stopPropagation?.();
    squashUntil.current = performance.now() / 1000 + 0.35;
    clicks.current += 1;
    if (clicks.current >= 5) {
      clicks.current = 0;
      spinUntil.current = performance.now() / 1000 + 1.2;
      if (!footprintsShown.current) {
        footprintsShown.current = true;
        setShowFootprints(true);
      }
    }
  };

  useFrame((state) => {
    if (reduced) return;
    const t = state.clock.elapsedTime;
    const now = performance.now() / 1000;

    const gopher = gopherRef.current;
    if (gopher) {
      // Base idle bob.
      let y = topY.current + Math.sin(t * 1.6) * 0.05;
      let yaw = -0.21;
      // Squash on click.
      gopher.scale.setScalar(0.95);
      if (now < squashUntil.current) {
        const k = 1 - (squashUntil.current - now) / 0.35;
        gopher.scale.y = 0.95 * (1 - 0.22 * Math.sin(k * Math.PI));
      }
      // Spin easter egg.
      if (now < spinUntil.current) {
        gopher.rotation.y += 0.25;
      } else {
        // Head turn toward cursor (procedural look-at on yaw).
        const fine =
          typeof window !== "undefined" &&
          window.matchMedia("(pointer: fine)").matches;
        if (fine) {
          yaw += state.pointer.x * 0.35;
        }
        gopher.rotation.y = yaw;
      }
      // Run across path easter egg.
      if (now < runUntil.current) {
        const elapsed = now - runStart.current;
        const k = Math.min(1, elapsed / 2.2);
        gopher.position.x = 2.05 - k * 4.1;
        gopher.position.z = 1.05 + Math.sin(k * Math.PI) * 0.4;
        gopher.rotation.y = -Math.PI / 2;
        y = topY.current + Math.abs(Math.sin(elapsed * 8)) * 0.12;
      } else {
        gopher.position.x = 2.05;
        gopher.position.z = 1.05;
      }
      gopher.position.y = y;
      if (!(now < spinUntil.current)) {
        gopher.rotation.z = Math.sin(t * 0.9) * 0.035;
      }
    }

    const glyph = glyphRef.current;
    if (glyph) {
      glyph.rotation.y = t * 0.7;
      glyph.rotation.x = Math.sin(t * 0.5) * 0.18;
      glyph.position.y = GLYPH_Y + Math.sin(t * 1.3) * 0.08;
      const pulse = 1 + Math.sin(t * 2.1) * 0.06;
      glyph.scale.setScalar(pulse);
    }
  });

  const radial = tier === "low" ? 24 : 40;
  const ringSegments = tier === "low" ? 40 : 64;
  const glow = tier === "low" ? 1.4 : 1.7;

  return (
    <group>
      {/* Floating island */}
      <mesh position={[0, 0, 0]} receiveShadow={shadow}>
        <cylinderGeometry args={[4.3, 3.0, 1.1, radial, 1]} />
        <meshStandardMaterial
          color={palette.surface}
          roughness={0.9}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[0, ISLAND_TOP + 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[4.32, 0.045, 6, ringSegments]} />
        <meshStandardMaterial color={palette.edge} roughness={0.5} metalness={0.2} />
      </mesh>
      {tier !== "low" && (
        <mesh position={[0, ISLAND_TOP + 0.015, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.65, 0.02, 4, ringSegments]} />
          <meshBasicMaterial
            color={palette.edge}
            transparent
            opacity={0.4}
            toneMapped={false}
          />
        </mesh>
      )}

      {/* Signal arch */}
      <group position={[0, ISLAND_TOP, ARCH_Z]}>
        <mesh position={[0, 0.09, 0]} castShadow={shadow} receiveShadow={shadow}>
          <boxGeometry args={[3.5, 0.18, 1.15]} />
          <meshStandardMaterial color={palette.surfaceAlt} roughness={0.8} metalness={0.15} />
        </mesh>
        <mesh position={[-1.25, 1.55, 0]} castShadow={shadow} receiveShadow={shadow}>
          <boxGeometry args={[0.6, 3.1, 0.72]} />
          <meshStandardMaterial color={palette.surface} roughness={0.75} metalness={0.12} />
        </mesh>
        <mesh position={[1.25, 1.55, 0]} castShadow={shadow} receiveShadow={shadow}>
          <boxGeometry args={[0.6, 3.1, 0.72]} />
          <meshStandardMaterial color={palette.surface} roughness={0.75} metalness={0.12} />
        </mesh>
        <mesh position={[0, 3.4, 0]} castShadow={shadow} receiveShadow={shadow}>
          <boxGeometry args={[3.72, 0.62, 0.86]} />
          <meshStandardMaterial color={palette.surface} roughness={0.75} metalness={0.12} />
        </mesh>

        {/* Emissive inner strips */}
        <mesh position={[-0.93, 1.52, 0.38]}>
          <boxGeometry args={[0.055, 2.8, 0.055]} />
          <meshStandardMaterial
            color={palette.signal}
            emissive={palette.signal}
            emissiveIntensity={1.7}
            toneMapped={false}
            roughness={0.4}
          />
        </mesh>
        <mesh position={[0.93, 1.52, 0.38]}>
          <boxGeometry args={[0.055, 2.8, 0.055]} />
          <meshStandardMaterial
            color={palette.signal}
            emissive={palette.signal}
            emissiveIntensity={1.7}
            toneMapped={false}
            roughness={0.4}
          />
        </mesh>
        <mesh position={[0, 3.06, 0.38]}>
          <boxGeometry args={[1.92, 0.055, 0.055]} />
          <meshStandardMaterial
            color={palette.signal}
            emissive={palette.signal}
            emissiveIntensity={1.7}
            toneMapped={false}
            roughness={0.4}
          />
        </mesh>
      </group>

      {/* Signal glyph: floating amber octahedron inside the arch */}
      <mesh ref={glyphRef} position={[0, GLYPH_Y, ARCH_Z + 0.35]}>
        <octahedronGeometry args={[0.3, 0]} />
        <meshStandardMaterial
          color={palette.signal}
          emissive={palette.signal}
          emissiveIntensity={2.2}
          toneMapped={false}
          roughness={0.3}
          metalness={0.1}
        />
      </mesh>

      {/* Easter-egg footprints (appear after 5 gopher clicks) */}
      {showFootprints &&
        FOOTPRINTS.map((p, i) => (
          <mesh
            key={i}
            position={p}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <circleGeometry args={[0.12, 12]} />
            <meshBasicMaterial
              color={palette.edge}
              transparent
              opacity={0.55}
              toneMapped={false}
              depthWrite={false}
            />
          </mesh>
        ))}

      {/* Light pool in front of the arch */}
      <mesh
        position={[0, ISLAND_TOP + 0.02, 0.55]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[glow, 28]} />
        <meshBasicMaterial
          color={palette.signal}
          transparent
          opacity={0.09}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Gopher mascot */}
      <group
        ref={gopherRef}
        position={[2.05, ISLAND_TOP + 0.02, 1.05]}
        rotation={[0, -0.21, 0]}
        scale={0.95}
        onClick={handleGopherClick}
        onPointerOver={() => {
          if (typeof document !== "undefined")
            document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (typeof document !== "undefined")
            document.body.style.cursor = "";
        }}
      >
        <ModelOrFallback
          id="gopher"
          fallback={
            <Gopher
              reducedMotion={reduced}
              onClick={handleGopherClick}
            />
          }
        />
      </group>
    </group>
  );
}
