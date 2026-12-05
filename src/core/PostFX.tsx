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
  macro: { worldFocusRange: 0.65, bokehScale: 5.5 },
  portrait: { worldFocusRange: 1.6, bokehScale: 3.0 },
  wide: { worldFocusRange: 7.5, bokehScale: 1.1 },
};

export const PostFX: React.FC<PostFXProps> = ({
  ao = true,
  dof = "portrait",
  dofTarget = [0, 1.35, 0],
  bloomIntensity = 0.35,
  bloomThreshold = 0.85,
  vignetteDarkness = 0.22,
  grainOpacity = 0.025,
}) => {
  const dofCfg = dof === "none" ? null : DOF_CONFIG[dof];

  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {ao && <N8AO halfRes aoRadius={0.45} intensity={1.25} quality="performance" />}
      {dofCfg && (
        <DepthOfField
          target={dofTarget}
          worldFocusRange={dofCfg.worldFocusRange}
          bokehScale={dofCfg.bokehScale}
        />
      )}
      <Bloom
        luminanceThreshold={bloomThreshold}
        luminanceSmoothing={0.25}
        intensity={bloomIntensity}
        mipmapBlur
      />
      <Vignette offset={0.28} darkness={vignetteDarkness} />
      <Noise opacity={grainOpacity} />
      <ToneMapping mode={ToneMappingMode.AGX} />
    </EffectComposer>
  );
};
