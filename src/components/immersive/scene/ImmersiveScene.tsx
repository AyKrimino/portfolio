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
import InteractionLayer from "./InteractionLayer";
import EducationStation from "./EducationStation";
import ExperienceStation from "./ExperienceStation";
import HomeStation from "./HomeStation";
import MeshSea from "./MeshSea";
import ContactStation from "./ContactStation";
import ProjectsStation from "./ProjectsStation";
import ResumeStation from "./ResumeStation";
import SkillsStation from "./SkillsStation";
import { readPalette, type ScenePalette } from "./palette";
import {
  HOME_CAMERA_POSITION,
  sampleCamera,
} from "./path";
import { dioramaFocus } from "./projects-layout";
import { detectQ, QUALITY, type QualityTier } from "./quality";

/** Bloom is its own chunk and only loads on the high tier. */
const Effects = dynamic(() => import("./Effects"), { ssr: false });


type RigProps = {
  progressRef: RefObject<number>;
  reduced: boolean;
  /** Focused diorama index on the Projects station, or null for the path. */
  focusProject: number | null;
  /** Generic camera focus shot, or null for the path. */
  focusShot?: { position: [number, number, number]; target: [number, number, number] } | null;
};

/** Damped scroll-driven camera along the Catmull-Rom path. */
function CameraRig({ progressRef, reduced, focusProject, focusShot }: RigProps) {
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const position = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const focusPos = useMemo(() => new THREE.Vector3(), []);
  const focusTarget = useMemo(() => new THREE.Vector3(), []);
  const current = useRef(progressRef.current ?? 0);
  const focusBlend = useRef(0);
  const lastFocus = useRef(-1);
  // Cursor parallax (desktop fine pointer): damped camera offset.
  const parallax = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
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

    // Focus shot: blend from the path camera to the focused object shot.
    let hasFocus = false;
    if (focusProject !== null) {
      dioramaFocus(focusProject, focusPos, focusTarget);
      lastFocus.current = focusProject;
      hasFocus = true;
    } else if (focusShot) {
      focusPos.set(...focusShot.position);
      focusTarget.set(...focusShot.target);
      hasFocus = true;
    }
    const focusGoal = hasFocus ? 1 : 0;
    if (reduced) {
      focusBlend.current = focusGoal;
    } else {
      const step = Math.min(delta, 0.05);
      focusBlend.current +=
        (focusGoal - focusBlend.current) * (1 - Math.exp(-5 * step));
    }
    if (focusBlend.current > 0.0005) {
      position.lerp(focusPos, focusBlend.current);
      target.lerp(focusTarget, focusBlend.current);
    }

    camera.position.copy(position);
    camera.lookAt(target);

    // Cursor parallax: subtle damped offset on fine pointers, off under
    // reduced motion.
    if (!reduced) {
      const fine =
        typeof window !== "undefined" &&
        window.matchMedia("(pointer: fine)").matches;
      if (fine) {
        const px = state.pointer.x * 0.35;
        const py = state.pointer.y * 0.2;
        const step = Math.min(delta, 0.05);
        parallax.current.x += (px - parallax.current.x) * (1 - Math.exp(-4 * step));
        parallax.current.y += (py - parallax.current.y) * (1 - Math.exp(-4 * step));
        camera.position.x += parallax.current.x;
        camera.position.y += parallax.current.y;
      }
    }
  });

  return null;
}

/** In reduced motion the loop is demand-driven; redraw when inputs change. */
function Redraw({
  reduced,
  progress,
  palette,
  focusProject,
  focusShot,
  showAllProjects,
}: {
  reduced: boolean;
  progress: number;
  palette: ScenePalette;
  focusProject: number | null;
  focusShot?: { position: [number, number, number]; target: [number, number, number] } | null;
  showAllProjects: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (reduced) invalidate();
  }, [reduced, progress, palette, focusProject, focusShot, showAllProjects, invalidate]);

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
  focusProject,
  focusShot,
  showAllProjects,
  highlightAll,
  onSelectProject,
  onInteract,
  onContextLost,
}: {
  palette: ScenePalette;
  tier: QualityTier;
  reduced: boolean;
  progressRef: RefObject<number>;
  progress: number;
  focusProject: number | null;
  focusShot?: { position: [number, number, number]; target: [number, number, number] } | null;
  showAllProjects: boolean;
  highlightAll: boolean;
  onSelectProject: (index: number) => void;
  onInteract: (id: string) => void;
  onContextLost: () => void;
}) {
  const config = QUALITY[tier];
  const gl = useThree((state) => state.gl);

  // Vertical page scroll stays native on the canvas (dioramas need pointer
  // events for hover and click).
  useEffect(() => {
    gl.domElement.style.touchAction = "pan-y";
  }, [gl]);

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

      <CameraRig
        progressRef={progressRef}
        reduced={reduced}
        focusProject={focusProject}
        focusShot={focusShot}
      />
      <Redraw
        reduced={reduced}
        progress={progress}
        palette={palette}
        focusProject={focusProject}
        focusShot={focusShot}
        showAllProjects={showAllProjects}
      />
      <ContextWatcher onContextLost={onContextLost} />

      <MeshSea palette={palette} tier={tier} reduced={reduced} />
      <HomeStation
        palette={palette}
        tier={tier}
        reduced={reduced}
        shadow={config.shadows}
        onInteract={onInteract}
        highlightAll={highlightAll}
      />
      <AboutStation
        palette={palette}
        tier={tier}
        reduced={reduced}
        shadow={config.shadows}
        progressRef={progressRef}
        onInteract={onInteract}
        highlightAll={highlightAll}
      />
      <ExperienceStation
        palette={palette}
        tier={tier}
        reduced={reduced}
        shadow={config.shadows}
        progressRef={progressRef}
        onInteract={onInteract}
        highlightAll={highlightAll}
      />
      <EducationStation
        palette={palette}
        tier={tier}
        reduced={reduced}
        shadow={config.shadows}
        progressRef={progressRef}
        onInteract={onInteract}
        highlightAll={highlightAll}
      />
      <ProjectsStation
        palette={palette}
        tier={tier}
        reduced={reduced}
        shadow={config.shadows}
        progressRef={progressRef}
        showAll={showAllProjects}
        focusIndex={focusProject}
        highlightAll={highlightAll}
        onSelectProject={onSelectProject}
        onInteract={onInteract}
      />
      <SkillsStation
        palette={palette}
        tier={tier}
        reduced={reduced}
        shadow={config.shadows}
        progressRef={progressRef}
        onInteract={onInteract}
        highlightAll={highlightAll}
      />
      <ResumeStation
        palette={palette}
        tier={tier}
        reduced={reduced}
        shadow={config.shadows}
        progressRef={progressRef}
        onInteract={onInteract}
        highlightAll={highlightAll}
      />
      <ContactStation
        palette={palette}
        tier={tier}
        reduced={reduced}
        shadow={config.shadows}
        progressRef={progressRef}
        onInteract={onInteract}
        highlightAll={highlightAll}
      />

      {config.post && <Effects />}
      <InteractionLayer reduced={reduced} />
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
  /** Focused diorama on the Projects station (camera focus shot), or null. */
  focusProject: number | null;
  /** Generic camera focus shot, or null. */
  focusShot?: { position: [number, number, number]; target: [number, number, number] } | null;
  /** Show all projects: reveals the 3 non-featured dioramas. */
  showAllProjects: boolean;
  /** Pulse all interactive objects for 3s when true. */
  highlightAll: boolean;
  /** Called when a diorama is clicked or tapped. */
  onSelectProject: (index: number) => void;
  /** Called when any interactable is activated. */
  onInteract: (id: string) => void;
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
  focusProject,
  focusShot,
  showAllProjects,
  highlightAll,
  onSelectProject,
  onInteract,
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
  // Defer one frame so next-themes has applied the `.dark` class to <html>
  // before we read the scoped `.immersive` variables (otherwise the read
  // captures the previous theme's values).
  useEffect(() => {
    if (!tier) return;
    let raf = 0;
    raf = requestAnimationFrame(() => {
      const next = readPalette(resolvedTheme === "dark");
      setPalette(next);
    });
    return () => cancelAnimationFrame(raf);
  }, [tier, resolvedTheme]);

  if (!tier || !palette) return null;

  const config = QUALITY[tier];
  const frameloop = reducedMotion ? "demand" : hidden ? "never" : "always";

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0"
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
        style={{ touchAction: "pan-y" }}
      >
        <SceneContents
          palette={palette}
          tier={tier}
          reduced={reducedMotion}
          progressRef={progressRef}
          progress={progress}
          focusProject={focusProject}
          focusShot={focusShot}
          showAllProjects={showAllProjects}
          highlightAll={highlightAll}
          onSelectProject={onSelectProject}
          onInteract={onInteract}
          onContextLost={onContextLost}
        />
      </Canvas>
    </div>
  );
}
