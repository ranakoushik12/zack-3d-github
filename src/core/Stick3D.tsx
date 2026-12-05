import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Vec3 } from "./types";

export type StickPose = "idle" | "sit" | "hold_ears" | "relieved" | "walk";

interface Stick3DProps {
  position?: Vec3;
  rotationY?: number;
  pose?: StickPose;
  color?: string;
  xray?: boolean;
  highlightHead?: boolean;
  alertPulse?: boolean;
}

const Limb: React.FC<{
  from: Vec3;
  to: Vec3;
  radius: number;
  color: string;
  opacity?: number;
}> = ({ from, to, radius, color, opacity = 1 }) => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dz = to[2] - from[2];
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2;
  const mz = (from[2] + to[2]) / 2;

  // Align cylinder Y axis to direction vector
  const rx = Math.atan2(dz, Math.sqrt(dx * dx + dy * dy));
  const rz = -Math.atan2(dx, dy);

  return (
    <mesh position={[mx, my, mz]} rotation={[rx, 0, rz]}>
      <cylinderGeometry args={[radius, radius, len, 12]} />
      <meshStandardMaterial
        color={color}
        roughness={0.45}
        metalness={0.1}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
};

export const Stick3D: React.FC<Stick3DProps> = ({
  position = [0, 0, 0],
  rotationY = 0,
  pose = "idle",
  color = "#E2E8F0",
  xray = false,
  highlightHead = false,
  alertPulse = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pulse = 0.5 + 0.5 * Math.sin(t * 9);
  const bodyOpacity = xray ? 0.28 : 1;

  const isSitting = pose === "sit";
  const hipY = isSitting ? 0.58 : 0.88;
  const bob = pose === "walk" ? Math.abs(Math.sin(t * 7)) * 0.05 : Math.sin(t * 2.5) * 0.015;
  const hy = hipY + bob;

  const shoulderY = hy + 0.52;
  const headY = shoulderY + 0.24;

  let lHand: Vec3 = [-0.34, hy + 0.08, 0.08];
  let rHand: Vec3 = [0.34, hy + 0.08, 0.08];
  let lElbow: Vec3 = [-0.28, shoulderY - 0.22, 0.04];
  let rElbow: Vec3 = [0.28, shoulderY - 0.22, 0.04];

  if (pose === "hold_ears") {
    const wobble = Math.sin(t * 14) * 0.02;
    lElbow = [-0.36, shoulderY + 0.02, 0.14];
    rElbow = [0.36, shoulderY + 0.02, 0.14];
    lHand = [-0.21, headY + wobble, 0.04];
    rHand = [0.21, headY - wobble, 0.04];
  } else if (pose === "relieved") {
    lElbow = [-0.34, shoulderY + 0.12, 0.12];
    rElbow = [0.34, shoulderY + 0.12, 0.12];
    lHand = [-0.46, headY + 0.24, 0.1];
    rHand = [0.46, headY + 0.24, 0.1];
  } else if (pose === "sit") {
    lHand = [-0.25, hy + 0.06, 0.34];
    rHand = [0.25, hy + 0.06, 0.34];
  }

  const lKnee: Vec3 = isSitting ? [-0.14, hy - 0.04, 0.38] : [-0.13, hy - 0.44, 0];
  const rKnee: Vec3 = isSitting ? [0.14, hy - 0.04, 0.38] : [0.13, hy - 0.44, 0];
  const lFoot: Vec3 = isSitting ? [-0.14, 0.06, 0.42] : [-0.14, 0.03, 0];
  const rFoot: Vec3 = isSitting ? [0.14, 0.06, 0.42] : [0.14, 0.03, 0];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Torso */}
      <mesh position={[0, hy + 0.26, 0]}>
        <capsuleGeometry args={[0.13, 0.34, 8, 16]} />
        <meshStandardMaterial
          color={color}
          roughness={0.45}
          transparent={xray}
          opacity={bodyOpacity}
        />
      </mesh>

      {/* Head */}
      <mesh position={[0, headY, 0]}>
        <sphereGeometry args={[0.18, 24, 24]} />
        <meshStandardMaterial
          color={xray ? "#38BDF8" : color}
          roughness={0.35}
          transparent={xray}
          opacity={xray ? 0.32 : 1}
        />
      </mesh>

      {/* Internal glowing ear/brain highlight */}
      {highlightHead && (
        <mesh position={[0.14, headY - 0.01, 0.02]}>
          <sphereGeometry args={[0.055 + (alertPulse ? pulse * 0.015 : 0), 16, 16]} />
          <meshStandardMaterial
            color={alertPulse ? "#EF4444" : "#38BDF8"}
            emissive={alertPulse ? "#EF4444" : "#38BDF8"}
            emissiveIntensity={alertPulse ? 1.5 + pulse : 1.2}
          />
        </mesh>
      )}

      {/* Arms */}
      <Limb from={[-0.18, shoulderY, 0]} to={lElbow} radius={0.045} color={color} opacity={bodyOpacity} />
      <Limb from={lElbow} to={lHand} radius={0.042} color={color} opacity={bodyOpacity} />
      <Limb from={[0.18, shoulderY, 0]} to={rElbow} radius={0.045} color={color} opacity={bodyOpacity} />
      <Limb from={rElbow} to={rHand} radius={0.042} color={color} opacity={bodyOpacity} />

      {/* Legs */}
      <Limb from={[-0.1, hy, 0]} to={lKnee} radius={0.055} color={color} opacity={bodyOpacity} />
      <Limb from={lKnee} to={lFoot} radius={0.048} color={color} opacity={bodyOpacity} />
      <Limb from={[0.1, hy, 0]} to={rKnee} radius={0.055} color={color} opacity={bodyOpacity} />
      <Limb from={rKnee} to={rFoot} radius={0.048} color={color} opacity={bodyOpacity} />
    </group>
  );
};
