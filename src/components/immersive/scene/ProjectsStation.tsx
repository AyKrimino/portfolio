"use client";

import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import * as THREE from "three";
import { projects } from "@/data/projects";
import ModelOrFallback from "../ModelOrFallback";
import { stationApproach } from "./approach";
import { InstancedParts, StationIsland, type Part, type Vec3 } from "./instancing";
import type { ScenePalette } from "./palette";
import {
  DIORAMA_FLOOR_Y,
  DIORAMA_SLOTS,
  PROJECTS_ISLAND_RADIUS,
  PROJECTS_STATION,
} from "./projects-layout";
import type { QualityTier } from "./quality";
import { Antenna, Crate, Rock, Tree } from "./props";

const STATION_INDEX = 4;
const Y0 = DIORAMA_FLOOR_Y;
const PAD_HEIGHT = 0.12;

/** Featured diorama indices from the data file (isFeatured), in data order. */
const FEATURED = projects
  .map((project, index) => (project.isFeatured ? index : -1))
  .filter((index) => index >= 0);

/**
 * Static bodies of all seven dioramas (pads, posts, shelves, desks …) in
 * island-local coordinates. Moving parts are separate meshes in `Diorama`.
 */
function dioramaStaticParts(): Part[][] {
  return DIORAMA_SLOTS.map((slot, index) => {
    const x = slot.x;
    const z = slot.z;
    const parts: Part[] = [];
    const box = (
      lx: number,
      ly: number,
      lz: number,
      sx: number,
      sy: number,
      sz: number,
      tone: keyof ScenePalette,
      r?: Vec3,
    ) => {
      parts.push({ p: [x + lx, Y0 + ly, z + lz], s: [sx, sy, sz], tone, r });
    };

    // Base pad under every diorama (top sits at Y0; pad spans below it).
    parts.push({
      p: [x, Y0 - PAD_HEIGHT / 2, z],
      s: [2.0, PAD_HEIGHT, 1.5],
      tone: "surfaceAlt",
    });

    if (index === 0) {
      // POSIFY — parking barrier post + ticket kiosk body.
      box(-0.62, 0.5, 0.05, 0.22, 1.0, 0.22, "surface");
      box(-0.62, 0.07, 0.05, 0.42, 0.14, 0.42, "surfaceAlt");
      box(0.55, 0.55, 0.0, 0.56, 1.1, 0.44, "surface");
      box(0.55, 1.13, 0.0, 0.66, 0.06, 0.52, "surfaceAlt");
      box(0.55, 0.62, 0.225, 0.34, 0.05, 0.03, "ink");
    } else if (index === 1) {
      // SysAct — retro terminal base, body and keyboard.
      box(0, 0.08, 0.12, 0.92, 0.16, 0.72, "surfaceAlt");
      box(0, 0.62, 0.0, 0.78, 0.92, 0.5, "surface");
      box(0, 0.2, 0.36, 0.74, 0.06, 0.2, "surfaceAlt");
      box(0, 0.66, 0.245, 0.62, 0.46, 0.03, "ink");
      // Two dim text lines on the terminal screen.
      box(-0.04, 0.78, 0.262, 0.34, 0.025, 0.01, "edge");
      box(-0.09, 0.71, 0.262, 0.24, 0.025, 0.01, "edge");
    } else if (index === 2) {
      // AyatAlHaqq — stand, book cover and the left page.
      box(0, 0.06, 0, 0.8, 0.12, 0.6, "surfaceAlt");
      box(0, 0.34, -0.02, 0.42, 0.56, 0.4, "surface");
      box(0, 0.66, 0.0, 1.04, 0.05, 0.64, "warm");
      box(-0.24, 0.72, 0.0, 0.44, 0.045, 0.56, "paper", [0, 0, 0.18]);
      box(0, 0.72, 0.29, 0.06, 0.03, 0.16, "signal");
    } else if (index === 3) {
      // Classroom LMS — blackboard on legs, chalk tray and a desk.
      box(-0.05, 0.27, -0.34, 0.08, 0.55, 0.08, "surface");
      box(0.48, 0.27, -0.34, 0.08, 0.55, 0.08, "surface");
      box(-0.02, 0.27, -0.34, 0.08, 0.55, 0.08, "surface");
      box(-0.05, 0.95, -0.32, 1.24, 0.84, 0.08, "surfaceAlt");
      box(-0.05, 0.95, -0.27, 1.1, 0.7, 0.04, "ink");
      box(-0.05, 0.5, -0.24, 1.16, 0.06, 0.12, "surface");
      box(0.3, 0.44, 0.34, 0.72, 0.06, 0.4, "surfaceAlt");
      box(0.02, 0.21, 0.2, 0.07, 0.38, 0.07, "surface");
      box(0.58, 0.21, 0.2, 0.07, 0.38, 0.07, "surface");
      box(0.02, 0.21, 0.48, 0.07, 0.38, 0.07, "surface");
      box(0.58, 0.21, 0.48, 0.07, 0.38, 0.07, "surface");
      box(0.3, 0.49, 0.32, 0.3, 0.04, 0.22, "paper");
    } else if (index === 4) {
      // ResumeGen — document press frame and paper sheet.
      box(0, 0.06, 0.0, 1.16, 0.12, 0.62, "surfaceAlt");
      box(-0.46, 0.56, -0.05, 0.12, 0.9, 0.2, "surface");
      box(0.46, 0.56, -0.05, 0.12, 0.9, 0.2, "surface");
      box(0, 1.05, -0.05, 1.0, 0.12, 0.28, "surface");
      box(0, 0.145, 0.08, 0.56, 0.025, 0.38, "paper");
      box(0, 0.14, 0.48, 0.7, 0.04, 0.2, "surfaceAlt");
    } else if (index === 5) {
      // ClassicPhp Store — shop shelf with products and a cart basket.
      box(-0.3, 0.55, -0.28, 1.1, 1.0, 0.06, "surface");
      box(-0.3, 0.33, -0.12, 1.1, 0.05, 0.3, "surfaceAlt");
      box(-0.3, 0.66, -0.12, 1.1, 0.05, 0.3, "surfaceAlt");
      box(-0.3, 0.98, -0.12, 1.1, 0.05, 0.3, "surfaceAlt");
      box(-0.84, 0.65, -0.13, 0.06, 0.86, 0.3, "surface");
      box(0.24, 0.65, -0.13, 0.06, 0.86, 0.3, "surface");
      box(-0.62, 0.47, -0.1, 0.22, 0.22, 0.2, "paper");
      box(-0.3, 0.45, -0.1, 0.18, 0.18, 0.18, "warm");
      box(-0.04, 0.44, -0.1, 0.14, 0.16, 0.16, "signal");
      box(-0.6, 0.78, -0.1, 0.2, 0.18, 0.2, "warm");
      box(-0.26, 0.77, -0.1, 0.2, 0.16, 0.2, "paper");
      box(0.58, 0.5, 0.3, 0.5, 0.3, 0.36, "surfaceAlt");
      box(0.86, 0.74, 0.3, 0.05, 0.48, 0.05, "surface");
      box(0.92, 0.99, 0.3, 0.22, 0.05, 0.05, "surfaceAlt");
      box(0.58, 0.64, 0.3, 0.54, 0.04, 0.4, "signal");
    } else {
      // Donation System — coin box, lid, slot and front plate.
      box(0, 0.06, 0, 0.92, 0.12, 0.72, "surfaceAlt");
      box(0, 0.46, 0, 0.74, 0.8, 0.56, "surface");
      box(0, 0.9, 0, 0.82, 0.08, 0.64, "surfaceAlt");
      box(0, 0.945, 0.02, 0.32, 0.02, 0.08, "ink");
      box(0, 0.55, 0.285, 0.42, 0.26, 0.02, "surfaceAlt");
      box(0, 0.55, 0.3, 0.14, 0.14, 0.015, "signal");
    }

    return parts;
  });
}

const STATIC_PARTS_BY_DIORAMA = dioramaStaticParts();

type DioramaProps = {
  index: number;
  palette: ScenePalette;
  tier: QualityTier;
  reduced: boolean;
  shadow: boolean;
  progressRef: RefObject<number>;
  focused: boolean;
  hovered: boolean;
};

/** One diorama: its one moving part, animated by approach, hover and focus. */
function Diorama({
  index,
  palette,
  tier,
  reduced,
  shadow,
  progressRef,
  focused,
  hovered,
}: DioramaProps) {
  const slot = DIORAMA_SLOTS[index];
  const armRef = useRef<THREE.Group>(null);
  const screenMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ticketRef = useRef<THREE.Mesh>(null);
  const cursorRef = useRef<THREE.Mesh>(null);
  const pageRef = useRef<THREE.Mesh>(null);
  const chalkRef = useRef<THREE.Mesh>(null);
  const pressRef = useRef<THREE.Group>(null);
  const wheelRef = useRef<THREE.Group>(null);
  const coinRef = useRef<THREE.Mesh>(null);
  const coinMatRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    const p = progressRef.current ?? 0;
    const approach = stationApproach(p, STATION_INDEX, 0.12);
    const t = state.clock.elapsedTime;
    const w = Math.max(approach, focused ? 1 : 0, hovered ? 1 : 0);
    const motion = reduced ? 0 : 1;

    if (index === 0) {
      // Barrier arm swings slowly, lifts as the camera nears or on hover/focus.
      if (armRef.current) {
        const idle = Math.sin(t * 0.9) * 0.06 * motion;
        const lift = -1.05 - (focused ? 0.12 : 0) + Math.sin(t * 1.5) * 0.05 * motion;
        armRef.current.rotation.z = (idle * (1 - w) + lift * w) * motion;
      }
      if (screenMatRef.current) {
        const flicker = reduced
          ? 1
          : 0.85 + 0.15 * Math.sin(t * 6.7) * Math.sin(t * 2.3);
        screenMatRef.current.emissiveIntensity = (0.35 + w * 0.95) * flicker;
      }
      if (ticketRef.current) {
        ticketRef.current.position.z = 0.18 + w * 0.16 * motion;
        ticketRef.current.position.y = 0.58 - w * 0.15 * motion;
      }
    } else if (index === 1) {
      // Terminal cursor blinks at idle and scrolls down the screen when awake.
      if (cursorRef.current) {
        if (reduced) {
          cursorRef.current.position.y = 0.82;
          cursorRef.current.visible = true;
        } else {
          cursorRef.current.visible = Math.sin(t * (3 + w * 5)) > -0.2;
          cursorRef.current.position.y =
            w > 0.05 ? 0.86 - ((t * (0.35 + w * 0.5)) % 1) * 0.36 : 0.82;
        }
      }
    } else if (index === 2) {
      // Book page breathes at idle and turns over when awake.
      if (pageRef.current) {
        const breathe = Math.sin(t * 1.2) * 0.03 * motion;
        const turn = (Math.sin(t * 1.6 - Math.PI / 2) * 0.5 + 0.5) * 2.0;
        pageRef.current.rotation.z = -0.18 + breathe * (1 - w) + w * turn * motion;
      }
    } else if (index === 3) {
      // Chalk slides along the tray.
      if (chalkRef.current) {
        const speed = 0.5 + w * 0.9;
        const amp = 0.06 + w * 0.4;
        chalkRef.current.position.x = -0.05 + Math.sin(t * speed) * amp * motion;
      }
    } else if (index === 4) {
      // Press head bobs slowly and presses down when awake.
      if (pressRef.current) {
        const bob = Math.sin(t * 0.8) * 0.02 * motion;
        const press = 0.16 + Math.sin(t * 3.2) * 0.07 * motion;
        pressRef.current.position.y = 0.62 - bob * (1 - w) - w * press;
      }
    } else if (index === 5) {
      // Cart wheel spins slowly, faster when awake.
      if (wheelRef.current) {
        wheelRef.current.rotation.z = -t * (0.35 + w * 1.7) * motion;
      }
    } else if (index === 6) {
      // Coin hovers with a glint; it drops toward the slot when awake.
      if (coinRef.current) {
        coinRef.current.position.y =
          1.42 - w * 0.4 * motion + Math.sin(t * 1.4) * 0.05 * motion;
        coinRef.current.rotation.y = t * (0.5 + w * 1.6) * motion;
      }
      if (coinMatRef.current) {
        const glint = reduced ? 1 : 0.7 + 0.3 * Math.sin(t * 4.1);
        coinMatRef.current.emissiveIntensity = (0.25 + w * 0.9) * glint;
      }
    }
  });

  let moving: ReactNode = null;

  if (index === 0) {
    moving = (
      <>
        <ModelOrFallback
          id="parking-barrier"
          fallback={
            <group ref={armRef} position={[-0.62, 0.98, 0.05]}>
              <mesh position={[0.66, 0, 0]} castShadow={shadow}>
                <boxGeometry args={[1.32, 0.12, 0.1]} />
                <meshStandardMaterial
                  color={palette.warm}
                  roughness={0.6}
                  metalness={0.05}
                />
              </mesh>
              <mesh position={[1.24, 0, 0]}>
                <boxGeometry args={[0.16, 0.13, 0.11]} />
                <meshStandardMaterial
                  color={palette.signal}
                  emissive={palette.signal}
                  emissiveIntensity={0.6}
                  roughness={0.5}
                  toneMapped={false}
                />
              </mesh>
            </group>
          }
        />
        <ModelOrFallback
          id="ticket-kiosk"
          fallback={
            <group>
              <mesh position={[0.55, 0.92, 0.238]}>
                <boxGeometry args={[0.36, 0.26, 0.02]} />
                <meshStandardMaterial
                  ref={screenMatRef}
                  color={palette.signal}
                  emissive={palette.signal}
                  emissiveIntensity={0.35}
                  roughness={0.4}
                  toneMapped={false}
                />
              </mesh>
              <mesh ref={ticketRef} position={[0.55, 0.58, 0.18]}>
                <boxGeometry args={[0.26, 0.025, 0.14]} />
                <meshStandardMaterial color={palette.paper} roughness={0.9} />
              </mesh>
            </group>
          }
        />
      </>
    );
  } else if (index === 1) {
    moving = (
      <ModelOrFallback
        id="retro-terminal"
        fallback={
          <mesh ref={cursorRef} position={[0, 0.82, 0.268]}>
            <boxGeometry args={[0.07, 0.1, 0.012]} />
            <meshBasicMaterial color={palette.signal} toneMapped={false} />
          </mesh>
        }
      />
    );
  } else if (index === 2) {
    moving = (
      <mesh
        ref={pageRef}
        position={[0.23, 0.72, 0.0]}
        rotation={[0, 0, -0.18]}
      >
        <boxGeometry args={[0.44, 0.045, 0.56]} />
        <meshStandardMaterial color={palette.paper} roughness={0.9} />
      </mesh>
    );
  } else if (index === 3) {
    moving = (
      <mesh ref={chalkRef} position={[-0.05, 0.545, -0.19]}>
        <boxGeometry args={[0.12, 0.035, 0.035]} />
        <meshStandardMaterial color={palette.paper} roughness={0.9} />
      </mesh>
    );
  } else if (index === 4) {
    moving = (
      <group ref={pressRef} position={[0, 0.62, 0.08]}>
        <mesh castShadow={shadow}>
          <boxGeometry args={[0.62, 0.2, 0.44]} />
          <meshStandardMaterial
            color={palette.surfaceAlt}
            roughness={0.7}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[0.4, 0.05, 0.12]} />
          <meshBasicMaterial color={palette.signal} toneMapped={false} />
        </mesh>
      </group>
    );
  } else if (index === 5) {
    moving = (
      <group ref={wheelRef} position={[0.58, 0.1, 0.42]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.36, tier === "low" ? 10 : 16]} />
          <meshStandardMaterial
            color={palette.surface}
            roughness={0.7}
            metalness={0.15}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[0.18, 0.03, 0.38]} />
          <meshStandardMaterial color={palette.edge} roughness={0.6} />
        </mesh>
      </group>
    );
  } else {
    moving = (
      <mesh ref={coinRef} position={[0, 1.42, 0.02]} scale={[1, 1, 0.45]}>
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial
          ref={coinMatRef}
          color={palette.signal}
          emissive={palette.signal}
          emissiveIntensity={0.25}
          metalness={0.4}
          roughness={0.35}
          toneMapped={false}
        />
      </mesh>
    );
  }

  return (
    <group position={[slot.x, Y0, slot.z]}>
      {moving}
    </group>
  );
}

type Props = {
  palette: ScenePalette;
  tier: QualityTier;
  reduced: boolean;
  shadow: boolean;
  progressRef: RefObject<number>;
  /** Reveals the 3 non-featured dioramas (Show all projects). */
  showAll: boolean;
  /** Focused diorama index (camera focus shot), or null. */
  focusIndex: number | null;
  highlightAll?: boolean;
  onSelectProject: (index: number) => void;
  onInteract?: (id: string) => void;
};

/**
 * Projects station: one long island with an arc of 7 procedural dioramas.
 * Featured dioramas sit on the front arc; the 3 extra ones sit on a back row
 * and appear with Show all projects. Hovering highlights a diorama, clicking
 * focuses the camera on it and opens its project panel.
 */
export default function ProjectsStation({
  palette,
  tier,
  reduced,
  shadow,
  progressRef,
  showAll,
  focusIndex,
  highlightAll,
  onSelectProject,
  onInteract,
}: Props) {
  const highlightAllRef = useRef(highlightAll);
  useEffect(() => {
    highlightAllRef.current = highlightAll ?? false;
  }, [highlightAll]);
  const [hovered, setHovered] = useState<number | null>(null);
  const gl = useThree((state) => state.gl);

  const visible = showAll ? DIORAMA_SLOTS.map((_, i) => i) : FEATURED;
  const staticParts = useMemo(() => {
    const list: Part[] = [];
    for (const index of visible) {
      list.push(...STATIC_PARTS_BY_DIORAMA[index]);
    }
    return list;
  }, [visible]);

  const hitRef = useRef<THREE.InstancedMesh>(null);
  const glowRef = useRef<THREE.InstancedMesh>(null);
  const glowDummy = useMemo(() => new THREE.Object3D(), []);
  const colorDummy = useMemo(() => new THREE.Color(), []);

  // Hit boxes: one invisible instanced mesh over the visible dioramas.
  useLayoutEffect(() => {
    const mesh = hitRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    visible.forEach((index, instance) => {
      const slot = DIORAMA_SLOTS[index];
      dummy.position.set(slot.x, Y0 + 0.92, slot.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(instance, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [visible]);

  // Pad glow strips on the front edge of each visible pad.
  useLayoutEffect(() => {
    const mesh = glowRef.current;
    if (!mesh) return;
    visible.forEach((index, instance) => {
      const slot = DIORAMA_SLOTS[index];
      glowDummy.position.set(slot.x, Y0 + 0.015, slot.z + 0.72);
      glowDummy.updateMatrix();
      mesh.setMatrixAt(instance, glowDummy.matrix);
      mesh.setColorAt(instance, palette.edge);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [visible, palette, glowDummy]);

  // Pointer cursor while hovering a diorama.
  useEffect(() => {
    const canvas = gl.domElement;
    canvas.style.cursor = hovered !== null ? "pointer" : "";
    return () => {
      canvas.style.cursor = "";
    };
  }, [gl, hovered]);

  useFrame(() => {
    const mesh = glowRef.current;
    if (!mesh) return;
    const p = progressRef.current ?? 0;
    const approach = stationApproach(p, STATION_INDEX, 0.12);
    const base = palette.edge;
    const signal = palette.signal;
    visible.forEach((index, instance) => {
      const k = Math.min(
        1,
        0.1 +
          approach * 0.35 +
          (hovered === index ? 0.55 : 0) +
          (focusIndex === index ? 0.95 : 0) +
          (highlightAllRef.current ? 0.6 : 0),
      );
      colorDummy.copy(base).lerp(signal, k);
      mesh.setColorAt(instance, colorDummy);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    const instance = event.instanceId ?? 0;
    const index = visible[instance];
    if (index !== undefined) setHovered(index);
  };

  const handleOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    setHovered(null);
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    const instance = event.instanceId ?? 0;
    const index = visible[instance];
    if (index === undefined) return;
    onSelectProject(index);
    onInteract?.(`project-${projects[index].slug}`);
  };

  return (
    <group position={PROJECTS_STATION}>
      <StationIsland
        palette={palette}
        tier={tier}
        radius={PROJECTS_ISLAND_RADIUS}
        shadow={shadow}
      />

      <InstancedParts
        parts={staticParts}
        palette={palette}
        castShadow={shadow}
        receiveShadow={shadow}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.8} metalness={0.08} />
      </InstancedParts>

      {visible.map((index) => (
        <Diorama
          key={index}
          index={index}
          palette={palette}
          tier={tier}
          reduced={reduced}
          shadow={shadow}
          progressRef={progressRef}
          focused={focusIndex === index}
          hovered={hovered === index}
        />
      ))}

      {/* Pad glow strips (amber near approach, hover and focus) */}
      <instancedMesh
        key={`glow-${showAll ? "all" : "featured"}`}
        ref={glowRef}
        args={[undefined, undefined, visible.length]}
        frustumCulled={false}
      >
        <boxGeometry args={[1.7, 0.03, 0.05]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </instancedMesh>

      {/* Invisible hit boxes for hover / tap / click on the dioramas */}
      <instancedMesh
        key={`hit-${showAll ? "all" : "featured"}`}
        ref={hitRef}
        args={[undefined, undefined, visible.length]}
        frustumCulled={false}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={handleClick}
      >
        <boxGeometry args={[2.1, 1.9, 1.8]} />
        <meshBasicMaterial
          transparent
          opacity={0}
          depthWrite={false}
          colorWrite={false}
          toneMapped={false}
        />
      </instancedMesh>
      {/* Dressing */}
      <Rock position={[-4.5, 0.55, 3.5]} palette={palette} tier={tier} />
      <Crate position={[4, 0.8, -3]} palette={palette} tier={tier} />
      <Tree position={[-5, 0.55, -2]} palette={palette} tier={tier} />
      <Antenna position={[5, 0.55, 2]} palette={palette} tier={tier} />

      {/* Station zone hit target (empty floor) */}
      <mesh
        position={[0, 0.05, 0]}
        onClick={(e) => { e.stopPropagation(); onInteract?.("zone-station-4"); }}
      >
        <boxGeometry args={[PROJECTS_ISLAND_RADIUS*2, 0.1, PROJECTS_ISLAND_RADIUS*2]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
