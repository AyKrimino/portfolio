"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import * as THREE from "three";
import { SKILLS } from "@/data/skills";
import { stationApproach } from "./approach";
import {
  ISLAND_TOP,
  InstancedParts,
  StationIsland,
  type Part,
} from "./instancing";
import type { ScenePalette } from "./palette";
import type { QualityTier } from "./quality";
import { Crate, Rock, Tree } from "./props";
import Duck from "./Duck";
import Robot from "./Robot";
import Beetle from "./Beetle";

const STATION_INDEX = 5;

/** Level → node scale. */
const LEVEL_SCALE: Record<string, number> = {
  advanced: 0.22,
  intermediate: 0.17,
  beginner: 0.12,
};

/** Level → palette tone. */
const LEVEL_TONE: Record<string, keyof ScenePalette> = {
  advanced: "signal",
  intermediate: "warm",
  beginner: "paper",
};

/** Four category hubs around the island centre. */
const HUBS: { id: string; label: string; pos: [number, number, number] }[] = [
  { id: "languages", label: "Languages", pos: [-2.6, ISLAND_TOP + 1.5, -1.6] },
  { id: "frameworks", label: "Frameworks", pos: [2.6, ISLAND_TOP + 1.5, -1.6] },
  { id: "databases", label: "Databases", pos: [-2.6, ISLAND_TOP + 1.5, 1.6] },
  { id: "tools", label: "Tools", pos: [2.6, ISLAND_TOP + 1.5, 1.6] },
];

/** Build one instanced node per skill, positioned in a ring around its hub. */
type Node = { p: [number, number, number]; s: number; tone: keyof ScenePalette; skillId: string };

function buildNodes(): Node[] {
  const nodes: Node[] = [];
  const hubMap = Object.fromEntries(HUBS.map((hub) => [hub.id, hub]));
  for (const category of SKILLS) {
    const hub = hubMap[category.id];
    if (!hub) continue;
    const items = category.items;
    const radius = 1.5 + Math.min(0.6, items.length * 0.05);
    items.forEach((item, index) => {
      const angle = (index / items.length) * Math.PI * 2;
      nodes.push({
        p: [
          hub.pos[0] + Math.cos(angle) * radius,
          hub.pos[1] + Math.sin(index * 0.7) * 0.25,
          hub.pos[2] + Math.sin(angle) * radius,
        ],
        s: LEVEL_SCALE[item.level] ?? 0.14,
        tone: LEVEL_TONE[item.level] ?? "paper",
        skillId: item.id,
      });
    });
  }
  return nodes;
}

const NODES = buildNodes();

const NODE_PARTS: Part[] = NODES.map((node) => ({
  p: node.p,
  s: [node.s, node.s, node.s],
  tone: node.tone,
}));

/** Hub pedestal parts (one per hub). */
const HUB_PARTS: Part[] = HUBS.flatMap((hub) => [
  { p: [hub.pos[0], ISLAND_TOP + 0.35, hub.pos[2]], s: [0.5, 0.7, 0.5], tone: "surface" },
  { p: [hub.pos[0], ISLAND_TOP + 0.85, hub.pos[2]], s: [0.85, 0.12, 0.85], tone: "surfaceAlt" },
]);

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
 * Skills station: four category hubs with skill nodes orbiting each hub.
 * Node size and colour reflect the skill level. Hubs brighten on approach.
 */
export default function SkillsStation({
  palette,
  tier,
  reduced,
  shadow,
  progressRef,
  onInteract,
}: Props) {
  const hubsRef = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.Group>(null);
  const glowRefs = useRef<THREE.MeshBasicMaterial[]>([]);

  useFrame((state) => {
    const p = progressRef.current ?? 0;
    const a = stationApproach(p, STATION_INDEX, 0.12);
    const t = state.clock.elapsedTime;

    if (nodesRef.current && !reduced) {
      nodesRef.current.rotation.y = t * 0.12;
    }
    if (hubsRef.current && !reduced) {
      hubsRef.current.rotation.y = Math.sin(t * 0.4) * 0.05;
    }
    for (const mat of glowRefs.current) {
      if (mat) mat.opacity = 0.15 + a * 0.7;
    }
  });

  return (
    <group position={[32, 1.2, -52]}>
      <StationIsland palette={palette} tier={tier} shadow={shadow} />

      <InstancedParts parts={HUB_PARTS} palette={palette} castShadow={shadow} receiveShadow={shadow}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.75} metalness={0.15} />
      </InstancedParts>

      {/* Hub glow discs */}
      {HUBS.map((hub, index) => (
        <mesh
          key={hub.id}
          position={[hub.pos[0], hub.pos[1] + 0.05, hub.pos[2]]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[0.9, 24]} />
          <meshBasicMaterial
            ref={(mat) => {
              if (mat) glowRefs.current[index] = mat;
            }}
            color={palette.signal}
            transparent
            opacity={0.15}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Skill nodes (instanced) */}
      <group ref={nodesRef}>
        <InstancedParts parts={NODE_PARTS} palette={palette} castShadow={shadow}>
          <sphereGeometry args={[1, tier === "low" ? 8 : 12, tier === "low" ? 6 : 10]} />
          <meshStandardMaterial color="#ffffff" roughness={0.5} metalness={0.1} />
        </InstancedParts>
        {/* Per-node hit targets */}
        {NODES.map((node) => (
          <mesh
            key={node.skillId}
            position={node.p}
            onClick={(e) => {
              e.stopPropagation();
              onInteract?.(`skill-${node.skillId}`);
            }}
            onPointerOver={() => {
              if (typeof document !== "undefined") document.body.style.cursor = "pointer";
            }}
            onPointerOut={() => {
              if (typeof document !== "undefined") document.body.style.cursor = "";
            }}
          >
            <sphereGeometry args={[node.s * 1.6, 8, 6]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* Connecting lines from each hub to its nodes (medium/high only) */}
      {tier !== "low" && (
        <group>
          {NODES.map((node, index) => {
            const hub = HUBS.find((h) => {
              // find nearest hub
              let best = HUBS[0];
              let bestD = Infinity;
              for (const candidate of HUBS) {
                const d =
                  (candidate.pos[0] - node.p[0]) ** 2 +
                  (candidate.pos[2] - node.p[2]) ** 2;
                if (d < bestD) {
                  bestD = d;
                  best = candidate;
                }
              }
              return best === h;
            });
            if (!hub) return null;
            const mid: [number, number, number] = [
              (hub.pos[0] + node.p[0]) / 2,
              (hub.pos[1] + node.p[1]) / 2,
              (hub.pos[2] + node.p[2]) / 2,
            ];
            const dx = node.p[0] - hub.pos[0];
            const dy = node.p[1] - hub.pos[1];
            const dz = node.p[2] - hub.pos[2];
            const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
            const yaw = Math.atan2(dx, dz);
            const pitch = Math.asin(dy / Math.max(0.001, len));
            return (
              <mesh
                key={index}
                position={mid}
                rotation={[pitch, yaw, 0]}
              >
                <cylinderGeometry args={[0.012, 0.012, len, 6]} />
                <meshBasicMaterial
                  color={palette.edge}
                  transparent
                  opacity={0.35}
                  toneMapped={false}
                />
              </mesh>
            );
          })}
        </group>
      )}
      {/* Duck mascot */}
      <group position={[1, ISLAND_TOP, 3]} onClick={(e) => { e.stopPropagation(); onInteract?.("char-duck-skills"); }} onPointerOver={() => { if (typeof document !== "undefined") document.body.style.cursor = "pointer"; }} onPointerOut={() => { if (typeof document !== "undefined") document.body.style.cursor = ""; }}>
        <Duck reducedMotion={reduced} />
      </group>
      {/* Robot mascot */}
      <group position={[3, ISLAND_TOP, 3]} onClick={(e) => { e.stopPropagation(); onInteract?.("char-robot-skills"); }} onPointerOver={() => { if (typeof document !== "undefined") document.body.style.cursor = "pointer"; }} onPointerOut={() => { if (typeof document !== "undefined") document.body.style.cursor = ""; }}>
        <Robot reducedMotion={reduced} />
      </group>
      {/* Beetle mascot */}
      <group position={[5, ISLAND_TOP, 3]} onClick={(e) => { e.stopPropagation(); onInteract?.("char-beetle-skills"); }} onPointerOver={() => { if (typeof document !== "undefined") document.body.style.cursor = "pointer"; }} onPointerOut={() => { if (typeof document !== "undefined") document.body.style.cursor = ""; }}>
        <Beetle reducedMotion={reduced} />
      </group>

      {/* Dressing */}
      <Rock position={[-3, ISLAND_TOP, 3]} palette={palette} tier={tier} />
      <Crate position={[3, ISLAND_TOP + 0.25, -3]} palette={palette} tier={tier} />
      <Tree position={[-3, ISLAND_TOP, -3]} palette={palette} tier={tier} />

      {/* Station zone hit target */}
      <mesh
        position={[0, ISLAND_TOP + 1.5, 0]}
        onClick={(e) => { e.stopPropagation(); onInteract?.("zone-station-5"); }}
        onPointerOver={() => { if (typeof document !== "undefined") document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { if (typeof document !== "undefined") document.body.style.cursor = ""; }}
      >
        <boxGeometry args={[8, 4, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
