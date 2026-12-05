import React, { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { Vec3 } from "./types";

interface CameraRigProps {
  fromPos: Vec3;
  toPos: Vec3;
  fromTarget?: Vec3;
  toTarget?: Vec3;
  shake?: number;
  durationInFrames?: number;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  fromPos,
  toPos,
  fromTarget = [0, 1.0, 0],
  toTarget = [0, 1.0, 0],
  shake = 0,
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

  const px = fromPos[0] + (toPos[0] - fromPos[0]) * p + jitterX;
  const py = fromPos[1] + (toPos[1] - fromPos[1]) * p + jitterY;
  const pz = fromPos[2] + (toPos[2] - fromPos[2]) * p;

  const tx = fromTarget[0] + (toTarget[0] - fromTarget[0]) * p;
  const ty = fromTarget[1] + (toTarget[1] - fromTarget[1]) * p;
  const tz = fromTarget[2] + (toTarget[2] - fromTarget[2]) * p;

  useEffect(() => {
    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);
    camera.updateProjectionMatrix();
  }, [camera, px, py, pz, tx, ty, tz]);

  return null;
};
