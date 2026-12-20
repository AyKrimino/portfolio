"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState, useEffect, useMemo } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { SKILLS } from "@/data/skills";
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

const ORBIT_RADIUS = 1.5;
const TOKEN_SIZE = 0.42;
const CELL = 96;
const ATLAS_COLS = 8;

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
  const [activePlanet, setActivePlanet] = useState<string | null>(null);
  const activePlanetRef = useRef<string | null>(null);
  useEffect(() => {
    activePlanetRef.current = activePlanet;
  }, [activePlanet]);
  const activeUntilRef = useRef(0);
  const planetRefs = useRef<(THREE.Group | null)[]>([]);
  const tokenMeshRefs = useRef<(THREE.InstancedMesh | null)[]>([]);
  const tokenBaseAngles = useRef<number[][]>(SKILLS.map((c) => c.items.map((_, ti) => (ti / Math.max(1, c.items.length)) * Math.PI * 2)));
  const zoomedInRef = useRef(false);

  // Texture atlas: rasterize unique first-logos into a grid.
  const [atlas, setAtlas] = useState<THREE.CanvasTexture | null>(null);
  const [cellUv, setCellUv] = useState<Record<string, [number, number, number, number]>>({});

  useEffect(() => {
    // Collect unique first logos in data order.
    const logos: string[] = [];
    const seen = new Set<string>();
    SKILLS.forEach((cat) => {
      cat.items.forEach((item) => {
        const logo = item.logos[0];
        if (logo && !seen.has(logo)) {
          seen.add(logo);
          logos.push(logo);
        }
      });
    });
    const cols = ATLAS_COLS;
    const rows = Math.ceil(logos.length / cols);
    const width = cols * CELL;
    const height = Math.max(1, rows) * CELL;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    const map: Record<string, [number, number, number, number]> = {};
    let pending = logos.length;
    if (pending === 0) {
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.flipY = false;
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearFilter;
      setAtlas(tex);
      setCellUv(map);
      return;
    }
    logos.forEach((logo, i) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = col * CELL;
        const y = row * CELL;
        // contain-fit into cell with padding
        const pad = 8;
        const avail = CELL - pad * 2;
        const iw = img.naturalWidth || CELL;
        const ih = img.naturalHeight || CELL;
        const scale = Math.min(avail / iw, avail / ih);
        const dw = iw * scale;
        const dh = ih * scale;
        const dx = x + (CELL - dw) / 2;
        const dy = y + (CELL - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
        map[logo] = [x / width, (height - y - CELL) / height, CELL / width, CELL / height];
        pending--;
        if (pending === 0) {
          const tex = new THREE.CanvasTexture(canvas);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.flipY = false;
          tex.generateMipmaps = false;
          tex.minFilter = THREE.LinearFilter;
          setAtlas(tex);
          setCellUv(map);
        }
      };
      img.onerror = () => {
        pending--;
        if (pending === 0) {
          const tex = new THREE.CanvasTexture(canvas);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.flipY = false;
          tex.generateMipmaps = false;
          tex.minFilter = THREE.LinearFilter;
          setAtlas(tex);
          setCellUv(map);
        }
      };
      img.src = withBasePath(`/${logo}`);
    });
  }, []);

  // Store cell index per item for instance attribute.
  // Instanced mesh setup: set instance count and attribute.
  useEffect(() => {
    SKILLS.forEach((cat, pi) => {
      const mesh = tokenMeshRefs.current[pi];
      if (!mesh || !atlas) return;
      const n = cat.items.length;
      // build aAtlas attribute
      const arr = new Float32Array(n * 4);
      cat.items.forEach((item, ti) => {
        const logo = item.logos[0];
        const uv = cellUv[logo];
        if (uv) {
          arr[ti * 4 + 0] = uv[0];
          arr[ti * 4 + 1] = uv[1];
          arr[ti * 4 + 2] = uv[2];
          arr[ti * 4 + 3] = uv[3];
        } else {
          arr[ti * 4 + 0] = 0;
          arr[ti * 4 + 1] = 0;
          arr[ti * 4 + 2] = 1;
          arr[ti * 4 + 3] = 1;
        }
      });
      const attr = new THREE.InstancedBufferAttribute(arr, 4);
      mesh.geometry.setAttribute("aAtlas", attr);
    });
  }, [atlas, cellUv]);

  // Custom shader material for billboarding + atlas sampling.
  const tokenMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: { map: { value: atlas } },
      vertexShader: `
        attribute vec4 aAtlas;
        varying vec2 vUv;
        void main() {
          // instance matrix translation = token center
          vec4 center = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          vec4 mvCenter = modelViewMatrix * center;
          // per-instance scale (uniform)
          float scl = length(instanceMatrix[0].xyz);
          // billboard: offset in view space
          mvCenter.xy += position.xy * scl;
          gl_Position = projectionMatrix * mvCenter;
          vUv = uv * aAtlas.zw + aAtlas.xy;
        }
      `,
      fragmentShader: `
        uniform sampler2D map;
        varying vec2 vUv;
        void main() {
          vec4 c = texture2D(map, vUv);
          if (c.a < 0.02) discard;
          gl_FragColor = c;
        }
      `,
      transparent: true,
      depthWrite: true,
      toneMapped: false,
    });
  }, [atlas]);

  // Update uniform when atlas ready.
  useEffect(() => {
    if (atlas) tokenMaterial.uniforms.map.value = atlas;
  }, [atlas, tokenMaterial]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const now = performance.now() / 1000;
    if (now > activeUntilRef.current && activePlanetRef.current !== null) {
      setActivePlanet(null);
    }
    // Semantic zoom: tokens visible when camera is close to station or a planet is active.
    const cam = state.camera.position;
    const dx = cam.x - 32;
    const dy = cam.y - 1.2;
    const dz = cam.z + 52;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    zoomedInRef.current = dist < 22;

    // Planet scale pulse + bob; token orbit.
    SKILLS.forEach((cat, pi) => {
      const g = planetRefs.current[pi];
      if (g) {
        const isActive = activePlanetRef.current === cat.id;
        const targetScale = isActive ? 1.3 : 1;
        const s = g.scale.x + (targetScale - g.scale.x) * (reduced ? 1 : 0.12);
        if (reduced) g.scale.setScalar(targetScale);
        else g.scale.setScalar(s);
        g.position.y = PLANET_POSITIONS[pi][1] + (reduced ? 0 : Math.sin(t * 0.8 + pi * 1.2) * 0.08);
      }

      // Token mesh visibility + positions.
      const mesh = tokenMeshRefs.current[pi];
      if (mesh) {
                  const show = zoomedInRef.current || activePlanetRef.current === cat.id;
        mesh.visible = show;
        if (show) {
          const speed = activePlanetRef.current === cat.id ? 1.2 : 0.35;
          const groupRot = reduced ? 0 : t * speed;
          const targetScale = activePlanetRef.current === cat.id ? 1.25 : activePlanetRef.current ? 0.7 : 1;
          const dummy = new THREE.Object3D();
          cat.items.forEach((item, ti) => {
            const angle = tokenBaseAngles.current[pi][ti] + groupRot;
            const x = Math.cos(angle) * ORBIT_RADIUS;
            const z = Math.sin(angle) * ORBIT_RADIUS;
            dummy.position.set(x, 0, z);
            dummy.rotation.set(0, 0, 0);
            const sc = TOKEN_SIZE * (reduced ? 1 : targetScale);
            dummy.scale.setScalar(sc);
            dummy.updateMatrix();
            mesh.setMatrixAt(ti, dummy.matrix);
          });
          mesh.instanceMatrix.needsUpdate = true;
        }
      }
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
                setActivePlanet(cat.id);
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

            {/* Station-like label */}
            <Html
              position={[0, 1.05, 0]}
              center
              distanceFactor={12}
              style={{ pointerEvents: "none" }}
            >
              <div
                style={{
                  background: "color-mix(in oklch, var(--card) 85%, transparent)",
                  border: "1px solid color-mix(in oklch, var(--border) 60%, transparent)",
                  borderRadius: "4px",
                  padding: "2px 8px",
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "var(--foreground)",
                  whiteSpace: "nowrap",
                  backdropFilter: "blur(4px)",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    width: "6px",
                    height: "6px",
                    borderRadius: "9999px",
                    background: color,
                    marginRight: "6px",
                    verticalAlign: "middle",
                  }}
                />
                {cat.label}
              </div>
            </Html>

            {/* Orbiting skill tokens via texture atlas + InstancedMesh */}
            <instancedMesh
              ref={(m) => {
                tokenMeshRefs.current[pi] = m;
              }}
              args={[undefined, undefined, tokens.length]}
              onClick={(e) => {
                e.stopPropagation();
                const idx = e.instanceId;
                if (idx === undefined || idx === null) return;
                const item = tokens[idx];
                if (item) onInteract?.(`skill-${item.id}`);
              }}
              onPointerOver={(e) => {
                if (e.instanceId !== undefined && e.instanceId !== null) {
                  if (typeof document !== "undefined") document.body.style.cursor = "pointer";
                }
              }}
              onPointerOut={() => {
                if (typeof document !== "undefined") document.body.style.cursor = "";
              }}
            >
              <planeGeometry args={[1, 1]} />
              <primitive object={tokenMaterial} attach="material" />
            </instancedMesh>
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
