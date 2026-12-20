"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import {
  useEffect,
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
  HOME_TARGET,
  FIT_ALL_CAMERA,
  nearestStationIndex,
  stationToProgress,
} from "./path";
import { dioramaFocus } from "./projects-layout";
import { detectQ, QUALITY, type QualityTier } from "./quality";

/** Bloom is its own chunk and only loads on the high tier. */
const Effects = dynamic(() => import("./Effects"), { ssr: false });


type RigProps = {
  progressRef: RefObject<number>;
  reduced: boolean;
  /** Focused diorama index on the Projects station, or null. */
  focusProject: number | null;
  /** Generic camera focus shot, or null. */
  focusShot?: { position: [number, number, number]; target: [number, number, number] } | null;
  /** Open-world fly-to target (station or fit-all), or null for free control. */
  flyTo?: { position: [number, number, number]; target: [number, number, number] } | null;
  /** Called when the nearest station changes (derived from camera position). */
  onStationChange?: (index: number) => void;
};

/**
 * Open-world camera controller: drag to pan (momentum + damping), wheel/pinch
 * to zoom, fly-to on station/object selection, keyboard pan/zoom. No scroll.
 */
function OpenWorldCamera({
  progressRef,
  reduced,
  focusProject,
  focusShot,
  flyTo,
  onStationChange,
}: RigProps) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const size = useThree((state) => state.size);

  // Camera state (all in refs to avoid per-frame allocations).
  const target = useRef(new THREE.Vector3(...HOME_TARGET));
  const desiredTarget = useRef(new THREE.Vector3(...HOME_TARGET));
  const distance = useRef(22);
  const desiredDistance = useRef(22);
  const azimuth = useRef(0);
  const desiredAzimuth = useRef(0);
  const polar = useRef(0.8);
  const desiredPolar = useRef(0.8);
  const velocity = useRef(new THREE.Vector2());
  const targetVel = useRef(new THREE.Vector3());
  const distVel = useRef(0);
  const azVel = useRef(0);
  const polVel = useRef(0);
  const dragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0, tx: 0, ty: 0, az: 0 });
  const moved = useRef(false);
  const lastStation = useRef(-1);
  const flyProgress = useRef(1);
  const flyFrom = useRef({ pos: new THREE.Vector3(), tgt: new THREE.Vector3(), dist: 22, az: 0, pol: 0.8 });
  const flyToRef = useRef(flyTo);
  const prevFlyTo = useRef(flyTo);

  const MIN_DIST = 8;
  const MAX_DIST = 60;

  // Track fly-to changes to start an animated transition.
  useEffect(() => {
    if (flyTo && flyTo !== prevFlyTo.current) {
      flyFrom.current.pos.copy(camera.position);
      flyFrom.current.tgt.copy(target.current);
      flyFrom.current.dist = distance.current;
      flyFrom.current.az = azimuth.current;
      flyFrom.current.pol = polar.current;
      desiredTarget.current.set(...flyTo.target);
      desiredDistance.current = Math.hypot(
        flyTo.position[0] - flyTo.target[0],
        flyTo.position[1] - flyTo.target[1],
        flyTo.position[2] - flyTo.target[2],
      );
      desiredAzimuth.current = Math.atan2(
        flyTo.position[0] - flyTo.target[0],
        flyTo.position[2] - flyTo.target[2],
      );
      const _fdx = flyTo.position[0] - flyTo.target[0];
      const _fdy = flyTo.position[1] - flyTo.target[1];
      const _fdz = flyTo.position[2] - flyTo.target[2];
      const _fdist = Math.hypot(_fdx, _fdy, _fdz);
      desiredPolar.current = Math.max(0.2, Math.min(1.45, _fdist > 0 ? Math.acos(Math.max(-1, Math.min(1, _fdy / _fdist))) : 0.8));
      flyProgress.current = 0;
    }
    prevFlyTo.current = flyTo;
    flyToRef.current = flyTo;
  }, [flyTo, camera]);

  // Also handle focusProject/focusShot as fly-to.
  useEffect(() => {
    if (focusProject !== null) {
      const fp = new THREE.Vector3();
      const ft = new THREE.Vector3();
      dioramaFocus(focusProject, fp, ft);
      flyFrom.current.pos.copy(camera.position);
      flyFrom.current.tgt.copy(target.current);
      flyFrom.current.dist = distance.current;
      flyFrom.current.az = azimuth.current;
      flyFrom.current.pol = polar.current;
      desiredTarget.current.copy(ft);
      desiredDistance.current = fp.distanceTo(ft);
      desiredAzimuth.current = Math.atan2(fp.x - ft.x, fp.z - ft.z);
      const _pdx = fp.x - ft.x;
      const _pdy = fp.y - ft.y;
      const _pdz = fp.z - ft.z;
      const _pdist = Math.hypot(_pdx, _pdy, _pdz);
      desiredPolar.current = Math.max(0.2, Math.min(1.45, _pdist > 0 ? Math.acos(Math.max(-1, Math.min(1, _pdy / _pdist))) : 0.8));
      flyProgress.current = 0;
    } else if (focusShot) {
      flyFrom.current.pos.copy(camera.position);
      flyFrom.current.tgt.copy(target.current);
      flyFrom.current.dist = distance.current;
      flyFrom.current.az = azimuth.current;
      flyFrom.current.pol = polar.current;
      desiredTarget.current.set(...focusShot.target);
      const fp = new THREE.Vector3(...focusShot.position);
      desiredDistance.current = fp.distanceTo(desiredTarget.current);
      desiredAzimuth.current = Math.atan2(fp.x - desiredTarget.current.x, fp.z - desiredTarget.current.z);
      const _sdx = fp.x - desiredTarget.current.x;
      const _sdy = fp.y - desiredTarget.current.y;
      const _sdz = fp.z - desiredTarget.current.z;
      const _sdist = Math.hypot(_sdx, _sdy, _sdz);
      desiredPolar.current = Math.max(0.2, Math.min(1.45, _sdist > 0 ? Math.acos(Math.max(-1, Math.min(1, _sdy / _sdist))) : 0.8));
      flyProgress.current = 0;
    }
  }, [focusProject, focusShot, camera]);

  // Pointer handlers: left drag pans; Ctrl+left-drag rotates (360).
  useEffect(() => {
    const canvas = gl.domElement;
    const rotating = { current: false };
    const startAz = { current: 0 };
    const startPolar = { current: 0.8 };
    const startX = { current: 0 };
    const startY = { current: 0 };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch" && e.button !== 0) return;
      dragging.current = true;
      moved.current = false;
      rotating.current = !!e.ctrlKey;
      if (rotating.current) {
        startAz.current = desiredAzimuth.current;
        startPolar.current = desiredPolar.current;
        startX.current = e.clientX;
        startY.current = e.clientY;
        velocity.current.set(0, 0);
      } else {
        dragStart.current = { x: e.clientX, y: e.clientY, tx: desiredTarget.current.x, ty: desiredTarget.current.z, az: azimuth.current };
        velocity.current.set(0, 0);
      }
      canvas.setPointerCapture?.(e.pointerId);
      canvas.style.cursor = rotating.current ? "ew-resize" : "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      if (!rotating.current) {
        if (Math.hypot(dx, dy) > 6) moved.current = true;
        // Convert pixels to world units.
        const fov = (camera as THREE.PerspectiveCamera).fov * (Math.PI / 180);
        const scale = (2 * Math.tan(fov / 2) * distance.current) / Math.max(1, size.height);
        // camera basis on ground, fixed to drag-start orientation for stable panning
        const a = dragStart.current.az;
        const rightX = Math.cos(a);
        const rightZ = -Math.sin(a);
        const fwdX = -Math.sin(a);
        const fwdZ = -Math.cos(a);
        // vertical reversed (natural): drag down moves view down
        const panX = -dx * scale * rightX + dy * scale * fwdX;
        const panZ = -dx * scale * rightZ + dy * scale * fwdZ;
        const prevX = desiredTarget.current.x;
        const prevZ = desiredTarget.current.z;
        desiredTarget.current.x = dragStart.current.tx + panX;
        desiredTarget.current.z = dragStart.current.ty + panZ;
        velocity.current.x = (desiredTarget.current.x - prevX) * 4;
        velocity.current.y = (desiredTarget.current.z - prevZ) * 4;
      } else {
        moved.current = true;
        const rdx = e.clientX - startX.current;
        const rdy = e.clientY - startY.current;
        desiredAzimuth.current = startAz.current - rdx * 0.005;
        // free vertical orbit (look up/down), clamped to avoid flipping
        desiredPolar.current = Math.max(0.2, Math.min(1.45, startPolar.current - rdy * 0.005));
      }
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging.current) return;
      dragging.current = false;
      canvas.releasePointerCapture?.(e.pointerId);
      canvas.style.cursor = "grab";
    };
    const onContext = (e: MouseEvent) => e.preventDefault();
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("contextmenu", onContext);
    canvas.style.cursor = "grab";
    return () => {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("contextmenu", onContext);
    };
  }, [gl, camera, size]);

  // Wheel zoom.
  useEffect(() => {
    const canvas = gl.domElement;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 1.12 : 1 / 1.12;
      desiredDistance.current = Math.min(MAX_DIST, Math.max(MIN_DIST, desiredDistance.current * factor));
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
  }, [gl]);

  // Keyboard pan/zoom/fit.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const step = 4;
      const rightX = Math.cos(azimuth.current);
      const rightZ = -Math.sin(azimuth.current);
      const fwdX = -Math.sin(azimuth.current);
      const fwdZ = -Math.cos(azimuth.current);
      switch (e.key) {
        case "ArrowLeft":
        case "a":
        case "A":
          desiredTarget.current.x -= step * rightX;
          desiredTarget.current.z -= step * rightZ;
          break;
        case "ArrowRight":
        case "d":
        case "D":
          desiredTarget.current.x += step * rightX;
          desiredTarget.current.z += step * rightZ;
          break;
        case "ArrowUp":
        case "w":
        case "W":
          desiredTarget.current.x += step * fwdX;
          desiredTarget.current.z += step * fwdZ;
          break;
        case "ArrowDown":
        case "s":
        case "S":
          desiredTarget.current.x -= step * fwdX;
          desiredTarget.current.z -= step * fwdZ;
          break;
        case "q":
        case "Q":
          desiredAzimuth.current += 0.15;
          break;
        case "e":
        case "E":
          desiredAzimuth.current -= 0.15;
          break;
        case "PageUp":
          desiredPolar.current = Math.max(0.2, desiredPolar.current - 0.15);
          break;
        case "PageDown":
          desiredPolar.current = Math.min(1.45, desiredPolar.current + 0.15);
          break;
        case "+":
        case "=":
          desiredDistance.current = Math.max(MIN_DIST, desiredDistance.current / 1.15);
          break;
        case "-":
        case "_":
          desiredDistance.current = Math.min(MAX_DIST, desiredDistance.current * 1.15);
          break;
        case "Home":
          desiredTarget.current.set(...FIT_ALL_CAMERA.target);
          desiredDistance.current = Math.hypot(
            FIT_ALL_CAMERA.position[0] - FIT_ALL_CAMERA.target[0],
            FIT_ALL_CAMERA.position[1] - FIT_ALL_CAMERA.target[1],
            FIT_ALL_CAMERA.position[2] - FIT_ALL_CAMERA.target[2],
          );
          desiredAzimuth.current = 0;
          desiredPolar.current = 0.8;
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useFrame((_state, delta) => {
    const step = Math.min(delta, 0.05);

    // Fly-to animation (arc: pull out then in).
    if (flyProgress.current < 1) {
      flyProgress.current = Math.min(1, flyProgress.current + step / 1.2);
      const t = flyProgress.current;
      // ease in-out
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      // arc: distance pulls out in first half, in second half
      const arc = Math.sin(t * Math.PI);
      const dist = THREE.MathUtils.lerp(flyFrom.current.dist, desiredDistance.current, e) + arc * 6;
      target.current.lerpVectors(flyFrom.current.tgt, desiredTarget.current, e);
      distance.current = dist;
      azimuth.current = THREE.MathUtils.lerp(flyFrom.current.az, desiredAzimuth.current, e);
      polar.current = THREE.MathUtils.lerp(flyFrom.current.pol, desiredPolar.current, e);
    } else {
      // Damped pan/zoom/rotation.
      if (reduced) {
        target.current.copy(desiredTarget.current);
        distance.current = desiredDistance.current;
        azimuth.current = desiredAzimuth.current;
        polar.current = desiredPolar.current;
      } else {
        // Critically damped spring (frame-rate independent).
        const omega = 10;
        const zeta = 1;
        const c = 2 * zeta * omega;
        const k = omega * omega;
        const dtc = Math.min(step, 0.1);
        // target x
        let a = -k * (target.current.x - desiredTarget.current.x) - c * targetVel.current.x;
        targetVel.current.x += a * dtc;
        target.current.x += targetVel.current.x * dtc;
        // target y
        a = -k * (target.current.y - desiredTarget.current.y) - c * targetVel.current.y;
        targetVel.current.y += a * dtc;
        target.current.y += targetVel.current.y * dtc;
        // target z
        a = -k * (target.current.z - desiredTarget.current.z) - c * targetVel.current.z;
        targetVel.current.z += a * dtc;
        target.current.z += targetVel.current.z * dtc;
        // distance
        a = -k * (distance.current - desiredDistance.current) - c * distVel.current;
        distVel.current += a * dtc;
        distance.current += distVel.current * dtc;
        // azimuth (shortest path)
        let azErr = desiredAzimuth.current - azimuth.current;
        while (azErr > Math.PI) azErr -= Math.PI * 2;
        while (azErr < -Math.PI) azErr += Math.PI * 2;
        a = -k * (-azErr) - c * azVel.current;
        azVel.current += a * dtc;
        azimuth.current += azVel.current * dtc;
        // polar
        a = -k * (polar.current - desiredPolar.current) - c * polVel.current;
        polVel.current += a * dtc;
        polar.current += polVel.current * dtc;
        // Momentum decay on release (pan inertia)
        if (!dragging.current) {
          desiredTarget.current.x += velocity.current.x * step;
          desiredTarget.current.z += velocity.current.y * step;
          velocity.current.multiplyScalar(1 - Math.min(1, step * 4));
        }
      }
    }

    // Elastic bounds: ease target back if beyond radius.
    const r = Math.hypot(target.current.x, target.current.z);
    const maxR = 110;
    if (r > maxR) {
      const excess = r - maxR;
      const pull = Math.min(1, excess / 20);
      target.current.x *= 1 - pull * 0.05;
      target.current.z *= 1 - pull * 0.05;
      desiredTarget.current.x *= 1 - pull * 0.05;
      desiredTarget.current.z *= 1 - pull * 0.05;
    }

    // Camera position from target + distance + azimuth (360 orbit).
    const sinP = Math.sin(polar.current);
    const cosP = Math.cos(polar.current);
    const camX = target.current.x + distance.current * Math.sin(azimuth.current) * sinP;
    const camY = target.current.y + distance.current * cosP;
    const camZ = target.current.z + distance.current * Math.cos(azimuth.current) * sinP;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(target.current);

    // Update progress ref + station tracking.
    const nearest = nearestStationIndex(target.current);
    if (nearest !== lastStation.current) {
      lastStation.current = nearest;
      progressRef.current = stationToProgress(nearest);
      onStationChange?.(nearest);
    } else {
      progressRef.current = stationToProgress(nearest);
    }
  });

  // Cursor parallax (desktop fine pointer).
  useEffect(() => {
    // no-op placeholder; parallax handled implicitly via camera lookAt
  }, []);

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
  flyTo,
  onStationChange,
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
  flyTo?: { position: [number, number, number]; target: [number, number, number] } | null;
  onStationChange?: (index: number) => void;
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

      <OpenWorldCamera
        progressRef={progressRef}
        reduced={reduced}
        focusProject={focusProject}
        focusShot={focusShot}
        flyTo={flyTo}
        onStationChange={onStationChange}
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
  /** Open-world fly-to target, or null for free control. */
  flyTo?: { position: [number, number, number]; target: [number, number, number] } | null;
  /** Called when the nearest station changes. */
  onStationChange?: (index: number) => void;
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
  flyTo,
  onStationChange,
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
      style={{ touchAction: "none" }}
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
        style={{ touchAction: "none" }}
      >
        <SceneContents
          palette={palette}
          tier={tier}
          reduced={reducedMotion}
          progressRef={progressRef}
          progress={progress}
          focusProject={focusProject}
          focusShot={focusShot}
          flyTo={flyTo}
          onStationChange={onStationChange}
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
