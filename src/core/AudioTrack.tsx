import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import type { SfxCue } from "./types";

export interface AudioTrackProps {
  slug: string;
  hasAudio?: boolean;
  musicFile?: string;
  musicVolume?: number;
  sfx?: SfxCue[];
}

export const AudioTrack: React.FC<AudioTrackProps> = ({
  slug,
  hasAudio = false,
  musicFile,
  musicVolume = 0.22,
  sfx = [],
}) => {
  const { fps } = useVideoConfig();
  if (!hasAudio) return null;

  return (
    <>
      <Audio src={staticFile(`audio/${slug}.mp3`)} volume={1} />
      {musicFile && <Audio src={staticFile(musicFile)} volume={musicVolume} loop />}
      {sfx.map((cue, idx) => (
        <Sequence key={`${cue.file}-${idx}`} from={Math.max(0, Math.round(cue.t * fps))}>
          <Audio src={staticFile(cue.file)} volume={cue.volume ?? 0.62} />
        </Sequence>
      ))}
    </>
  );
};
