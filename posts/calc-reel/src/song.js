// THE SONG — every sound comes from an event in score.js.   node song.js   (STEMS=1 writes stems)
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const { mtof } = require('./engine/music');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), pad = bus(), keys = bus(), lead = bus(), fx = bus();
const verb = bus(), dly = bus();
const inBreath = (t) => t >= ev.breath[0] && t < ev.breath[1];

// ---------- drums: light and bouncy in the gags, full after the sun ----------
const K = I.kick({ tail: 0.2, punch: 0.8 }), CL = I.clap(), HC = [I.hat(false, 11), I.hat(false, 12)], SH = [I.shaker(1, 15), I.shaker(0.6, 16)], CR = I.crash(18);
const kicks = [];
clock.eachStep(0, 15, 16, (t, b, s) => {
  if (inBreath(t) || t >= T(14, 2)) return;
  const full = b >= 7;
  if (s % 8 === 0 || (full && s === 10)) { drums.addMono(K, t, full ? 0.85 : 0.6); kicks.push(t); }
  if (b >= 1 && s % 8 === 4) { drums.addMono(CL, t, full ? 0.5 : 0.32); verb.addMono(CL, t, 0.15); }
  if (full) { if (s % 2 === 0) drums.addMono(HC[(s / 2) % 2], t, s % 4 ? 0.16 : 0.09, -0.3); }
  else if (b >= 1 && s % 2 === 0) drums.addMono(SH[s % 4 === 0 ? 1 : 0], t, 0.12, 0.35);
});
drums.addMono(CR, ev.sun, 0.38, -0.2);
drums.addMono(CR, ev.cross, 0.3, 0.2);
drums.addMono(CR, ev.logo, 0.26, 0);

// ---------- bass: staccato bounce ----------
clock.eachStep(0, 15, 8, (t, b, s) => {
  if (inBreath(t) || t >= T(14, 2)) return;
  const c = sc.chordAt(t); if (!c) return;
  const R = c.bass + 12;
  if (b >= 7) { if (s % 2 === 0 || s === 3 || s === 7) bass.addMono(I.bass(s % 4 === 2 ? R + 7 : R, BEAT * 0.38, { sub: 0.7 }), t, 0.5); }
  else if (b >= 1 && (s === 0 || s === 3 || s === 4)) bass.addMono(I.bass(s === 4 ? R + 7 : R, BEAT * 0.35), t, 0.45);
});
bass.addMono(I.bass(m('C2'), 2.0, { sub: 1, bright: 0.3 }), T(14, 2), 0.5);

// ---------- pads (soft, only after the sun rises) ----------
for (const c of sc.chords) {
  if (c.t0 < ev.sun) continue;
  for (const n of c.notes) { const { L, R } = I.padNote(n, c.t1 - c.t0 + (c.t0 >= T(14) ? 1.5 : 0), { cutoff: 1500, attack: 0.25, release: 1 }); pad.addStereo(L, R, c.t0, 0.07); }
}

// ---------- melody: pizzicato in the gags (sneaky), marimba + music box after the sun ----------
for (const n of sc.hookA) { const p = I.pizz(n.midi); lead.addMono(p, n.t, 1.3, 0.1); verb.addMono(p, n.t, 0.12); }
for (const n of sc.hookB) {
  const mb = I.marimba(n.midi); lead.addMono(mb, n.t, 0.3, 0.12); verb.addMono(mb, n.t, 0.1); dly.addMono(mb, n.t, 0.04);
  if (n.t >= T(12)) { const b = I.musicBox(n.midi + 12); keys.addMono(b, n.t, 0.12, -0.2); verb.addMono(b, n.t, 0.12); }
}

// ---------- HOOK: drop + squash, title, chugging puffs ----------
fx.addMono(I.whistle(0.4), ev.land - 0.42, 0.22);
fx.addMono(I.thud(70, 0.12), ev.land, 0.7);
fx.addMono(I.boing(), ev.land + 0.02, 0.28);
fx.addMono(I.pop(1600, 3), ev.title, 0.25);
ev.puffs.forEach((t, i) => { fx.addMono(I.noiseSweep(0.16, 900, 300, { q: 0.7, pink: true }), t, 0.22, -0.2 + i * 0.1); fx.addMono(I.thud(55 + i * 4, 0.05), t, 0.35); });
fx.addMono(I.pop(1300, 5), ev.price, 0.22);

// ---------- GAG 1: four bills gulped, one per beat (pizz pluck + chomp) ----------
ev.bills.forEach((t, i) => {
  fx.addMono(I.paperFwip(1 + i * 0.1, 20 + i), t - 0.16, 0.18, 0.3);
  fx.addMono(I.thud(120 - i * 6, 0.05), t, 0.45); fx.addMono(I.woodTick(0.8), t, 0.25);
  lead.addMono(I.pizz(m(['C5', 'E5', 'G5', 'C6'][i])), t, 1.0, -0.2);
});
for (const f of ['C5', 'E5', 'G5']) keys.addMono(I.bell(mtof(m(f)), 0.7, 1.4, 3.5), ev.month, 0.06, 0.2); // ka-ching
fx.addMono(I.pop(900, 9), ev.lick, 0.2);

// ---------- GAG 2: a calendar page per 8th, a rising marimba scale; stamp on the year ----------
const SC = ['A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G#5', 'A5', 'B5', 'C6', 'D6', 'E6'];
ev.pages.forEach((t, i) => { fx.addMono(I.paperFwip(1.2 + i * 0.05, 40 + i), t, 0.14, i % 2 ? 0.3 : -0.3); const mb = I.marimba(m(SC[i])); lead.addMono(mb, t, 0.3); });
fx.addMono(I.thud(90, 0.08), ev.year, 0.6); fx.addMono(I.pop(700, 12), ev.year, 0.3);
for (const f of ['E5', 'G#5', 'B5']) keys.addMono(I.bell(mtof(m(f)), 0.9, 1.4, 3.5), ev.year, 0.06);

// ---------- GAG 3: huge — tuba bwomp, burp, record scratch, silence ----------
fx.addMono(I.subBoom(0.8, 90, 40), ev.five, 0.55); fx.addMono(I.bwomp(), ev.five, 0.4);
fx.addMono(I.thud(60, 0.2), ev.burp, 0.45); fx.addMono(I.noiseSweep(0.3, 400, 120, { q: 1.5, pink: true }), ev.burp, 0.25);
fx.addMono(I.scratch(0.3), ev.scratch + 0.03, 0.5); fx.addMono(I.tvClick(), ev.scratch, 0.6);

// ---------- THE SUN: sparkle chord + boom ----------
fx.addMono(I.subBoom(1.4), ev.sun, 0.45);
for (const [i, f] of ['C6', 'E6', 'G6', 'C7'].entries()) keys.addMono(I.bell(mtof(m(f)), 1.4, 1.6, 3.5), ev.sun + i * 0.07, 0.07, -0.3 + i * 0.2);

// ---------- CALCULATOR: phone whoosh, slider ticks, result pop ----------
fx.addMono(I.noiseSweep(0.35, 500, 4000, { q: 1, pink: true }), ev.phone - 0.35, 0.18);
fx.addMono(I.pop(1100, 30), ev.phone, 0.25);
for (const [a, b] of [ev.slideA, ev.slideP]) for (let i = 0; i < 8; i++) fx.addMono(I.woodTick(1.1 + i * 0.06), a + (b - a) * i / 8, 0.1, 0.2);
fx.addMono(I.pop(1800, 33), ev.result, 0.3);
for (const f of ['G5', 'C6', 'E6']) keys.addMono(I.musicBox(m(f)), ev.result, 0.14);

// ---------- RACE: rising sweep, the cross stamp ----------
fx.addMono(I.noiseSweep(ev.race[1] - ev.race[0] - 0.12, 300, 5000, { q: 0.9, shape: (x) => x * x, pink: true }), ev.race[0], 0.2);
fx.addMono(I.thud(85, 0.09), ev.cross, 0.6); fx.addMono(I.pop(800, 41), ev.cross, 0.3);

// ---------- SAVINGS: a coin chime per 8th ----------
ev.coins.forEach((t, i) => keys.addMono(I.bell(mtof(m(['E6', 'G6', 'C7', 'G6', 'A6', 'C7', 'E7', 'C7'][i])), 0.5, 2, 3.5), t, 0.05, i % 2 ? 0.35 : -0.35));

// ---------- SHARE + END ----------
fx.addMono(I.pop(1500, 50), ev.share, 0.2);
fx.addMono(I.pop(1200, 51), ev.tap, 0.35); keys.addMono(I.ting(m('E6')), ev.tap + 0.05, 0.12);
for (const [i, f] of ['C5', 'E5', 'G5', 'C6'].entries()) keys.addMono(I.bell(mtof(m(f)), 1.4, 1.6, 3.5), ev.logo + i * 0.06, 0.07);
{ const mb = I.musicBox(m('C6'), { decay: 2.2 }); keys.addMono(mb, T(14, 2), 0.16); verb.addMono(mb, T(14, 2), 0.2); }

// ---------- mix ----------
MIX.sidechain([pad, bass], kicks.filter((t) => t >= ev.sun));
const stems = { drums, bass, pad, keys, lead, fx, verb: reverb(verb, { room: 0.75, damp: 0.4 }), dly: pingpong(dly, BEAT * 0.75, 0.3, 3500) };
const GAIN = { drums: 0.45, bass: 0.75, pad: 2.2, keys: 1.1, lead: 1.6, fx: 0.9, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.highpass(mix, 22);
MIX.gate(mix, ev.breath[0], ev.breath[1]);
MIX.fadeOut(mix, DURATION - 1.2, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
