# FINNOCHI Photoreal 3D Shorts — Remotion + Three.js Cloud Pipeline

Create **FINNOCHI** photoreal 3D explainer Shorts (`1080x1920 @ 30fps`) from your phone using TypeScript, Three.js (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), and **GitHub Actions** for voiceover (`edge-tts`), word timings (`words.json`), SFX/music synthesis, typechecking, and MP4 rendering.

## Core Photoreal Modules (`src/core/`)
- `brand.ts` — **FINNOCHI** brand identity & palette (`#9B4923` terracotta, `#EFE6DD` cream, `#222222` charcoal).
- `textures.ts` — Procedural PBR surface maps (`plaster`, `wood`, `brick`, `asphalt`, `tile`, `fabric`, `denim`) and crisp `CanvasTexture` readable props.
- `PhotorealStage.tsx` — Commercial IBL (`RoomEnvironment` / local HDRI), `AgXToneMapping`, soft shadows, and textured set presets (`studio_brand`, `store_interior`, `street_exterior`, `party_room`, `space`).
- `PostFX.tsx` — `N8AO` ambient occlusion, per-shot `DepthOfField`, `Bloom`, `Vignette`, `Noise`, and `AGX` tone mapping.
- `CameraRig.tsx` — Continuous camera moves, `fovFrom`/`fovTo`, handheld drift, `whipIn`/`whipOut` whip-pans, and `TransitionOverlay`.
- `MetaphorKit.tsx` — `ReadableTag`, `ReadablePoster`, `CalendarFlip`, `LetterProp`, `ScreenProp`, `ThoughtBubble3D`, `HologramFigure`, `Counter3D`, `Arrow3D`, `PortalVFX`, `FloatingIcon3D`.
- `PhotorealPerson.tsx` & `ModelLoader.tsx` — Textured expressive procedural humans + deterministic CC0/CC-BY `.glb` model/animation loader.
- `Captions.tsx` — Clean white outlined single-line captions at 78% height (matching `photoreal-3d-explainer-shorts/PHOTOREAL_3D_SHORTS_PROMPT.md`).
- `AudioTrack.tsx` — Voiceover + soft background bed (`-12 dB`) + timed foley SFX (`scripts/gen_sfx.py`).

## How to Render on GitHub
1. Push changes to `main` (touching `src/shorts/<id>/` triggers an automatic render).
2. Or open **Actions** → **Render Zack 3D Short** → **Run workflow** with `short_id`.
3. Download the rendered `.mp4` artifact (`short-<id>`).
