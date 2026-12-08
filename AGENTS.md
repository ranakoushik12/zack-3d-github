# AGENTS.md — FINNOCHI Photoreal 3D Shorts Workflow

When the user asks to create a new 3D Short in this workspace, follow `photoreal-3d-explainer-shorts/PHOTOREAL_3D_SHORTS_PROMPT.md` and the brand & engine conventions below:

## Brand Identity (`src/core/brand.ts`)
- **Channel / Brand Name:** `FINNOCHI` (never include "EBOOKS", and never use "Zack D. Films" or reference creator branding).
- **Signature Palette:**
  - Primary Terracotta: `#9B4923` (studio/room wall tone `#A85832`, dark trim `#753315`)
  - Cream: `#EFE6DD`
  - Charcoal: `#222222`
  - Peach / Coral accents: `#FFCDB9`, `#E0533C`
- **Recurring Cast (`FINNOCHI_CAST` in `src/core/brand.ts`):** Always reuse the same recurring characters via `<PhotorealPerson castId="..." />` (or matching rigged `.glb` equivalents) across every video for character consistency:
  - `finn` (Lead — Charcoal `#222222` FINNOCHI tee, brown hair, blue jeans)
  - `leo` (Presenter — Cream `#EFE6DD` FINNOCHI tee, dark blue jeans)
  - `max` (Friend 1 — Lime `#5ED13A` FINNOCHI tee, dark hair)
  - `sam` (Friend 2 — Sky Blue `#4DA6E8` FINNOCHI tee, auburn hair)

## Workflow
1. **Ideas & Facts:** If the user wants topic ideas, propose 3 modes × 5 ideas (Everyday Scenario, Paradox/Trick, Scale Journey) per `§1`. Verify real-world numbers via `search_web` before writing scripts (`§1 Stage 2`).
2. **Script Structure (`src/shorts/<slug>/narration.json`):**
   - `{ "voice": "en-US-AndrewNeural", "rate": "+4%", "beats": [...] }`
   - Target **78–95 words** (~30–35 s at 2.6–2.75 words/s).
   - Second-person voice (`"You're"`, `"Imagine you're"`, `"If you took"`) from the first word.
   - Follow `HOOK` (0–10%, with a `"but..."` twist inside ~3 s) → `FIRST_PAYOFF` → `TURN` → `ESCALATE` → `REVERSAL` (+ optional ≤ 4.4 s silent visual `EPILOGUE` gag). No intro or outro CTA.
   - Create `src/shorts/<slug>/words.json` placeholder (overwritten by `scripts/gen_tts.py` in CI).
3. **Photoreal 3D Scene (`src/shorts/<slug>/Short.tsx`):**
   - Wrap `<ThreeCanvas width={width} height={height} shadows gl={{ preserveDrawingBuffer: true }}>`.
   - Always pass `layout="none"` to every `<Sequence>` placed inside `<ThreeCanvas>` (prevents R3F `Div is not part of the THREE namespace` errors).
   - Use `PhotorealStage` (PBR textures + procedural IBL / HDRI + `AgXToneMapping`), `PostFX` (`N8AO`, `DepthOfField`, `Bloom`, `Vignette`, `Noise`, `ToneMapping`), `CameraRig` (with continuous motion, `whipIn`/`whipOut` whip-pans, and `TransitionOverlay`), `PhotorealPerson` or `GLTFModel` (grounded at `y = 0`), and `MetaphorKit` (`ReadableTag`, `ReadablePoster`, `CalendarFlip`, `LetterProp`, `ScreenProp`, `ThoughtBubble3D`, `HologramFigure`, `Counter3D`, `Arrow3D`, `PortalVFX`).
   - **Story mode:** cut every ~1.2 s (~22–28 shots), every action verb shown literally, ≥ 4 whip-pan transitions (`TransitionOverlay`). **Scale-journey mode:** 3–8 s continuous `SCALE_FLIGHT` spline moves.
   - Keep animations 100% deterministic from `useCurrentFrame()` and `useVideoConfig()`.
   - Use `<Captions words={wordsData.words} />` (defaults to `variant="plain"`: white bold outlined text at 78% height, 1–4 words per line, no box, no highlight).
   - Use `<AudioTrack slug="<slug>" hasAudio={hasAudio} musicFile="music/bed.wav" sfx={[...]} />`.
4. **Assets & Credits:** Any downloaded CC0/CC-BY `.glb`, PBR texture, HDRI, or audio in `public/` must be logged in `CREDITS.md`.
5. **Register in `src/Root.tsx`:** Add `<Composition id="<slug>" ... defaultProps={{ hasAudio: false }} />`.
6. **Verify & Render:** Push to `main` or run `.github/workflows/render.yml` via GitHub Actions after user confirmation.
