import React, { useMemo } from "react";
import * as THREE from "three";
import { Text } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { AudioTrack } from "../../core/AudioTrack";
import { BRAND_COLORS, BRAND_NAME } from "../../core/brand";
import { CameraRig, TransitionOverlay, type TransitionEvent } from "../../core/CameraRig";
import { Captions } from "../../core/Captions";
import { Counter3D, ScreenProp } from "../../core/MetaphorKit";
import { PhotorealPerson } from "../../core/PhotorealPerson";
import { PhotorealStage } from "../../core/PhotorealStage";
import { PostFX, type DofPreset } from "../../core/PostFX";
import { createBrandLogoTexture, createPBRSurface } from "../../core/textures";
import type { SfxCue, Vec3, WordTiming } from "../../core/types";
import wordsData from "./words.json";

export const CHESSBOARD_EVEREST_DURATION_FRAMES = Math.max(
  150,
  Math.ceil((wordsData.durationSec + 0.7) * 30)
);

function flattenWords(rawWords: WordTiming[]): WordTiming[] {
  const flat: WordTiming[] = [];
  for (const w of rawWords) {
    const parts = w.word.trim().split(/\s+/).filter(Boolean);
    if (parts.length <= 1) {
      if (parts[0]) flat.push(w);
      continue;
    }
    const dur = Math.max(0.06, w.end - w.start);
    const totalChars = Math.max(1, parts.reduce((acc, p) => acc + p.length, 0));
    let cursor = w.start;
    for (const p of parts) {
      const partDur = dur * (p.length / totalChars);
      flat.push({ word: p, start: cursor, end: cursor + partDur });
      cursor += partDur;
    }
  }
  return flat;
}

function findWordStart(
  words: WordTiming[],
  needle: string,
  minIndex: number,
  fallbackSec: number
): { sec: number; idx: number } {
  const lower = needle.toLowerCase();
  for (let i = Math.max(0, minIndex); i < words.length; i++) {
    if (words[i].word.toLowerCase().includes(lower)) {
      return { sec: words[i].start, idx: i + 1 };
    }
  }
  return { sec: fallbackSec, idx: minIndex };
}

function createFieldTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#2E7D32";
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) {
    ctx.fillStyle = (y / 64) % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)";
    ctx.fillRect(0, y, 512, 64);
  }
  ctx.strokeStyle = "#F8FAFC";
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 36, 464, 440);
  ctx.beginPath();
  ctx.moveTo(24, 256);
  ctx.lineTo(488, 256);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 256, 56, 0, Math.PI * 2);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const StudioTable: React.FC<{ position?: Vec3 }> = ({ position = [0, 0, 0] }) => {
  const wood = useMemo(
    () => createPBRSurface("wood", { baseColor: "#6B442A", secondaryColor: "#462A17", repeat: [2, 2], seed: 901 }),
    []
  );
  return (
    <group position={position}>
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.08, 1.35]} />
        <meshStandardMaterial map={wood.map} bumpMap={wood.bumpMap} bumpScale={0.015} roughness={0.45} />
      </mesh>
      {[
        [-0.9, 0.38, -0.52],
        [0.9, 0.38, -0.52],
        [-0.9, 0.38, 0.52],
        [0.9, 0.38, 0.52],
      ].map((p, i) => (
        <mesh key={i} position={p as Vec3} castShadow receiveShadow>
          <boxGeometry args={[0.09, 0.76, 0.09]} />
          <meshStandardMaterial color={BRAND_COLORS.charcoal} roughness={0.45} metalness={0.3} />
        </mesh>
      ))}
    </group>
  );
};

const Chessboard3D: React.FC<{
  position?: Vec3;
  scale?: number;
  highlightSquare?: number; // 1..64
  moundUpTo?: number;
}> = ({ position = [0, 0.82, 0], scale = 1, highlightSquare = 1, moundUpTo = 4 }) => {
  const wood = useMemo(
    () => createPBRSurface("wood", { baseColor: "#5C3820", secondaryColor: "#3B2212", repeat: [2, 2], seed: 902 }),
    []
  );

  const squares = useMemo(() => {
    const arr: Array<{ idx: number; x: number; z: number; light: boolean }> = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        arr.push({
          idx: r * 8 + c + 1,
          x: (c - 3.5) * 0.11,
          z: (r - 3.5) * 0.11,
          light: (r + c) % 2 === 0,
        });
      }
    }
    return arr;
  }, []);

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.025, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.02, 0.05, 1.02]} />
        <meshStandardMaterial map={wood.map} roughness={0.42} />
      </mesh>
      {squares.map((sq) => {
        const isHi = sq.idx === highlightSquare;
        const showPile = sq.idx <= moundUpTo;
        const pileH = showPile ? Math.min(0.28, 0.012 * Math.pow(1.22, Math.min(sq.idx, 18))) : 0;
        const pileR = showPile ? Math.min(0.05, 0.014 + sq.idx * 0.0022) : 0;
        return (
          <group key={sq.idx} position={[sq.x, 0.052, sq.z]}>
            <mesh receiveShadow>
              <boxGeometry args={[0.106, 0.006, 0.106]} />
              <meshStandardMaterial
                color={isHi ? "#FACC15" : sq.light ? BRAND_COLORS.cream : BRAND_COLORS.charcoal}
                emissive={isHi ? "#F59E0B" : "#000000"}
                emissiveIntensity={isHi ? 0.5 : 0}
                roughness={0.45}
              />
            </mesh>
            {showPile && (
              <mesh position={[0, pileH * 0.45, 0]} castShadow>
                <coneGeometry args={[pileR, pileH, 12]} />
                <meshStandardMaterial color="#EAB308" roughness={0.55} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

const GrainSack: React.FC<{ position?: Vec3; scale?: number }> = ({
  position = [0, 0, 0],
  scale = 1,
}) => {
  const tex = useMemo(
    () =>
      createBrandLogoTexture({
        bgColor: BRAND_COLORS.terracotta,
        textColor: BRAND_COLORS.cream,
      }),
    []
  );
  const fabric = useMemo(
    () => createPBRSurface("fabric", { baseColor: "#C8A46B", repeat: [2, 2], seed: 903 }),
    []
  );

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.28, 0]} scale={[1, 1.15, 0.82]} castShadow receiveShadow>
        <sphereGeometry args={[0.26, 20, 18]} />
        <meshStandardMaterial map={fabric.map} bumpMap={fabric.bumpMap} bumpScale={0.018} roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.54, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.06, 0.14, 14]} />
        <meshStandardMaterial map={fabric.map} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.28, 0.21]}>
        <planeGeometry args={[0.24, 0.065]} />
        <meshStandardMaterial map={tex} roughness={0.6} />
      </mesh>
    </group>
  );
};

const StadiumWithGrain: React.FC<{ fillProgress: number }> = ({ fillProgress }) => {
  const fieldTex = useMemo(() => createFieldTexture(), []);
  const pileH = 0.25 + fillProgress * 1.45;
  const pileR = 0.75 + fillProgress * 0.95;

  return (
    <group position={[0, 0, 0]}>
      {/* Stadium outer bowl */}
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.55, 2.35, 0.64, 32]} />
        <meshStandardMaterial color={BRAND_COLORS.cream} roughness={0.6} />
      </mesh>
      {/* Seating tier */}
      <mesh position={[0, 0.42, 0]}>
        <cylinderGeometry args={[2.22, 1.85, 0.5, 32]} />
        <meshStandardMaterial color={BRAND_COLORS.terracotta} roughness={0.7} />
      </mesh>
      {/* Green turf pitch */}
      <mesh position={[0, 0.66, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.5, 2.5]} />
        <meshStandardMaterial map={fieldTex} roughness={0.85} />
      </mesh>
      {/* Overflowing golden grain mountain filling stadium */}
      <mesh position={[0, 0.66 + pileH * 0.42, 0]} castShadow receiveShadow>
        <coneGeometry args={[pileR, pileH, 28]} />
        <meshStandardMaterial color="#EAB308" roughness={0.62} />
      </mesh>
    </group>
  );
};

const GoldenWheatMountain: React.FC<{
  position?: Vec3;
  radius?: number;
  height?: number;
}> = ({ position = [0, 0, 0], radius = 2.1, height = 5.4 }) => {
  const grainTex = useMemo(
    () => createPBRSurface("plaster", { baseColor: "#EAB308", repeat: [6, 6], seed: 915 }),
    []
  );
  return (
    <group position={position}>
      <mesh position={[0, height * 0.5, 0]} castShadow receiveShadow>
        <coneGeometry args={[radius, height, 32]} />
        <meshStandardMaterial
          map={grainTex.map}
          bumpMap={grainTex.bumpMap}
          bumpScale={0.03}
          roughness={0.68}
        />
      </mesh>
      {/* Base mound spread */}
      <mesh position={[0, height * 0.16, 0]} receiveShadow>
        <coneGeometry args={[radius * 1.25, height * 0.34, 32]} />
        <meshStandardMaterial map={grainTex.map} roughness={0.72} />
      </mesh>
    </group>
  );
};

const MountEverest3D: React.FC<{ position?: Vec3; scale?: number }> = ({
  position = [0, 0, 0],
  scale = 1,
}) => {
  const rock = useMemo(
    () => createPBRSurface("brick", { baseColor: "#475569", secondaryColor: "#334155", repeat: [4, 4], seed: 916 }),
    []
  );
  return (
    <group position={position} scale={scale}>
      {/* Main rocky massif */}
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.55, 3.0, 7]} />
        <meshStandardMaterial map={rock.map} bumpMap={rock.bumpMap} bumpScale={0.05} roughness={0.9} />
      </mesh>
      {/* Secondary shoulder ridge */}
      <mesh position={[-0.75, 0.95, 0.25]} castShadow receiveShadow>
        <coneGeometry args={[0.95, 1.9, 6]} />
        <meshStandardMaterial color="#334155" roughness={0.92} />
      </mesh>
      {/* Snow cap */}
      <mesh position={[0, 2.42, 0]} castShadow>
        <coneGeometry args={[0.62, 1.22, 7]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
      </mesh>
    </group>
  );
};

interface ShotSpec {
  id: string;
  startSec: number;
  endSec: number;
  dof: DofPreset;
  dofTarget: Vec3;
  whipOutDir?: "left" | "right" | "up" | "down";
}

export const ChessboardEverestShort: React.FC<{ hasAudio?: boolean }> = ({ hasAudio = false }) => {
  const { width, height, durationInFrames, fps } = useVideoConfig();
  const frame = useCurrentFrame();

  const { shots, transitions, sfxCues } = useMemo(() => {
    const w = flattenWords(wordsData.words);
    const totalSec = durationInFrames / fps;

    const tDoubled = findWordStart(w, "doubled", 4, 2.0);
    const tHarmless = findWordStart(w, "harmless", tDoubled.idx, 5.2);
    const tSquare10 = findWordStart(w, "ten", tHarmless.idx, 6.4);
    const tSquare20 = findWordStart(w, "twenty", tSquare10.idx, 9.8);
    const tBut = findWordStart(w, "but", tSquare20.idx, 12.6);
    const tTerrify = findWordStart(w, "terrifying", tBut.idx, 14.1);
    const tForty = findWordStart(w, "forty", tTerrify.idx, 17.0);
    const tSixtyFour = findWordStart(w, "sixty", tForty.idx, 20.8);
    const tQuint = findWordStart(w, "eighteen", tSixtyFour.idx, 22.5);
    const tTons = findWordStart(w, "trillion", tQuint.idx, 24.8);
    const tMeans = findWordStart(w, "that", tTons.idx, 26.8);
    const tEverest = findWordStart(w, "bigger", tMeans.idx, 29.5);

    const rawMarks = [
      { id: "hook_board", sec: 0, dof: "portrait" as DofPreset, dofTarget: [0, 1.0, 0] as Vec3, whip: "right" as const },
      { id: "pov_double", sec: tDoubled.sec, dof: "macro" as DofPreset, dofTarget: [-0.25, 0.88, -0.25] as Vec3 },
      { id: "sq10_macro", sec: Math.max(tHarmless.sec + 0.4, tSquare10.sec - 0.35), dof: "macro" as DofPreset, dofTarget: [0, 0.98, -0.15] as Vec3 },
      { id: "sq20_sack", sec: tSquare20.sec - 0.3, dof: "portrait" as DofPreset, dofTarget: [0, 1.15, 0] as Vec3, whip: "left" as const },
      { id: "leo_presenter", sec: tBut.sec, dof: "portrait" as DofPreset, dofTarget: [0, 1.44, 0] as Vec3 },
      { id: "exp_curve", sec: tTerrify.sec, dof: "wide" as DofPreset, dofTarget: [0, 1.4, 0] as Vec3, whip: "right" as const },
      { id: "sq40_stadium", sec: tForty.sec - 0.5, dof: "wide" as DofPreset, dofTarget: [0, 1.0, 0] as Vec3 },
      { id: "sq64_skyward", sec: tSixtyFour.sec - 0.3, dof: "wide" as DofPreset, dofTarget: [0, 2.5, 0] as Vec3 },
      { id: "fisheye_base", sec: tQuint.sec, dof: "wide" as DofPreset, dofTarget: [0, 2.0, 0] as Vec3, whip: "up" as const },
      { id: "tons_counter", sec: tTons.sec - 0.25, dof: "portrait" as DofPreset, dofTarget: [0, 3.2, 0.6] as Vec3 },
      { id: "board_at_foot", sec: tMeans.sec, dof: "wide" as DofPreset, dofTarget: [0, 1.4, 0.2] as Vec3 },
      { id: "everest_compare", sec: Math.min(totalSec - 1.6, tEverest.sec - 0.3), dof: "wide" as DofPreset, dofTarget: [0, 2.2, 0] as Vec3 },
    ];

    const list: ShotSpec[] = [];
    for (let i = 0; i < rawMarks.length; i++) {
      const startSec = i === 0 ? 0 : Math.max(rawMarks[i].sec, list[i - 1].startSec + 0.8);
      const nextSec = i < rawMarks.length - 1 ? Math.max(rawMarks[i + 1].sec, startSec + 0.8) : totalSec;
      list.push({
        id: rawMarks[i].id,
        startSec,
        endSec: Math.min(totalSec, nextSec),
        dof: rawMarks[i].dof,
        dofTarget: rawMarks[i].dofTarget,
        whipOutDir: rawMarks[i].whip,
      });
    }
    list[list.length - 1].endSec = totalSec;

    const trans: TransitionEvent[] = [];
    const sfx: SfxCue[] = [
      { t: 0.25, file: "sfx/pop.wav", volume: 0.5 },
      { t: tSquare10.sec, file: "sfx/tick.wav", volume: 0.58 },
      { t: tSquare20.sec, file: "sfx/thud.wav", volume: 0.65 },
      { t: tForty.sec, file: "sfx/tick.wav", volume: 0.6 },
      { t: tSixtyFour.sec, file: "sfx/tick.wav", volume: 0.6 },
      { t: tQuint.sec, file: "sfx/thud.wav", volume: 0.72 },
      { t: tEverest.sec, file: "sfx/chime.wav", volume: 0.65 },
    ];

    for (const s of list) {
      if (s.whipOutDir) {
        const atFrame = Math.round(s.endSec * fps);
        trans.push({ atFrame, type: "whip", dir: s.whipOutDir, durationFrames: 6 });
        sfx.push({ t: Math.max(0, s.endSec - 0.1), file: "sfx/whoosh.wav", volume: 0.62 });
      }
    }

    return { shots: list, transitions: trans, sfxCues: sfx };
  }, [durationInFrames, fps]);

  const currentSec = frame / fps;
  const activeShot =
    shots.find((s) => currentSec >= s.startSec && currentSec < s.endSec) ?? shots[shots.length - 1];

  const shotFrames = (s: ShotSpec) => {
    const from = Math.round(s.startSec * fps);
    const to = Math.round(s.endSec * fps);
    return { from, dur: Math.max(1, to - from) };
  };

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND_COLORS.terracottaWall }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ preserveDrawingBuffer: true }}>
        <PhotorealStage
          preset="studio_brand"
          wallColor={BRAND_COLORS.terracottaWall}
        />

        {/* Shot 1: Hook — Finn & Max over the FINNOCHI studio chessboard */}
        {(() => {
          const { from, dur } = shotFrames(shots[0]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.55, 1.62, 2.6]}
                toPos={[0.25, 1.54, 2.25]}
                fromTarget={[0, 1.08, 0]}
                toTarget={[0, 1.1, 0]}
                whipOut={{ dir: "right", frames: 5 }}
              />
              <StudioTable />
              <Chessboard3D highlightSquare={1} moundUpTo={1} />
              <PhotorealPerson castId="finn" position={[-0.32, 0, -0.78]} rotationY={0.22} pose="reach" expression="curious" />
              <PhotorealPerson castId="max" position={[0.32, 0, -0.78]} rotationY={-0.22} pose="stand" expression="smug" />
            </Sequence>
          );
        })()}

        {/* Shot 2: POV doubling across squares 1 -> 4 */}
        {(() => {
          const { from, dur } = shotFrames(shots[1]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.15, 1.52, 1.02]}
                toPos={[0.12, 1.44, 0.92]}
                fromTarget={[-0.18, 0.88, -0.2]}
                toTarget={[-0.06, 0.88, -0.2]}
                fovFrom={38}
                handheld={0.004}
              />
              <StudioTable />
              <Chessboard3D highlightSquare={4} moundUpTo={5} />
              <PhotorealPerson castId="max" position={[0.36, 0, -0.82]} rotationY={-0.28} pose="stand" expression="smug" />
            </Sequence>
          );
        })()}

        {/* Shot 3: Square 10 macro — 512 grains */}
        {(() => {
          const { from, dur } = shotFrames(shots[2]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.16, 1.38, 1.32]}
                toPos={[0.08, 1.32, 1.18]}
                fromTarget={[0, 0.98, -0.15]}
                toTarget={[0, 0.98, -0.15]}
                fovFrom={38}
              />
              <StudioTable />
              <Chessboard3D highlightSquare={10} moundUpTo={10} />
              <Counter3D
                fromValue={64}
                toValue={512}
                suffix=" GRAINS"
                position={[0, 1.07, -0.15]}
                fontSize={0.075}
                color="#FFFFFF"
              />
            </Sequence>
          );
        })()}

        {/* Shot 4: Square 20 — Finn & Sam with one FINNOCHI grain sack */}
        {(() => {
          const { from, dur } = shotFrames(shots[3]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.25, 1.52, 2.95]}
                toPos={[0.25, 1.48, 2.75]}
                fromTarget={[0, 1.15, 0]}
                toTarget={[0, 1.15, 0]}
                whipOut={{ dir: "left", frames: 5 }}
              />
              <StudioTable />
              <Chessboard3D highlightSquare={20} moundUpTo={16} />
              <GrainSack position={[0, 0.87, 0]} scale={0.78} />
              <PhotorealPerson castId="finn" position={[-0.36, 0, -0.62]} rotationY={0.28} pose="stand" expression="neutral" />
              <PhotorealPerson castId="sam" position={[0.36, 0, -0.62]} rotationY={-0.28} pose="crossed_arms" expression="curious" />
            </Sequence>
          );
        })()}

        {/* Shot 5: Leo Presenter — "But doubling ONLY gets..." */}
        {(() => {
          const { from, dur } = shotFrames(shots[4]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.08, 1.46, 2.05]}
                toPos={[0.02, 1.46, 1.84]}
                fromTarget={[0, 1.44, 0]}
                toTarget={[0, 1.44, 0]}
                fovFrom={38}
                whipIn={{ dir: "left", frames: 5 }}
              />
              <Chessboard3D position={[-0.26, 1.05, 0.82]} scale={0.38} highlightSquare={32} moundUpTo={18} />
              <PhotorealPerson castId="leo" position={[0.08, 0, 0]} pose="crossed_arms" expression="knowing" />
            </Sequence>
          );
        })()}

        {/* Shot 6: Exponential curve rising */}
        {(() => {
          const { from, dur } = shotFrames(shots[5]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.2, 1.38, 2.85]}
                toPos={[0.18, 1.72, 2.65]}
                fromTarget={[0, 1.42, 0]}
                toTarget={[0, 1.56, 0]}
                whipOut={{ dir: "right", frames: 5 }}
              />
              <ScreenProp
                position={[0, 1.56, -0.25]}
                topLabel={`${BRAND_NAME} SCALE`}
                mainText="2^64"
                mainColor="#FACC15"
                bg="#18181B"
                scale={1.2}
              />
              {Array.from({ length: 8 }).map((_, i) => {
                const h = 0.12 * Math.pow(1.42, i);
                return (
                  <mesh key={i} position={[-0.38 + i * 0.11, 0.68 + h / 2, 0.35]} castShadow>
                    <boxGeometry args={[0.075, h, 0.075]} />
                    <meshStandardMaterial color="#FACC15" emissive="#CA8A04" emissiveIntensity={0.35} roughness={0.35} />
                  </mesh>
                );
              })}
            </Sequence>
          );
        })()}

        {/* Shot 7: Square 40 — SCALE_FLIGHT burying a football stadium */}
        {(() => {
          const { from, dur } = shotFrames(shots[6]);
          const localP = Math.min(1, Math.max(0, (frame - from) / Math.max(1, dur)));
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0, 3.05, 4.9]}
                toPos={[0.85, 3.8, 5.8]}
                fromTarget={[0, 0.95, 0]}
                toTarget={[0, 1.15, 0]}
                fovFrom={42}
                fovTo={52}
                whipIn={{ dir: "right", frames: 5 }}
              />
              <StadiumWithGrain fillProgress={localP} />
              <Counter3D
                fromValue={21}
                toValue={40}
                suffix=" SQ"
                position={[0, 1.68, 0.9]}
                fontSize={0.28}
                color="#FFFFFF"
              />
            </Sequence>
          );
        })()}

        {/* Shot 8: Square 64 — skyward grain eruption */}
        {(() => {
          const { from, dur } = shotFrames(shots[7]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.5, 3.6, 6.8]}
                toPos={[-0.7, 5.4, 9.6]}
                fromTarget={[0, 1.9, 0]}
                toTarget={[0, 2.8, 0]}
                fovFrom={52}
                fovTo={60}
              />
              <StadiumWithGrain fillProgress={1} />
              <GoldenWheatMountain position={[0, 0.65, 0]} radius={2.1} height={4.8} />
              <Counter3D
                fromValue={41}
                toValue={64}
                suffix=" SQ"
                position={[0, 3.35, 1.3]}
                fontSize={0.36}
                color="#FDE047"
              />
            </Sequence>
          );
        })()}

        {/* Shot 9: FISHEYE_LOW — Finn, Max, Sam tiny at base of 18 quintillion pile */}
        {(() => {
          const { from, dur } = shotFrames(shots[8]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0, 0.65, 3.8]}
                toPos={[0.25, 0.8, 4.15]}
                fromTarget={[0, 2.1, -0.5]}
                toTarget={[0, 2.45, -0.5]}
                fovFrom={84}
                whipOut={{ dir: "up", frames: 5 }}
              />
              <GoldenWheatMountain position={[0, 0, -2.2]} radius={3.2} height={7.8} />
              <PhotorealPerson castId="finn" position={[-0.45, 0, 1.2]} rotationY={0.18} pose="stand" expression="surprised" />
              <PhotorealPerson castId="max" position={[0.02, 0, 1.1]} pose="stand" expression="surprised" />
              <PhotorealPerson castId="sam" position={[0.48, 0, 1.25]} rotationY={-0.18} pose="stand" expression="surprised" />
            </Sequence>
          );
        })()}

        {/* Shot 10: 1.2 Trillion Metric Tons Counter */}
        {(() => {
          const { from, dur } = shotFrames(shots[9]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0, 2.9, 6.6]}
                toPos={[0, 3.2, 5.4]}
                fromTarget={[0, 3.2, 0]}
                toTarget={[0, 3.2, 0]}
                fovFrom={44}
                whipIn={{ dir: "up", frames: 5 }}
              />
              <GoldenWheatMountain position={[0, 0, -1.2]} radius={2.8} height={6.8} />
              <Counter3D
                fromValue={200}
                toValue={1200}
                suffix="B TONS"
                position={[0, 3.25, 0.9]}
                fontSize={0.23}
                color="#FFFFFF"
              />
            </Sequence>
          );
        })()}

        {/* Shot 11: Pull back showing tiny chessboard at foot of mountain */}
        {(() => {
          const { from, dur } = shotFrames(shots[10]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.5, 1.45, 4.1]}
                toPos={[0.4, 2.95, 8.6]}
                fromTarget={[0, 0.52, 0.95]}
                toTarget={[0, 2.1, -0.5]}
                fovFrom={44}
                fovTo={50}
              />
              <GoldenWheatMountain position={[0, 0, -1.8]} radius={2.8} height={6.6} />
              <Chessboard3D position={[0, 0, 1.45]} scale={0.95} highlightSquare={64} moundUpTo={12} />
            </Sequence>
          );
        })()}

        {/* Shot 12: Scale comparison — Mount Everest vs 64 Squares Wheat Mountain */}
        {(() => {
          const { from, dur } = shotFrames(shots[11]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.5, 3.3, 15.2]}
                toPos={[0.5, 3.7, 16.4]}
                fromTarget={[0, 2.35, 0]}
                toTarget={[0, 2.55, 0]}
                fovFrom={46}
              />
              <MountEverest3D position={[-1.15, 0, 0]} scale={1.05} />
              <GoldenWheatMountain position={[1.05, 0, 0]} radius={1.95} height={5.6} />
              <Text
                position={[-1.15, 3.85, 0.5]}
                fontSize={0.38}
                color="#FFFFFF"
                outlineWidth={0.022}
                outlineColor={BRAND_COLORS.charcoal}
              >
                EVEREST
              </Text>
              <Text
                position={[1.05, 6.0, 0.5]}
                fontSize={0.38}
                color="#FDE047"
                outlineWidth={0.024}
                outlineColor={BRAND_COLORS.charcoal}
              >
                64 SQUARES
              </Text>
              <PhotorealPerson castId="leo" position={[-0.1, 0, 2.2]} pose="crossed_arms" expression="knowing" />
            </Sequence>
          );
        })()}

        <PostFX dof={activeShot.dof} dofTarget={activeShot.dofTarget} />
      </ThreeCanvas>

      <TransitionOverlay events={transitions} />
      <Captions words={wordsData.words} variant="plain" />
      <AudioTrack
        slug="chessboard-everest"
        hasAudio={hasAudio}
        musicFile="music/bed.wav"
        musicVolume={0.22}
        sfx={sfxCues}
      />
    </AbsoluteFill>
  );
};
