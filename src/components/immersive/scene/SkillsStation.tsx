"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState, useEffect } from "react";
import * as THREE from "three";
import { Billboard } from "@react-three/drei";
import { SKILLS } from "@/data/skills";
import { stationApproach } from "./approach";
import {
  ISLAND_TOP,
  StationIsland,
} from "./instancing";
import type { ScenePalette } from "./palette";
import type { QualityTier } from "./quality";
import { withBasePath } from "@/lib/base-path";
import { Crate, Rock, Tree } from "./props";
import Duck from "./Duck";
import Robot from "./Robot";
import Beetle from "./Beetle";

/** Distinct planet colors (one per category). */
const PLANET_COLORS = ["#f59e0b", "#60a5fa", "#34d399", "#a78bfa"];

/** Planet positions around the island centre. */
const PLANET_POSITIONS: [number, number, number][] = [
  [-2.6, ISLAND_TOP + 1.6, -1.6],
  [2.6, ISLAND_TOP + 1.6, -1.6],
  [-2.6, ISLAND_TOP + 1.6, 1.6],
  [2.6, ISLAND_TOP + 1.6, 1.6],
];

type Props = {
  palette: ScenePalette;
  tier: QualityTier;
  reduced: boolean;
  shadow: boolean;
  progressRef: { current: number };
  onInteract?: (id: string) => void;
  highlightAll?: boolean;
};

export default function SkillsStation({
  palette,
  tier,
  reduced,
  shadow,
  onInteract,
}: Props) {
  const [textures, setTextures] = useState<Record<string, THREE.Texture>>({});
  const activePlanetRef = useRef<string | null>(null);
  const planetRefs = useRef<(THREE.Group | null)[]>([]);
  const planetScaleRefs = useRef<number[]>(SKILLS.map(() => 1));
  const activeUntilRef = useRef(0);
  const tokenGroupRefs = useRef<(THREE.Group | null)[]>([]);

  // Load logo textures (neutral; one texture per unique logo file).
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const unique = new Set<string>();
    SKILLS.forEach((cat) =>
      cat.items.forEach((item) => item.logos.forEach((l) => unique.add(l))),
    );
    const map: Record<string, THREE.Texture> = {};
    let pending = unique.size;
    if (pending === 0) {
      setTextures(map);
      return;
    }
    unique.forEach((logo) => {
      loader.load(
        withBasePath(`/${logo}`),
        (tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          map[logo] = tex;
          pending--;
          if (pending === 0) setTextures({ ...map });
        },
        undefined,
        () => {
          pending--;
          if (pending === 0) setTextures({ ...map });
        },
      );
    });
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const now = performance.now() / 1000;
    if (now > activeUntilRef.current && activePlanetRef.current !== null) {
      activePlanetRef.current = null;
    }
    if (reduced) return;
    // Orbit token groups: active planet orbits faster.
    SKILLS.forEach((cat, pi) => {
      const g = tokenGroupRefs.current[pi];
      if (!g) return;
      const speed = activePlanetRef.current === cat.id ? 1.2 : 0.35;
      g.rotation.y = t * speed;
      // Scale tokens: active planet's tokens grow.
      const targetScale = activePlanetRef.current === cat.id ? 1.25 : activePlanetRef.current ? 0.7 : 1;
      g.scale.setScalar(
        g.scale.x + (targetScale - g.scale.x) * 0.08,
      );
    });
    // Planet scale pulse + bob.
    planetRefs.current.forEach((g, i) => {
      if (!g) return;
      const cat = SKILLS[i];
      const isActive = activePlanetRef.current === cat.id;
      const targetScale = isActive ? 1.3 : 1;
      const s = g.scale.x + (targetScale - g.scale.x) * 0.12;
      g.scale.setScalar(s);
      g.position.y = PLANET_POSITIONS[i][1] + Math.sin(t * 0.8 + i * 1.2) * 0.08;
    });
  });

  const radial = tier === "low" ? 16 : 24;
  const ringSegments = tier === "low" ? 32 : 48;

  return (
    <group position={[32, 1.2, -52]}>
      <StationIsland palette={palette} tier={tier} shadow={shadow} />

      {SKILLS.map((cat, pi) => {
        const pos = PLANET_POSITIONS[pi];
        const color = PLANET_COLORS[pi];
        const tokens = cat.items;
        const orbitRadius = 1.5;
        return (
          <group
            key={cat.id}
            ref={(g) => {
              planetRefs.current[pi] = g;
            }}
            position={pos}
          >
            {/* Planet sphere */}
            <mesh
              onClick={(e) => {
                e.stopPropagation();
                activePlanetRef.current = cat.id;
                activeUntilRef.current = performance.now() / 1000 + 2.5;
                onInteract?.(`skill-planet-${cat.id}`);
              }}
              onPointerOver={() => {
                if (typeof document !== "undefined") document.body.style.cursor = "pointer";
              }}
              onPointerOut={() => {
                if (typeof document !== "undefined") document.body.style.cursor = "";
              }}
            >
              <sphereGeometry args={[0.7, radial, radial]} />
              <meshStandardMaterial
                color={color}
                roughness={0.55}
                metalness={0.2}
                emissive={color}
                emissiveIntensity={0.25}
              />
            </mesh>
            {/* Planet ring */}
            <mesh rotation={[Math.PI / 2.5, 0, 0]}>
              <torusGeometry args={[1.0, 0.04, 8, ringSegments]} />
              <meshStandardMaterial
                color={palette.edge}
                roughness={0.5}
                metalness={0.3}
              />
            </mesh>
            {/* Glow disc */}
            <mesh position={[0, -0.75, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[1.2, 24]} />
              <meshBasicMaterial
                color={color}
                transparent
                opacity={0.12}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>

            {/* Orbiting skill tokens (equal size, data order) */}
            <group
              ref={(g) => {
                tokenGroupRefs.current[pi] = g;
              }}
            >
              {tokens.map((item, ti) => {
                const angle = (ti / tokens.length) * Math.PI * 2;
                const x = Math.cos(angle) * orbitRadius;
                const z = Math.sin(angle) * orbitRadius;
                const logo = item.logos[0];
                const tex = textures[logo];
                return (
                  <group key={item.id} position={[x, 0, z]}>
                    <Billboard>
                      <mesh
                        onClick={(e) => {
                          e.stopPropagation();
                          onInteract?.(`skill-${item.id}`);
                        }}
                        onPointerOver={() => {
                          if (typeof document !== "undefined") document.body.style.cursor = "pointer";
                        }}
                        onPointerOut={() => {
                          if (typeof document !== "undefined") document.body.style.cursor = "";
                        }}
                      >
                        <planeGeometry args={[0.45, 0.45]} />
                        {tex ? (
                          <meshBasicMaterial map={tex} transparent toneMapped={false} />
                        ) : (
                          <meshBasicMaterial color={palette.paper} transparent opacity={0.6} />
                        )}
                      </mesh>
                    </Billboard>
                  </group>
                );
              })}
            </group>
          </group>
        );
      })}

      {/* Duck mascot */}
      <group
        position={[1, ISLAND_TOP, 3]}
        onClick={(e) => {
          e.stopPropagation();
          onInteract?.("char-duck-skills");
        }}
        onPointerOver={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "";
        }}
      >
        <Duck reducedMotion={reduced} />
      </group>
      {/* Robot mascot */}
      <group
        position={[3, ISLAND_TOP, 3]}
        onClick={(e) => {
          e.stopPropagation();
          onInteract?.("char-robot-skills");
        }}
        onPointerOver={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "";
        }}
      >
        <Robot reducedMotion={reduced} />
      </group>
      {/* Beetle mascot */}
      <group
        position={[5, ISLAND_TOP, 3]}
        onClick={(e) => {
          e.stopPropagation();
          onInteract?.("char-beetle-skills");
        }}
        onPointerOver={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "";
        }}
      >
        <Beetle reducedMotion={reduced} />
      </group>

      {/* Dressing */}
      <Rock position={[-3, ISLAND_TOP, 3]} palette={palette} tier={tier} />
      <Crate position={[3, ISLAND_TOP + 0.25, -3]} palette={palette} tier={tier} />
      <Tree position={[-3, ISLAND_TOP, -3]} palette={palette} tier={tier} />

      {/* Station zone hit target */}
      <mesh
        position={[0, ISLAND_TOP + 1.5, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInteract?.("zone-station-5");
        }}
        onPointerOver={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (typeof document !== "undefined") document.body.style.cursor = "";
        }}
      >
        <boxGeometry args={[10, 4, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
