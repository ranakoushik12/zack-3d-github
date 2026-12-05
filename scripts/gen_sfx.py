#!/usr/bin/env python3
"""Synthesize deterministic CC0-safe default SFX and soft music bed WAVs for Remotion shorts."""

from __future__ import annotations

import math
import struct
import wave
from pathlib import Path

SR = 44100


def write_wav(path: Path, samples: list[float]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        buf = bytearray()
        for s in samples:
            clamped = max(-0.98, min(0.98, s))
            buf.extend(struct.pack("<h", int(clamped * 32767)))
        wf.writeframes(bytes(buf))


def lcg(seed: int):
    x = seed & 0xFFFFFFFF
    while True:
        x = (1664525 * x + 1013904223) & 0xFFFFFFFF
        yield (x / 2147483648.0) - 1.0


def gen_whoosh(dur: float = 0.26) -> list[float]:
    n = int(SR * dur)
    rng = lcg(101)
    lp = 0.0
    out: list[float] = []
    for i in range(n):
        t = i / n
        env = math.sin(math.pi * t) ** 1.4
        cutoff = 0.08 + 0.35 * math.sin(math.pi * t)
        lp = lp + cutoff * (next(rng) - lp)
        out.append(lp * env * 0.72)
    return out


def gen_pop(dur: float = 0.11) -> list[float]:
    n = int(SR * dur)
    out: list[float] = []
    phase = 0.0
    for i in range(n):
        t = i / SR
        freq = 320.0 + 950.0 * (i / n)
        phase += 2.0 * math.pi * freq / SR
        env = math.exp(-t * 42.0)
        out.append(math.sin(phase) * env * 0.65)
    return out


def gen_tick(dur: float = 0.055) -> list[float]:
    n = int(SR * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 95.0)
        val = math.sin(2 * math.pi * 1650 * t) * 0.6 + math.sin(2 * math.pi * 2400 * t) * 0.3
        out.append(val * env * 0.5)
    return out


def gen_chime(dur: float = 0.45) -> list[float]:
    n = int(SR * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 7.5)
        val = (
            math.sin(2 * math.pi * 1046.5 * t) * 0.5
            + math.sin(2 * math.pi * 1318.5 * t) * 0.35
            + math.sin(2 * math.pi * 1568.0 * t) * 0.25
        )
        out.append(val * env * 0.55)
    return out


def gen_slap(dur: float = 0.14) -> list[float]:
    n = int(SR * dur)
    rng = lcg(202)
    out: list[float] = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 36.0)
        body = math.sin(2 * math.pi * 190 * t * math.exp(-t * 8)) * 0.6
        snap = next(rng) * math.exp(-t * 70.0) * 0.5
        out.append((body + snap) * env * 0.7)
    return out


def gen_thud(dur: float = 0.22) -> list[float]:
    n = int(SR * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 18.0)
        val = math.sin(2 * math.pi * (120 * math.exp(-t * 7) + 45) * t)
        out.append(val * env * 0.78)
    return out


def gen_portal(dur: float = 0.55) -> list[float]:
    n = int(SR * dur)
    out: list[float] = []
    for i in range(n):
        t = i / SR
        env = math.sin(math.pi * (i / n)) ** 0.8
        val = (
            math.sin(2 * math.pi * (180 + 260 * (i / n)) * t) * 0.45
            + math.sin(2 * math.pi * 360 * t) * 0.25
        )
        out.append(val * env * 0.62)
    return out


def gen_marimba_bed(dur: float = 16.0) -> list[float]:
    """Soft quirky pizzicato/marimba loop bed."""
    n = int(SR * dur)
    out = [0.0] * n
    # Warm C major / A minor quirky plucks at 120 BPM (0.25s grid)
    notes = [
        261.63, 329.63, 392.00, 329.63,
        293.66, 349.23, 440.00, 349.23,
        220.00, 261.63, 329.63, 261.63,
        246.94, 293.66, 392.00, 329.63,
    ]
    step_sec = 0.25
    total_steps = int(dur / step_sec)
    pluck_len = int(SR * 0.32)

    for s in range(total_steps):
        f = notes[s % len(notes)]
        start = int(s * step_sec * SR)
        amp = 0.22 if s % 4 == 0 else 0.14
        for j in range(pluck_len):
            idx = start + j
            if idx >= n:
                break
            t = j / SR
            env = math.exp(-t * 11.5) * min(1.0, j / (SR * 0.004))
            val = (math.sin(2 * math.pi * f * t) + 0.25 * math.sin(2 * math.pi * f * 2 * t)) * env
            out[idx] += val * amp
    return out


def main() -> None:
    root = Path(__file__).resolve().parent.parent
    sfx_dir = root / "public" / "sfx"
    music_dir = root / "public" / "music"

    generators = {
        sfx_dir / "whoosh.wav": gen_whoosh,
        sfx_dir / "pop.wav": gen_pop,
        sfx_dir / "tick.wav": gen_tick,
        sfx_dir / "chime.wav": gen_chime,
        sfx_dir / "slap.wav": gen_slap,
        sfx_dir / "thud.wav": gen_thud,
        sfx_dir / "portal.wav": gen_portal,
        music_dir / "bed.wav": gen_marimba_bed,
    }
    for path, fn in generators.items():
        if not path.exists():
            write_wav(path, fn())
            print(f"Generated {path.relative_to(root)}")


if __name__ == "__main__":
    main()
