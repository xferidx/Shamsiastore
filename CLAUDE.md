# Shamsia Store — notes for updates

## Every update that goes live
- Add a new entry at the TOP of `CONFIG.whatsNew` in `config.js` (Arabic + English):
  `ver` = next web version (1.01, 1.02, …), `apk` = newest Android app version name, `date`, a title and a short list of what changed.
  The header shows `whatsNew[0].ver`; the home page button and the «ما الجديد» page read this list.
- Bump the cache number in `index.html`: `config.js?v=NNN` (it appears twice: the preload link in the head and the script tag; change both).
- `sw.js` caches pages network-first and `config.js?v=NNN` cache-first, so the number bump is what delivers a new config. If you change `sw.js` itself, raise its `V`.
- If the Android app changed: raise `versionCode` and `versionName` in `android/app/build.gradle`, set `apk` in the new entry,
  and tell users in the entry to update the app.
