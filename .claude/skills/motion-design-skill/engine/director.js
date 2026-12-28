// The director: scenes, one camera, one dot, hits, the state of the world. A film calls these in the order of the voice.
import { THREE, Picture, W, H, D, V3, U, bg, bgU, PAL, setPal, solidColors, SOLIDS, format, studio, dust, Dot, Rings, sparks, MOVERS, TEXTS, clamp, lerp, E, tw, kick, track, mesh } from './core.js';

/** words with times (plan/words.json). say() finds the next place where these words are spoken */
export class Voice {
  constructor(list) { this.list = list; this.i = 0; this.end = list.at(-1)?.end ?? 0; }
  static key = s => s.toLowerCase().normalize('NFKD').replace(/[\u064B-\u0652\u0640\p{P}\p{M}]/gu, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
  /** 'متل هيك فيديو' → { w: [words], at: [start times], end } ; searches forward from the last find */
  say(phrase, { from = this.i } = {}) {
    const p = phrase.trim().split(/\s+/), k = p.map(Voice.key), L = this.list; for (let s = from; s <= L.length - k.length; s++) if (k.every((x, j) => Voice.key(L[s + j].w) === x)) { this.i = s + k.length; const q = L.slice(s, s + k.length); return { w: p, at: q.map(x => x.t), t: q[0].t, end: q.at(-1).end, i: s }; }
    throw Error(`"${phrase}" is not in plan/words.json after word ${from} (${L.slice(from, from + 6).map(x => x.w).join(' ')} …)`);
  }
}

export function film(spec) {
  format(...(spec.size ?? [1920, 1080])); const F = {}, segs = [{ t: 0, cam: [], dot: [] }], scenes = [], hits = [], worldEv = [], marks = [], sizes = [], power = [], exposure = [], flashes = [], blurs = [], pals = new Set(['amber']); let seg = segs[0], pic, dot, rings, key, rim, lamp, motes; const envs = {};
  const point = p => typeof p === 'function' ? p() : p, order = [];

  /** a place in the world. build(G) makes the parts, returns nothing or t => extra moves. Visible from a to b */
  F.scene = (at, [a, b], build) => { const G = new THREE.Group(); G.position.set(at[0], at[1], at[2] ?? 0); G.org = [at[0], at[1], at[2] ?? 0]; G.parts = []; G.F = F; G.visible = false; G.abs = (x, y, z = 0) => [G.org[0] + x, G.org[1] + y, G.org[2] + z]; pic.scene.add(G); const more = build(G); if (more) G.parts.push(more); scenes.push({ G, a, b }); return G; };
  /** hide a hard cut inside black, a flash or a whip: camera and dot start again here */
  F.cut = t => { segs.push(seg = { t, cam: [], dot: [] }); };
  /** camera key: { at: [x,y,z], yaw, pitch, roll, dist, ease }. dist 1 = normal, .8 = closer. The move ENDS at t */
  F.cam = (t, o) => { seg.cam.push([t, o]); };
  /** the dot arrives at p at time t. arc = height of the jump, ease = speed curve. A function p is asked every frame */
  F.dot = (t, p, { arc = 0, ease = E.ioC } = {}) => { seg.dot.push([t, p, arc, ease]); };
  /** camera and dot leave together at a and arrive together at b: o = camera key, p = where the dot lands. The usual way from one place to the next */
  F.travel = (a, b, o, p, ease = E.io5) => { const c = seg.cam.at(-1), d = seg.dot.at(-1); if (c && c[0] < a) F.cam(a, { ...c[1], ease: E.lin }); if (d && d[0] < a) F.dot(a, d[1]); F.cam(b, { ease, ...o }); F.dot(b, p, { ease }); };
  /** the dot rides on fn(0..1) from a to b */
  F.ride = (a, b, fn, ease = E.lin, n = Math.max(24, Math.ceil((b - a) * 180))) => { for (let i = 0; i <= n; i++) { const u = i / n; seg.dot.push([lerp(a, b, u), fn(ease(u)), 0, E.lin]); } };
  /** hop over the tops of words on their spoken time */
  F.walk = (line, { arc = 90, soft = true } = {}) => line.at.forEach((t, i) => { F.dot(t, line.top(i), { arc: i ? arc : arc * .5, ease: i ? E.lin : E.inQ }); if (soft) F.tap(t); });
  F.dotSize = (t, r, d = .2) => sizes.push({ t, r, d }); F.dotPower = (t, p, d = .2) => power.push({ t, r: p, d });

  /** something was hit at t: ring + sparks + optional shake, at the dot or at o.at. Everything that moves should be moved by a hit */
  F.hit = (t, o = {}) => { hits.push({ t, R: 420, d: .75, w: 14, p: 1, n: 50, v: 750, life: .9, size: 2.7, g: 420, shake: 0, sound: 'hit', ...o }); marks.push({ t, kind: o.sound ?? 'hit', power: o.p ?? 1 }); };
  F.tap = (t, o = {}) => F.hit(t, { R: 80, d: .42, w: 5, p: .45, n: 14, v: 330, life: .6, size: 2.2, g: 500, sound: 'tick', ...o });
  F.slam = (t, o = {}) => { F.hit(t, { R: 1000, d: .95, w: 24, p: 1.25, n: 180, v: 1600, life: 1.4, size: 3.4, g: 240, shake: 1, sound: 'slam', ...o }); worldEv.push({ t, kind: 'pulse', p: o.pulse ?? .55 }); };
  /** a sound event with no picture of its own: 'click' | 'type' | 'whoosh' | 'riser' | 'shine' | … see references/sound.md */
  F.mark = (t, kind, o = {}) => marks.push({ t, kind, ...o });

  /** the world from t on, eased over d: { silk 0..1, dots 0..1, gain, sun 0..1, pal } */
  F.world = (t, v, d = .3) => { if (v.pal) pals.add(v.pal); worldEv.push({ t, d, v, kind: 'set' }); };
  /** a circle opens from the dot (or o.from) and carries the new look over everything, also over half of an object */
  F.wipe = (t, v, { d = .62, from, rim = 0 } = {}) => { if (v.pal) pals.add(v.pal); worldEv.push({ t, d, v, kind: 'wipe', from, rim }); marks.push({ t, kind: 'wipe' }); };
  /** dive into the dot: the camera falls in, the dot opens like an eye and the next world is already inside. Ends in a cut at t */
  F.dive = (t, v, { d = .5 } = {}) => { const s = seg; s.dive = [t, d]; worldEv.push({ t: t - d * .34, d: d * .34, v, kind: 'iris', rim: 1 }); power.push({ t: t - d * .3, r: 0, d: d * .14 }); if (v.pal) pals.add(v.pal); marks.push({ t, kind: 'riser' }); F.cut(t); power.push({ t, r: 1, d: .01 }); };
  /** lights out for a moment, then only a spotlight and a cold rim */
  F.spot = (a, b) => { worldEv.push({ t: a, b, kind: 'spot' }); marks.push({ t: a, kind: 'spot' }); };
  F.fade = (a, b, to = 0) => exposure.push({ a, b, to }); F.flash = (t, p = 1.2, d = .22) => flashes.push({ t, p, d });
  F.V = null; F.abs = (o, x, y, z = 0) => [o[0] + x, o[1] + y, (o[2] ?? 0) + z]; F.W = W; F.H = H;

  // ---------------------------------------------------------------- reading the lists
  const segAt = t => { let s = segs[0]; for (const q of segs) if (t >= q.t - 1e-6) s = q; return s; };
  const level = (L, t, v0) => { let v = v0; for (const k of L) if (t >= k.t) v = lerp(v, k.r, tw(t, k.t, k.d, E.outQ)); return v; };
  const dotPos = t => { const K = segAt(t).dot; if (!K.length) return [0, 0, 0]; if (t <= K[0][0]) return point(K[0][1]); let lo = 1, hi = K.length - 1; if (t > K[hi][0]) return point(K[hi][1]); while (lo < hi) { const m = lo + hi >> 1; if (t <= K[m][0]) hi = m; else lo = m + 1; } const a = K[lo - 1], b = K[lo], p = point(a[1]), q = point(b[1]), u = b[3]((t - a[0]) / Math.max(1e-6, b[0] - a[0])); return [lerp(p[0], q[0], u), lerp(p[1], q[1], u) + 4 * b[2] * u * (1 - u), lerp(p[2] ?? 0, q[2] ?? 0, u)]; };
  const camAt = t => { const s = segAt(t); let K = s.K ??= (s.cam.length ? s.cam : [[s.t, {}]]).map(([a, o]) => [a, [...(() => { const p = point(o.at ?? [0, 0, 0]); return [p[0], p[1], p[2] ?? 0]; })(), o.yaw ?? 0, o.pitch ?? 0, o.roll ?? 0, o.dist ?? 1], o.ease]); let v = track(t, K); if (s.dive) { const [e, d] = s.dive, q = tw(t, e - d, d, E.inC); if (q > 0) { const p = dotPos(e - 1e-3); v = v.map((x, i) => lerp(x, [p[0], p[1], p[2] ?? 0, 0, 0, 0, .05][i], q)); } } return v; };
  const spotK = t => { let k = 0, since = 9; for (const e of worldEv) if (e.kind === 'spot' && t >= e.t) { k = Math.max(k, tw(t, e.t + .1, .04) * (1 - tw(t, e.b, .3))); since = t - e.t; } return [k, since]; };
  /** the state of the world at t */
  function look(t) {
    let A = { silk: 0, dots: 1, gain: 1, sun: 0, pal: 'amber' }, from = 'amber', k = 1, wipe = null, pulse = 0; const mix = (a, b, u) => Object.fromEntries(['silk', 'dots', 'gain', 'sun'].map(n => [n, lerp(a[n], b[n], u)]));
    for (const e of worldEv) { if (t < e.t - 1e-6) continue; if (e.kind === 'pulse') pulse += e.p * Math.exp(-(t - e.t) * 3.2); if (e.kind === 'set') { const B = { ...A, ...e.v }, u = tw(t, e.t, e.d, E.ioQ); if (B.pal !== A.pal) { from = A.pal; k = u; } A = { ...B, ...mix(A, B, u) }; } if (e.kind === 'wipe' || e.kind === 'iris') { const B = { ...A, ...e.v }; if (t < e.t + e.d) wipe = { e, B, k: (t - e.t) / e.d }; else { A = B; from = A.pal; k = 1; } } }
    return { A, from, k, wipe, pulse };
  }
  const _v = V3();
  function camera(t) {
    const cam = pic.cam, [x, y, z, yw, pi, ro, di] = camAt(t); let sh = 0; for (const h of hits) if (h.shake && t > h.t && t < h.t + 1.2) sh += h.shake * kick(t - h.t, 7, .16); const br = Math.min(1, di);   // breathing: never a dead camera
    const d = D * di, c = Math.cos(pi), tx = x + (Math.sin(t * .83) * 5 + Math.sin(t * 1.7 + 2) * 2.5) * br, ty = y + Math.sin(t * .71 + 1) * 4 * br + sh * 9 * di; cam.position.set(tx + Math.sin(yw) * c * d, ty + Math.sin(pi) * d, z + Math.cos(yw) * c * d); cam.lookAt(tx, ty, z); cam.rotateZ(ro + sh * .004); cam.near = Math.max(5, d * .02); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  }
  function update(t) {
    const cam = pic.cam; camera(t); const { A, from, k, wipe, pulse } = look(t), [sk, since] = spotK(t); const inside = wipe ? wipe.B.pal : A.pal; setPal(from, A.pal, k, inside);
    const put = (s, L, dim) => { bgU['uSilk' + s].value = L.silk; bgU['uDots' + s].value = L.dots; bgU['uGain' + s].value = L.gain * dim + pulse; bgU['uSun' + s].value = L.sun; }; put('', A, 1 - .84 * sk); put('2', wipe?.B ?? A, wipe ? 1 : 1 - .84 * sk);
    const w = U.uWipe.value; w.set(0, 0, 0, 0); U.uIris.value = wipe?.e.kind === 'iris' ? 1 : 0; if (wipe) { const q = dot.screen(point(wipe.e.from) ?? dotPos(wipe.e.t), cam), far = Math.hypot(W, H) * 1.05; w.set(q[0], q[1], Math.max(.01, wipe.e.kind === 'iris' ? far * E.inQ(wipe.k) * .72 + 12 : far * E.outC(wipe.k)), (wipe.e.rim ?? 0) * (1 - wipe.k * .5)); }
    // solid things change colour when the circle has reached the middle of the frame
    const sc = pic.scene, sw = wipe && wipe.e.kind === 'wipe' ? tw(t, wipe.e.t + .03, .1, E.lin) : 0; if (sw) solidColors(A.pal, inside, sw); else solidColors(from, A.pal, k); sc.environment = envs[sw > .5 ? inside : A.pal] ?? envs.amber; sc.environmentIntensity = lerp(.9, .22, sk);
    bgU.uOff.value.set((cam.position.x % 40000) * .3, cam.position.y * .3); dot.update(t, cam); lamp.position.set(U.Lp.value.x, U.Lp.value.y, U.Lp.value.z + 130); lamp.intensity = 2.6 * U.Li.value; const hot = U.hot.value, m = Math.max(hot.x, hot.y, hot.z); lamp.color.setRGB(hot.x / m, hot.y / m, hot.z / m);
    const cx = cam.position.x, cy = cam.position.y, swp = track(since, [[0, -1400], [.5, 700], [.95, -500]]); key.position.set(cx + lerp(-600, swp, sk), cy + lerp(900, 1100, sk), lerp(900, 620, sk)); key.target.position.set(cx, cy, 0); key.intensity = lerp(1.6, 4.6, sk); key.color.setRGB(1, lerp(.92, .66, sk), lerp(.82, .34, sk)); rim.position.set(cx + 900, cy + 300, -700); rim.target.position.set(cx, cy, 0); rim.intensity = lerp(2.4, 4.4, sk); const rr = U.ring.value, rm = Math.max(rr.x, rr.y, rr.z); rim.color.setRGB(lerp(rr.x / rm, .1, sk), lerp(rr.y / rm, .28, sk), lerp(rr.z / rm, 1, sk));
    const L = rings.update(t); if (L) { const e = L.e, q = dot.screen([e.x, e.y, e.z], cam); bgU.uRing.value.set(q[0], q[1], L.r * D / cam.position.distanceTo(_v.set(e.x, e.y, e.z)), L.I); } else bgU.uRing.value.w = 0;
    for (const s of scenes) { s.G.visible = t >= s.a && t < s.b; if (s.G.visible) for (const p of s.G.parts) p(t); } const inDive = segs.some(s => s.dive && t > s.dive[0] - .12 && t < s.dive[0] + .3); motes.u.uC.value.set(cx, cy, cam.position.z - 1200); motes.u.uI.value = inDive ? 0 : 1;
  }
  // motion blur: as many sub-frames as the fastest visible thing needs (one per 5 px)
  const seen = (list, t) => { update(t); pic.cam.updateMatrixWorld(true); const R = new Map(); for (const m of list) { let v = m.visible, p = m; while (v && (p = p.parent)) v = p.visible; if (!v || (m.u?.uA?.value ?? 1) < .05) continue; m.updateWorldMatrix(true, false); const a = []; for (const s of [-1, 1]) { _v.set(s * (m.w ?? m.pw ?? 0) / 2, 0, 0).applyMatrix4(m.matrixWorld).project(pic.cam); a.push(_v.x * W / 2, _v.y * H / 2); if (Math.abs(_v.x) > 1.6 || Math.abs(_v.y) > 1.6 || _v.z > 1) a.off = true; } R.set(m, a); } const d = dot.screen(dotPos(t), pic.cam); R.set('dot', d.slice(0, 2)); return R; };
  const speed = t => { const h = pic.shutter / pic.fps / 2, a = segAt(t - h) === segAt(t + h) ? t - h : t, A = seen(MOVERS, a), B = seen(MOVERS, t + h), k = a === t ? 2 : 1; let v = 0; for (const [m, p] of A) { const q = B.get(m); if (!q || p.off && q.off) continue; for (let i = 0; i < p.length; i += 2) v = Math.max(v, Math.hypot(p[i] - q[i], p[i + 1] - q[i + 1]) * k); } return v; };
  const inside = (t, x) => { const s = segAt(t), n = segs[segs.indexOf(s) + 1]; return clamp(x, s.t, n ? n.t - 1e-4 : 1e9); };
  const samples = t => { let n = clamp(Math.ceil(speed(t) / 5), 5, 24); for (const b of blurs) if (t >= b[0] && t <= b[1]) n = Math.max(n, b[2]); return n; }; F.blur = (a, b, n) => blurs.push([a, b, n]);
  const post = t => { let ex = 1, fl = 0; for (const e of exposure) if (t > e.a) ex *= lerp(1, e.to, tw(t, e.a, e.b - e.a, E.inQ)); for (const f of flashes) fl += t < f.t ? f.p * tw(t, f.t - .1, .1, E.inQ) : f.p * Math.exp(-(t - f.t) / f.d * 2.2); const [, s] = spotK(t); if (s < .45) ex *= 1 - .93 * tw(s, 0, .06, E.outQ) * (1 - tw(s, .15, .27, E.outQ)); return { ex, flash: fl > .004 ? fl : 0 }; };

  const end = spec.duration; pic = new Picture({ fps: spec.fps ?? 30, duration: end, update, samples, post, inside, async setup(P) {
    const S = P.scene; key = new THREE.DirectionalLight('#fff3e2', 1.6); rim = new THREE.DirectionalLight('#ff9a3c', 2.4); lamp = new THREE.PointLight('#ffb060', 3, 900, 0); motes = dust(); S.add(key, key.target, rim, rim.target, lamp, motes);
    if (spec.words) { const r = await fetch('/' + spec.words); if (r.ok) F.V = new Voice(await r.json()); }
    F.picture = P; F.tex = async u => { const r = await fetch('/' + u); if (!r.ok) throw Error('Picture not found: ' + u); const b = await createImageBitmap(await r.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), x = new THREE.Texture(b); x.flipY = false; x.colorSpace = THREE.SRGBColorSpace; x.minFilter = THREE.LinearFilter; x.generateMipmaps = false; x.needsUpdate = true; return x; };
    if (typeof spec.duration === 'function') P.duration = spec.duration(F); await spec.build(F); if (spec.done) spec.done(F);
    worldEv.sort((a, b) => a.t - b.t); for (const L of [sizes, power]) L.sort((a, b) => a.t - b.t); for (const s of segs) { s.cam.sort((a, b) => a[0] - b[0]); s.dot.sort((a, b) => a[0] - b[0]); }
    dot = new Dot(dotPos, t => level(sizes, t, spec.dot ?? 13), t => level(power, t, 1), t => clamp(t - segAt(t).t, .001, .19)); S.add(dot.g); for (const p of pals) envs[p] = studio(P.R, (() => { const c = PAL[p].hot, m = Math.max(...c); return c.map(v => Math.max(.08, v / m)); })());
    const place = h => { const p = point(h.at) ?? dotPos(h.t + 1e-3); return { ...h, x: p[0], y: p[1], z: p[2] ?? 0 }; }, H2 = hits.map(place).sort((a, b) => a.t - b.t); rings = new Rings(H2); S.add(rings.g, sparks(H2.filter(h => h.n > 0)));
  } });
  // ---------------------------------------------------------------- what the checks read
  pic.info = () => {
    const T0 = [], n = Math.round(pic.duration * 30); let last = null, whips = []; const v = []; for (let i = 0; i < n; i++) { const t = i / 30, s = segAt(t), c = camAt(t); if (last && last.s === s) v.push([t, Math.hypot(c[0] - last.c[0], c[1] - last.c[1], (c[6] - last.c[6]) * D * .5) * 30]); else v.push([t, 0]); last = { s, c }; }
    for (let i = 2; i < v.length - 2; i++) if (v[i][1] > 2600 && v[i][1] >= Math.max(...v.slice(Math.max(0, i - 8), i + 9).map(x => x[1]))) whips.push({ t: v[i][0], kind: 'whoosh', power: clamp(v[i][1] / 9000, .3, 1.2) });
    return { duration: pic.duration, cuts: segs.slice(1).map(s => s.t), events: [...marks, ...whips].sort((a, b) => a.t - b.t).map(e => ({ ...e, t: +e.t.toFixed(3) })) };
  };
  /** everything written on screen at t with its box in frame pixels (y down) */
  pic.probe = t => {
    const h = .5 / pic.fps, v = speed(t); update(t); pic.cam.updateMatrixWorld(true); const out = []; for (const m of TEXTS) { let vis = m.visible, p = m; while (vis && (p = p.parent)) vis = p.visible; const a = m.u.uA.value * Math.min(1, m.u.uRev.value * 1.4) * (m.u.uBl.value > 6 ? .3 : 1); if (!vis || a < .5 || m.s.trim() === '') continue; m.updateWorldMatrix(true, false); const X = [], Y = []; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { _v.set(x * m.w / 2, y * m.h * .36, 0).applyMatrix4(m.matrixWorld).project(pic.cam); X.push((_v.x * .5 + .5) * W); Y.push((.5 - _v.y * .5) * H); }
      out.push({ s: m.s, x0: Math.round(Math.min(...X)), x1: Math.round(Math.max(...X)), y0: Math.round(Math.min(...Y)), y1: Math.round(Math.max(...Y)), dim: +(m.u.uDim.value).toFixed(2), id: m.id }); }
    const d = dot.screen(dotPos(t), pic.cam); return { t, texts: out, dot: [Math.round(d[0]), Math.round(H - d[1])], on: level(power, t, 1) > .05, speed: Math.round(v) };
  };
  return pic;
}
