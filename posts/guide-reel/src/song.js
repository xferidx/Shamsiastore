// THE SONG — ukulele strums, glockenspiel and snaps; every sound comes from an event in score.js.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const { mtof } = require('./engine/music');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), uke = bus(), lead = bus(), keys = bus(), fx = bus(), verb = bus(), dly = bus();
const END = T(13, 2);

// ---------- drums: soft kick + finger snaps + shaker; fuller from the shelves on ----------
const K = I.kick({ tail: 0.18, punch: 0.6 }), SN = I.clap({ decay: 0.06, spread: 0.2 }), SH = [I.shaker(1, 15), I.shaker(0.6, 16)], RIM = I.rim(1.2, 3);
const kicks = [];
clock.eachStep(0, 14, 16, (t, b, s) => {
  if (t >= END) return;
  const full = b >= 3;
  if (s % 8 === 0 || (full && s === 14)) { drums.addMono(K, t, full ? 0.75 : 0.5); kicks.push(t); }
  if (b >= 1 && s % 8 === 4) { drums.addMono(SN, t, 0.42); verb.addMono(SN, t, 0.12); }
  if (full && s % 2 === 0) drums.addMono(SH[s % 4 === 0 ? 1 : 0], t, 0.11, 0.3);
  if (full && (s === 6 || s === 11)) drums.addMono(RIM, t, 0.16, -0.25);
});

// ---------- ukulele: a strum on every 8th (down-up), chord tones high like a uke ----------
clock.eachStep(0, 14, 8, (t, b, s) => {
  if (t >= END || b < 1) return;
  const c = sc.chordAt(t); if (!c) return;
  const up = s % 2 === 1, notes = c.notes.map((n) => n + 12);
  (up ? notes.slice().reverse() : notes).forEach((n, i) => { const g = I.guitar(n, BEAT * 0.5, { bright: 0.8, sustain: 0.985, seed: 3 + i + s }); uke.addMono(g, t + i * 0.012, up ? 0.16 : 0.24, -0.2 + i * 0.2); });
});
// bass: soft root/fifth
clock.eachStep(0, 14, 4, (t, b, s) => { if (t >= END || b < 3) return; const c = sc.chordAt(t); if (!c) return; bass.addMono(I.bass(c.bass + 12 + (s === 2 ? 7 : 0), BEAT * 0.7, { sub: 0.6 }), t, 0.42); });
bass.addMono(I.bass(m('G1') + 12, 2.2, { sub: 0.8 }), END, 0.45);

// ---------- melody: uke lead doubled by glockenspiel (music box) ----------
for (const n of sc.hook) { const g = I.guitar(n.midi, n.dur, { bright: 0.85, seed: 77 }); lead.addMono(g, n.t, 0.55, 0.1); const mb = I.musicBox(n.midi + 12); keys.addMono(mb, n.t, 0.09, -0.15); verb.addMono(mb, n.t, 0.1); dly.addMono(g, n.t, 0.05); }
for (const n of sc.quiz) { const mb = I.musicBox(n.midi); keys.addMono(mb, n.t, 0.2); verb.addMono(mb, n.t, 0.15); }

// ---------- PILE: products tumble in on 8ths (wood + boing), a question for each "?" ----------
fx.addMono(I.thud(80, 0.12), ev.land, 0.6);
for (const p of sc.pile) fx.addMono(I.woodTick(0.8 + (p.seed % 5) * 0.12), p.t, 0.12, (p.x - 0.5) * 1.2);
fx.addMono(I.boing(), T(0, 3.5), 0.22);
fx.addMono(I.pop(1500, 2), ev.title, 0.2);
fx.addMono(I.thud(110, 0.06), ev.lost, 0.4);
ev.qs.forEach((t, i) => fx.addMono(I.pop(900 + i * 300, 5 + i), t, 0.25, -0.4 + i * 0.4));

// ---------- MAGIC: a sparkle glissando + boom ----------
fx.addMono(I.noiseSweep(0.5, 600, 6000, { q: 1, pink: true, shape: (x) => x * x }), ev.magic - 0.5, 0.16);
fx.addMono(I.subBoom(1.0), ev.magic, 0.4); fx.addMono(I.thud(90, 0.08), ev.magic, 0.5);
['G5', 'B5', 'D6', 'G6', 'B6', 'D7'].forEach((f, i) => keys.addMono(I.bell(mtof(m(f)), 0.9, 1.6, 3.5), ev.magic + i * 0.05, 0.06, -0.4 + i * 0.16));
fx.addMono(I.pop(1800, 9), ev.sorted, 0.2);

// ---------- SHELVES: a stamp per shelf (rising), the items whoosh in ----------
sc.shelfT.forEach((t, i) => { fx.addMono(I.thud(120 + i * 10, 0.06), t, 0.5); keys.addMono(I.bell(mtof(m(['G5', 'B5', 'D6', 'G6'][i])), 0.6, 1.4, 3.5), t, 0.07); });
sc.fly.forEach((f, i) => { fx.addMono(I.paperFwip(1.1 + (i % 4) * 0.12, 30 + i), f.t - 0.05, 0.12, f.shelf % 2 ? 0.3 : -0.3); fx.addMono(I.pop(1200 + f.shelf * 200, 40 + i), f.t + 0.18, 0.1); });

// ---------- SIZES: a hop per size, rising (batteries) then rising again higher (inverters) ----------
sc.batSizes.forEach(([, t], i) => { const mb = I.marimba(m(['G4', 'B4', 'D5', 'G5'][i])); lead.addMono(mb, t, 0.35); fx.addMono(I.boing(), t, 0.08); fx.addMono(I.thud(100, 0.05), t, 0.3); });
sc.invSizes.forEach(([, t], i) => { const mb = I.marimba(m(['E5', 'G5', 'B5', 'E6'][i])); lead.addMono(mb, t, 0.35); fx.addMono(I.thud(100, 0.05), t, 0.3); });

// ---------- BRANDS: a sticker slap per logo ----------
fx.addMono(I.thud(85, 0.09), ev.brands, 0.5); fx.addMono(I.pop(700, 60), ev.brands, 0.3);
sc.stickers.forEach((s, i) => { fx.addMono(I.paperFwip(1.4, 70 + i), s.t, 0.11, (s.x - 0.5)); fx.addMono(I.pop(2000 + (i % 5) * 150, 80 + i), s.t + 0.01, 0.1); });

// ---------- PHONE: whoosh up, two taps, "found it" ----------
fx.addMono(I.noiseSweep(0.35, 500, 4000, { q: 1, pink: true }), ev.phone - 0.35, 0.18); fx.addMono(I.pop(1100, 90), ev.phone, 0.3);
for (const t of [ev.tap1, ev.tap2]) { fx.addMono(I.pop(1300, 91), t, 0.4); fx.addMono(I.woodTick(1.2), t, 0.25); }
['D6', 'G6', 'B6'].forEach((f, i) => keys.addMono(I.bell(mtof(m(f)), 0.8, 1.4, 3.5), ev.found + i * 0.07, 0.07));

// ---------- STATS + END ----------
ev.stats.forEach((t, i) => { const b = I.brassNote(m(['G4', 'B4', 'D5'][i]), 0.3, { stab: true }); keys.addStereo(b.L, b.R, t, 0.3); fx.addMono(I.pop(900, 95 + i), t, 0.35); fx.addMono(I.thud(140, 0.05), t, 0.6); fx.addMono(I.woodTick(1.3), t, 0.3); });
['G5', 'B5', 'D6', 'G6'].forEach((f, i) => keys.addMono(I.bell(mtof(m(f)), 1.4, 1.6, 3.5), ev.logo + i * 0.06, 0.08));
fx.addMono(I.subBoom(1.2), ev.logo, 0.3);
fx.addMono(I.pop(1500, 99), ev.cta, 0.2); fx.addMono(I.pop(1700, 98), ev.link, 0.2);
for (const f of ['G3', 'B3', 'D4', 'G4']) { const g = I.guitar(m(f) + 12, 2.0, { bright: 0.7, sustain: 0.995, seed: 5 }); uke.addMono(g, END + 0.01 * ['G3', 'B3', 'D4', 'G4'].indexOf(f), 0.3); verb.addMono(g, END, 0.12); }

// ---------- mix ----------
MIX.sidechain([uke, bass], kicks.filter((t) => t >= T(3)), { depth: 0.3 });
const stems = { drums, bass, uke, lead, keys, fx, verb: reverb(verb, { room: 0.78, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3500) };
const GAIN = { drums: 0.5, bass: 0.7, uke: 2.6, lead: 1.8, keys: 1.1, fx: 0.9, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 22);
MIX.fadeOut(mix, DURATION - 1.3, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
