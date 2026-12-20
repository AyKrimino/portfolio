"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";

export type GopherAccessory =
  | "none"
  | "hardhat"
  | "laptop"
  | "headset"
  | "hood"
  | "padlock";

export type GopherPose = "idle" | "wave" | "jump" | "walk" | "sit";

export type GopherProps = {
  accessory?: GopherAccessory;
  pose?: GopherPose;
  reactOnClick?: boolean;
  label?: string;
  reducedMotion?: boolean;
  onClick?: (event?: { stopPropagation?: () => void }) => void;
};

const BODY = "#96d6ff";
const MUZZLE = "#e1d6b9";
const NOSE = "#2e3436";
const PUPIL = "#394455";
const TEETH = "#ffffff";
const EAR_INNER = "#bce8ff";

/**
 * Procedural Go gopher for the toy-diorama look. Colors are sampled from
 * `public/standing.svg` and the other gopher SVGs in this repo. The 3D
 * mascot stays procedural so it can animate; 2D images from
 * `ashleymcnamara/gophers` are used as reference and, where useful, as
 * billboard sprites for NPC variants.
 */
export default function Gopher({
  accessory = "none",
  pose = "idle",
  reactOnClick = true,
  label,
  reducedMotion = false,
  onClick,
}: GopherProps) {
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);

  const [squashUntil, setSquashUntil] = useState(0);
  const [blinkUntil, setBlinkUntil] = useState(0);
  const nextBlinkRef = useRef(2 + Math.random() * 3);

  useFrame((state) => {
    const group = groupRef.current;
    const head = headRef.current;
    if (!group) return;

    const t = state.clock.elapsedTime;

    if (reducedMotion) {
      group.scale.set(1, 1, 1);
      group.position.y = 0;
      if (head) head.rotation.set(0, 0, 0);
      return;
    }

    // Idle breathing.
    const breathe = 1 + 0.03 * Math.sin((t / 2.4) * Math.PI * 2);
    group.scale.set(1, breathe, 1);

    // Squash on click.
    const now = t;
    if (squashUntil > now) {
      const k = Math.max(0, squashUntil - now) / 0.18;
      group.scale.set(1 + 0.1 * k, 1 - 0.15 * k, 1 + 0.1 * k);
    }

    // Bob for walk pose.
    if (pose === "walk") {
      group.position.y = 0.05 * Math.abs(Math.sin((t / 0.6) * Math.PI * 2));
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x =
          0.26 * Math.sin((t / 0.6) * Math.PI * 2);
      }
    } else {
      group.position.y = 0;
    }

    // Wave pose.
    if (pose === "wave" && leftArmRef.current) {
      leftArmRef.current.rotation.z =
        0.9 + 0.25 * Math.sin((t / 0.8) * Math.PI * 2);
    }

    // Blink.
    if (now >= nextBlinkRef.current) {
      setBlinkUntil(now + 0.12);
      nextBlinkRef.current = now + 2 + Math.random() * 4;
    }
    const blinking = blinkUntil > now;
    const eyeScaleY = blinking ? 0.1 : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = eyeScaleY;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = eyeScaleY;

    // Jump pose.
    if (pose === "jump") {
      group.position.y = 0.6 * Math.abs(Math.sin((t / 0.4) * Math.PI * 2));
    }

    if (head) {
      // Gentle idle head sway.
      head.rotation.y = 0.12 * Math.sin((t / 3.2) * Math.PI * 2);
      head.rotation.x = 0.06 * Math.sin((t / 4.1) * Math.PI * 2);
    }
  });

  const handleClick = (event?: { stopPropagation?: () => void }) => {
    if (event?.stopPropagation) event.stopPropagation();
    if (!reactOnClick) return;
    setSquashUntil((current) => Math.max(current, 0) + 0.18);
    if (onClick) onClick(event);
  };

  return (
    <group ref={groupRef} onClick={handleClick}>
      {/* Body: tubby pear shape. */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <sphereGeometry args={[0.42, 24, 24]} />
        <meshStandardMaterial color={BODY} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.0, 0]} castShadow>
        <sphereGeometry args={[0.34, 24, 24]} />
        <meshStandardMaterial color={BODY} roughness={0.6} />
      </mesh>

      {/* Muzzle. */}
      <mesh position={[0, 0.95, 0.3]} castShadow>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshStandardMaterial color={MUZZLE} roughness={0.7} />
      </mesh>

      {/* Nose. */}
      <mesh position={[0, 1.0, 0.44]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial color={NOSE} roughness={0.8} />
      </mesh>

      {/* Eyes. */}
      <group ref={leftEyeRef} position={[-0.12, 1.12, 0.28]}>
        <mesh>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial color={TEETH} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color={PUPIL} roughness={0.5} />
        </mesh>
      </group>
      <group ref={rightEyeRef} position={[0.12, 1.12, 0.28]}>
        <mesh>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial color={TEETH} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color={PUPIL} roughness={0.5} />
        </mesh>
      </group>

      {/* Teeth. */}
      <mesh position={[-0.05, 0.88, 0.42]}>
        <boxGeometry args={[0.06, 0.1, 0.04]} />
        <meshStandardMaterial color={TEETH} roughness={0.4} />
      </mesh>
      <mesh position={[0.05, 0.88, 0.42]}>
        <boxGeometry args={[0.06, 0.1, 0.04]} />
        <meshStandardMaterial color={TEETH} roughness={0.4} />
      </mesh>

      {/* Ears. */}
      <mesh position={[-0.22, 1.32, 0]} castShadow>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial color={BODY} roughness={0.6} />
      </mesh>
      <mesh position={[0.22, 1.32, 0]} castShadow>
        <sphereGeometry args={[0.1, 12, 12]} />
        <meshStandardMaterial color={BODY} roughness={0.6} />
      </mesh>
      <mesh position={[-0.22, 1.32, 0.06]}>
        <sphereGeometry args={[0.05, 10, 10]} />
        <meshStandardMaterial color={EAR_INNER} roughness={0.6} />
      </mesh>
      <mesh position={[0.22, 1.32, 0.06]}>
        <sphereGeometry args={[0.05, 10, 10]} />
        <meshStandardMaterial color={EAR_INNER} roughness={0.6} />
      </mesh>

      {/* Arms. */}
      <group ref={leftArmRef} position={[-0.4, 0.85, 0]}>
        <mesh rotation={[0, 0, 0.6]} castShadow>
          <capsuleGeometry args={[0.07, 0.22, 6, 12]} />
          <meshStandardMaterial color={BODY} roughness={0.6} />
        </mesh>
      </group>
      <mesh position={[0.4, 0.85, 0]} rotation={[0, 0, -0.6]} castShadow>
        <capsuleGeometry args={[0.07, 0.22, 6, 12]} />
        <meshStandardMaterial color={BODY} roughness={0.6} />
      </mesh>

      {/* Tail. */}
      <mesh position={[0, 0.55, -0.42]} rotation={[0.8, 0, 0]}>
        <capsuleGeometry args={[0.05, 0.18, 6, 12]} />
        <meshStandardMaterial color={BODY} roughness={0.6} />
      </mesh>

      {/* Optional accessories. */}
      {accessory === "hardhat" && (
        <mesh position={[0, 1.38, 0]}>
          <cylinderGeometry args={[0.3, 0.34, 0.12, 16]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.5} />
        </mesh>
      )}
      {accessory === "laptop" && (
        <mesh position={[0, 0.75, 0.45]} rotation={[-0.4, 0, 0]}>
          <boxGeometry args={[0.34, 0.02, 0.24]} />
          <meshStandardMaterial color="#1f2a37" roughness={0.4} />
        </mesh>
      )}
      {accessory === "headset" && (
        <mesh position={[0, 1.32, 0]}>
          <torusGeometry args={[0.34, 0.03, 8, 24]} />
          <meshStandardMaterial color="#00acd7" roughness={0.4} />
        </mesh>
      )}

      {label && (
        <group position={[0, 1.7, 0]}>
          {/* Label is rendered in DOM elsewhere; this is a visual anchor only. */}
        </group>
      )}
    </group>
  );
}
