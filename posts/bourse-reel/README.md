# ريل بورصة الطاقة الشمسية — 28 Dec 2026
- `shamsia-bourse-story-1080x1920.mp4`: Instagram story / reel (9:16)
- `shamsia-bourse-post-1080x1350.mp4`: Instagram feed post (4:5)

Made with `.claude/skills/motion-design-skill`. To make a new version:
1. `node .claude/skills/motion-design-skill/scripts/new.mjs <project>` (outside the repo), then copy `src/`, `assets/`, `synth.py` and `plan/storyboard.md` into it.
2. `export CHROME=<abs path>/.claude/skills/motion-design-skill/scripts/chrome-linux.sh`; `pip install scipy` if missing.
3. In the project: `python3 synth.py` (original music + effects into `sfx/` and `audio/music.wav`),
   `node engine/render.mjs events plan/events.json`, `python3 <skill>/scripts/sound.py scan sfx`,
   `python3 <skill>/scripts/sound.py mix --music audio/music.wav --music-db -16 --length 16.5`.
4. `node engine/render.mjs video renders/story.mp4 --audio audio/mix.wav` and the same with `--film src/film45.js` for 4:5
   (it renders 1080×1360; crop to 1350 with `ffmpeg -vf crop=1080:1350`).
`assets/board.jpg` is the 16 kWh battery board of 27 Dec 2026; swap it for a newer board to update the video.
