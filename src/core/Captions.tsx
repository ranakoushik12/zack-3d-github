import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { WordTiming } from "./types";

interface CaptionsProps {
  words: WordTiming[];
  chunkSize?: number;
}

export const Captions: React.FC<CaptionsProps> = ({ words, chunkSize = 4 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  if (!words.length) return null;

  // Group words into short punchy 3-4 word bursts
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
