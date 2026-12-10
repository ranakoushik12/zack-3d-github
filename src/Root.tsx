import React from "react";
import { Composition } from "remotion";
import { EarPopShort, EAR_POP_DURATION_FRAMES } from "./shorts/ear-pop/Short";
import { LeftDigitBiasShort, LEFT_DIGIT_DURATION_FRAMES } from "./shorts/left-digit-bias/Short";
import {
  ChessboardEverestShort,
  CHESSBOARD_EVEREST_DURATION_FRAMES,
} from "./shorts/chessboard-everest/Short";
import {
  SugarCubeHumanityShort,
  SUGAR_CUBE_DURATION_FRAMES,
} from "./shorts/sugar-cube-humanity/Short";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="ear-pop"
        component={EarPopShort}
        durationInFrames={EAR_POP_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ hasAudio: false }}
      />
      <Composition
        id="left-digit-bias"
        component={LeftDigitBiasShort}
        durationInFrames={LEFT_DIGIT_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ hasAudio: false }}
      />
      <Composition
        id="chessboard-everest"
        component={ChessboardEverestShort}
        durationInFrames={CHESSBOARD_EVEREST_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ hasAudio: false }}
      />
      <Composition
        id="sugar-cube-humanity"
        component={SugarCubeHumanityShort}
        durationInFrames={SUGAR_CUBE_DURATION_FRAMES}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={{ hasAudio: false }}
      />
    </>
  );
};
