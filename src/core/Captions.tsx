import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { CaptionPhrase, WordTiming } from "./types";

interface CaptionsProps {
  words?: WordTiming[];
  phrases?: CaptionPhrase[];
  chunkSize?: number;
  variant?: "plain" | "karaoke";
}

function normalizeWords(rawWords: WordTiming[]): WordTiming[] {
  const flat: WordTiming[] = [];
  for (const w of rawWords) {
    const parts = w.word.trim().split(/\s+/).filter(Boolean);
    if (parts.length <= 1) {
      if (parts[0]) flat.push({ word: parts[0], start: w.start, end: w.end });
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

function buildPhrases(rawWords: WordTiming[], maxWords = 3, maxChars = 19): CaptionPhrase[] {
  const words = normalizeWords(rawWords);
  if (!words.length) return [];
  const out: CaptionPhrase[] = [];
  let buf: WordTiming[] = [];

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const candLen = buf.map((x) => x.word).concat(w.word).join(" ").length;
    if (buf.length > 0 && candLen > maxChars) {
      out.push({
        start: buf[0].start,
        end: w.start,
        text: buf.map((item) => item.word).join(" "),
      });
      buf = [];
    }

    buf.push(w);
    const endsPunct = /[.,!?;:]$/.test(w.word);
    const nextW = words[i + 1];
    const longGap = nextW ? nextW.start - w.end > 0.32 : false;

    if (buf.length >= maxWords || endsPunct || longGap || i === words.length - 1) {
      out.push({
        start: buf[0].start,
        end: nextW ? nextW.start : buf[buf.length - 1].end + 0.5,
        text: buf.map((item) => item.word).join(" "),
      });
      buf = [];
    }
  }
  return out;
}

export const Captions: React.FC<CaptionsProps> = ({
  words = [],
  phrases,
  chunkSize = 4,
  variant = "plain",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const autoPhrases = useMemo(
    () => (phrases && phrases.length ? phrases : buildPhrases(words, 3)),
    [phrases, words]
  );

  if (variant === "plain") {
    if (!autoPhrases.length) return null;

    let active: CaptionPhrase | null = null;
    for (const p of autoPhrases) {
      if (t >= p.start && t < p.end) {
        active = p;
        break;
      }
    }
    if (!active && t >= autoPhrases[autoPhrases.length - 1].start) {
      const last = autoPhrases[autoPhrases.length - 1];
      if (t <= last.end + 0.35) active = last;
    }
    if (!active) return null;

    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            top: "78%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            maxWidth: "92%",
            textAlign: "center",
            whiteSpace: "nowrap",
            fontFamily: "Tahoma, Verdana, 'DejaVu Sans', sans-serif",
            fontWeight: 700,
            fontSize: 64,
            lineHeight: 1.1,
            color: "#FFFFFF",
            WebkitTextStroke: "10px #000000",
            paintOrder: "stroke fill",
            textShadow: "2px 3px 6px rgba(0, 0, 0, 0.75)",
          }}
        >
          {active.text}
        </div>
      </AbsoluteFill>
    );
  }

  if (!words.length) return null;

  const chunks: WordTiming[][] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize));
  }

  let activeChunk = chunks[chunks.length - 1];
  for (const ch of chunks) {
    const start = ch[0].start;
    const end = ch[ch.length - 1].end;
    if (t <= end + 0.18) {
      activeChunk = ch;
      break;
    }
    if (t >= start) activeChunk = ch;
  }

  return (
    <AbsoluteFill
      style={{
        justifyContent: "flex-end",
        alignItems: "center",
        paddingBottom: 260,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "14px",
          maxWidth: "88%",
          padding: "14px 24px",
          borderRadius: 18,
          backgroundColor: "rgba(7, 11, 22, 0.72)",
          boxShadow: "0 10px 30px rgba(0, 0, 0, 0.55)",
        }}
      >
        {activeChunk.map((w, idx) => {
          const isActive = t >= w.start - 0.03 && t <= w.end + 0.08;
          return (
            <span
              key={`${w.start}-${idx}`}
              style={{
                fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif",
                fontWeight: 900,
                fontSize: 60,
                lineHeight: 1.15,
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                color: isActive ? "#FACC15" : "#F8FAFC",
                transform: isActive ? "scale(1.1)" : "scale(1)",
                textShadow: "0 4px 12px rgba(0,0,0,0.95)",
              }}
            >
              {w.word}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
