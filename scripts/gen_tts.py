#!/usr/bin/env python3
"""Generate edge-tts voiceover MP3 + exact WordBoundary words.json for a short."""

from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
from pathlib import Path

import edge_tts


def probe_duration(media_path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(media_path),
        ],
        text=True,
    ).strip()
    return float(out)


async def synthesize(short_id: str) -> None:
    root = Path(__file__).resolve().parent.parent
    short_dir = root / "src" / "shorts" / short_id
    narration_path = short_dir / "narration.json"
    if not narration_path.exists():
        raise FileNotFoundError(f"Missing {narration_path}")

    narration = json.loads(narration_path.read_text(encoding="utf-8"))
    voice = narration.get("voice", "en-US-AndrewNeural")
    rate = narration.get("rate", "+8%")
    text = " ".join(b["text"].strip() for b in narration.get("beats", []) if b.get("text"))

    audio_dir = root / "public" / "audio"
    audio_dir.mkdir(parents=True, exist_ok=True)
    mp3_path = audio_dir / f"{short_id}.mp3"

    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate, boundary="WordBoundary")
    words: list[dict[str, float | str]] = []

    with open(mp3_path, "wb") as fh:
        async for chunk in communicate.stream():
            ctype = chunk["type"]
            if ctype == "audio":
                fh.write(chunk["data"])
            elif ctype == "WordBoundary":
                raw_text = chunk["text"].strip()
                if not raw_text:
                    continue
                start = chunk["offset"] / 10_000_000.0
                dur = max(0.06, chunk["duration"] / 10_000_000.0)
                parts = raw_text.split()
                if len(parts) == 1:
                    words.append(
                        {
                            "word": parts[0],
                            "start": round(start, 3),
                            "end": round(start + dur, 3),
                        }
                    )
                else:
                    total_chars = max(1, sum(len(p) for p in parts))
                    cursor = start
                    for part in parts:
                        part_dur = dur * (len(part) / total_chars)
                        words.append(
                            {
                                "word": part,
                                "start": round(cursor, 3),
                                "end": round(cursor + max(0.05, part_dur), 3),
                            }
                        )
                        cursor += part_dur

    duration_sec = round(probe_duration(mp3_path), 3)
    words_payload = {
        "voice": voice,
        "durationSec": duration_sec,
        "words": words,
    }
    (short_dir / "words.json").write_text(json.dumps(words_payload, indent=2) + "\n", encoding="utf-8")
    print(f"Generated {mp3_path} ({duration_sec}s, {len(words)} words)")


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate voiceover + word timings for a short.")
    parser.add_argument("short_id", help="Folder name under src/shorts/")
    args = parser.parse_args()
    asyncio.run(synthesize(args.short_id))


if __name__ == "__main__":
    main()
