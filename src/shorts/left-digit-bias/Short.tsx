import React, { useMemo } from "react";
import { Text } from "@react-three/drei";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { AudioTrack } from "../../core/AudioTrack";
import { BRAND_COLORS, BRAND_NAME, CHARACTER_SHIRT_COLORS } from "../../core/brand";
import { CameraRig, TransitionOverlay, type TransitionEvent } from "../../core/CameraRig";
import { Captions } from "../../core/Captions";
import {
  Arrow3D,
  FloatingIcon3D,
  ReadablePoster,
  ReadableTag,
  ScreenProp,
  ThoughtBubble3D,
} from "../../core/MetaphorKit";
import { PhotorealPerson } from "../../core/PhotorealPerson";
import { PhotorealStage, type StagePreset } from "../../core/PhotorealStage";
import { PostFX, type DofPreset } from "../../core/PostFX";
import { createBrandLogoTexture, createPBRSurface } from "../../core/textures";
import type { SfxCue, Vec3, WordTiming } from "../../core/types";
import wordsData from "./words.json";

export const LEFT_DIGIT_DURATION_FRAMES = Math.max(
  150,
  Math.ceil((wordsData.durationSec + 0.65) * 30)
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

const FinnochiBag: React.FC<{ position?: Vec3; rotationY?: number; scale?: number }> = ({
  position = [0, 0, 0],
  rotationY = 0,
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
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.24, 0.3, 0.12]} />
        <meshStandardMaterial color={BRAND_COLORS.terracotta} roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.17, 0.062]}>
        <planeGeometry args={[0.19, 0.048]} />
        <meshStandardMaterial map={tex} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <torusGeometry args={[0.055, 0.008, 8, 18, Math.PI]} />
        <meshStandardMaterial color={BRAND_COLORS.cream} roughness={0.65} />
      </mesh>
    </group>
  );
};

const ClothingRack: React.FC<{ position?: Vec3; rotationY?: number }> = ({
  position = [0, 0, 0],
  rotationY = 0,
}) => {
  const wood = useMemo(
    () => createPBRSurface("wood", { baseColor: "#7A5236", secondaryColor: "#4F311D", repeat: [2, 2], seed: 811 }),
    []
  );
  const shirtColors = [
    BRAND_COLORS.charcoal,
    BRAND_COLORS.cream,
    BRAND_COLORS.coralAccent,
    "#4DA6E8",
    "#5ED13A",
  ];

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.12, 0.56]} />
        <meshStandardMaterial map={wood.map} roughness={0.55} />
      </mesh>
      {[-1.05, 1.05].map((x, i) => (
        <mesh key={i} position={[x, 0.92, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.032, 1.72, 12]} />
          <meshStandardMaterial color="#27272A" metalness={0.7} roughness={0.28} />
        </mesh>
      ))}
      <mesh position={[0, 1.72, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 2.15, 12]} />
        <meshStandardMaterial color="#D4D4D8" metalness={0.85} roughness={0.2} />
      </mesh>
      {shirtColors.map((col, idx) => (
        <group key={idx} position={[-0.72 + idx * 0.36, 1.36, 0]}>
          <mesh position={[0, 0.27, 0]}>
            <boxGeometry args={[0.24, 0.03, 0.025]} />
            <meshStandardMaterial map={wood.map} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0]} castShadow>
            <boxGeometry args={[0.26, 0.5, 0.09]} />
            <meshStandardMaterial color={col} roughness={0.78} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

const CheckoutCounter: React.FC<{ position?: Vec3; totalText?: string }> = ({
  position = [0, 0, 0],
  totalText = "$2.99",
}) => {
  const wood = useMemo(
    () => createPBRSurface("wood", { baseColor: "#6B442A", secondaryColor: "#462A17", repeat: [2, 2], seed: 822 }),
    []
  );

  return (
    <group position={position}>
      <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.96, 0.78]} />
        <meshStandardMaterial map={wood.map} roughness={0.52} />
      </mesh>
      <mesh position={[0, 0.98, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.18, 0.06, 0.84]} />
        <meshStandardMaterial color={BRAND_COLORS.cream} roughness={0.38} />
      </mesh>
      <mesh position={[0, 1.12, 0]} castShadow>
        <boxGeometry args={[0.56, 0.22, 0.42]} />
        <meshStandardMaterial color="#D6D3D1" roughness={0.4} metalness={0.2} />
      </mesh>
      <ScreenProp
        position={[0, 1.44, 0.04]}
        topLabel={`${BRAND_NAME} POS`}
        mainText={totalText}
        mainColor="#4ADE80"
        bg="#0A1F16"
        scale={0.85}
      />
    </group>
  );
};

const POVHandsWithTag: React.FC<{
  price: string;
  oldPrice?: string;
  shirtColor?: string;
}> = ({ price, oldPrice, shirtColor = BRAND_COLORS.charcoal }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame * 0.14) * 0.02;

  return (
    <group position={[0, 1.05, 0.55]} rotation={[0.1, sway, 0]}>
      <mesh position={[-0.14, 0.05, 0]} rotation={[0.2, 0.18, 0.06]} castShadow>
        <boxGeometry args={[0.42, 0.36, 0.1]} />
        <meshStandardMaterial color={shirtColor} roughness={0.82} />
      </mesh>
      <mesh position={[-0.32, -0.22, 0.14]} rotation={[0.75, 0, -0.35]} castShadow>
        <capsuleGeometry args={[0.045, 0.34, 8, 12]} />
        <meshStandardMaterial color="#E5B293" roughness={0.55} />
      </mesh>
      <mesh position={[0.24, -0.22, 0.24]} rotation={[0.85, 0, 0.4]} castShadow>
        <capsuleGeometry args={[0.042, 0.32, 8, 12]} />
        <meshStandardMaterial color="#E5B293" roughness={0.55} />
      </mesh>
      <ReadableTag
        price={price}
        oldPrice={oldPrice}
        subtitle="CLASSIC TEE"
        position={[0.1, 0.02, 0.16]}
        rotation={[0.08, -0.15, -0.05]}
        scale={0.9}
      />
    </group>
  );
};

interface ShotSpec {
  id: string;
  startSec: number;
  endSec: number;
  stage: StagePreset;
  dof: DofPreset;
  dofTarget: Vec3;
  whipOutDir?: "left" | "right" | "up" | "down";
}

export const LeftDigitBiasShort: React.FC<{ hasAudio?: boolean }> = ({ hasAudio = false }) => {
  const { width, height, durationInFrames, fps } = useVideoConfig();
  const frame = useCurrentFrame();

  const { shots, transitions, sfxCues } = useMemo(() => {
    const w = flattenWords(wordsData.words);
    const totalSec = durationInFrames / fps;

    const tShirt = findWordStart(w, "buy", 2, 0.9);
    const tNine = findWordStart(w, "tag", tShirt.idx, 2.9);
    const tBrain = findWordStart(w, "brain", tNine.idx, 5.1);
    const tLeft = findWordStart(w, "left", tBrain.idx, 6.2);
    const tLocks = findWordStart(w, "locks", tLeft.idx, 7.6);
    const tCents = findWordStart(w, "before", tLocks.idx, 8.9);
    const tResearch = findWordStart(w, "researchers", tCents.idx, 10.9);
    const tOnly = findWordStart(w, "only", tResearch.idx, 12.6);
    const tDrops = findWordStart(w, "first", tOnly.idx, 13.9);
    const tCut = findWordStart(w, "cut", tDrops.idx, 15.6);
    const t359 = findWordStart(w, "3.59", tCut.idx, 17.1);
    const tNobody = findWordStart(w, "nobody", t359.idx, 18.4);
    const tThree = findWordStart(w, "three", tNobody.idx, 19.9);
    const tDrop = findWordStart(w, "drop", tThree.idx, 21.7);
    const tBuy = findWordStart(w, "suddenly", tDrop.idx, 23.6);
    const tStores = findWordStart(w, "stores", tBuy.idx, 25.5);
    const tHack = findWordStart(w, "hacking", tStores.idx, 27.6);
    const tOutro = findWordStart(w, "first", tHack.idx, 29.2);

    const marks = [
      { id: "hook_rack", sec: 0, stage: "store_interior" as StagePreset, dof: "portrait" as DofPreset, dofTarget: [0, 1.4, 0] as Vec3, whip: "right" as const },
      { id: "pov_10", sec: tShirt.sec, stage: "store_interior" as StagePreset, dof: "macro" as DofPreset, dofTarget: [0.1, 1.07, 0.7] as Vec3 },
      { id: "macro_999", sec: tNine.sec, stage: "store_interior" as StagePreset, dof: "macro" as DofPreset, dofTarget: [0, 1.25, 0] as Vec3, whip: "left" as const },
      { id: "cu_squint", sec: tBrain.sec - 0.25, stage: "store_interior" as StagePreset, dof: "portrait" as DofPreset, dofTarget: [0, 1.56, 0] as Vec3 },
      { id: "left_to_right", sec: tLeft.sec, stage: "studio_brand" as StagePreset, dof: "wide" as DofPreset, dofTarget: [0, 1.4, 0] as Vec3 },
      { id: "xray_lock", sec: tLocks.sec, stage: "studio_brand" as StagePreset, dof: "portrait" as DofPreset, dofTarget: [-0.2, 1.65, 0] as Vec3 },
      { id: "focus_9_cents", sec: tCents.sec, stage: "studio_brand" as StagePreset, dof: "macro" as DofPreset, dofTarget: [-0.22, 1.4, 0.35] as Vec3, whip: "right" as const },
      { id: "presenter", sec: tResearch.sec - 0.25, stage: "store_interior" as StagePreset, dof: "portrait" as DofPreset, dofTarget: [0, 1.42, 0] as Vec3 },
      { id: "only_works", sec: tOnly.sec, stage: "studio_brand" as StagePreset, dof: "wide" as DofPreset, dofTarget: [0, 1.4, 0] as Vec3, whip: "down" as const },
      { id: "digit_drops", sec: tDrops.sec, stage: "studio_brand" as StagePreset, dof: "macro" as DofPreset, dofTarget: [-0.14, 1.32, 0.05] as Vec3, whip: "right" as const },
      { id: "cut_360", sec: tCut.sec, stage: "store_interior" as StagePreset, dof: "macro" as DofPreset, dofTarget: [0, 1.25, 0] as Vec3 },
      { id: "put_back_359", sec: t359.sec, stage: "store_interior" as StagePreset, dof: "portrait" as DofPreset, dofTarget: [0, 1.3, -0.35] as Vec3 },
      { id: "nobody_cares", sec: tNobody.sec, stage: "store_interior" as StagePreset, dof: "portrait" as DofPreset, dofTarget: [0, 1.42, 0] as Vec3, whip: "left" as const },
      { id: "three_locked", sec: tThree.sec, stage: "studio_brand" as StagePreset, dof: "macro" as DofPreset, dofTarget: [-0.18, 1.4, 0.15] as Vec3, whip: "right" as const },
      { id: "poster_299", sec: tDrop.sec, stage: "street_exterior" as StagePreset, dof: "macro" as DofPreset, dofTarget: [0, 1.55, -2.94] as Vec3 },
      { id: "crowd_buys", sec: tBuy.sec, stage: "store_interior" as StagePreset, dof: "wide" as DofPreset, dofTarget: [0, 1.25, 0] as Vec3, whip: "right" as const },
      { id: "register_299", sec: tStores.sec - 0.25, stage: "store_interior" as StagePreset, dof: "macro" as DofPreset, dofTarget: [0, 1.44, 0.04] as Vec3 },
      { id: "hacking_bubble", sec: tHack.sec, stage: "store_interior" as StagePreset, dof: "portrait" as DofPreset, dofTarget: [0, 1.72, 0] as Vec3 },
      { id: "outro_street", sec: Math.min(totalSec - 1.35, tOutro.sec), stage: "street_exterior" as StagePreset, dof: "wide" as DofPreset, dofTarget: [0, 1.35, -0.5] as Vec3 },
    ];

    const list: ShotSpec[] = [];
    for (let i = 0; i < marks.length; i++) {
      const startSec = i === 0 ? 0 : Math.max(marks[i].sec, list[i - 1].startSec + 0.75);
      const nextSec = i < marks.length - 1 ? Math.max(marks[i + 1].sec, startSec + 0.75) : totalSec;
      list.push({
        id: marks[i].id,
        startSec,
        endSec: Math.min(totalSec, nextSec),
        stage: marks[i].stage,
        dof: marks[i].dof,
        dofTarget: marks[i].dofTarget,
        whipOutDir: marks[i].whip,
      });
    }
    list[list.length - 1].endSec = totalSec;

    const trans: TransitionEvent[] = [];
    const sfx: SfxCue[] = [
      { t: 0.25, file: "sfx/pop.wav", volume: 0.45 },
      { t: tNine.sec, file: "sfx/tick.wav", volume: 0.65 },
      { t: tLocks.sec, file: "sfx/pop.wav", volume: 0.55 },
      { t: tCut.sec, file: "sfx/tick.wav", volume: 0.55 },
      { t: tDrop.sec + 0.1, file: "sfx/slap.wav", volume: 0.72 },
      { t: tBuy.sec + 0.2, file: "sfx/chime.wav", volume: 0.62 },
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
          preset={activeShot.stage}
          wallColor={BRAND_COLORS.terracottaWall}
          showBrandSign={activeShot.id === "crowd_buys" || activeShot.id === "hook_rack"}
        />

        {/* Shot 1: Hook — lead character lifting shirt off rack */}
        {(() => {
          const { from, dur } = shotFrames(shots[0]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.85, 1.52, 2.45]}
                toPos={[0.38, 1.48, 1.9]}
                fromTarget={[0, 1.38, -0.3]}
                toTarget={[0.04, 1.4, -0.35]}
                whipOut={{ dir: "right", frames: 5 }}
              />
              <ClothingRack position={[0.1, 0, -0.75]} />
              <PhotorealPerson
                position={[-0.22, 0, 0.15]}
                rotationY={0.35}
                shirtColor={CHARACTER_SHIRT_COLORS.lead}
                pose="reach"
                expression="curious"
              />
              <ReadableTag price="$10" position={[0.22, 1.35, -0.45]} rotation={[0, 0.2, 0]} scale={0.65} />
            </Sequence>
          );
        })()}

        {/* Shot 2: POV hands holding $10 shirt tag */}
        {(() => {
          const { from, dur } = shotFrames(shots[1]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0, 1.46, 1.56]}
                toPos={[0.04, 1.38, 1.42]}
                fromTarget={[0.05, 1.06, 0.68]}
                toTarget={[0.1, 1.07, 0.68]}
                fovFrom={38}
                handheld={0.004}
              />
              <ClothingRack position={[0, 0, -1.35]} />
              <POVHandsWithTag price="$10" />
            </Sequence>
          );
        })()}

        {/* Shot 3: Macro tag reveal $10 -> $9.99 */}
        {(() => {
          const { from, dur } = shotFrames(shots[2]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.14, 1.28, 1.55]}
                toPos={[0.08, 1.25, 1.32]}
                fromTarget={[0, 1.24, 0]}
                toTarget={[0, 1.24, 0]}
                fovFrom={34}
                whipOut={{ dir: "left", frames: 5 }}
              />
              <ClothingRack position={[-0.4, 0, -1.5]} />
              <ReadableTag
                price="$9.99"
                oldPrice="$10.00"
                subtitle="CLASSIC TEE"
                position={[0, 1.24, 0]}
                rotation={[0, 0.06, -0.03]}
                scale={1.0}
              />
            </Sequence>
          );
        })()}

        {/* Shot 4: Expression CU — squinting thoughtfully */}
        {(() => {
          const { from, dur } = shotFrames(shots[3]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.16, 1.56, 1.42]}
                toPos={[0.05, 1.58, 1.18]}
                fromTarget={[0, 1.56, 0]}
                toTarget={[0, 1.56, 0]}
                fovFrom={38}
                whipIn={{ dir: "left", frames: 5 }}
              />
              <PhotorealPerson
                position={[0, 0, 0]}
                shirtColor={CHARACTER_SHIRT_COLORS.lead}
                pose="hold_object"
                expression="curious"
              />
            </Sequence>
          );
        })()}

        {/* Shot 5: Studio concept — "$9.99" reading left to right */}
        {(() => {
          const { from, dur } = shotFrames(shots[4]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.45, 1.45, 2.75]}
                toPos={[0.35, 1.45, 2.55]}
                fromTarget={[-0.18, 1.4, 0]}
                toTarget={[0.12, 1.4, 0]}
                fovFrom={42}
              />
              <Text position={[-0.42, 1.44, 0.15]} fontSize={0.44} color={BRAND_COLORS.peach} outlineWidth={0.016} outlineColor={BRAND_COLORS.charcoal}>
                $
              </Text>
              <Text position={[-0.14, 1.44, 0.2]} fontSize={0.56} color="#FFFFFF" outlineWidth={0.02} outlineColor={BRAND_COLORS.charcoal}>
                9
              </Text>
              <Text position={[0.32, 1.4, -0.15]} fontSize={0.4} color={BRAND_COLORS.cream} outlineWidth={0.016} outlineColor={BRAND_COLORS.charcoal}>
                .99
              </Text>
              <Arrow3D position={[-0.1, 0.96, 0.25]} rotation={[0, 0, -Math.PI / 2]} color={BRAND_COLORS.cream} scale={0.55} />
            </Sequence>
          );
        })()}

        {/* Shot 6: X-ray head locking onto 9 */}
        {(() => {
          const { from, dur } = shotFrames(shots[5]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.3, 1.68, 2.55]}
                toPos={[0.1, 1.72, 2.1]}
                fromTarget={[0, 1.68, 0]}
                toTarget={[0.04, 1.74, 0]}
              />
              <PhotorealPerson
                position={[-0.22, 0, 0]}
                rotationY={0.35}
                shirtColor={CHARACTER_SHIRT_COLORS.lead}
                pose="stand"
                xray
              />
              <mesh position={[-0.22, 1.66, 0]}>
                <sphereGeometry args={[0.095, 16, 16]} />
                <meshStandardMaterial color={BRAND_COLORS.hologramGold} emissive={BRAND_COLORS.hologramGold} emissiveIntensity={2.0} toneMapped={false} />
              </mesh>
              <ThoughtBubble3D position={[0.25, 2.08, 0.08]} scale={0.6}>
                <ReadableTag price="$9.99" oldPrice="$10" scale={1.35} />
              </ThoughtBubble3D>
            </Sequence>
          );
        })()}

        {/* Shot 7: Giant "9" in razor focus vs blurred ".99" */}
        {(() => {
          const { from, dur } = shotFrames(shots[6]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.25, 1.42, 2.35]}
                toPos={[-0.12, 1.42, 2.05]}
                fromTarget={[0, 1.4, 0.1]}
                toTarget={[0, 1.4, 0.1]}
                fovFrom={38}
                whipOut={{ dir: "right", frames: 5 }}
              />
              <Text position={[-0.22, 1.4, 0.35]} fontSize={0.56} color="#FFFFFF" outlineWidth={0.022} outlineColor={BRAND_COLORS.terracottaDark}>
                9
              </Text>
              <Text position={[0.26, 1.34, -0.55]} fontSize={0.36} color={BRAND_COLORS.cream} outlineWidth={0.014} outlineColor={BRAND_COLORS.charcoal}>
                .99
              </Text>
            </Sequence>
          );
        })()}

        {/* Shot 8: Presenter with crossed arms & foreground blur pillar */}
        {(() => {
          const { from, dur } = shotFrames(shots[7]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.08, 1.46, 2.05]}
                toPos={[0.02, 1.46, 1.82]}
                fromTarget={[0, 1.44, 0]}
                toTarget={[0, 1.44, 0]}
                fovFrom={40}
                whipIn={{ dir: "right", frames: 5 }}
              />
              {/* Blurred foreground display edge */}
              <mesh position={[-0.34, 1.4, 0.95]}>
                <boxGeometry args={[0.16, 2.0, 0.16]} />
                <meshStandardMaterial color={BRAND_COLORS.saleRed} roughness={0.45} />
              </mesh>
              <PhotorealPerson
                position={[0.08, 0, 0]}
                shirtColor={CHARACTER_SHIRT_COLORS.presenter}
                pose="crossed_arms"
                expression="knowing"
              />
            </Sequence>
          );
        })()}

        {/* Shot 9: 10 -> 9 drop concept */}
        {(() => {
          const { from, dur } = shotFrames(shots[8]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.2, 1.32, 2.75]}
                toPos={[0.2, 1.48, 2.45]}
                fromTarget={[0, 1.4, 0]}
                toTarget={[0, 1.4, 0]}
                whipOut={{ dir: "down", frames: 5 }}
              />
              <Text position={[-0.36, 1.42, 0]} fontSize={0.4} color={BRAND_COLORS.peach} outlineWidth={0.016} outlineColor={BRAND_COLORS.charcoal}>
                10
              </Text>
              <Arrow3D position={[0, 1.42, 0]} rotation={[0, 0, -Math.PI / 2]} color="#22C55E" scale={0.5} />
              <Text position={[0.36, 1.42, 0.15]} fontSize={0.48} color="#FFFFFF" outlineWidth={0.02} outlineColor={BRAND_COLORS.charcoal}>
                9
              </Text>
            </Sequence>
          );
        })()}

        {/* Shot 10: First digit drops highlight */}
        {(() => {
          const { from, dur } = shotFrames(shots[9]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.12, 1.56, 2.1]}
                toPos={[0, 1.38, 1.82]}
                fromTarget={[0, 1.38, 0]}
                toTarget={[0, 1.36, 0]}
                fovFrom={38}
                whipIn={{ dir: "down", frames: 5 }}
                whipOut={{ dir: "right", frames: 5 }}
              />
              <ReadableTag price="$2.99" oldPrice="$3.00" position={[0, 1.28, 0]} scale={1.0} />
              <Arrow3D position={[-0.12, 1.66, 0.15]} rotation={[0, 0, Math.PI]} color="#22C55E" scale={0.52} />
            </Sequence>
          );
        })()}

        {/* Shot 11: Cut $3.60 to $3.59 */}
        {(() => {
          const { from, dur } = shotFrames(shots[10]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.16, 1.28, 1.52]}
                toPos={[0.12, 1.26, 1.34]}
                fromTarget={[0, 1.25, 0]}
                toTarget={[0, 1.25, 0]}
                fovFrom={34}
                whipIn={{ dir: "right", frames: 5 }}
              />
              <ClothingRack position={[0.4, 0, -1.6]} />
              <ReadableTag price="$3.59" oldPrice="$3.60" subtitle="SAME 3" position={[0, 1.25, 0]} scale={1.0} />
            </Sequence>
          );
        })()}

        {/* Shot 12: High angle putting $3.59 shirt back */}
        {(() => {
          const { from, dur } = shotFrames(shots[11]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.75, 2.25, 1.95]}
                toPos={[0.45, 1.92, 1.65]}
                fromTarget={[0, 1.3, -0.35]}
                toTarget={[0, 1.32, -0.4]}
                fovFrom={42}
              />
              <ClothingRack position={[0, 0, -0.55]} />
              <PhotorealPerson
                position={[-0.25, 0, 0.25]}
                rotationY={0.45}
                shirtColor={CHARACTER_SHIRT_COLORS.lead}
                pose="reach"
                expression="neutral"
              />
              <ReadableTag price="$3.59" position={[0.1, 1.34, -0.4]} rotation={[0, 0.25, 0]} scale={0.75} />
            </Sequence>
          );
        })()}

        {/* Shot 13: Two-shot shoppers unimpressed ("nobody cares") */}
        {(() => {
          const { from, dur } = shotFrames(shots[12]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.28, 1.46, 2.85]}
                toPos={[0.28, 1.46, 2.65]}
                fromTarget={[0, 1.42, 0]}
                toTarget={[0, 1.42, 0]}
                whipOut={{ dir: "left", frames: 5 }}
              />
              <ClothingRack position={[0, 0, -1.5]} />
              <PhotorealPerson
                position={[-0.34, 0, 0]}
                rotationY={0.22}
                shirtColor={CHARACTER_SHIRT_COLORS.friendLime}
                pose="crossed_arms"
                expression="sad"
              />
              <PhotorealPerson
                position={[0.34, 0, 0.05]}
                rotationY={-0.22}
                shirtColor={CHARACTER_SHIRT_COLORS.friendBlue}
                pose="stand"
                expression="neutral"
              />
            </Sequence>
          );
        })()}

        {/* Shot 14: "3" locked in charcoal box */}
        {(() => {
          const { from, dur } = shotFrames(shots[13]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-0.22, 1.42, 2.35]}
                toPos={[-0.08, 1.42, 2.05]}
                fromTarget={[0, 1.4, 0]}
                toTarget={[0, 1.4, 0]}
                fovFrom={38}
                whipIn={{ dir: "left", frames: 5 }}
                whipOut={{ dir: "right", frames: 5 }}
              />
              <mesh position={[-0.18, 1.4, 0.05]} castShadow>
                <boxGeometry args={[0.48, 0.68, 0.12]} />
                <meshStandardMaterial color={BRAND_COLORS.charcoal} roughness={0.42} />
              </mesh>
              <Text position={[-0.18, 1.4, 0.18]} fontSize={0.52} color={BRAND_COLORS.cream}>
                3
              </Text>
              <Text position={[0.26, 1.35, -0.35]} fontSize={0.34} color={BRAND_COLORS.peach} outlineWidth={0.012} outlineColor={BRAND_COLORS.charcoal}>
                .59
              </Text>
            </Sequence>
          );
        })()}

        {/* Shot 15: Red SALE poster slap ($3 -> $2.99) */}
        {(() => {
          const { from, dur } = shotFrames(shots[14]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.22, 1.55, -0.35]}
                toPos={[0.02, 1.55, -0.85]}
                fromTarget={[0, 1.55, -2.94]}
                toTarget={[0, 1.55, -2.94]}
                fovFrom={36}
                shake={0.012}
                whipIn={{ dir: "right", frames: 5 }}
              />
              <ReadablePoster
                headline="SALE"
                oldPrice="$3.00"
                newPrice="$2.99"
                footer={BRAND_NAME}
                position={[0, 1.55, -2.94]}
                scale={1.05}
              />
            </Sequence>
          );
        })()}

        {/* Shot 16: Crowd buying inside store */}
        {(() => {
          const { from, dur } = shotFrames(shots[15]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[-1.05, 1.95, 3.45]}
                toPos={[0.85, 1.85, 3.05]}
                fromTarget={[0, 1.2, -0.2]}
                toTarget={[0, 1.25, -0.2]}
                fovFrom={46}
                whipOut={{ dir: "right", frames: 5 }}
              />
              <CheckoutCounter position={[0, 0, -1.2]} totalText="$2.99" />
              <PhotorealPerson position={[-0.56, 0, 0.35]} rotationY={0.32} shirtColor={CHARACTER_SHIRT_COLORS.lead} pose="walk" expression="smug" />
              <FinnochiBag position={[-0.28, 0.56, 0.38]} />
              <PhotorealPerson position={[0.02, 0, 0.55]} rotationY={-0.08} shirtColor={CHARACTER_SHIRT_COLORS.friendLime} pose="stand" expression="curious" />
              <FinnochiBag position={[0.3, 0.56, 0.58]} />
              <PhotorealPerson position={[0.6, 0, 0.2]} rotationY={-0.38} shirtColor={CHARACTER_SHIRT_COLORS.friendCoral} pose="walk" expression="knowing" />
            </Sequence>
          );
        })()}

        {/* Shot 17: High-angle register display TOTAL $2.99 */}
        {(() => {
          const { from, dur } = shotFrames(shots[16]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.2, 1.9, 1.48]}
                toPos={[0, 1.62, 1.22]}
                fromTarget={[0, 1.44, 0.04]}
                toTarget={[0, 1.44, 0.04]}
                fovFrom={38}
                whipIn={{ dir: "right", frames: 5 }}
              />
              <CheckoutCounter position={[0, 0, 0]} totalText="$2.99" />
            </Sequence>
          );
        })()}

        {/* Shot 18: Thought bubble hacking the 9 */}
        {(() => {
          const { from, dur } = shotFrames(shots[17]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0.12, 1.72, 2.35]}
                toPos={[-0.08, 1.78, 2.7]}
                fromTarget={[0.04, 1.74, 0]}
                toTarget={[0.04, 1.76, 0]}
              />
              <PhotorealPerson
                position={[0, 0, 0]}
                shirtColor={CHARACTER_SHIRT_COLORS.presenter}
                pose="crossed_arms"
                expression="smug"
              />
              <ThoughtBubble3D position={[0.16, 2.24, 0.1]} scale={0.72}>
                <ReadableTag price="$9.99" oldPrice="$10" scale={1.45} />
              </ThoughtBubble3D>
              <FloatingIcon3D kind="alert" position={[-0.35, 1.98, 0.1]} />
            </Sequence>
          );
        })()}

        {/* Shot 19: Storefront wide finale */}
        {(() => {
          const { from, dur } = shotFrames(shots[18]);
          return (
            <Sequence from={from} durationInFrames={dur} layout="none">
              <CameraRig
                fromPos={[0, 1.65, 3.65]}
                toPos={[0, 1.85, 4.75]}
                fromTarget={[0, 1.55, -1.5]}
                toTarget={[0, 1.75, -1.8]}
                fovFrom={46}
              />
              <ReadablePoster
                headline="SALE"
                oldPrice="$10"
                newPrice="$9.99"
                footer={BRAND_NAME}
                position={[-0.86, 1.45, -2.94]}
                scale={0.9}
              />
              <ReadablePoster
                headline="SALE"
                oldPrice="$3.00"
                newPrice="$2.99"
                footer={BRAND_NAME}
                position={[0.86, 1.45, -2.94]}
                scale={0.9}
              />
              <PhotorealPerson
                position={[0, 0, -0.45]}
                shirtColor={CHARACTER_SHIRT_COLORS.lead}
                pose="walk"
                expression="smug"
              />
              <FinnochiBag position={[0.28, 0.56, -0.4]} />
            </Sequence>
          );
        })()}

        <PostFX dof={activeShot.dof} dofTarget={activeShot.dofTarget} />
      </ThreeCanvas>

      <TransitionOverlay events={transitions} />
      <Captions words={wordsData.words} variant="plain" />
      <AudioTrack
        slug="left-digit-bias"
        hasAudio={hasAudio}
        musicFile="music/bed.wav"
        musicVolume={0.22}
        sfx={sfxCues}
      />
    </AbsoluteFill>
  );
};
