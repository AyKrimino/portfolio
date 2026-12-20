"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";

export type DuckProps = {
  reducedMotion?: boolean;
  onClick?: (event?: { stopPropagation?: () => void }) => void;
};

export default function Duck({ reducedMotion = false, onClick }: DuckProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [squashUntil, setSquashUntil] = useState(0);

  const handleClick = (e?: { stopPropagation?: () => void }) => {
    e?.stopPropagation?.();
    setSquashUntil(performance.now() / 1000 + 0.3);
    onClick?.(e);
  };

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    if (reducedMotion) {
      group.scale.set(1, 1, 1);
      group.position.y = 0;
      group.rotation.z = 0;
      return;
    }
    const waddle = Math.sin(t * 2.4) * 0.06;
    group.rotation.z = waddle;
    group.position.y = Math.abs(Math.sin(t * 2.4)) * 0.04;
    const now = t;
    if (squashUntil > now) {
      const k = Math.max(0, squashUntil - now) / 0.3;
      group.scale.set(1 + 0.12 * k, 1 - 0.18 * k, 1 + 0.12 * k);
    } else {
      group.scale.set(1, 1, 1);
    }
  });

  return (
    <group ref={groupRef} onClick={handleClick} scale={0.9}>
      {/* Body */}
      <mesh position={[0, 0.22, 0]}>
        <sphereGeometry args={[0.26, 12, 10]} />
        <meshStandardMaterial color="#facc15" roughness={0.45} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.52, 0.05]}>
        <sphereGeometry args={[0.18, 12, 10]} />
        <meshStandardMaterial color="#facc15" roughness={0.45} />
      </mesh>
      {/* Beak */}
      <mesh position={[0, 0.48, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.07, 0.16, 8]} />
        <meshStandardMaterial color="#f97316" roughness={0.5} />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.07, 0.56, 0.18]}>
        <sphereGeometry args={[0.04, 8, 6]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      <mesh position={[0.07, 0.56, 0.18]}>
        <sphereGeometry args={[0.04, 8, 6]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      {/* Wing */}
      <mesh position={[-0.22, 0.22, 0]} rotation={[0, 0, 0.4]}>
        <sphereGeometry args={[0.12, 8, 6]} />
        <meshStandardMaterial color="#eab308" roughness={0.5} />
      </mesh>
      {/* Tail */}
      <mesh position={[0, 0.18, -0.22]} rotation={[Math.PI / 4, 0, 0]}>
        <coneGeometry args={[0.06, 0.12, 6]} />
        <meshStandardMaterial color="#eab308" roughness={0.5} />
      </mesh>
    </group>
  );
}
