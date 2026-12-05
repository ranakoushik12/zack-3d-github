import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig } from "../../core/CameraRig";
import { Captions } from "../../core/Captions";
import { Stick3D } from "../../core/Stick3D";
import { ZackStage } from "../../core/ZackStage";
import wordsData from "./words.json";

export const EAR_POP_DURATION_FRAMES = Math.max(90, Math.ceil((wordsData.durationSec + 0.4) * 30));

const CabinSeat: React.FC = () => (
  <group position={[0, 0, -0.15]}>
    <mesh position={[0, 0.46, 0.15]}>
      <boxGeometry args={[0.72, 0.12, 0.62]} />
      <meshStandardMaterial color="#1E293B" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.96, -0.14]} rotation={[-0.12, 0, 0]}>
      <boxGeometry args={[0.72, 0.95, 0.14]} />
      <meshStandardMaterial color="#1E293B" roughness={0.6} />
    </mesh>
    {/* Glowing airplane window */}
    <mesh position={[-0.95, 1.35, -0.35]} rotation={[0, 0.35, 0]}>
      <boxGeometry args={[0.06, 0.72, 0.52]} />
      <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={0.8} />
    </mesh>
  </group>
);

const EardrumCrossSection: React.FC<{ pressure: number; tubeOpen: boolean }> = ({
  pressure,
  tubeOpen,
}) => {
  const frame = useCurrentFrame();
  const bulge = Math.sin(pressure * Math.PI * 0.5) * 0.22;
  const ringPulse = 1 + Math.sin(frame * 0.3) * 0.08;

  return (
    <group position={[0, 1.15, 0]}>
      {/* Outer ear canal cylinder */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.65, 0, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 1.1, 24, 1, true]} />
        <meshStandardMaterial color="#334155" side={2} transparent opacity={0.45} />
      </mesh>

      {/* Inner ear chamber */}
      <mesh position={[0.45, 0, 0]}>
        <sphereGeometry args={[0.48, 24, 24]} />
        <meshStandardMaterial
          color={tubeOpen ? "#38BDF8" : "#EF4444"}
          transparent
          opacity={0.22}
        />
      </mesh>

      {/* Bulging Eardrum membrane */}
      <mesh position={[-0.08 - bulge, 0, 0]} scale={[0.25 + bulge * 1.6, 1, 1]}>
        <sphereGeometry args={[0.32, 24, 24]} />
        <meshStandardMaterial
          color={tubeOpen ? "#38BDF8" : "#F87171"}
          emissive={tubeOpen ? "#0284C7" : "#DC2626"}
          emissiveIntensity={0.85}
          roughness={0.3}
        />
      </mesh>

      {/* Pressure wave particles pushing outward */}
      {[0, 1, 2, 3].map((i) => {
        const offset = ((frame * 0.04 + i * 0.25) % 1) * 0.6;
        return (
          <mesh key={i} position={[0.45 - offset, Math.sin(i * 2) * 0.14, Math.cos(i * 2) * 0.14]}>
            <sphereGeometry args={[0.055, 12, 12]} />
            <meshStandardMaterial
              color={tubeOpen ? "#38BDF8" : "#FACC15"}
              emissive={tubeOpen ? "#38BDF8" : "#FACC15"}
              emissiveIntensity={1.5}
            />
          </mesh>
        );
      })}

      {/* Eustachian tube below */}
      <mesh position={[0.45, -0.55, 0]} rotation={[0, 0, -0.45]} scale={[tubeOpen ? 1.25 : 0.35, 1, tubeOpen ? 1.25 : 0.35]}>
        <cylinderGeometry args={[0.09, 0.11, 0.85, 16]} />
        <meshStandardMaterial
          color={tubeOpen ? "#22C55E" : "#64748B"}
          emissive={tubeOpen ? "#16A34A" : "#000000"}
          emissiveIntensity={tubeOpen ? 0.9 : 0}
        />
      </mesh>

      {/* Shockwave ring when popped */}
      {tubeOpen && (
        <mesh rotation={[0, Math.PI / 2, 0]} scale={[ringPulse, ringPulse, 1]} position={[-0.25, 0, 0]}>
          <torusGeometry args={[0.48, 0.025, 12, 32]} />
          <meshStandardMaterial color="#22C55E" emissive="#22C55E" emissiveIntensity={1.6} />
        </mesh>
      )}
    </group>
  );
};

export const EarPopShort: React.FC<{ hasAudio?: boolean }> = ({ hasAudio = false }) => {
  const { width, height, durationInFrames } = useVideoConfig();
  const s1 = Math.round(durationInFrames * 0.2);
  const s2 = Math.round(durationInFrames * 0.42);
  const s3 = Math.round(durationInFrames * 0.68);
  const s4 = Math.round(durationInFrames * 0.84);

  return (
    <AbsoluteFill style={{ backgroundColor: "#070B16" }}>
      <ThreeCanvas width={width} height={height}>
        {/* Shot 1: Hook — passenger gripping ears in plane seat */}
        <Sequence from={0} durationInFrames={s1} layout="none">
          <ZackStage accentColor="#38BDF8" alertIntensity={0.7} />
          <CameraRig fromPos={[0.9, 1.55, 3.3]} toPos={[0.35, 1.45, 2.25]} fromTarget={[0, 1.25, 0]} toTarget={[0, 1.35, 0]} shake={0.015} />
          <CabinSeat />
          <Stick3D pose="hold_ears" highlightHead alertPulse />
        </Sequence>

        {/* Shot 2: X-ray zoom into the head */}
        <Sequence from={s1} durationInFrames={s2 - s1} layout="none">
          <ZackStage accentColor="#38BDF8" alertIntensity={0.4} />
          <CameraRig fromPos={[0.5, 1.5, 2.1]} toPos={[0.25, 1.48, 1.15]} fromTarget={[0.05, 1.38, 0]} toTarget={[0.14, 1.42, 0]} />
          <CabinSeat />
          <Stick3D pose="sit" xray highlightHead alertPulse />
        </Sequence>

        {/* Shot 3: 3D Eardrum bulging under trapped air pressure */}
        <Sequence from={s2} durationInFrames={s3 - s2} layout="none">
          <ZackStage accentColor="#EF4444" alertIntensity={1.2} />
          <CameraRig fromPos={[-0.3, 1.3, 2.3]} toPos={[0.15, 1.18, 1.75]} fromTarget={[0, 1.15, 0]} toTarget={[0, 1.15, 0]} shake={0.012} />
          <EardrumCrossSection pressure={0.95} tubeOpen={false} />
        </Sequence>

        {/* Shot 4: Eustachian tube opens and relieves pressure */}
        <Sequence from={s3} durationInFrames={s4 - s3} layout="none">
          <ZackStage accentColor="#22C55E" alertIntensity={0} />
          <CameraRig fromPos={[0.25, 1.05, 2.15]} toPos={[0.4, 0.9, 1.85]} fromTarget={[0.2, 0.9, 0]} toTarget={[0.25, 0.85, 0]} />
          <EardrumCrossSection pressure={0.15} tubeOpen />
        </Sequence>

        {/* Shot 5: Finale — character relieved, loops back to hook */}
        <Sequence from={s4} durationInFrames={durationInFrames - s4} layout="none">
          <ZackStage accentColor="#22C55E" alertIntensity={0} />
          <CameraRig fromPos={[-0.7, 1.35, 2.7]} toPos={[0, 1.5, 2.35]} fromTarget={[0, 1.2, 0]} toTarget={[0, 1.25, 0]} />
          <CabinSeat />
          <Stick3D pose="relieved" highlightHead />
        </Sequence>
      </ThreeCanvas>

      <Captions words={wordsData.words} />
      {hasAudio && <Audio src={staticFile("audio/ear-pop.mp3")} />}
    </AbsoluteFill>
  );
};
