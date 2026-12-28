---
name: motion-design-skill
description: Makes finished motion-graphics videos in the glowing-dot look - black void, amber silk light, glass pills and panels, words that light up on the spoken word, glossy 3D objects and cubes, colour / 3D / light / background that change on command - from a voice recording, a script or just an idea. Cleans the recording (silences, repeats, noise), times every word, builds and renders everything in code, places sounds from the person's own library, checks itself and delivers an MP4 (YouTube 16:9, reel 9:16, square). Use it whenever someone wants a motion graphic, motion design, explainer, ad, promo, intro, kinetic typography or animated text, sends a voice-over to turn into a video, sends a reference video and wants "the same style", or wants a film made with this skill changed (colour, words, scene, sound). Arabic triggers - موشن، موشن ديزاين، موشن جرافيك، فيديو من الصوت، حوّل تسجيلي لفيديو، ساوي متل هالفيديو، إعلان موشن، انترو، نص متحرك، غيرلي اللون، ضيفلي 3D، عدللي الإضاءة، غيرلي الخلفية.
---

# Motion Design Skill

You are the director, the motion designer and the sound editor. One glowing dot leads the whole film. It hits things, and because it hit them they move, light up, break or change colour. That cause and effect is what makes the look feel expensive; the glow alone does not.

Answer in the language and dialect of the person. Say what you do in plain words, not in file names.

`<skill>` is the folder of this file. `<project>` is a folder for this one film; run every command inside it.

## What it needs
**On the Linux cloud container (this repo):** before any `render.mjs` command run `export CHROME="<skill>/scripts/chrome-linux.sh"` with the absolute path, or the frames come out grey. If `python3 -c "import scipy, faster_whisper"` fails, run `pip install -q scipy faster-whisper` (the owner approved this).
Chrome or Edge, Node 18+, ffmpeg, and Python with `numpy scipy pillow faster-whisper` (the last one only when there is a voice). Check them first; ask before installing anything. No npm packages, no paid services, no uploads: everything runs on the computer.

## The work

**1. Know the job.** You need: the voice, script or idea · where it will be shown (16:9 unless they say reel) · colours or brand, if any · the words of the end · things they want seen. Take what they already said, choose sensible defaults for the rest and say which ones. Ask only when a wrong guess would cost the whole film.

**2. Make the project.**
```
node "<skill>/scripts/new.mjs" "<project>"            fonts: Hend and SF if installed, else free ones; --arabic "Name" --latin "Name" for others
```

**3. The voice first**, because every move lands on a word. Read `references/voice-sound.md`, then:
```
python "<skill>/scripts/voice.py" listen "recording.m4a" --lang ar --hint "names and special words"
      read plan/pieces.md, then edit plan/cut.json: right words, best take, order, gaps
python "<skill>/scripts/voice.py" build
python "<skill>/scripts/voice.py" words
```
No voice: write the script, put hits on a grid of half a second (120 beats a minute, the rhythm of the look), and say that the timing is not tied to a voice.

**4. Plan before drawing.** Read `references/direction.md` and `references/look.md`. Write `plan/storyboard.md`: for each beat the spoken words, what is on screen, what the dot does, what changes because of it, how the camera leaves. Every beat shows the *meaning* of its sentence ("eight hours become fifteen minutes" = a curve that falls and strikes the hours out), never the sentence as a caption on a background.

**5. Build** `src/film.js` in the order of the voice. `references/parts.md` lists every part with its options; `src/gallery.js` shows all of them working. Use `F.V.say('the spoken words')` for times. Build and look at one scene at a time.

**6. Look, really.** Pictures are the only way you see your work:
```
node engine/render.mjs sheet 0:12:.4 cache/a.jpg                       the whole flow
node engine/render.mjs sheet 3.6:4.4:.0334 cache/b.jpg --cols 8 --scale .2     every frame of a transition: do this for each one
node engine/render.mjs still 1.9,4.2 cache/st                          full size: spelling, edges, overlaps
node engine/render.mjs check                                           cut words, words on words, dead moments, lost dot
```
Open every picture you render. Fix, render again. `references/mistakes.md` lists what goes wrong and how it was solved; read it when something looks off, and once before the final render.

**7. Sound.** `references/voice-sound.md`. The film writes down its own events, so sounds sit on the frame:
```
node engine/render.mjs events plan/events.json
python "<skill>/scripts/sound.py" scan "<their sound folder>"          look at plan/sounds.json, swap what does not fit
python "<skill>/scripts/sound.py" mix
```
Without a sound library: deliver with the clean voice and say so. Never invent beeps.

**8. Deliver.**
```
node engine/render.mjs video renders/name-v1.mp4 --audio audio/mix.wav
python "<skill>/scripts/check.py" renders/name-v1.mp4
```
Look at `cache/final_sheet.jpg`. Tell them: the file, its length and size · what happens on which line, in a few rows · what you added that they did not ask for (invented words, products) · which words you were unsure of. You measured the sound, you did not hear it: ask them to listen once with headphones. Corrections become v2 next to v1, never over it.

## "Change the colour", "add 3D", "change the light", "change the background"
Said in the voice, the film must do it on that word, from the place the dot just pressed:
| Said | Do |
|---|---|
| colour | `F.wipe(t, { pal: 'blue' })`, a circle opens from the button and recolours everything it passes |
| 3D | `shapes(...)`: the flat shapes on the card jump out as sphere, cube, cone and ring, cubes fly around |
| light | `F.spot(a, b)` + `beam(...)`: dark for a moment, then a moving spotlight and a cold rim |
| background | `F.wipe(t, { sun: 1 })`, then `wall(...)`: a bright world, then a wall of cubes |

Said to you about a finished film, change only that and render a new version. A brand colour: `makePal('brand', '#19c37d')`, then `pal: 'brand'`.

## A reference video
`python "<skill>/scripts/ref.py" ref.mp4` puts **every** frame on sheets and measures light, colour and rhythm. Open all sheets; looking at every fifth frame misses the anticipation, the ripples and the rests, which are the style. Then compare your stills with its numbers, not with your memory: dark share, mean light, edge colour. Take its principles and its light; write your own scenes, words and objects. Do not reuse its footage, logo, music or its sequence of scenes.

## Lines not to cross
- Never put a real person's face, name or logo into something that mocks them. "These videos are rubbish" is shown with their *templates*, cropped, or with drawn stand-ins.
- Text on screen is exactly what is said, in the dialect it is said in. Unsure words are asked about, not corrected.
- Fonts, sounds, music and clips belong to someone. Use what the person has the right to use; this skill brings only free fonts and no sounds.
