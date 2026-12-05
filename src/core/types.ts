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
