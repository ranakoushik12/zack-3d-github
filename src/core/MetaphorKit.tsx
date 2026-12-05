import React, { useMemo } from "react";
import * as THREE from "three";
import { Text } from "@react-three/drei";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_COLORS } from "./brand";
import {
  createCalendarTexture,
  createLetterTexture,
  createPosterTexture,
  createPriceTagTexture,
  createScreenTexture,
} from "./textures";
import type { Vec3 } from "./types";

export const ReadableTag: React.FC<{
  price: string;
  oldPrice?: string;
  subtitle?: string;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
}> = ({ price, oldPrice, subtitle, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const tex = useMemo(
    () => createPriceTagTexture({ price, oldPrice, subtitle }),
    [price, oldPrice, subtitle]
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* String loop */}
      <mesh position={[0, 0.25, 0]}>
        <torusGeometry args={[0.045, 0.004, 8, 24]} />
        <meshStandardMaterial color="#1E293B" roughness={0.8} />
      </mesh>
      {/* Tag card */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.28, 0.42, 0.01]} />
        <meshStandardMaterial map={tex} roughness={0.62} metalness={0.02} />
      </mesh>
    </group>
  );
};

export const ReadablePoster: React.FC<{
  headline: string;
  oldPrice?: string;
  newPrice: string;
  footer?: string;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
}> = ({
  headline,
  oldPrice,
  newPrice,
  footer,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const tex = useMemo(
    () => createPosterTexture({ headline, oldPrice, newPrice, footer }),
    [headline, oldPrice, newPrice, footer]
  );

  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow>
      <boxGeometry args={[0.62, 0.88, 0.015]} />
      <meshStandardMaterial map={tex} roughness={0.35} metalness={0.04} />
    </mesh>
  );
};

export const CalendarFlip: React.FC<{
  month: string;
  dayName: string;
  dateNum: string;
  flipProgress?: number; // 0..1
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
}> = ({
  month,
  dayName,
  dateNum,
  flipProgress = 0,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const tex = useMemo(
    () => createCalendarTexture({ month, dayName, dateNum }),
    [month, dayName, dateNum]
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* Backing */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.56, 0.04]} />
        <meshStandardMaterial color="#E2DDD5" roughness={0.65} />
      </mesh>
      {/* Flipping front sheet */}
      <group position={[0, 0.27, 0.025]} rotation={[-flipProgress * Math.PI * 0.85, 0, 0]}>
        <mesh position={[0, -0.27, 0]} castShadow>
          <boxGeometry args={[0.54, 0.54, 0.008]} />
          <meshStandardMaterial map={tex} roughness={0.55} />
        </mesh>
      </group>
    </group>
  );
};

export const LetterProp: React.FC<{
  header: string;
  lines: string[];
  stamp?: string;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
}> = ({ header, lines, stamp, position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 }) => {
  const tex = useMemo(
    () => createLetterTexture({ header, lines, stamp }),
    [header, lines, stamp]
  );

  return (
    <mesh position={position} rotation={rotation} scale={scale} castShadow receiveShadow>
      <boxGeometry args={[0.42, 0.56, 0.006]} />
      <meshStandardMaterial map={tex} roughness={0.72} />
    </mesh>
  );
};

export const ScreenProp: React.FC<{
  topLabel?: string;
  mainText: string;
  mainColor?: string;
  buttonText?: string;
  buttonBg?: string;
  bg?: string;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
}> = ({
  topLabel,
  mainText,
  mainColor,
  buttonText,
  buttonBg,
  bg,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
}) => {
  const tex = useMemo(
    () => createScreenTexture({ topLabel, mainText, mainColor, buttonText, buttonBg, bg }),
    [topLabel, mainText, mainColor, buttonText, buttonBg, bg]
  );

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh castShadow>
        <boxGeometry args={[0.68, 0.42, 0.04]} />
        <meshStandardMaterial color={BRAND_COLORS.charcoal} roughness={0.35} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0, 0.022]}>
        <planeGeometry args={[0.62, 0.36]} />
        <meshStandardMaterial
          map={tex}
          emissiveMap={tex}
          emissive="#FFFFFF"
          emissiveIntensity={0.65}
          roughness={0.18}
        />
      </mesh>
    </group>
  );
};

export const ThoughtBubble3D: React.FC<{
  position?: Vec3;
  scale?: number;
  children?: React.ReactNode;
}> = ({ position = [0, 2.25, 0], scale = 1, children }) => {
  return (
    <group position={position} scale={scale}>
      {/* Dark outer rim */}
      <mesh castShadow>
        <boxGeometry args={[1.05, 0.85, 0.08]} />
        <meshStandardMaterial color="#27272A" roughness={0.45} />
      </mesh>
      {/* Pointer tip */}
      <mesh position={[0, -0.48, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.22, 0.22, 0.075]} />
        <meshStandardMaterial color="#27272A" roughness={0.45} />
      </mesh>
      {/* Bright interior card */}
      <mesh position={[0, 0, 0.042]}>
        <planeGeometry args={[0.94, 0.74]} />
        <meshStandardMaterial
          color="#BAE6FD"
          emissive="#7DD3FC"
          emissiveIntensity={0.28}
          roughness={0.35}
        />
      </mesh>
      <group position={[0, 0, 0.09]}>{children}</group>
    </group>
  );
};

export const HologramFigure: React.FC<{
  position?: Vec3;
  rotationY?: number;
  scale?: number;
  pose?: "stand" | "sit" | "wave";
  color?: string;
}> = ({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  pose = "stand",
  color = BRAND_COLORS.hologramGold,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.45 + 0.15 * Math.sin(frame * 0.2);

  const holoMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 1.4,
        transparent: true,
        opacity: 0.48,
        roughness: 0.2,
        depthWrite: false,
      }),
    [color]
  );

  const hipY = pose === "sit" ? 0.56 : 0.9;
  const waveY = pose === "wave" ? 1.62 + Math.sin(frame * 0.35) * 0.08 : hipY + 0.15;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {/* Head */}
      <mesh position={[0, hipY + 0.72, 0]} material={holoMat}>
        <sphereGeometry args={[0.14, 18, 18]} />
      </mesh>
      {/* Inner skeleton spine glow */}
      <mesh position={[0, hipY + 0.32, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.52, 8]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive={color}
          emissiveIntensity={1.9 * pulse + 0.8}
          transparent
          opacity={0.7}
        />
      </mesh>
      {/* Torso */}
      <mesh position={[0, hipY + 0.28, 0]} material={holoMat}>
        <capsuleGeometry args={[0.15, 0.34, 8, 16]} />
      </mesh>
      {/* Arms */}
      <mesh position={[-0.22, hipY + 0.22, 0.08]} rotation={[0.4, 0, 0.25]} material={holoMat}>
        <capsuleGeometry args={[0.048, 0.4, 6, 12]} />
      </mesh>
      <mesh
        position={[0.24, waveY - 0.15, 0.08]}
        rotation={[pose === "wave" ? -0.5 : 0.4, 0, pose === "wave" ? -0.45 : -0.25]}
        material={holoMat}
      >
        <capsuleGeometry args={[0.048, 0.4, 6, 12]} />
      </mesh>
      {/* Legs */}
      <mesh
        position={[-0.1, pose === "sit" ? 0.46 : 0.44, pose === "sit" ? 0.24 : 0]}
        rotation={[pose === "sit" ? Math.PI / 2 : 0, 0, 0]}
        material={holoMat}
      >
        <capsuleGeometry args={[0.06, 0.56, 6, 12]} />
      </mesh>
      <mesh
        position={[0.1, pose === "sit" ? 0.46 : 0.44, pose === "sit" ? 0.24 : 0]}
        rotation={[pose === "sit" ? Math.PI / 2 : 0, 0, 0]}
        material={holoMat}
      >
        <capsuleGeometry args={[0.06, 0.56, 6, 12]} />
      </mesh>
    </group>
  );
};

export const Counter3D: React.FC<{
  fromValue: number;
  toValue: number;
  suffix?: string;
  position?: Vec3;
  fontSize?: number;
  color?: string;
}> = ({
  fromValue,
  toValue,
  suffix = " TIMES",
  position = [0, 0, 1.35],
  fontSize = 0.32,
  color = "#BAE6FD",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const t = Math.min(1, Math.max(0, frame / Math.max(1, durationInFrames - 1)));
  const val = Math.round(fromValue + (toValue - fromValue) * t);
  const formatted = `${val.toLocaleString("en-US")}${suffix}`;

  return (
    <Text
      position={position}
      fontSize={fontSize}
      color={color}
      anchorX="center"
      anchorY="middle"
      outlineWidth={fontSize * 0.06}
      outlineColor="#0F172A"
    >
      {formatted}
    </Text>
  );
};

export const Arrow3D: React.FC<{
  position?: Vec3;
  rotation?: Vec3;
  color?: string;
  scale?: number;
}> = ({ position = [0, 0, 0], rotation = [0, 0, 0], color = "#22C55E", scale = 1 }) => {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, -0.22, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 0.44, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.45} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.1, 0]} castShadow>
        <coneGeometry args={[0.17, 0.28, 18]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} roughness={0.25} />
      </mesh>
    </group>
  );
};

export const PortalVFX: React.FC<{
  position?: Vec3;
  rotation?: Vec3;
  scale?: number;
}> = ({ position = [0, 1.25, -0.5], rotation = [0, 0, 0], scale = 1 }) => {
  const frame = useCurrentFrame();
  const spin = frame * 0.08;

  const petals = useMemo(() => {
    const items: Array<{ angle: number; r: number; size: number }> = [];
    for (let i = 0; i < 24; i++) {
      items.push({
        angle: (i / 24) * Math.PI * 2,
        r: 0.92 + (i % 3) * 0.08,
        size: 0.16 + (i % 4) * 0.04,
      });
    }
    return items;
  }, []);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh rotation={[0, 0, spin]}>
        <torusGeometry args={[0.92, 0.12, 16, 48]} />
        <meshStandardMaterial
          color={BRAND_COLORS.portalViolet}
          emissive={BRAND_COLORS.portalMagenta}
          emissiveIntensity={2.2}
          toneMapped={false}
          roughness={0.3}
        />
      </mesh>
      <group rotation={[0, 0, -spin * 0.7]}>
        {petals.map((p, i) => (
          <mesh
            key={i}
            position={[Math.cos(p.angle) * p.r, Math.sin(p.angle) * p.r, (i % 2 === 0 ? 1 : -1) * 0.06]}
          >
            <dodecahedronGeometry args={[p.size, 0]} />
            <meshStandardMaterial
              color={BRAND_COLORS.portalMagenta}
              emissive={BRAND_COLORS.portalViolet}
              emissiveIntensity={1.6}
              transparent
              opacity={0.78}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
      <pointLight color={BRAND_COLORS.portalMagenta} intensity={4.5} distance={6} />
    </group>
  );
};

export const FloatingIcon3D: React.FC<{
  kind?: "music" | "alert";
  position?: Vec3;
  color?: string;
}> = ({ kind = "music", position = [0.45, 1.95, 0], color = BRAND_COLORS.cream }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame * 0.25) * 0.06;

  if (kind === "alert") {
    return (
      <group position={[position[0], position[1] + bob, position[2]]}>
        <mesh position={[0, 0.12, 0]}>
          <capsuleGeometry args={[0.04, 0.18, 6, 12]} />
          <meshStandardMaterial color={BRAND_COLORS.saleRed} emissive={BRAND_COLORS.saleRed} emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[0, -0.08, 0]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color={BRAND_COLORS.saleRed} emissive={BRAND_COLORS.saleRed} emissiveIntensity={1.2} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[0, 0, -0.18]}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.075, 14, 14]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0.055, 0.16, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.32, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0.12, 0.28, 0]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[0.14, 0.05, 0.03]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
};
