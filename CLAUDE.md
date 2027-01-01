# Shamsia Store — notes for updates

## Every update that goes live
- Add a new entry at the TOP of `CONFIG.whatsNew` in `config.js` (Arabic + English):
  `ver` = next web version (1.01, 1.02, …), `apk` = newest Android app version name, `date`, a title and a short list of what changed.
  The header shows `whatsNew[0].ver`; the home page button and the «ما الجديد» page read this list.
- Version numbers (the user's rule):
  - A sub-version like 1.051, 1.052 (on top of 1.05) is NOT a new entry: change `ver` of the current top entry, append its changes to that entry's items (inside), and add them to its title (outside, the home-page banner) without removing what is already there.
  - A new minor version like 1.06 = a NEW entry at the top with its own title and items (a new banner outside and inside).
- Bump the cache number in `index.html`: `config.js?v=NNN` (it appears twice: the preload link in the head and the script tag; change both).
- `sw.js` caches pages network-first and `config.js?v=NNN` cache-first, so the number bump is what delivers a new config. If you change `sw.js` itself, raise its `V`.
- If the Android app changed: raise `versionCode` and `versionName` in `android/app/build.gradle`, set `apk` in the new entry,
  and tell users in the entry to update the app.

## Motion videos
- The motion-design skill lives in `.claude/skills/motion-design-skill` (made by the owner's other session; free fonts + three.js, licences in its NOTICE.md).
- On this cloud container set `CHROME` to its `scripts/chrome-linux.sh` (absolute path) before rendering, and install `scipy faster-whisper` with pip if missing.

## Videos and sounds live in xferidx/reels-studio
- Reels (MP4 + source), the CC0 sound pack (`sounds/`) and the Openverse tool (`tools/openverse.py`) are in the separate private repo **xferidx/reels-studio**, not here. Put new reels there too (`shamsia/<name>/`); keep this repo for the website.
- Only `posts/bourse/` stays here: the weekly scheduled task writes the price boards there and Metricool posts them from their GitHub Pages URLs.
