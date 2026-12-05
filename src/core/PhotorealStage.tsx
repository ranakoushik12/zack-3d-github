import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { Environment } from "@react-three/drei";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { staticFile } from "remotion";
import { BRAND_COLORS } from "./brand";
import { createBrandLogoTexture, createPBRSurface } from "./textures";

export type StagePreset =
  | "studio_brand"
  | "store_interior"
  | "street_exterior"
  | "party_room"
  | "space";

export interface PhotorealStageProps {
  preset?: StagePreset;
  wallColor?: string;
  exposure?: number;
  environmentIntensity?: number;
  hdriFile?: string;
  sunPosition?: [number, number, number];
  sunIntensity?: number;
  showBrandSign?: boolean;
}

const ProceduralIBL: React.FC<{ intensity: number; exposure: number }> = ({
  intensity,
  exposure,
}) => {
  const { gl, scene } = useThree();

  useEffect(() => {
    // EffectComposer handles final tone mapping; disable WebGLRenderer toneMapping to prevent double washout.
    gl.toneMapping = THREE.NoToneMapping;
    gl.toneMappingExposure = exposure;
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;

    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const envRT = pmrem.fromScene(room, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = intensity;

    return () => {
      scene.environment = null;
      envRT.dispose();
      room.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, intensity, exposure]);

  return null;
};

const Starfield: React.FC<{ count?: number }> = ({ count = 900 }) => {
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    let seed = 987654321;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      const r = 24 + rand() * 36;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#FFFFFF" size={0.14} sizeAttenuation transparent opacity={0.88} />
    </points>
  );
};

export const PhotorealStage: React.FC<PhotorealStageProps> = ({
  preset = "studio_brand",
  wallColor = BRAND_COLORS.terracottaWall,
  exposure = 1.0,
  environmentIntensity = 0.58,
  hdriFile,
  sunPosition = [4.5, 8.0, 5.5],
  sunIntensity = 2.1,
  showBrandSign = false,
}) => {
  const isSpace = preset === "space";

  const plasterWall = useMemo(
    () => createPBRSurface("plaster", { baseColor: wallColor, repeat: [3, 2], seed: 101 }),
    [wallColor]
  );
  const floorTile = useMemo(
    () => createPBRSurface("tile", { baseColor: BRAND_COLORS.cream, secondaryColor: "#D6CCC0", repeat: [6, 6], seed: 202 }),
    []
  );
  const woodFloor = useMemo(
    () => createPBRSurface("wood", { baseColor: "#7C5234", secondaryColor: "#4E301B", repeat: [4, 4], seed: 303 }),
    []
  );
  const brickWall = useMemo(
    () => createPBRSurface("brick", { baseColor: "#8A422B", secondaryColor: "#C8BCB0", repeat: [4, 2], seed: 404 }),
    []
  );
  const asphalt = useMemo(
    () => createPBRSurface("asphalt", { repeat: [5, 5], seed: 505 }),
    []
  );
  const brandSignTex = useMemo(
    () => createBrandLogoTexture({ bgColor: BRAND_COLORS.terracotta, textColor: BRAND_COLORS.cream, withBorder: true }),
    []
  );

  const bgHex = isSpace
    ? "#000000"
    : preset === "street_exterior"
      ? "#A9C8D9"
      : wallColor;

  return (
    <>
      <color attach="background" args={[bgHex]} />
      {!isSpace && <fog attach="fog" args={[bgHex, 24, 54]} />}

      {hdriFile ? (
        <Environment files={staticFile(hdriFile)} environmentIntensity={environmentIntensity} />
      ) : (
        <ProceduralIBL intensity={environmentIntensity} exposure={exposure} />
      )}

      {/* Commercial key light + subtle warm fill for crisp contrast */}
      <ambientLight intensity={isSpace ? 0.1 : 0.1} color="#FFF8F0" />
      <directionalLight
        position={sunPosition}
        intensity={isSpace ? 2.6 : sunIntensity}
        color="#FFF9F2"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={28}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
        shadow-bias={-0.0004}
      />
      {!isSpace && (
        <directionalLight position={[-4.5, 4.0, -3.5]} intensity={0.75} color={BRAND_COLORS.peach} />
      )}

      {preset === "studio_brand" && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[28, 28]} />
            <meshStandardMaterial
              map={plasterWall.map}
              bumpMap={plasterWall.bumpMap}
              bumpScale={0.015}
              roughnessMap={plasterWall.roughnessMap}
              roughness={0.62}
              metalness={0.05}
            />
          </mesh>
          <mesh position={[0, 5.5, -5.5]} receiveShadow>
            <planeGeometry args={[24, 14]} />
            <meshStandardMaterial
              map={plasterWall.map}
              bumpMap={plasterWall.bumpMap}
              bumpScale={0.01}
              roughness={0.78}
            />
          </mesh>
        </group>
      )}

      {preset === "store_interior" && (
        <group>
          {/* Commercial tile floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[22, 22]} />
            <meshStandardMaterial
              map={floorTile.map}
              bumpMap={floorTile.bumpMap}
              bumpScale={0.015}
              roughnessMap={floorTile.roughnessMap}
              roughness={0.48}
              metalness={0.08}
            />
          </mesh>
          {/* Back & side brand walls */}
          <mesh position={[0, 2.8, -3.8]} receiveShadow>
            <planeGeometry args={[18, 6.2]} />
            <meshStandardMaterial
              map={plasterWall.map}
              bumpMap={plasterWall.bumpMap}
              bumpScale={0.02}
              roughnessMap={plasterWall.roughnessMap}
              roughness={0.75}
            />
          </mesh>
          <mesh position={[-5.2, 2.8, 1]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[14, 6.2]} />
            <meshStandardMaterial map={plasterWall.map} roughness={0.78} />
          </mesh>
          <mesh position={[5.2, 2.8, 1]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
            <planeGeometry args={[14, 6.2]} />
            <meshStandardMaterial map={plasterWall.map} roughness={0.78} />
          </mesh>
          {/* Ceiling + glowing fluorescent strip panels */}
          <mesh position={[0, 4.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[18, 18]} />
            <meshStandardMaterial color="#F1EDE8" roughness={0.9} />
          </mesh>
          {[-2.0, 1.2].map((z, i) => (
            <mesh key={i} position={[0, 4.44, z]}>
              <boxGeometry args={[2.8, 0.06, 0.28]} />
              <meshStandardMaterial
                color="#FFFFFF"
                emissive="#FFFDF7"
                emissiveIntensity={2.2}
                toneMapped={false}
              />
            </mesh>
          ))}
          {showBrandSign && (
            <mesh position={[0, 2.65, -3.72]}>
              <planeGeometry args={[3.2, 0.8]} />
              <meshStandardMaterial map={brandSignTex} roughness={0.35} />
            </mesh>
          )}
        </group>
      )}

      {preset === "street_exterior" && (
        <group>
          {/* Asphalt road */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 3.2]} receiveShadow>
            <planeGeometry args={[28, 10]} />
            <meshStandardMaterial
              map={asphalt.map}
              bumpMap={asphalt.bumpMap}
              bumpScale={0.03}
              roughnessMap={asphalt.roughnessMap}
              roughness={0.88}
            />
          </mesh>
          {/* Parking lines */}
          {[-3.2, 0, 3.2].map((x, i) => (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.008, 2.1]}>
              <planeGeometry args={[0.12, 2.4]} />
              <meshStandardMaterial color="#EAEAEA" roughness={0.8} />
            </mesh>
          ))}
          {/* Sidewalk */}
          <mesh position={[0, 0.06, -1.6]} receiveShadow>
            <boxGeometry args={[26, 0.12, 3.2]} />
            <meshStandardMaterial map={floorTile.map} roughness={0.78} />
          </mesh>
          {/* Storefront brand lower facade */}
          <mesh position={[0, 1.9, -3.2]} receiveShadow castShadow>
            <boxGeometry args={[12, 3.6, 0.4]} />
            <meshStandardMaterial
              map={plasterWall.map}
              bumpMap={plasterWall.bumpMap}
              bumpScale={0.02}
              roughness={0.7}
            />
          </mesh>
          {/* Upper brick facade */}
          <mesh position={[0, 5.2, -3.25]} receiveShadow>
            <boxGeometry args={[12, 3.2, 0.4]} />
            <meshStandardMaterial
              map={brickWall.map}
              bumpMap={brickWall.bumpMap}
              bumpScale={0.035}
              roughness={0.85}
            />
          </mesh>
          {/* Brand sign on storefront */}
          <mesh position={[0, 3.1, -2.96]}>
            <planeGeometry args={[4.6, 1.15]} />
            <meshStandardMaterial map={brandSignTex} roughness={0.32} />
          </mesh>
        </group>
      )}

      {preset === "party_room" && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[20, 20]} />
            <meshStandardMaterial
              map={woodFloor.map}
              bumpMap={woodFloor.bumpMap}
              bumpScale={0.02}
              roughnessMap={woodFloor.roughnessMap}
              roughness={0.52}
            />
          </mesh>
          <mesh position={[0, 2.8, -4.2]} receiveShadow>
            <planeGeometry args={[16, 6]} />
            <meshStandardMaterial
              map={plasterWall.map}
              bumpMap={plasterWall.bumpMap}
              bumpScale={0.015}
              roughness={0.76}
            />
          </mesh>
          <pointLight position={[0, 3.2, 0.5]} intensity={1.8} color="#FFE5B4" distance={12} />
        </group>
      )}

      {isSpace && <Starfield />}
    </>
  );
};
