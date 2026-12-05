# AGENTS.md — Zack 3D GitHub Workflow

When the user asks to create a new Zack D. Films-style 3D Short in this workspace:

1. **Research recent facts if needed:** If the topic involves current news or real-world statistics, run `search_web` first.
2. **Create `src/shorts/<slug>/`:**
   - `narration.json`: `{ "voice": "en-US-AndrewNeural", "rate": "+8%", "beats": [...] }` — 15–35s total, 0-second curiosity hook, step-by-step cause-and-effect beats, seamless loop ending.
   - `words.json`: Initial placeholder `durationSec` + `words` array (overwritten automatically by `scripts/gen_tts.py` with exact `edge-tts` `WordBoundary` timings during GitHub Actions render).
   - `Short.tsx`: Uses `<ThreeCanvas width={width} height={height}>`, `ZackStage`, `CameraRig`, `Stick3D`, custom procedural 3D props/cross-sections, `<Captions words={wordsData.words} />`, and `<Audio src={staticFile("audio/<slug>.mp3")} />` gated by `hasAudio`.
   - Keep animations 100% deterministic from `useCurrentFrame()` and `useVideoConfig()` (never `Math.random()` or `Date.now()`).
   - Change camera angle / 3D focal object every 1.5–3s and keep captions clear of focal 3D subjects.
3. **Register in `src/Root.tsx`:** Add `<Composition id="<slug>" ... defaultProps={{ hasAudio: false }} />`.
4. **Push / Trigger GitHub Actions:** Help the user commit & push to GitHub (only when they confirm) so `.github/workflows/render.yml` generates voiceover, runs `pnpm typecheck`, and renders `out/<slug>.mp4` at `1080x1920`.
