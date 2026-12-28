# Voice and sound

## Cleaning the recording
`voice.py listen` cleans the noise, splits the recording at pauses, writes each piece down twice (in context and alone) and marks what was said again later. `plan/cut.json` is a draft. You are the editor:
- **Texts**: write what is really said, in the speaker's dialect and spelling, as it should stand on screen. Two readings that disagree: the truth is usually a mix; use the meaning of the script.
- **Takes**: said twice → keep one. Prefer the complete one that the model read more surely; a line can come from another take than its neighbour. Never drop something that was said only once without telling them.
- **Pieces**: a piece with a hole or a cough: copy its line, give each copy its own in/out (seconds of the raw file) and text. The order in the file is the order in the film.
- **Gaps** (silence after a piece): inside a sentence 0–.06, between sentences .10–.20, before the turn or while something big lands .25–.40. A pause over .4 s needs a reason you can name.
- Lines marked CHECK longer than half a second may hide a word. Look at them before throwing them away.

`build` trims, levels and joins; it prints the pauses that remain. `words` gives every word its start. On a test recording the starts were within about 20 ms of times set by hand for half of the words and within about 0.1 s for nine of ten. The words it lists at the end are estimates: check those against a sheet if something big lands on them, and correct `t` in `plan/words.json` by hand if needed.

On screen, an event starts **on** the word or up to two frames after it, never before: a picture that comes first gives the line away.
```js
const a = F.V.say('كلنا عم نشوف');        // { w: [...], at: [...], end }; searches forward, so call it in the order of the voice
const big = words(G, { w: ['Motion', 'Design'], at: a.at.slice(1) }, 180, { mode: 'grow' });   // other spelling on screen, same times
```

## Sounds
`events` lists what the film does: tick, hit, slam, click, type, whoosh, wipe, riser, pop, spot, shatter, metal, cards, crumple, ribbon, shine, rise. `scan` searches the person's folders by name, measures length and attack, and proposes files in `plan/sounds.json`. Names lie: if a file looks wrong for its kind, take another one from the folder. Two or three real sounds per kind, used in turn, sound better than one repeated.
- Loudness of the kinds is set so that slams lead (−10 dB), clicks are present (−13), whooshes carry (−17), ticks and typing are texture (−22 and lower).
- Words win. `mix` lowers any effect that comes closer than 7 dB to a syllable and prints places that are still covered. Move or drop those sounds.
- Extra sounds (a clock, a coin) go into `plan/cues.json` by hand. Missing kind: leave it silent.
- `F.mark(t, 'click')` adds a sound for something the film does without a hit. `sound: 'pop'` in `F.hit` changes its kind.
- Music only if they ask or bring it: `--music song.mp3`, it ducks under the voice.
- Result: −14 LUFS, true peak under −1 dB, plus `audio/voice_only.wav` for people who add their own music.
