import React from "react";
import {
  Bloom,
  DepthOfField,
  EffectComposer,
  N8AO,
  Noise,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import type { Vec3 } from "./types";

export type DofPreset = "none" | "macro" | "portrait" | "wide";

export interface PostFXProps {
  ao?: boolean;
  dof?: DofPreset;
  dofTarget?: Vec3;
  bloomIntensity?: number;
  bloomThreshold?: number;
  vignetteDarkness?: number;
  grainOpacity?: number;
}

const DOF_CONFIG: Record<Exclude<DofPreset, "none">, { worldFocusRange: number; bokehScale: number }> = {
  macro: { worldFocusRange: 0.7, bokehScale: 4.5 },
  portrait: { worldFocusRange: 1.8, bokehScale: 2.4 },
  wide: { worldFocusRange: 8.5, bokehScale: 0.9 },
};

export const PostFX: React.FC<PostFXProps> = ({
  ao = false,
  dof = "portrait",
  dofTarget = [0, 1.35, 0],
  bloomIntensity = 0.28,
  bloomThreshold = 0.88,
  vignetteDarkness = 0.28,
  grainOpacity = 0.02,
}) => {
  const dofCfg = dof === "none" ? null : DOF_CONFIG[dof];

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {ao && <N8AO halfRes aoRadius={0.45} intensity={1.15} quality="performance" />}
      {dofCfg && (
        <DepthOfField
          target={dofTarget}
          worldFocusRange={dofCfg.worldFocusRange}
          bokehScale={dofCfg.bokehScale}
          resolutionScale={0.5}
        />
      )}
      <Bloom
        luminanceThreshold={bloomThreshold}
        luminanceSmoothing={0.25}
        intensity={bloomIntensity}
        mipmapBlur
      />
      <Vignette offset={0.25} darkness={vignetteDarkness} />
      <Noise opacity={grainOpacity} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
};
