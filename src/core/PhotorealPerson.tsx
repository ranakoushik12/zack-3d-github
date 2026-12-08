import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_COLORS, CHARACTER_SHIRT_COLORS, FINNOCHI_CAST, type FinnochiCastId } from "./brand";
import { createBrandLogoTexture, createPBRSurface } from "./textures";
import type { Vec3 } from "./types";

export type PersonPose =
  | "stand"
  | "sit"
  | "walk"
  | "crossed_arms"
  | "hold_object"
  | "reach"
  | "hold_ears"
  | "slump";

export type PersonExpression =
  | "neutral"
  | "smug"
  | "curious"
  | "surprised"
  | "sad"
  | "knowing";

export interface PhotorealPersonProps {
  castId?: FinnochiCastId;
  position?: Vec3;
  rotationY?: number;
  shirtColor?: string;
  jeansColor?: string;
  skinColor?: string;
  hairColor?: string;
  pose?: PersonPose;
  expression?: PersonExpression;
  showBrandLogo?: boolean;
  xray?: boolean;
}

const LimbSegment: React.FC<{
  from: Vec3;
  to: Vec3;
  radiusTop: number;
  radiusBottom: number;
  color: string;
  roughness?: number;
  map?: ReturnType<typeof createPBRSurface>["map"];
  bumpMap?: ReturnType<typeof createPBRSurface>["bumpMap"];
  transparent?: boolean;
  opacity?: number;
}> = ({
  from,
  to,
  radiusTop,
  radiusBottom,
  color,
  roughness = 0.65,
  map,
  bumpMap,
  transparent = false,
  opacity = 1,
}) => {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dz = to[2] - from[2];
  const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2;
  const mz = (from[2] + to[2]) / 2;

  const rx = Math.atan2(dz, Math.sqrt(dx * dx + dy * dy));
  const rz = -Math.atan2(dx, dy);

  return (
    <mesh position={[mx, my, mz]} rotation={[rx, 0, rz]} castShadow receiveShadow>
      <cylinderGeometry args={[radiusTop, radiusBottom, len, 16]} />
      <meshStandardMaterial
        color={map ? "#FFFFFF" : color}
        map={map}
        bumpMap={bumpMap}
        bumpScale={0.01}
        roughness={roughness}
        metalness={0.02}
        transparent={transparent}
        opacity={opacity}
      />
    </mesh>
  );
};

export const PhotorealPerson: React.FC<PhotorealPersonProps> = ({
  castId,
  position = [0, 0, 0],
  rotationY = 0,
  shirtColor,
  jeansColor,
  skinColor,
  hairColor,
  pose = "stand",
  expression = "neutral",
  showBrandLogo = true,
  xray = false,
}) => {
  const cast = castId ? FINNOCHI_CAST[castId] : undefined;
  const resolvedShirt = shirtColor ?? cast?.shirtColor ?? CHARACTER_SHIRT_COLORS.lead;
  const resolvedJeans = jeansColor ?? cast?.jeansColor ?? "#38598B";
  const resolvedSkin = skinColor ?? cast?.skinColor ?? "#E5B293";
  const resolvedHair = hairColor ?? cast?.hairColor ?? "#4A3123";
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const fabricTex = useMemo(
    () => createPBRSurface("fabric", { baseColor: resolvedShirt, repeat: [2, 2], seed: 701 }),
    [resolvedShirt]
  );
  const denimTex = useMemo(
    () => createPBRSurface("denim", { baseColor: resolvedJeans, repeat: [2, 2], seed: 702 }),
    [resolvedJeans]
  );
  const badgeTex = useMemo(
    () =>
      createBrandLogoTexture({
        bgColor: resolvedShirt,
        textColor: resolvedShirt === BRAND_COLORS.cream ? BRAND_COLORS.terracotta : BRAND_COLORS.cream,
      }),
    [resolvedShirt]
  );

  const isSitting = pose === "sit";
  const isWalking = pose === "walk";
  const walkPhase = t * 7.2;
  const hipY = isSitting ? 0.56 : 0.88 + (isWalking ? Math.abs(Math.sin(walkPhase)) * 0.035 : Math.sin(t * 2.2) * 0.008);
  const shoulderY = hipY + 0.5;
  const headY = shoulderY + 0.25;
  const torsoTilt = pose === "slump" ? 0.14 : pose === "reach" ? 0.08 : 0;

  let lElbow: Vec3 = [-0.26, shoulderY - 0.22, 0.03];
  let rElbow: Vec3 = [0.26, shoulderY - 0.22, 0.03];
  let lHand: Vec3 = [-0.28, hipY + 0.04, 0.06];
  let rHand: Vec3 = [0.28, hipY + 0.04, 0.06];

  if (isWalking) {
    const swing = Math.sin(walkPhase) * 0.2;
    lElbow = [-0.26, shoulderY - 0.2, swing * 0.5];
    rElbow = [0.26, shoulderY - 0.2, -swing * 0.5];
    lHand = [-0.28, hipY + 0.04, swing];
    rHand = [0.28, hipY + 0.04, -swing];
  } else if (pose === "crossed_arms") {
    lElbow = [-0.24, shoulderY - 0.22, 0.08];
    rElbow = [0.24, shoulderY - 0.22, 0.08];
    lHand = [0.13, shoulderY - 0.2, 0.19];
    rHand = [-0.13, shoulderY - 0.23, 0.2];
  } else if (pose === "hold_object") {
    lElbow = [-0.25, shoulderY - 0.16, 0.14];
    rElbow = [0.25, shoulderY - 0.16, 0.14];
    lHand = [-0.14, shoulderY - 0.02, 0.36];
    rHand = [0.14, shoulderY - 0.02, 0.36];
  } else if (pose === "reach") {
    lElbow = [-0.24, shoulderY - 0.18, 0.12];
    lHand = [-0.26, hipY + 0.08, 0.15];
    rElbow = [0.22, shoulderY + 0.02, 0.24];
    rHand = [0.14, shoulderY + 0.18, 0.48];
  } else if (pose === "hold_ears") {
    const wobble = Math.sin(t * 12) * 0.015;
    lElbow = [-0.34, shoulderY + 0.02, 0.12];
    rElbow = [0.34, shoulderY + 0.02, 0.12];
    lHand = [-0.19, headY + wobble, 0.04];
    rHand = [0.19, headY - wobble, 0.04];
  } else if (pose === "sit") {
    lHand = [-0.22, hipY + 0.04, 0.3];
    rHand = [0.22, hipY + 0.04, 0.3];
  }

  const legSwing = isWalking ? Math.sin(walkPhase) * 0.22 : 0;
  const lKnee: Vec3 = isSitting ? [-0.12, hipY - 0.02, 0.36] : [-0.11, hipY - 0.42, legSwing * 0.6];
  const rKnee: Vec3 = isSitting ? [0.12, hipY - 0.02, 0.36] : [0.11, hipY - 0.42, -legSwing * 0.6];
  const lFoot: Vec3 = isSitting ? [-0.12, 0.06, 0.4] : [-0.12, 0.05, legSwing];
  const rFoot: Vec3 = isSitting ? [0.12, 0.06, 0.4] : [0.12, 0.05, -legSwing];

  const eyeSquint = expression === "smug" || expression === "knowing" ? 0.55 : expression === "surprised" ? 1.25 : 1.0;
  const browTilt =
    expression === "sad"
      ? 0.24
      : expression === "smug" || expression === "curious"
        ? -0.18
        : 0;
  const mouthSmile =
    expression === "smug" || expression === "knowing"
      ? 0.2
      : expression === "sad"
        ? -0.22
        : 0;

  const opacity = xray ? 0.22 : 1;
  const effectiveSkin = xray ? "#7DD3FC" : resolvedSkin;
  const effectiveHair = xray ? "#38BDF8" : resolvedHair;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group rotation={[torsoTilt, 0, 0]}>
        {/* Torso / Shirt */}
        <mesh position={[0, hipY + 0.27, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.175, 0.32, 10, 20]} />
          <meshStandardMaterial
            map={fabricTex.map}
            bumpMap={fabricTex.bumpMap}
            bumpScale={0.012}
            roughness={0.78}
            transparent={xray}
            opacity={opacity}
          />
        </mesh>

        {/* Short sleeves */}
        <mesh position={[-0.2, shoulderY - 0.06, 0]} rotation={[0, 0, 0.28]} castShadow>
          <cylinderGeometry args={[0.068, 0.064, 0.16, 14]} />
          <meshStandardMaterial map={fabricTex.map} roughness={0.78} transparent={xray} opacity={opacity} />
        </mesh>
        <mesh position={[0.2, shoulderY - 0.06, 0]} rotation={[0, 0, -0.28]} castShadow>
          <cylinderGeometry args={[0.068, 0.064, 0.16, 14]} />
          <meshStandardMaterial map={fabricTex.map} roughness={0.78} transparent={xray} opacity={opacity} />
        </mesh>

        {/* Brand logo on chest */}
        {showBrandLogo && !xray && (
          <mesh position={[0.075, shoulderY - 0.11, 0.172]}>
            <planeGeometry args={[0.12, 0.032]} />
            <meshStandardMaterial map={badgeTex} roughness={0.6} />
          </mesh>
        )}

        {/* Neck */}
        <mesh position={[0, shoulderY + 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.062, 0.12, 14]} />
          <meshStandardMaterial color={effectiveSkin} roughness={0.55} transparent={xray} opacity={opacity} depthWrite={!xray} />
        </mesh>

        {/* Head */}
        <group position={[0, headY, 0]} rotation={[pose === "slump" ? 0.18 : 0, 0, 0]}>
          <mesh scale={[0.92, 1.06, 0.96]} castShadow receiveShadow>
            <sphereGeometry args={[0.155, 24, 24]} />
            <meshStandardMaterial color={effectiveSkin} roughness={0.52} transparent={xray} opacity={opacity} depthWrite={!xray} />
          </mesh>
          {/* Hair cap */}
          <mesh position={[0, 0.055, -0.025]} scale={[0.95, 0.85, 0.98]} castShadow>
            <sphereGeometry args={[0.158, 22, 22]} />
            <meshStandardMaterial color={effectiveHair} roughness={0.72} transparent={xray} opacity={opacity} depthWrite={!xray} />
          </mesh>
          {/* Ears */}
          <mesh position={[-0.145, -0.01, 0]}>
            <sphereGeometry args={[0.032, 10, 10]} />
            <meshStandardMaterial color={effectiveSkin} roughness={0.55} transparent={xray} opacity={opacity} depthWrite={!xray} />
          </mesh>
          <mesh position={[0.145, -0.01, 0]}>
            <sphereGeometry args={[0.032, 10, 10]} />
            <meshStandardMaterial color={effectiveSkin} roughness={0.55} transparent={xray} opacity={opacity} depthWrite={!xray} />
          </mesh>
          {!xray && (
            <>
              {/* Nose */}
              <mesh position={[0, -0.015, 0.148]} rotation={[0.25, 0, 0]}>
                <coneGeometry args={[0.02, 0.045, 10]} />
                <meshStandardMaterial color={resolvedSkin} roughness={0.5} />
              </mesh>
              {/* Eyes */}
              {[-0.052, 0.052].map((ex, i) => (
                <group key={i} position={[ex, 0.02, 0.132]}>
                  <mesh scale={[1, eyeSquint, 0.7]}>
                    <sphereGeometry args={[0.024, 12, 12]} />
                    <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
                  </mesh>
                  <mesh position={[expression === "knowing" ? 0.007 : 0, 0, 0.015]} scale={[1, eyeSquint, 0.8]}>
                    <sphereGeometry args={[0.013, 10, 10]} />
                    <meshStandardMaterial color="#1F2937" roughness={0.15} />
                  </mesh>
                </group>
              ))}
              {/* Eyebrows */}
              <mesh position={[-0.054, 0.058, 0.135]} rotation={[0, 0, browTilt]}>
                <boxGeometry args={[0.05, 0.014, 0.016]} />
                <meshStandardMaterial color={resolvedHair} roughness={0.75} />
              </mesh>
              <mesh position={[0.054, 0.058 + (expression === "curious" ? 0.012 : 0), 0.135]} rotation={[0, 0, -browTilt]}>
                <boxGeometry args={[0.05, 0.014, 0.016]} />
                <meshStandardMaterial color={resolvedHair} roughness={0.75} />
              </mesh>
              {/* Mouth */}
              {expression === "surprised" ? (
                <mesh position={[0, -0.072, 0.138]}>
                  <sphereGeometry args={[0.024, 12, 12]} />
                  <meshStandardMaterial color="#581C1C" roughness={0.4} />
                </mesh>
              ) : (
                <mesh position={[0, -0.068, 0.138]} rotation={[0, 0, mouthSmile]}>
                  <boxGeometry args={[0.056, 0.01, 0.012]} />
                  <meshStandardMaterial color="#9E4B45" roughness={0.55} />
                </mesh>
              )}
            </>
          )}
        </group>

        {/* Arms + Smooth Elbow Joints + Hands */}
        <LimbSegment from={[-0.18, shoulderY - 0.02, 0]} to={lElbow} radiusTop={0.048} radiusBottom={0.042} color={effectiveSkin} roughness={0.55} transparent={xray} opacity={opacity} />
        <mesh position={lElbow} castShadow>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshStandardMaterial color={effectiveSkin} roughness={0.55} transparent={xray} opacity={opacity} depthWrite={!xray} />
        </mesh>
        <LimbSegment from={lElbow} to={lHand} radiusTop={0.04} radiusBottom={0.032} color={effectiveSkin} roughness={0.55} transparent={xray} opacity={opacity} />
        <mesh position={lHand} castShadow>
          <sphereGeometry args={[0.036, 12, 12]} />
          <meshStandardMaterial color={effectiveSkin} roughness={0.55} transparent={xray} opacity={opacity} depthWrite={!xray} />
        </mesh>

        <LimbSegment from={[0.18, shoulderY - 0.02, 0]} to={rElbow} radiusTop={0.048} radiusBottom={0.042} color={effectiveSkin} roughness={0.55} transparent={xray} opacity={opacity} />
        <mesh position={rElbow} castShadow>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshStandardMaterial color={effectiveSkin} roughness={0.55} transparent={xray} opacity={opacity} depthWrite={!xray} />
        </mesh>
        <LimbSegment from={rElbow} to={rHand} radiusTop={0.04} radiusBottom={0.032} color={effectiveSkin} roughness={0.55} transparent={xray} opacity={opacity} />
        <mesh position={rHand} castShadow>
          <sphereGeometry args={[0.036, 12, 12]} />
          <meshStandardMaterial color={effectiveSkin} roughness={0.55} transparent={xray} opacity={opacity} depthWrite={!xray} />
        </mesh>
      </group>

      {/* Pelvis / Denim */}
      <mesh position={[0, hipY + 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.31, 0.14, 0.19]} />
        <meshStandardMaterial map={denimTex.map} bumpMap={denimTex.bumpMap} bumpScale={0.015} roughness={0.85} transparent={xray} opacity={opacity} />
      </mesh>

      {/* Legs */}
      <LimbSegment from={[-0.1, hipY, 0]} to={lKnee} radiusTop={0.072} radiusBottom={0.056} color={resolvedJeans} map={denimTex.map} bumpMap={denimTex.bumpMap} roughness={0.85} transparent={xray} opacity={opacity} />
      <LimbSegment from={lKnee} to={lFoot} radiusTop={0.054} radiusBottom={0.044} color={resolvedJeans} map={denimTex.map} bumpMap={denimTex.bumpMap} roughness={0.85} transparent={xray} opacity={opacity} />
      <LimbSegment from={[0.1, hipY, 0]} to={rKnee} radiusTop={0.072} radiusBottom={0.056} color={resolvedJeans} map={denimTex.map} bumpMap={denimTex.bumpMap} roughness={0.85} transparent={xray} opacity={opacity} />
      <LimbSegment from={rKnee} to={rFoot} radiusTop={0.054} radiusBottom={0.044} color={resolvedJeans} map={denimTex.map} bumpMap={denimTex.bumpMap} roughness={0.85} transparent={xray} opacity={opacity} />

      {/* Grounded Sneakers (y = 0) */}
      {[lFoot, rFoot].map((foot, idx) => (
        <group key={idx} position={[foot[0], 0.032, foot[2] + 0.03]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.095, 0.052, 0.21]} />
            <meshStandardMaterial color={BRAND_COLORS.terracotta} roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.024, 0]} receiveShadow>
            <boxGeometry args={[0.1, 0.018, 0.22]} />
            <meshStandardMaterial color={BRAND_COLORS.cream} roughness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
