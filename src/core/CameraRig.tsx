import React, { useEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Vec3, WhipDirection } from "./types";

export interface WhipConfig {
  dir: WhipDirection;
  frames?: number;
  strength?: number;
}

interface CameraRigProps {
  fromPos: Vec3;
  toPos: Vec3;
  fromTarget?: Vec3;
  toTarget?: Vec3;
  fovFrom?: number;
  fovTo?: number;
  shake?: number;
  handheld?: number;
  whipIn?: WhipConfig;
  whipOut?: WhipConfig;
  durationInFrames?: number;
}

function dirToOffset(dir: WhipDirection, amount: number): Vec3 {
  switch (dir) {
    case "right":
      return [amount, 0, 0];
    case "left":
      return [-amount, 0, 0];
    case "up":
      return [0, amount, 0];
    case "down":
      return [0, -amount, 0];
  }
}

export const CameraRig: React.FC<CameraRigProps> = ({
  fromPos,
  toPos,
  fromTarget = [0, 1.0, 0],
  toTarget = [0, 1.0, 0],
  fovFrom = 42,
  fovTo,
  shake = 0,
  handheld = 0,
  whipIn,
  whipOut,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames: seqDur } = useVideoConfig();
  const total = Math.max(1, durationInFrames ?? seqDur);
  const { camera } = useThree();

  const p = interpolate(frame, [0, total], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const jitterX = shake ? Math.sin(frame * 1.9) * shake : 0;
  const jitterY = shake ? Math.cos(frame * 2.3) * shake * 0.7 : 0;

  const driftX = handheld
    ? (Math.sin(frame * 0.19) * 0.6 + Math.sin(frame * 0.43) * 0.4) * handheld * 12
    : 0;
  const driftY = handheld
    ? (Math.cos(frame * 0.23) * 0.6 + Math.cos(frame * 0.37) * 0.4) * handheld * 10
    : 0;

  let whipTargetOffset: Vec3 = [0, 0, 0];
  if (whipIn) {
    const wf = Math.max(2, whipIn.frames ?? 5);
    if (frame < wf) {
      const k = 1 - Easing.out(Easing.cubic)(frame / wf);
      // Enter from opposite side of whip direction
      const opp: Record<WhipDirection, WhipDirection> = {
        right: "left",
        left: "right",
        up: "down",
        down: "up",
      };
      whipTargetOffset = dirToOffset(opp[whipIn.dir], (whipIn.strength ?? 2.4) * k);
    }
  }
  if (whipOut) {
    const wf = Math.max(2, whipOut.frames ?? 5);
    const startOut = total - wf;
    if (frame >= startOut) {
      const k = Easing.in(Easing.cubic)((frame - startOut) / wf);
      const off = dirToOffset(whipOut.dir, (whipOut.strength ?? 2.6) * k);
      whipTargetOffset = [
        whipTargetOffset[0] + off[0],
        whipTargetOffset[1] + off[1],
        whipTargetOffset[2] + off[2],
      ];
    }
  }

  const px = fromPos[0] + (toPos[0] - fromPos[0]) * p + jitterX;
  const py = fromPos[1] + (toPos[1] - fromPos[1]) * p + jitterY;
  const pz = fromPos[2] + (toPos[2] - fromPos[2]) * p;

  const tx = fromTarget[0] + (toTarget[0] - fromTarget[0]) * p + driftX + whipTargetOffset[0];
  const ty = fromTarget[1] + (toTarget[1] - fromTarget[1]) * p + driftY + whipTargetOffset[1];
  const tz = fromTarget[2] + (toTarget[2] - fromTarget[2]) * p + whipTargetOffset[2];

  const targetFov = fovFrom + ((fovTo ?? fovFrom) - fovFrom) * p;

  useEffect(() => {
    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = targetFov;
    }
    camera.updateProjectionMatrix();
  }, [camera, px, py, pz, tx, ty, tz, targetFov]);

  return null;
};

export interface TransitionEvent {
  atFrame: number;
  type: "whip" | "flash";
  dir?: WhipDirection;
  durationFrames?: number;
}

/**
 * Deterministic 2D motion-streak / flash overlay for whip-pan and portal arrival transitions.
 * Place outside <ThreeCanvas> and before <Captions>.
 */
export const TransitionOverlay: React.FC<{ events: TransitionEvent[] }> = ({ events }) => {
  const frame = useCurrentFrame();

  for (const ev of events) {
    const dur = ev.durationFrames ?? (ev.type === "flash" ? 3 : 6);
    const half = dur / 2;
    const dist = Math.abs(frame - ev.atFrame);
    if (dist <= half) {
      const intensity = 1 - dist / half;
      if (ev.type === "flash") {
        return (
          <AbsoluteFill
            style={{
              backgroundColor: `rgba(255, 244, 255, ${0.88 * intensity})`,
              pointerEvents: "none",
            }}
          />
        );
      }

      const horizontal = ev.dir === "left" || ev.dir === "right" || !ev.dir;
      return (
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            backdropFilter: `blur(${Math.round(14 * intensity)}px)`,
            background: horizontal
              ? `linear-gradient(90deg, rgba(255,255,255,${0.08 * intensity}) 0%, rgba(20,10,5,${0.24 * intensity}) 50%, rgba(255,255,255,${0.08 * intensity}) 100%)`
              : `linear-gradient(180deg, rgba(255,255,255,${0.08 * intensity}) 0%, rgba(20,10,5,${0.24 * intensity}) 50%, rgba(255,255,255,${0.08 * intensity}) 100%)`,
          }}
        />
      );
    }
  }

  return null;
};
