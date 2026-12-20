"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTheme } from "next-themes";
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";
import * as THREE from "three";
import TopologyPlaceholder from "./TopologyPlaceholder";
import {
  getTopology,
  TIERS,
  type TierName,
  type Topology,
} from "./topology-data";

type SceneColors = {
  signal: THREE.Color;
  edge: THREE.Color;
  node: THREE.Color;
  hub: THREE.Color;
};

const BASE_ROTATION_X = 0.1;
const BASE_ROTATION_Y = 0.25;
const SCROLL_TILT = (6 * Math.PI) / 180;
const POINTER_RANGE = 0.15;
const NODE_HUB_SIZE = 0.17;
const NODE_LEAF_SIZE = 0.085;

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
    );
  } catch {
    return false;
  }
}

function detectTier(): TierName {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const memory = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  const coarse = window.matchMedia("(pointer: coarse)").matches;

  if (window.innerWidth < 768 || coarse || memory <= 4 || cores <= 4) {
    return "low";
  }
  if (window.innerWidth < 1200 || memory <= 8 || cores <= 8) {
    return "medium";
  }
  return "high";
}

/** Resolve a CSS color string (oklch, rgb, …) to a THREE.Color via a 1×1 canvas. */
function resolveCssColor(cssValue: string, fallback: string): THREE.Color {
  const color = new THREE.Color(fallback);
  const value = cssValue.trim();
  if (!value) return color;

  try {
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return color;
    ctx.fillStyle = "#000000";
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const data = ctx.getImageData(0, 0, 1, 1).data;
    color.setRGB(data[0] / 255, data[1] / 255, data[2] / 255, THREE.SRGBColorSpace);
  } catch {
    // keep fallback
  }
  return color;
}

function readThemeColors(): SceneColors {
  const styles = getComputedStyle(document.documentElement);
  const read = (name: string) => styles.getPropertyValue(name);
  return {
    signal: resolveCssColor(read("--signal"), "#f0a94a"),
    edge: resolveCssColor(read("--muted-foreground"), "#9aa39b"),
    node: resolveCssColor(read("--muted-foreground"), "#9aa39b"),
    hub: resolveCssColor(read("--foreground"), "#f2eee2"),
  };
}

type SceneProps = {
  topology: Topology;
  tier: TierName;
  colors: SceneColors;
  reduced: boolean;
  onContextLost: () => void;
};

function Scene({ topology, tier, colors, reduced, onContextLost }: SceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const elapsedRef = useRef(0);
  const pointerTarget = useRef({ x: 0, y: 0 });
  const pointerCurrent = useRef({ x: 0, y: 0 });
  const scrollProgress = useRef(0);

  const { gl, size, invalidate } = useThree();
  const config = TIERS[tier];

  // Pause-safe pointer parallax (fine pointers only).
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (event: PointerEvent) => {
      pointerTarget.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  // Hero-only scroll drift, clamped to ±6°.
  useEffect(() => {
    const onScroll = () => {
      const height = Math.max(1, window.innerHeight);
      scrollProgress.current = Math.min(1, Math.max(0, window.scrollY / height));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Graceful fallback if the GPU drops the context.
  useEffect(() => {
    const canvas = gl.domElement;
    const onLost = (event: Event) => {
      event.preventDefault();
      onContextLost();
    };
    canvas.addEventListener("webglcontextlost", onLost);
    return () => canvas.removeEventListener("webglcontextlost", onLost);
  }, [gl, onContextLost]);

  // Edges: one LineSegments draw call.
  const edgeGeometry = useMemo(() => {
    const positions = new Float32Array(topology.edges.length * 6);
    topology.edges.forEach((edge, i) => {
      const a = topology.nodes[edge.a];
      const b = topology.nodes[edge.b];
      positions.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geometry;
  }, [topology]);

  useEffect(() => () => edgeGeometry.dispose(), [edgeGeometry]);

  // Pulses: one Points draw call, positions updated per frame.
  const pulseGeometry = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(topology.pulses.length * 3), 3),
    );
    return geometry;
  }, [topology]);

  useEffect(() => () => pulseGeometry.dispose(), [pulseGeometry]);

  const pulseUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#f0a94a") },
      uOpacity: { value: 1 },
      uSize: { value: tier === "low" ? 58 : 72 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, config.dpr) },
    }),
    [tier, config.dpr],
  );

  useEffect(() => {
    pulseUniforms.uColor.value.copy(colors.signal);
    pulseUniforms.uPixelRatio.value = gl.getPixelRatio();
    invalidate();
  }, [colors, gl, pulseUniforms, invalidate]);

  // Nodes: one InstancedMesh draw call.
  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    topology.nodes.forEach((node, i) => {
      dummy.position.set(node.x, node.y, node.z);
      dummy.rotation.set(node.spin * 0.4, node.spin * 0.7, 0);
      dummy.scale.setScalar(node.hub ? NODE_HUB_SIZE : NODE_LEAF_SIZE);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, node.hub ? colors.hub : colors.node);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  }, [topology, colors, invalidate]);

  const updatePulses = useMemo(() => {
    return (time: number) => {
      const attribute = pulseGeometry.getAttribute("position") as THREE.BufferAttribute;
      const array = attribute.array as Float32Array;
      topology.pulses.forEach((pulse, i) => {
        const edge = topology.edges[pulse.edge];
        const a = topology.nodes[edge.a];
        const b = topology.nodes[edge.b];
        const raw = (pulse.offset + time * pulse.speed) % 1;
        const t = pulse.dir === 1 ? raw : 1 - raw;
        array[i * 3] = a.x + (b.x - a.x) * t;
        array[i * 3 + 1] = a.y + (b.y - a.y) * t;
        array[i * 3 + 2] = a.z + (b.z - a.z) * t;
      });
      attribute.needsUpdate = true;
    };
  }, [topology, pulseGeometry]);

  // Static frame (reduced motion): put pulses at their initial spots once.
  useLayoutEffect(() => {
    updatePulses(reduced ? 0 : elapsedRef.current);
  }, [updatePulses, reduced]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (reduced) {
      group.rotation.x = BASE_ROTATION_X + scrollProgress.current * SCROLL_TILT;
      group.rotation.y = BASE_ROTATION_Y;
      return;
    }

    const step = Math.min(delta, 0.05);
    elapsedRef.current += step;

    const ease = 1 - Math.exp(-6 * step);
    pointerCurrent.current.x += (pointerTarget.current.x - pointerCurrent.current.x) * ease;
    pointerCurrent.current.y += (pointerTarget.current.y - pointerCurrent.current.y) * ease;

    group.rotation.x =
      BASE_ROTATION_X +
      scrollProgress.current * SCROLL_TILT +
      pointerCurrent.current.y * POINTER_RANGE;
    group.rotation.y =
      BASE_ROTATION_Y +
      elapsedRef.current * 0.028 +
      pointerCurrent.current.x * POINTER_RANGE;

    updatePulses(elapsedRef.current);
  });

  const aspect = size.width / Math.max(1, size.height);
  const scale = Math.min(1, Math.max(0.5, aspect / 1.2));

  return (
    <group ref={groupRef} scale={scale}>
      <lineSegments geometry={edgeGeometry}>
        <lineBasicMaterial
          color={colors.edge}
          transparent
          opacity={0.38}
          depthWrite={false}
          toneMapped={false}
        />
      </lineSegments>

      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, topology.nodes.length]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial
          transparent
          opacity={0.85}
          depthWrite={false}
          toneMapped={false}
        />
      </instancedMesh>

      <points geometry={pulseGeometry} frustumCulled={false}>
        <shaderMaterial
          uniforms={pulseUniforms}
          transparent
          depthWrite={false}
          depthTest={false}
          blending={THREE.AdditiveBlending}
          vertexShader={`
            uniform float uPixelRatio;
            uniform float uSize;
            void main() {
              vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
              gl_Position = projectionMatrix * mvPosition;
              gl_PointSize = uSize * uPixelRatio / max(1.0, -mvPosition.z);
            }
          `}
          fragmentShader={`
            uniform vec3 uColor;
            uniform float uOpacity;
            void main() {
              vec2 c = gl_PointCoord - vec2(0.5);
              float d = length(c);
              float alpha = smoothstep(0.5, 0.0, d);
              gl_FragColor = vec4(uColor, alpha * alpha * uOpacity);
            }
          `}
        />
      </points>
    </group>
  );
}

export default function TopologyScene() {
  const { resolvedTheme } = useTheme();
  const [tier, setTier] = useState<TierName | null>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [colors, setColors] = useState<SceneColors | null>(null);
  const [reduced, setReduced] = useState(false);
  const [inView, setInView] = useState(false);
  const [hidden, setHidden] = useState(false);

  const rootRef: RefObject<HTMLDivElement | null> = useRef(null);
  const handleContextLost = useMemo(() => () => setContextLost(true), []);

  // Capability detection once on mount.
  useEffect(() => {
    if (!hasWebGL()) {
      setWebglOk(false);
      return;
    }
    setTier(detectTier());
  }, []);

  // Follow prefers-reduced-motion changes.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Pause when the hero leaves the viewport or the tab is hidden.
  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setInView(entry.isIntersecting));
      },
      { rootMargin: "64px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  // Read theme colors from CSS variables; refresh on theme change.
  useEffect(() => {
    if (!tier) return;
    setColors(readThemeColors());
  }, [tier, resolvedTheme]);

  const topology = useMemo(() => (tier ? getTopology(tier) : null), [tier]);
  const config = tier ? TIERS[tier] : TIERS.low;
  const paused = !inView || hidden;

  return (
    <div ref={rootRef} aria-hidden="true" className="absolute inset-0">
      {webglOk && !contextLost && tier !== null && topology !== null && colors !== null ? (
        <Canvas
          flat
          frameloop={reduced ? "demand" : paused ? "never" : "always"}
          dpr={[1, config.dpr]}
          gl={{
            alpha: true,
            antialias: config.antialias,
            powerPreference: "high-performance",
          }}
          camera={{ position: [0, 0, 16], fov: 45, near: 0.1, far: 60 }}
          style={{ pointerEvents: "none", background: "transparent" }}
        >
          <Scene
            topology={topology}
            tier={tier}
            colors={colors}
            reduced={reduced}
            onContextLost={handleContextLost}
          />
        </Canvas>
      ) : (
        <TopologyPlaceholder />
      )}
    </div>
  );
}
