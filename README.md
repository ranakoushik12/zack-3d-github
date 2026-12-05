# Zack 3D GitHub — Remotion + Three.js Cloud Video Pipeline

Create **Zack D. Films-style 3D explainer Shorts** (`1080x1920 @ 30fps`) on your phone by writing lightweight TypeScript/Three.js scenes + `narration.json`, pushing to GitHub, and letting **GitHub Actions** generate the voiceover (`edge-tts`), word timings (`words.json`), and render the `.mp4` in the cloud.

## Included Starter Short
- `src/shorts/ear-pop/` — *"Why Your Ears Pop on an Airplane"* (5-shot 3D sequence with cabin seat, X-ray head zoom, bulging eardrum cross-section, Eustachian tube release, and loop ending).

## How to Render on GitHub (From Mobile)
1. Create a new GitHub repository (public = unlimited free minutes; private = 2,000 free min/month).
2. Push this folder to `main`:
   ```bash
   git init -b main
   git add .
   git commit -m "Initial Zack 3D GitHub pipeline"
   git remote add origin https://github.com/<YOUR_USER>/<YOUR_REPO>.git
   git push -u origin main
   ```
3. On GitHub (web or GitHub mobile app) → **Actions** → **Render Zack 3D Short** → **Run workflow** (`short_id`: `ear-pop`).
4. When finished (~2–5 minutes), download the `short-ear-pop` `.mp4` artifact!

*(Pushing changes inside `src/shorts/<id>/` to `main` also triggers an automatic render.)*
