export interface WordTiming {
  word: string;
  start: number; // seconds
  end: number;   // seconds
}

export interface WordsFile {
  voice: string;
  durationSec: number;
  words: WordTiming[];
}

export interface NarrationBeat {
  id: string;
  text: string;
}

export interface NarrationFile {
  voice?: string;
  rate?: string;
  beats: NarrationBeat[];
}

export type Vec3 = [number, number, number];

export interface CaptionPhrase {
  start: number;
  end: number;
  text: string;
}

export type ShotCode =
  | "HOOK_MEDIUM"
  | "POV_HANDS"
  | "MACRO_INSERT"
  | "TWO_SHOT"
  | "HIGH_ANGLE"
  | "EXPRESSION_CU"
  | "ESTABLISHING_WIDE"
  | "WALK_TOWARD"
  | "CROWD_WIDE"
  | "PRESENTER"
  | "STUDIO_CONCEPT"
  | "SCALE_FLIGHT"
  | "FISHEYE_LOW";

export type TransitionType =
  | "cut"
  | "whip"
  | "fly_through"
  | "match_cut"
  | "rack_focus"
  | "flash";

export type WhipDirection = "left" | "right" | "up" | "down";

export interface SfxCue {
  t: number; // seconds from start
  file: string; // relative to public/, e.g. "sfx/whoosh.wav"
  volume?: number;
}
