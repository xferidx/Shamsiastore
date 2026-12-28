# What went wrong before, and the fix

**Picture**
- *Everything looks orange and foggy.* The silk gain is too high or the borders are orange. Compare with the table in `look.md`; `gain` .7–1, pulses under .6.
- *Blue to amber turns pink.* A slow fade between two hues passes through a third. Use `F.wipe`, or change `pal` in .04 s while the frame is dark.
- *A cut flickers.* Motion blur mixed frames from both sides. The engine stops that at `F.cut`; do not fake a cut by moving the camera 5000 px in one frame.
- *Black or white squares, white diagonal lines.* A NaN in your own shader: `pow` of a negative number, a division by zero, `smoothstep` with swapped edges. Clamp first.
- *A new uniform changes nothing or everything.* `new THREE.Vector4()` starts as (0,0,0,**1**). Write all four numbers.
- *Words cannot be read.* Something bright or moving is behind them. Move the thing, not the word; keep cubes and beads out of the text zone (`clear`, `places`).
- *Text is mirrored* on cards that turn past 90°. Fade it out before the edge.
- *A tail becomes a zigzag.* The dot turns faster than its path is sampled: use `F.ride` for circles, not a few `F.dot` keys.
- *It looks like slides.* Words arrive, wait, leave. Give the dot something to hit and let one thing become the next.
- *Nothing seems to happen in the first second.* Start with the dot already moving and the first word under .6 s.

**Timing**
- *Graphics come before the word.* Speech models start a word inside the pause before it. `words` corrects this; if you typed times by hand, compare with a sheet.
- *A hit feels weak.* It needs a hang before it, a fast fall (`E.inC`), a shake or a push, and a rest after it. Making the ring bigger does not help.
- *The camera arrives late.* The key time is the arrival. Whips should end on the word or two frames before it.

**Arabic**
- Letters join: never animate Arabic letter by letter, never space it out. Reveal it from the right.
- Mixed lines («ضيفلي 3D») run right to left as whole words; the engine does that when any word is Arabic. Two Latin words inside an Arabic line belong in one word: `'Motion Design'`.
- Tall marks (أ إ ّ) need air above the line; check a full-size still.
- Put the reading start on the right for everything around it too: labels, lines, progress of the curve.

**Voice and sound**
- *The model writes "المترجم للقناة" or "Thanks for watching".* It heard a breath and invented a sentence. `listen` marks these.
- *A syllable disappears under an effect.* Read the last line of `mix`, lower or move that sound; `check.py` writes down the finished mix, a lost word shows up there.
- *Effects feel cheap.* Too many. One leading sound per moment; let ticks go when a slam is near.

**Work**
- Looking at one still is not looking at a transition. Render every frame of it.
- Do not judge by numbers alone and do not claim what was not checked. Say "measured", "looked at" or "not checked".
- Chrome closes or memory runs out: `--workers 1`. No graphics card: it still works, slowly; use `--scale .5` while building.
- Keep finished versions. v2 stands next to v1.
