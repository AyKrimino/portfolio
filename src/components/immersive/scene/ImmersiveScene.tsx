"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import * as THREE from "three";
import AboutStation from "./AboutStation";
import EducationStation from "./EducationStation";
import ExperienceStation from "./ExperienceStation";
import HomeStation from "./HomeStation";
import MeshSea from "./MeshSea";
import { readPalette, type ScenePalette } from "./palette";
import {
  HOME_CAMERA_POSITION,
  STATION_CENTERS,
  sampleCamera,
} from "./path";
import { detectQ, QUALITY, type QualityTier } from "./quality";

/** Bloom is its own chunk and only loads on the high tier. */
const Effects = dynamic(() => import("./Effects"), { ssr: false });

// Stations 5–8 (Projects, Skills, Resume, Contact) get beacons until slices D–E.
const BEACON_CENTERS = STATION_CENTERS.slice(4);

/** Dim amber rings marking the stations that are built in later slices. */
function StationBeacons({
  palette,
  tier,
}: {
  palette: ScenePalette;
  tier: QualityTier;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    BEACON_CENTERS.forEach((center, index) => {
      dummy.position.set(center[0], center[1] - 0.9, center[2]);
      dummy.rotation.set(Math.PI / 2, 0, 0);
      dummy.scale.setScalar(1.9);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, palette.signal);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [palette]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, BEACON_CENTERS.length]}
      frustumCulled={false}
    >
      <torusGeometry args={[1, 0.035, 6, tier === "low" ? 28 : 44]} />
      <meshBasicMaterial
        color="#ffffff"
        transparent
        opacity={0.55}
        depthWrite={false}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

type RigProps = {
  progressRef: RefObject<number>;
  reduced: boolean;
};

/** Damped scroll-driven camera along the Catmull-Rom path. */
function CameraRig({ progressRef, reduced }: RigProps) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const position = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const current = useRef(progressRef.current ?? 0);

  useFrame((_, delta) => {
    const goal = Math.min(1, Math.max(0, progressRef.current ?? 0));
    if (reduced) {
      current.current = goal;
    } else {
      const step = Math.min(delta, 0.05);
      current.current += (goal - current.current) * (1 - Math.exp(-6 * step));
    }
    sampleCamera(current.current, position, target);

    // Portrait screens have a narrow horizontal field of view: pull the
    // camera back along its view direction so the whole island fits.
    const aspect = size.width / Math.max(1, size.height);
    const pull = Math.min(1.9, Math.max(1, 0.75 / aspect));
    if (pull > 1) {
      position.sub(target).multiplyScalar(pull).add(target);
    }

    camera.position.copy(position);
    camera.lookAt(target);
  });

  return null;
}

/** In reduced motion the loop is demand-driven; redraw when inputs change. */
function Redraw({
  reduced,
  progress,
  palette,
}: {
  reduced: boolean;
  progress: number;
  palette: ScenePalette;
}) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (reduced) invalidate();
  }, [reduced, progress, palette, invalidate]);

  return null;
}

function ContextWatcher({ onContextLost }: { onContextLost: () => void }) {
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = (event: Event) => {
      event.preventDefault();
      onContextLost();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [gl, onContextLost]);

  return null;
}

function SceneContents({
  palette,
  tier,
  reduced,
  progressRef,
  progress,
  onContextLost,
}: {
  palette: ScenePalette;
  tier: QualityTier;
  reduced: boolean;
  progressRef: RefObject<number>;
  progress: number;
  onContextLost: () => void;
}) {
  const config = QUALITY[tier];

  return (
    <>
      <color attach="background" args={[palette.sky]} />
      <fog attach="fog" args={[palette.sky, 22, 82]} />

      <hemisphereLight
        args={[palette.sky, palette.surface, tier === "low" ? 1.1 : 1.25]}
      />
      <directionalLight
        position={[10, 18, 12]}
        intensity={tier === "low" ? 1.5 : 1.8}
        color={palette.paper}
        castShadow={config.shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-10}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0005}
      />
      {config.ambient && (
        <ambientLight intensity={0.22} color={palette.sky} />
      )}

      <CameraRig progressRef={progressRef} reduced={reduced} />
      <Redraw reduced={reduced} progress={progress} palette={palette} />
      <ContextWatcher onContextLost={onContextLost} />

      <MeshSea palette={palette} tier={tier} reduced={reduced} />
      <HomeStation
        palette={palette}
        tier={tier}
        reduced={reduced}
        shadow={config.shadows}
      />
      <AboutStation
        palette={palette}
        tier={tier}
        reduced={reduced}
        shadow={config.shadows}
        progressRef={progressRef}
      />
      <ExperienceStation
        palette={palette}
        tier={tier}
        reduced={reduced}
        shadow={config.shadows}
        progressRef={progressRef}
      />
      <EducationStation
        palette={palette}
        tier={tier}
        reduced={reduced}
        shadow={config.shadows}
        progressRef={progressRef}
      />
      <StationBeacons palette={palette} tier={tier} />

      {config.post && <Effects />}
    </>
  );
}

type Props = {
  /** Live scroll progress 0..1, written by the shell on scroll. */
  progressRef: RefObject<number>;
  /** Progress state (changes on station jumps); redraws reduced-motion frames. */
  progress: number;
  reducedMotion: boolean;
  lowEnd: boolean;
  onContextLost: () => void;
};

/**
 * One R3F Canvas for the whole immersive route. Fixed full-viewport layer
 * behind the HUD; decorative and aria-hidden. Pauses when the tab is hidden,
 * uses demand rendering under reduced motion, and falls back to the CSS
 * backdrop when WebGL is missing or the context is lost.
 */
export default function ImmersiveScene({
  progressRef,
  progress,
  reducedMotion,
  lowEnd,
  onContextLost,
}: Props) {
  const { resolvedTheme } = useTheme();
  const [tier, setTier] = useState<QualityTier | null>(null);
  const [palette, setPalette] = useState<ScenePalette | null>(null);
  const [hidden, setHidden] = useState(false);

  // Pick the tier once on mount; a low-end notice forces low.
  useEffect(() => {
    setTier(lowEnd ? "low" : detectQ());
  }, [lowEnd]);

  // Pause when the tab is hidden.
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  // Read theme colors from CSS variables; refresh on theme change.
  useEffect(() => {
    if (!tier) return;
    setPalette(readPalette(resolvedTheme === "dark"));
  }, [tier, resolvedTheme]);

  if (!tier || !palette) return null;

  const config = QUALITY[tier];
  const frameloop = reducedMotion ? "demand" : hidden ? "never" : "always";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
      style={{ touchAction: "pan-y" }}
    >
      <Canvas
        flat
        frameloop={frameloop}
        dpr={[1, config.dpr]}
        shadows={config.shadows}
        gl={{
          antialias: config.antialias,
          powerPreference: "high-performance",
        }}
        camera={{
          fov: config.fov,
          near: 0.1,
          far: 200,
          position: HOME_CAMERA_POSITION,
        }}
        style={{ pointerEvents: "none" }}
      >
        <SceneContents
          palette={palette}
          tier={tier}
          reduced={reducedMotion}
          progressRef={progressRef}
          progress={progress}
          onContextLost={onContextLost}
        />
      </Canvas>
    </div>
  );
}
