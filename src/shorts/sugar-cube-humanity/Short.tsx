import React, { useMemo } from "react";
import { Text } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { AudioTrack } from "../../core/AudioTrack";
import { BRAND_COLORS, BRAND_NAME } from "../../core/brand";
import { CameraRig, TransitionOverlay, type TransitionEvent } from "../../core/CameraRig";
import { Captions } from "../../core/Captions";
import {
  Arrow3D,
  Counter3D,
  FloatingIcon3D,
  HologramFigure,
} from "../../core/MetaphorKit";
import { PhotorealPerson } from "../../core/PhotorealPerson";
import { PhotorealStage } from "../../core/PhotorealStage";
import { PostFX, type DofPreset } from "../../core/PostFX";
import { createBrandLogoTexture, createPBRSurface } from "../../core/textures";
import type { SfxCue, Vec3, WordTiming } from "../../core/types";
import wordsData from "./words.json";

export const SUGAR_CUBE_DURATION_FRAMES = Math.max(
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

const Atom3D: React.FC<{
  position?: Vec3;
  collapseProgress?: number; // 0 = huge empty gap, 1 = crushed into nucleus
}> = ({ position = [0, 1.4, 0], collapseProgress = 0 }) => {
  const frame = useCurrentFrame();
  const spin = frame * 0.06;
  const orbitR = interpolate(collapseProgress, [0, 1], [0.68, 0.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const tilts: Vec3[] = [
    [0.45, 0.2, 0.25],
    [-0.5, 0.4, 1.15],
    [0.25, -0.55, -0.9],
  ];

  return (
    <group position={position}>
      {/* Dense glowing nucleus */}
      <mesh>
        <sphereGeometry args={[0.055, 20, 20]} />
        <meshStandardMaterial
          color="#FACC15"
          emissive="#FF5A36"
          emissiveIntensity={2.2}
          toneMapped={false}
        />
      </mesh>
      <pointLight color="#FACC15" intensity={3.2} distance={4} />

      {/* Electron orbit rings */}
      {tilts.map((rot, idx) => {
        const ang = spin * (idx % 2 === 0 ? 1 : -1.2) + idx * 2.1;
        return (
          <group key={idx} rotation={rot}>
            <mesh>
              <torusGeometry args={[orbitR, 0.012, 10, 48]} />
              <meshStandardMaterial
                color="#7DD3FC"
                emissive="#38BDF8"
                emissiveIntensity={1.3}
                transparent
                opacity={0.78}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[Math.cos(ang) * orbitR, Math.sin(ang) * orbitR, 0]}>
              <sphereGeometry args={[0.036, 12, 12]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#38BDF8"
                emissiveIntensity={2.0}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

const SugarCubeProp: React.FC<{
  position?: Vec3;
  scale?: number;
  glow?: boolean;
}> = ({ position = [0, 0, 0], scale = 1, glow = false }) => {
  const crystalTex = useMemo(
    () => createPBRSurface("plaster", { baseColor: "#F8FAFC", repeat: [2, 2], seed: 612 }),
    []
  );
  return (
    <group position={position} scale={scale}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.14, 0.14, 0.14]} />
        <meshStandardMaterial
          map={crystalTex.map}
          bumpMap={crystalTex.bumpMap}
          bumpScale={0.018}
          roughness={0.32}
          emissive={glow ? "#BAE6FD" : "#000000"}
          emissiveIntensity={glow ? 0.35 : 0}
        />
      </mesh>
    </group>
  );
};

const FinnochiSaucer: React.FC<{ position?: Vec3; scale?: number }> = ({
  position = [0, 0, 0],
  scale = 1,
}) => {
  const logoTex = useMemo(
    () =>
      createBrandLogoTexture({
        bgColor: BRAND_COLORS.cream,
        textColor: BRAND_COLORS.terracotta,
      }),
    []
  );
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.015, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.32, 0.22, 0.03, 32]} />
        <meshStandardMaterial color={BRAND_COLORS.cream} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.031, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.25, 0.31, 32]} />
        <meshStandardMaterial color={BRAND_COLORS.terracotta} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.032, 0.14]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.2, 0.05]} />
        <meshStandardMaterial map={logoTex} roughness={0.4} />
      </mesh>
    </group>
  );
};

const CafeTable: React.FC<{
  position?: Vec3;
  crackedProgress?: number; // 0 = intact, 1 = snapped in middle
}> = ({ position = [0, 0, 0], crackedProgress = 0 }) => {
  const wood = useMemo(
    () => createPBRSurface("wood", { baseColor: "#6E472B", secondaryColor: "#472B17", repeat: [2, 2], seed: 614 }),
    []
  );
  const logoTex = useMemo(
    () =>
      createBrandLogoTexture({
        bgColor: BRAND_COLORS.terracotta,
        textColor: BRAND_COLORS.cream,
      }),
    []
  );
  const tilt = crackedProgress * 0.42;
  const drop = crackedProgress * 0.14;

  return (
    <group position={position}>
      {/* Left half of tabletop */}
      <group position={[-0.48, 0.78 - drop, 0]} rotation={[0, 0, -tilt]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.08, 1.1]} />
          <meshStandardMaterial map={wood.map} bumpMap={wood.bumpMap} bumpScale={0.016} roughness={0.45} />
        </mesh>
      </group>
      {/* Right half of tabletop */}
      <group position={[0.48, 0.78 - drop, 0]} rotation={[0, 0, tilt]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.08, 1.1]} />
          <meshStandardMaterial map={wood.map} bumpMap={wood.bumpMap} bumpScale={0.016} roughness={0.45} />
        </mesh>
      </group>
      {/* Table legs */}
      {[
        [-0.82, 0.38, -0.42],
        [0.82, 0.38, -0.42],
        [-0.82, 0.38, 0.42],
        [0.82, 0.38, 0.42],
      ].map((p, i) => (
        <mesh key={i} position={p as Vec3} castShadow receiveShadow>
          <boxGeometry args={[0.08, 0.76, 0.08]} />
          <meshStandardMaterial color={BRAND_COLORS.charcoal} roughness={0.42} metalness={0.3} />
        </mesh>
      ))}
      {/* Brand placard on side */}
      <mesh position={[0, 0.65, 0.56]}>
        <planeGeometry args={[0.42, 0.1]} />
        <meshStandardMaterial map={logoTex} roughness={0.5} />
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

export const SugarCubeHumanityShort: React.FC<{ hasAudio?: boolean }> = ({ hasAudio = false }) => {
  const { width, height, durationInFrames, fps } = useVideoConfig();
  const frame = useCurrentFrame();

  const { shots, transitions, sfxCues } = useMemo(() => {
    const w = flattenWords(wordsData.words);
    const totalSec = durationInFrames / fps;

    const tVanish = findWordStart(w, "vanish", 6, 4.0);
    const tAtom = findWordStart(w, "atom", tVanish.idx, 6.4);
    const tStripped = findWordStart(w, "stripped", tAtom.idx, 11.4);
    const tDust = findWordStart(w, "shrink", tStripped.idx, 14.1);
    const tAndIf = findWordStart(w, "crushed", tDust.idx, 17.1);
    const tBillion = findWordStart(w, "billion", tAndIf.idx, 18.5);
    const tSpecies = findWordStart(w, "species", tBillion.idx, 22.0);
    const tSugar = findWordStart(w, "sugar", tSpecies.idx, 24.3);
    const tMass = findWordStart(w, "mass", tSugar.idx, 26.4);
    const tWeigh = findWordStart(w, "weigh", tMass.idx, 29.8);
    const tTons = findWordStart(w, "millions", tWeigh.idx, 31.1);

    const marks = [
      { id: "hook_squeeze", sec: 0, dof: "portrait" as DofPreset, dofTarget: [0, 1.35, 0] as Vec3, whip: "right" as const },
      { id: "pov_hand", sec: Math.max(2.6, tVanish.sec - 0.8), dof: "macro" as DofPreset, dofTarget: [0, 1.25, 0.25] as Vec3 },
      { id: "atom_empty", sec: tAtom.sec - 0.3, dof: "portrait" as DofPreset, dofTarget: [0, 1.4, 0] as Vec3 },
      { id: "atom_crush", sec: tStripped.sec - 0.2, dof: "macro" as DofPreset, dofTarget: [0, 1.4, 0] as Vec3, whip: "left" as const },
      { id: "shrink_dust", sec: tDust.sec - 0.35, dof: "portrait" as DofPreset, dofTarget: [0, 1.15, 0] as Vec3, whip: "right" as const },
      { id: "leo_presenter", sec: tAndIf.sec - 0.4, dof: "portrait" as DofPreset, dofTarget: [0, 1.44, 0] as Vec3 },
      { id: "crowd_8b", sec: tBillion.sec - 0.2, dof: "wide" as DofPreset, dofTarget: [0, 1.25, 0] as Vec3 },
      { id: "crowd_crush", sec: tSpecies.sec - 0.4, dof: "wide" as DofPreset, dofTarget: [0, 1.35, 0] as Vec3 },
      { id: "sugar_cube_macro", sec: tSugar.sec - 0.45, dof: "macro" as DofPreset, dofTarget: [0, 1.0, 0] as Vec3, whip: "down" as const },
      { id: "two_shot_table", sec: tMass.sec - 0.4, dof: "portrait" as DofPreset, dofTarget: [0, 1.25, 0] as Vec3 },
      { id: "leo_shock", sec: tWeigh.sec - 0.4, dof: "portrait" as DofPreset, dofTarget: [0, 1.56, 0] as Vec3 },
      { id: "table_smash", sec: Math.min(totalSec - 1.7, tTons.sec - 0.55), dof: "wide" as DofPreset, dofTarget: [0, 0.9, 0] as Vec3 },
    ];

    const list: ShotSpec[] = [];
    for (let i = 0; i < marks.length; i++) {
      const startSec = i === 0 ? 0 : Math.max(marks[i].sec, list[i - 1].startSec + 0.75);
      const nextSec = i < marks.length - 1 ? Math.max(marks[i + 1].sec, startSec + 0.75) : totalSec;
      list.push({
        id: marks[i].id,
        startSec,
        endSec: Math.min(totalSec, nextSec),
        dof: marks[i].dof,
        dofTarget: marks[i].dofTarget,
        whipOutDir: marks[i].whip,
      });
    }
    list[list.length - 1].endSec = totalSec;

    const trans: TransitionEvent[] = [];
    const sfx: SfxCue[] = [
      { t: 0.25, file: "sfx/pop.wav", volume: 0.5 },
      { t: tStripped.sec, file: "sfx/pop.wav", volume: 0.6 },
      { t: tBillion.sec, file: "sfx/tick.wav", volume: 0.6 },
      { t: tSugar.sec, file: "sfx/chime.wav", volume: 0.65 },
      { t: tTons.sec - 0.4, file: "sfx/thud.wav", volume: 0.8 },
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
          showBrandSign={activeShot.id === "hook_squeeze"}
        />

        {/* Shot 1: Hook — Finn, Max & Sam surrounded by squeeze arrows */}
        {(() => {
          const { from, dur } = shotFrames(shots[0]);
          const pulse = 0.08 * Math.sin((frame - from) * 0.25);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.35, 1.48, 3.25]}
                toPos={[-0.25, 1.44, 2.85]}
                fromTarget={[0, 1.25, 0]}
                toTarget={[0, 1.28, 0]}
                whipOut={{ dir: "right", frames: 5 }}
              />
              <PhotorealPerson castId="max" position={[-0.42, 0, -0.15]} rotationY={0.2} pose="stand" expression="curious" />
              <PhotorealPerson castId="finn" position={[0, 0, 0.1]} pose="stand" expression="curious" />
              <PhotorealPerson castId="sam" position={[0.42, 0, -0.15]} rotationY={-0.2} pose="stand" expression="surprised" />
              <Arrow3D position={[-0.58 + pulse, 1.35, 0.25]} rotation={[0, 0, -Math.PI / 2]} color="#22C55E" scale={0.48} />
              <Arrow3D position={[0.58 - pulse, 1.35, 0.25]} rotation={[0, 0, Math.PI / 2]} color="#22C55E" scale={0.48} />
            </Sequence>
          );
        })()}

        {/* Shot 2: POV X-ray zoom into Finn's hand */}
        {(() => {
          const { from, dur } = shotFrames(shots[1]);
          const localP = Math.min(1, Math.max(0, (frame - from) / Math.max(1, dur)));
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0, 1.35, 1.55]}
                toPos={[0, 1.26, 0.95]}
                fromTarget={[0, 1.25, 0.2]}
                toTarget={[0, 1.25, 0.2]}
                fovFrom={38}
                handheld={0.004}
              />
              <PhotorealPerson castId="finn" position={[-0.12, 0, -0.25]} pose="reach" expression="curious" />
              <mesh position={[0.02, 1.22, 0.22]} rotation={[Math.PI / 2 - localP * 0.4, 0, 0]}>
                <torusGeometry args={[0.16, 0.012, 10, 32]} />
                <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={2.0} toneMapped={false} />
              </mesh>
            </Sequence>
          );
        })()}

        {/* Shot 3: Atom — 99.9999999% empty space */}
        {(() => {
          const { from, dur } = shotFrames(shots[2]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.35, 1.48, 2.75]}
                toPos={[0.35, 1.48, 2.55]}
                fromTarget={[0, 1.42, 0]}
                toTarget={[0, 1.42, 0]}
              />
              <Atom3D position={[0, 1.32, 0]} collapseProgress={0} />
              <Text
                position={[0, 2.15, 0]}
                fontSize={0.14}
                color="#FFFFFF"
                outlineWidth={0.01}
                outlineColor={BRAND_COLORS.charcoal}
              >
                99.9999999%
              </Text>
              <Text
                position={[0, 1.97, 0]}
                fontSize={0.11}
                color="#BAE6FD"
                outlineWidth={0.008}
                outlineColor={BRAND_COLORS.charcoal}
              >
                EMPTY SPACE
              </Text>
            </Sequence>
          );
        })()}

        {/* Shot 4: Stripping the gap away — green squeeze arrows crush atom */}
        {(() => {
          const { from, dur } = shotFrames(shots[3]);
          const localP = Easing.inOut(Easing.cubic)(
            Math.min(1, Math.max(0, (frame - from) / Math.max(1, dur)))
          );
          const ax = interpolate(localP, [0, 1], [0.46, 0.16]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0, 1.45, 2.45]}
                toPos={[0, 1.4, 1.98]}
                fromTarget={[0, 1.4, 0]}
                toTarget={[0, 1.4, 0]}
                fovFrom={38}
                whipOut={{ dir: "left", frames: 5 }}
              />
              <Atom3D position={[0, 1.4, 0]} collapseProgress={localP} />
              <Arrow3D position={[-ax, 1.4, 0.15]} rotation={[0, 0, -Math.PI / 2]} color="#22C55E" scale={0.46} />
              <Arrow3D position={[ax, 1.4, 0.15]} rotation={[0, 0, Math.PI / 2]} color="#22C55E" scale={0.46} />
            </Sequence>
          );
        })()}

        {/* Shot 5: Finn shrinks smaller than a grain of dust beside Leo */}
        {(() => {
          const { from, dur } = shotFrames(shots[4]);
          const localP = Easing.inOut(Easing.cubic)(
            Math.min(1, Math.max(0, (frame - from) / Math.max(1, dur)))
          );
          const finnScale = interpolate(localP, [0, 1], [0.85, 0.05]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.25, 1.25, 2.55]}
                toPos={[0.2, 1.15, 2.25]}
                fromTarget={[0, 1.05, 0]}
                toTarget={[-0.05, 1.02, 0]}
                whipIn={{ dir: "left", frames: 5 }}
                whipOut={{ dir: "right", frames: 5 }}
              />
              {/* Pedestal */}
              <mesh position={[-0.24, 0.42, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.22, 0.25, 0.84, 24]} />
                <meshStandardMaterial color={BRAND_COLORS.cream} roughness={0.45} />
              </mesh>
              <group position={[-0.24, 0.84, 0]} scale={finnScale}>
                <PhotorealPerson castId="finn" position={[0, 0, 0]} pose="stand" expression="surprised" />
              </group>
              {localP > 0.7 && (
                <mesh position={[-0.24, 0.87, 0]}>
                  <sphereGeometry args={[0.02, 12, 12]} />
                  <meshStandardMaterial color="#FACC15" emissive="#FACC15" emissiveIntensity={1.8} toneMapped={false} />
                </mesh>
              )}
              <PhotorealPerson castId="leo" position={[0.28, 0, 0]} rotationY={-0.45} pose="stand" expression="curious" />
            </Sequence>
          );
        })()}

        {/* Shot 6: Leo Presenter + foreground sugar bowl */}
        {(() => {
          const { from, dur } = shotFrames(shots[5]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.08, 1.46, 2.1]}
                toPos={[0.02, 1.46, 1.88]}
                fromTarget={[0, 1.44, 0]}
                toTarget={[0, 1.44, 0]}
                fovFrom={38}
                whipIn={{ dir: "right", frames: 5 }}
              />
              <SugarCubeProp position={[-0.24, 1.18, 0.88]} scale={1.1} />
              <PhotorealPerson castId="leo" position={[0.08, 0, 0]} pose="crossed_arms" expression="knowing" />
            </Sequence>
          );
        })()}

        {/* Shot 7: 8 Billion people hologram crowd */}
        {(() => {
          const { from, dur } = shotFrames(shots[6]);
          const holoCoords: Vec3[] = [
            [-0.78, 0, -0.5],
            [-0.45, 0, -0.8],
            [0.45, 0, -0.8],
            [0.78, 0, -0.5],
            [-0.68, 0, 0.35],
            [0.68, 0, 0.35],
            [-0.26, 0, -0.45],
            [0.26, 0, -0.45],
          ];
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.55, 2.05, 4.65]}
                toPos={[0.55, 1.95, 4.15]}
                fromTarget={[0, 1.25, -0.1]}
                toTarget={[0, 1.3, -0.1]}
                fovFrom={48}
              />
              <PhotorealPerson castId="finn" position={[0, 0, 0.15]} pose="stand" expression="curious" />
              <PhotorealPerson castId="max" position={[-0.38, 0, 0.1]} rotationY={0.18} pose="stand" expression="neutral" />
              <PhotorealPerson castId="sam" position={[0.38, 0, 0.1]} rotationY={-0.18} pose="stand" expression="neutral" />
              {holoCoords.map((p, idx) => (
                <HologramFigure key={idx} position={p} rotationY={(idx % 2 === 0 ? 1 : -1) * 0.2} pose="stand" />
              ))}
              <Counter3D
                fromValue={100}
                toValue={8000}
                suffix="M PEOPLE"
                position={[0, 2.25, 0.1]}
                fontSize={0.21}
                color="#FFFFFF"
              />
            </Sequence>
          );
        })()}

        {/* Shot 8: SCALE_FLIGHT — crushing all 8 billion inward */}
        {(() => {
          const { from, dur } = shotFrames(shots[7]);
          const localP = Easing.inOut(Easing.cubic)(
            Math.min(1, Math.max(0, (frame - from) / Math.max(1, dur)))
          );
          const s = interpolate(localP, [0, 1], [1.0, 0.1]);
          const ad = interpolate(localP, [0, 1], [0.85, 0.22]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0, 1.85, 3.85]}
                toPos={[0, 1.45, 2.45]}
                fromTarget={[0, 1.32, 0]}
                toTarget={[0, 1.32, 0]}
                fovFrom={52}
                fovTo={38}
              />
              <group position={[0, 1.32, 0]} scale={s}>
                <HologramFigure position={[-0.45, -0.8, 0]} />
                <HologramFigure position={[0.45, -0.8, 0]} />
                <HologramFigure position={[0, -0.8, 0.35]} />
                <HologramFigure position={[0, -0.8, -0.35]} />
                <mesh>
                  <sphereGeometry args={[0.55, 20, 20]} />
                  <meshStandardMaterial
                    color={BRAND_COLORS.hologramGold}
                    emissive={BRAND_COLORS.hologramGold}
                    emissiveIntensity={1.2}
                    transparent
                    opacity={0.35}
                    toneMapped={false}
                  />
                </mesh>
              </group>
              <Arrow3D position={[-ad, 1.32, 0.2]} rotation={[0, 0, -Math.PI / 2]} color="#22C55E" scale={0.5} />
              <Arrow3D position={[ad, 1.32, 0.2]} rotation={[0, 0, Math.PI / 2]} color="#22C55E" scale={0.5} />
              <Arrow3D position={[0, 1.32 + ad, 0.2]} rotation={[0, 0, Math.PI]} color="#22C55E" scale={0.5} />
              <Arrow3D position={[0, 1.32 - ad, 0.2]} rotation={[0, 0, 0]} color="#22C55E" scale={0.5} />
            </Sequence>
          );
        })()}

        {/* Shot 9: Macro Sugar Cube on FINNOCHI saucer */}
        {(() => {
          const { from, dur } = shotFrames(shots[8]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.18, 1.24, 1.6]}
                toPos={[0.14, 1.15, 1.35]}
                fromTarget={[0, 0.96, 0]}
                toTarget={[0, 0.96, 0]}
                fovFrom={34}
                whipOut={{ dir: "down", frames: 5 }}
              />
              <CafeTable />
              <FinnochiSaucer position={[0, 0.82, 0]} scale={0.95} />
              <SugarCubeProp position={[0, 0.92, 0]} scale={1.1} glow />
              <Text
                position={[0, 1.18, 0]}
                fontSize={0.095}
                color="#FFFFFF"
                outlineWidth={0.008}
                outlineColor={BRAND_COLORS.charcoal}
              >
                1 SUGAR CUBE
              </Text>
            </Sequence>
          );
        })()}

        {/* Shot 10: Finn & Max leaning over table staring at tiny cube */}
        {(() => {
          const { from, dur } = shotFrames(shots[9]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.28, 1.48, 2.78]}
                toPos={[0.24, 1.44, 2.52]}
                fromTarget={[0, 1.16, 0]}
                toTarget={[0, 1.16, 0]}
                whipIn={{ dir: "down", frames: 5 }}
              />
              <CafeTable />
              <FinnochiSaucer position={[0, 0.82, 0]} scale={0.85} />
              <SugarCubeProp position={[0, 0.91, 0]} scale={0.95} glow />
              <PhotorealPerson castId="finn" position={[-0.36, 0, -0.68]} rotationY={0.28} pose="stand" expression="curious" />
              <PhotorealPerson castId="max" position={[0.36, 0, -0.68]} rotationY={-0.28} pose="stand" expression="curious" />
            </Sequence>
          );
        })()}

        {/* Shot 11: Leo wide-eyed surprise + rumble shake */}
        {(() => {
          const { from, dur } = shotFrames(shots[10]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.14, 1.56, 1.52]}
                toPos={[0.04, 1.56, 1.28]}
                fromTarget={[0, 1.54, 0]}
                toTarget={[0, 1.54, 0]}
                fovFrom={38}
                shake={0.015}
              />
              <PhotorealPerson castId="leo" position={[0, 0, 0]} pose="stand" expression="surprised" />
              <FloatingIcon3D kind="alert" position={[0.28, 1.86, 0.08]} />
            </Sequence>
          );
        })()}

        {/* Shot 12: Sugar cube smashes straight through the café table */}
        {(() => {
          const { from, dur } = shotFrames(shots[11]);
          const localP = Easing.out(Easing.cubic)(
            Math.min(1, Math.max(0, (frame - from) / Math.max(1, Math.round(dur * 0.45))))
          );
          const cubeY = interpolate(localP, [0, 1], [0.9, 0.08]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0, 1.75, 4.1]}
                toPos={[0, 2.05, 4.8]}
                fromTarget={[0, 0.95, 0]}
                toTarget={[0, 1.05, 0]}
                fovFrom={46}
                shake={localP < 0.7 ? 0.014 : 0}
              />
              <CafeTable crackedProgress={localP} />
              <SugarCubeProp position={[0, cubeY, 0.05]} scale={1.15} glow />
              <Text
                position={[0, 1.98, 0]}
                fontSize={0.18}
                color="#FDE047"
                outlineWidth={0.014}
                outlineColor={BRAND_COLORS.charcoal}
              >
                100s OF MILLIONS
              </Text>
              <Text
                position={[0, 1.76, 0]}
                fontSize={0.16}
                color="#FFFFFF"
                outlineWidth={0.012}
                outlineColor={BRAND_COLORS.charcoal}
              >
                OF TONS
              </Text>
              <PhotorealPerson castId="finn" position={[-0.78, 0, -0.55]} rotationY={0.35} pose="stand" expression="surprised" />
              <PhotorealPerson castId="max" position={[-0.36, 0, -0.82]} rotationY={0.15} pose="stand" expression="surprised" />
              <PhotorealPerson castId="sam" position={[0.36, 0, -0.82]} rotationY={-0.15} pose="stand" expression="surprised" />
              <PhotorealPerson castId="leo" position={[0.78, 0, -0.55]} rotationY={-0.35} pose="stand" expression="surprised" />
            </Sequence>
          );
        })()}

        <PostFX dof={activeShot.dof} dofTarget={activeShot.dofTarget} />
      </ThreeCanvas>

      <TransitionOverlay events={transitions} />
      <Captions words={wordsData.words} variant="plain" />
      <AudioTrack
        slug="sugar-cube-humanity"
        hasAudio={hasAudio}
        musicFile="music/bed.wav"
        musicVolume={0.22}
        sfx={sfxCues}
      />
    </AbsoluteFill>
  );
};
