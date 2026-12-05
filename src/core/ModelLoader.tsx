import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Vec3 } from "./types";

export interface GLTFModelProps {
  /** Path relative to public/, e.g. "models/character.glb" */
  file: string;
  position?: Vec3;
  rotation?: Vec3;
  scale?: number | Vec3;
  clipName?: string;
  clipIndex?: number;
  clipStartSec?: number;
  loop?: boolean;
  groundToZero?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

export const GLTFModel: React.FC<GLTFModelProps> = ({
  file,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  clipName,
  clipIndex = 0,
  clipStartSec = 0,
  loop = true,
  groundToZero = true,
  castShadow = true,
  receiveShadow = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gltf = useGLTF(staticFile(file));

  const clonedScene = useMemo(() => {
    const root = cloneSkinned(gltf.scene);
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = castShadow;
        obj.receiveShadow = receiveShadow;
      }
    });
    if (groundToZero) {
      const box = new THREE.Box3().setFromObject(root);
      if (Number.isFinite(box.min.y)) {
        root.position.y -= box.min.y;
      }
    }
    return root;
  }, [gltf.scene, castShadow, receiveShadow, groundToZero]);

  const mixer = useMemo(() => new THREE.AnimationMixer(clonedScene), [clonedScene]);

  const action = useMemo(() => {
    if (!gltf.animations.length) return null;
    const clip =
      (clipName ? gltf.animations.find((c) => c.name === clipName) : undefined) ??
      gltf.animations[clipIndex] ??
      gltf.animations[0];
    if (!clip) return null;
    const act = mixer.clipAction(clip);
    act.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    act.clampWhenFinished = !loop;
    act.play();
    return act;
  }, [mixer, gltf.animations, clipName, clipIndex, loop]);

  useEffect(() => {
    if (!action) return;
    const t = Math.max(0, frame / fps - clipStartSec);
    mixer.setTime(t);
  }, [action, mixer, frame, fps, clipStartSec]);

  useEffect(() => {
    return () => {
      mixer.stopAllAction();
    };
  }, [mixer]);

  return (
    <group position={position} rotation={rotation} scale={scale}>
      <primitive object={clonedScene} />
    </group>
  );
};
