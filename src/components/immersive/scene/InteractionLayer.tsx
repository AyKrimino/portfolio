"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type Ripple = { x: number; z: number; t: number } | null;
type Burst = { x: number; y: number; z: number; t: number } | null;

const RIPPLE_DURATION = 0.6;
const BURST_DURATION = 0.7;
const BURST_COUNT = 14;

/**
 * Global interaction polish: an amber ripple ring on the floor at the tap
 * point and a short particle burst. Pooled single meshes; no new lights.
 */
export default function InteractionLayer({
  reduced,
}: {
  reduced: boolean;
}) {
  const { camera, gl } = useThree();
  const rippleRef = useRef<THREE.Mesh>(null);
  const burstRef = useRef<THREE.Points>(null);
  const [ripple, setRipple] = useState<Ripple>(null);
  const [burst, setBurst] = useState<Burst>(null);

  // Raycast a tap on the canvas to the floor plane (y = 0).
  useEffect(() => {
    const canvas = gl.domElement;
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    const ndc = new THREE.Vector2();

    const onPointerDown = (event: PointerEvent) => {
      if (reduced) return;
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      if (raycaster.ray.intersectPlane(plane, hit)) {
        setRipple({ x: hit.x, z: hit.z, t: 0 });
        setBurst({ x: hit.x, y: 0.1, z: hit.z, t: 0 });
      }
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    return () => canvas.removeEventListener("pointerdown", onPointerDown);
  }, [camera, gl, reduced]);

  // Burst particle velocities (fixed directions, scaled).
  const burstDirs = useMemo(() => {
    const dirs: THREE.Vector3[] = [];
    for (let i = 0; i < BURST_COUNT; i++) {
      const a = (i / BURST_COUNT) * Math.PI * 2;
      dirs.push(
        new THREE.Vector3(
          Math.cos(a) * (0.6 + Math.random() * 0.6),
          1.2 + Math.random() * 1.4,
          Math.sin(a) * (0.6 + Math.random() * 0.6),
        ),
      );
    }
    return dirs;
  }, []);

  const burstPositions = useMemo(
    () => new Float32Array(BURST_COUNT * 3),
    [],
  );

  // Simpler: drive animation with a ref-held start time.
  const rippleStart = useRef(0);
  const burstStart = useRef(0);

  useEffect(() => {
    if (ripple) rippleStart.current = performance.now() / 1000;
  }, [ripple]);
  useEffect(() => {
    if (burst) burstStart.current = performance.now() / 1000;
  }, [burst]);

  useFrame(() => {
    const now = performance.now() / 1000;
    // Ripple
    if (ripple && rippleRef.current) {
      const age = now - rippleStart.current;
      const k = Math.min(1, age / RIPPLE_DURATION);
      const scale = 0.4 + k * 3.2;
      rippleRef.current.visible = k < 1;
      rippleRef.current.position.set(ripple.x, 0.05, ripple.z);
      rippleRef.current.scale.set(scale, 1, scale);
      const mat = rippleRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - k) * 0.55;
      if (k >= 1) setRipple(null);
    } else if (rippleRef.current) {
      rippleRef.current.visible = false;
    }
    // Burst
    if (burst && burstRef.current) {
      const age = now - burstStart.current;
      const k = Math.min(1, age / BURST_DURATION);
      burstRef.current.visible = k < 1;
      burstRef.current.position.set(0, 0, 0);
      for (let i = 0; i < BURST_COUNT; i++) {
        const d = burstDirs[i];
        const px = burst.x + d.x * age;
        const py = burst.y + d.y * age - 0.5 * 9.8 * age * age * 0.15;
        const pz = burst.z + d.z * age;
        burstPositions[i * 3] = px;
        burstPositions[i * 3 + 1] = Math.max(0.05, py);
        burstPositions[i * 3 + 2] = pz;
      }
      const attr = burstRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      attr.set(burstPositions);
      attr.needsUpdate = true;
      const mat = burstRef.current.material as THREE.PointsMaterial;
      mat.opacity = (1 - k) * 0.9;
      mat.size = 0.12 + (1 - k) * 0.08;
      if (k >= 1) setBurst(null);
    } else if (burstRef.current) {
      burstRef.current.visible = false;
    }
  });

  return (
    <group>
      <mesh ref={rippleRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.85, 1, 48]} />
        <meshBasicMaterial
          color="#d97706"
          transparent
          opacity={0.5}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      <points ref={burstRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[burstPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#f59e0b"
          size={0.16}
          transparent
          opacity={0.9}
          depthWrite={false}
          toneMapped={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
}
