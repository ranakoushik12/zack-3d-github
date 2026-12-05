import React from "react";

interface ZackStageProps {
  accentColor?: string;
  alertIntensity?: number;
  showGrid?: boolean;
}

export const ZackStage: React.FC<ZackStageProps> = ({
  accentColor = "#38BDF8",
  alertIntensity = 0,
  showGrid = true,
}) => {
  return (
    <>
      <color attach="background" args={["#070B16"]} />
      <fog attach="fog" args={["#070B16", 6, 18]} />

      <ambientLight intensity={0.45} color="#CBD5E1" />
      <directionalLight position={[4, 7, 5]} intensity={1.8} color="#F8FAFC" />
      <directionalLight position={[-4, 3, -3]} intensity={1.1} color={accentColor} />
      {alertIntensity > 0 && (
        <pointLight position={[0, 1.8, 1.4]} intensity={alertIntensity * 4} color="#EF4444" distance={6} />
      )}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[28, 28]} />
        <meshStandardMaterial color="#0B1222" roughness={0.85} metalness={0.15} />
      </mesh>

      {showGrid && <gridHelper args={[24, 24, "#1E293B", "#111A2E"]} position={[0, 0.005, 0]} />}
    </>
  );
};
