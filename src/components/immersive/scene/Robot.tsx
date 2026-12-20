"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";

export type RobotProps = {
  reducedMotion?: boolean;
  onClick?: (event?: { stopPropagation?: () => void }) => void;
};

export default function Robot({ reducedMotion = false, onClick }: RobotProps) {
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
      group.rotation.y = 0;
      return;
    }
    const bob = Math.abs(Math.sin(t * 3)) * 0.05;
    group.position.y = bob;
    group.rotation.y = Math.sin(t * 0.8) * 0.25;
    const now = t;
    if (squashUntil > now) {
      const k = Math.max(0, squashUntil - now) / 0.3;
      group.scale.set(1 + 0.1 * k, 1 - 0.15 * k, 1 + 0.1 * k);
    } else {
      group.scale.set(1, 1, 1);
    }
  });

  return (
    <group ref={groupRef} onClick={handleClick} scale={0.85}>
      {/* Body */}
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[0.4, 0.5, 0.32]} />
        <meshStandardMaterial color="#64748b" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[0.34, 0.3, 0.3]} />
        <meshStandardMaterial color="#475569" roughness={0.4} metalness={0.4} />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.08, 0.8, 0.16]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshBasicMaterial color="#22d3ee" toneMapped={false} />
      </mesh>
      <mesh position={[0.08, 0.8, 0.16]}>
        <sphereGeometry args={[0.045, 8, 6]} />
        <meshBasicMaterial color="#22d3ee" toneMapped={false} />
      </mesh>
      {/* Antenna */}
      <mesh position={[0, 1.0, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.16, 6]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} />
      </mesh>
      <mesh position={[0, 1.1, 0]}>
        <sphereGeometry args={[0.04, 6, 4]} />
        <meshBasicMaterial color="#22d3ee" toneMapped={false} />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.28, 0.35, 0]} rotation={[0, 0, 0.6]}>
        <boxGeometry args={[0.06, 0.28, 0.06]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.5} />
      </mesh>
      <mesh position={[0.28, 0.35, 0]} rotation={[0, 0, -0.6]}>
        <boxGeometry args={[0.06, 0.28, 0.06]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.5} />
      </mesh>
      {/* Packet */}
      <mesh position={[0, 0.3, 0.28]}>
        <boxGeometry args={[0.2, 0.14, 0.06]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.6} />
      </mesh>
      {/* Legs/wheels */}
      <mesh position={[-0.12, 0.06, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.12, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.6} />
      </mesh>
      <mesh position={[0.12, 0.06, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.12, 8]} />
        <meshStandardMaterial color="#334155" metalness={0.6} />
      </mesh>
    </group>
  );
}
