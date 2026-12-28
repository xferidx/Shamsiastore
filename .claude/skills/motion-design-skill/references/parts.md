# Parts and options

Everything comes from `/engine/index.js`. `src/gallery.js` in every project uses each part once.

**Space.** 1 unit = 1 px at z = 0, y up, (0,0) = middle. Scenes sit at places in one world, 2500–6000 apart. **Time** is absolute seconds. A move given for time `t` *ends* at `t`.

## The film object
```js
export default film({ size: [1920,1080], duration: 38 /* or F => F.V.end + 1.6 */, words: 'plan/words.json', dot: 13, build(F) { … } })
```
| call | does |
|---|---|
| `F.scene([x,y], [from,to], G => {…; return t => {…}})` | a place, visible from–to. Parts are built into `G`; the returned function is for your own moves. `G.abs(x,y,z)` = world point |
| `F.cam(t, { at, yaw, pitch, roll, dist, ease })` | camera key. In time order |
| `F.travel(a, b, { at, … }, dotPoint)` | camera and dot go together from the last place to the next |
| `F.dot(t, point, { arc, ease })` | the dot arrives. `arc` = height of the jump, `E.inQ`/`E.inC` for a fall. A point is `[x,y,z]` in the world or a function |
| `F.walk(line, { arc })` | the dot hops over the words on their times, with small taps |
| `F.ride(a, b, fn, ease)` | the dot follows `fn(0..1)` (curve, border, progress bar) |
| `F.dotSize(t, r, d)` · `F.dotPower(t, p, d)` | radius (13) and brightness (1), 0 hides it |
| `F.tap(t)` · `F.hit(t, o)` · `F.slam(t, o)` | small, normal, big: ring + sparks + (slam) camera shake and light pulse, where the dot is, or `at:`. `R` ring size, `n` sparks, `v` their speed, `p` power, `shake`, `sound` |
| `F.world(t, { silk, dots, gain, sun, pal }, d)` | the background from t on, eased over d. Start: `{ dots: 1 }` |
| `F.wipe(t, look, { d, from })` | a circle opens from the dot and carries the new look over everything |
| `F.dive(t, look, { d })` | fall into the dot; ends in a cut at t. Then set new `F.cam` and `F.dot` keys from t on |
| `F.cut(t)` | hard cut: camera and dot start again. Hide it |
| `F.spot(a, b)` | lights out, then a moving spotlight until b |
| `F.fade(a, b)` · `F.flash(t, power)` · `F.mark(t, kind)` | fade to black · white-hot flash · a sound event |
| `F.V.say('words')` | `{ w, at, t, end }` of the next place these words are spoken |
| `await F.tex('assets/clips/a.jpg')` | a texture (make `build` async) |

Colours: `PAL.amber`, `blue`, `sun`; `makePal('name', '#hex')`. Eases: `E.lin inQ outQ ioQ inC outC ioC in5 out5 io5 inX outX outB`. Helpers: `tw(t, start, length, ease)` 0→1, `env(t, in, out)`, `spring(dt, speed, damping)`, `kick(dt, speed, damping)` = pushed and back, `rnd(seed)`, `clamp`, `lerp`, `track(t, keys)`.

## Words
`words(G, src, size, o)` with src = `F.V.say(…)`, `'a b c'`, or an array with `at: [times]`.
`mode` lit · pop · type · grow · echo. `x y z`, `align` center/left/right (**which edge x is**, in both languages), `max` width (shrinks to fit), `out` time, `exit` fade · fall · knock · squash, `keep` .5 = stays amber, `rise`, `color`, `wt`, `order`.
Returns `top(i)`, `mid(i)`, `start(i)`, `end(i)` (points for the dot; i = −1 is the last word), `tot` width, `units`.
`shatter(G, line, t, { from: [x,y] })` breaks it. Arabic letters are joined, so Arabic arrives by word and by a wipe from the right; only Latin can arrive by letter.

## Things
| part | options that matter | gives |
|---|---|---|
| `pills(G, [{ s, at, act }], { from, bar, out })` | act: hit sink circle spin light. `from` = the dot splits the bar | `.pills[i].at0/.top`, `.circle(i, a, b)` for `F.ride` |
| `pill(G, text, { x, y, size, at, on, out })` | | `.top`, `.at0` |
| `graph(G, { draw, ride: [a,b], ghosts, ticks, p0, p3 })` | falls right to left by default; swap `p0`/`p3` x for Latin | `.curve` for `F.ride`, `.start`, `.end` |
| `prompt(G, { label, y, at, out, w, h })` | `label` sets the direction: Arabic label → Arabic message | `.ask(src, clickTime)` moves the dot, types, presses; `.button` |
| `card(G, { title, button, at, wake, solidAt, out, hits, spot })` | asleep and grey until `wake`; `\n` in the title = two lines | `.mid` |
| `shapes(G, card, { at, out, cubes, beads })` | `at` = the card's `solidAt` | `.places` |
| `beam(G, { a, b })` · `wall(G, { at, out })` · `beads(G, {…})` | with `F.spot` · cube wall · floating pearls | |
| `tracks(G, { a, b, y, names })` | fly the camera up through y … y + 1200 between a and b | |
| `bin(G, items, { from, dump, slam, label, clear })` | items: textures or `{ map, w, h, cols, rows, name }`; `cols: 0` = still picture | `.mouth`, `.lid`, `.view` (camera) |
| `player(G, tex, { at, a, b, out, ratio })` | tex = picture sheet from `render.mjs atlas` | `.mid`, `.bar(t)`: `F.dot(t, () => …)` or `F.ride` |
| `screens(G, [{ title, button, thing }], { at, turns, out })` | `things.perfume headphones cup watch burger can` or your own function | `.mid` |
| `gift(G, { at, wrap, open, out, icon })` | `icon(g)` draws on 170×170 | `.mid`, `.top` |
| `clock(G, { steps: [[t, 0..60]], out, r })` | | |
| `lockup(G, a, b, { at, tag, hop, size })` | moves the dot and slams by itself; put the dot above it first | `.dot` |

## Building your own
```js
F.scene(P, [a, b], G => {
  const p = panel(520, 300, 30), t1 = text('سعر', 90, { order: 12 }), c = box(150, 150, 150, solid('accent')); G.add(p, t1, c);
  return t => { const k = kick(t - hit, 3, .28);                     // it was hit at `hit`
    p.set({ x: 0, y: -k * 20, a: tw(t, a, .2), e: .7 + Math.exp(-(t - hit) * 3), rx: k * .2 });
    t1.set({ x: 0, y: 40, z: 12, a: 1, heat: t > hit ? Math.exp(-(t - hit) * 5) : 0 }); c.rotation.y = t; };
});
```
`text` and `pic` (your own white drawing) take `set({ x y z s a rx ry rz bl heat rev dim lk tk })`; `panel` takes `set({ x y z s a rx ry rz e g tint gray dk sh heat cm run tk })`. Solids: `solid('accent' | 'metal' | 'dark' | 'white')` follow the palette, `gloss('#hex')` does not. `lathe(points)` for bottles and cups, `box`, `mesh`, `group`.
Draw order is `order` for flat things (behind → front: 5 panels, 12 details, 20 text, 30 titles); solids sort by depth.
