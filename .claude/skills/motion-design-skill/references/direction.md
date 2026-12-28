# From words to a film

## 1. Read the script like a director
Write at the top of `plan/storyboard.md`:
- What does the viewer believe before, and after? The sentence where it turns is the biggest moment. Spend the strongest effect there.
- What is the one thing the dot stands for? (attention, the idea, the skill, the product, time)
- Which two or three things must be *seen* working, not told? Show the tool doing it.

## 2. Cut it into beats
One beat = one idea, usually 1.5–5 s, often several short sentences. For each beat:

| time | words | picture = the meaning | the dot's action → what it causes | leaves by | world |
|---|---|---|---|---|---|

Ask of each picture: would a stranger with the sound off know what is being said? If the answer is "it shows the words", look for the thing behind the words:

| the sentence is about | show |
|---|---|
| time, effort, price falling | a curve that drops, old values struck out on the way (`graph`) |
| a list, options, hours | pills in a row, the camera slides, each one acts (`pills`) |
| everyone does the same, old way | copies pile up around the title, then are thrown away (`bin`) |
| a result, a finished video | a player that wakes up and plays the thing itself (`player`) |
| free, a gift, an offer | a black cube that turns into a present (`gift`), a word that breaks (`shatter`) |
| many products, ads, cases | a ring of glass screens (`screens`) |
| "tell it and it does it" | message box, the dot types, presses, the design changes (`prompt` + `card`) |
| work behind the scenes | the camera falls through timeline tracks (`tracks`) |
| time running | sixty ticks that fill (`clock`) |
| comment a word, follow, name | two pills, then the lockup (`pill`, `lockup`) |

Not on the list? Build it from `panel`, `pic`, `mesh`, `solid` in the same way: a function of time, hit by the dot. New ideas for the subject beat ready parts; use at most half of the list in one film and never the same one twice.

## 3. Choose the type for the voice
Said calmly → `lit` (all there, dim, lights up). A statement → `pop`. A command, a message → `type`. A name, a discovery → `grow`. Fast, funny, angry → `echo`. Change the way words arrive from beat to beat; keep size, place and font calm. Main words 120–230 px on 1080p, secondary 60–75. At most five words at once. On 9:16 stack lines: 100–150 px, inside the middle 80 % of the height.

## 4. Move the camera with purpose
- Hold: tiny drift, 2–4 s, `yaw` from .05 to −.05, `dist` 1 → .95, `ease: E.lin`.
- Hit: push in over .1 s before, drift out after, `dist` ± .1.
- Travel: `F.travel(a, b, { at }, dotTarget)`, .4–.8 s. Vertical for "deeper / down to the detail", sideways for "next", `F.dive` for "inside / the real thing".
- Tilt (`yaw` .3–.5, `pitch` .1) only while something moves along a line, then come back flat to read.

## 5. Order of work
Hook in the first 1.5 s: something is hit before 0.6 s. → words timing → dot path → camera → transitions → light → details. If a scene is weak, the idea is weak: change the picture, do not add glow.

Before you call it finished, name the three weakest seconds and fix them. Then once more.
