// THE SONG — lo-fi: swung kit, e-piano stabs, vinyl bed (Genre 'lofi'), plus an e-piano hook and event sounds.
const path = require('path');
const { SR, Bus, reverb, pingpong } = require('./engine/audio/dsp');
const I = require('./engine/audio/instruments');
const MIX = require('./engine/audio/mix');
const Genre = require('./engine/audio/genres');
const { mtof } = require('./engine/music');
const sc = require('./score');
const { T, BEAT, DURATION, m, ev, clock } = sc;

const N = Math.ceil(DURATION * SR);
const bus = () => new Bus(N);
const drums = bus(), bass = bus(), keys = bus(), lead = bus(), fx = bus(), verb = bus(), dly = bus();
const kicks = [];

// backing: soft intro bar (keys only), full groove from bar 1, a breath in the "study" bar, groove again
Genre.play('lofi', { clock, from: 0, to: 1, chordAt: sc.chordAt, buses: { keys }, drums: false, bassline: false, kicks });
Genre.play('lofi', { clock, from: 1, to: 6, chordAt: sc.chordAt, buses: { drums, bass, keys }, kicks });
Genre.play('lofi', { clock, from: 6, to: 7, chordAt: sc.chordAt, buses: { keys, bass }, drums: false, kicks });
Genre.play('lofi', { clock, from: 7, to: 10, chordAt: sc.chordAt, buses: { drums, bass, keys }, kicks });
const END = T(10);
bass.addMono(I.bass(m('F1') + 12, 1.1, { sub: 0.9 }), END, 0.5);
for (const f of ['F3', 'A3', 'C4', 'E4', 'A4']) keys.addMono(I.epiano(m(f), 1.2, { index: 0.9 }), END + 0.02 * ['F3', 'A3', 'C4', 'E4', 'A4'].indexOf(f), 0.12);

// hook on e-piano with a ping-pong echo
for (const n of sc.hook) { const e = I.epiano(n.midi, n.dur * 1.4, { index: 1.4 }); lead.addMono(e, n.t, 0.42); dly.addMono(e, n.t, 0.12); verb.addMono(e, n.t, 0.08); }

// ---------- events ----------
fx.addMono(I.vinyl(DURATION, { crackle: 0.8, hiss: 0.5 }), 0, 0.06);
fx.addMono(I.thud(90, 0.08), ev.title, 0.35); fx.addMono(I.pop(1300, 1), ev.title, 0.25);
// 800 MW stamp
fx.addMono(I.subBoom(0.8), ev.mw, 0.35); fx.addMono(I.thud(120, 0.06), ev.mw, 0.5); fx.addMono(I.pop(1600, 2), ev.mw, 0.3);
ev.pins.forEach((t, i) => { fx.addMono(I.pop(1100 + i * 250, 3 + i), t, 0.3); keys.addMono(I.bell(mtof(m(['C6', 'E6', 'G6'][i])), 0.5, 1.4, 3.5), t, 0.06); });
// house appears
fx.addMono(I.thud(100, 0.07), ev.house, 0.45); fx.addMono(I.pop(900, 7), ev.house, 0.25);
// battery fills (rising), full chime
sc.fill.forEach((t, i) => { lead.addMono(I.marimba(m(['C5', 'E5', 'G5', 'C6'][i])), t, 0.3); fx.addMono(I.woodTick(1 + i * 0.1), t, 0.12); });
['C6', 'E6', 'G6', 'C7'].forEach((f, i) => keys.addMono(I.bell(mtof(m(f)), 0.8, 1.5, 3.5), ev.full + 0.09 + i * 0.04, 0.07));
fx.addMono(I.thud(130, 0.05), ev.full, 0.8);
fx.addMono(I.pop(2000, 9), ev.full, 0.35);
// sparks drift off and fade (falling, quieter)
sc.sparks.forEach((t, i) => keys.addMono(I.bell(mtof(m(['G6', 'E6', 'D6', 'C6', 'A5', 'G5', 'E5', 'D5'][i])), 0.5, 1.2, 3.5), t, 0.05 * (1 - i / 10)));
fx.addMono(I.bwomp ? I.bwomp() : I.boing(), ev.waste + BEAT * 3.5, 0.15);
// connect: a click + zap sweep
fx.addMono(I.tvClick(), ev.connect, 0.5); fx.addMono(I.thud(140, 0.05), ev.connect, 0.5);
fx.addMono(I.noiseSweep(0.4, 800, 6000, { q: 2, pink: true }), ev.connect, 0.12);
sc.dots.forEach((t, i) => fx.addMono(I.pop(1400 + (i % 4) * 120, 20 + i), t, 0.12, 0.3));
sc.ticks.forEach((t) => fx.addMono(I.woodTick(1.6), t, 0.2, -0.2));
// coins: a bright metallic clink per beat
const coin = (t, k) => { keys.addMono(I.bell(2600 + k * 120, 0.35, 2.8, 2.76), t, 0.11); keys.addMono(I.bell(3900 + k * 90, 0.22, 2, 1.5), t + 0.012, 0.06); };
sc.coins.forEach((t, i) => coin(t, i));
fx.addMono(I.subBoom(0.6), ev.sell, 0.25);
// study: drums drop out, a soft stamp
fx.addMono(I.thud(110, 0.07), ev.study, 1.0); fx.addMono(I.tvClick(), ev.study, 0.6); fx.addMono(I.pop(800, 40), ev.study, 0.25);
fx.addMono(I.paperFwip(1.2, 41), ev.law - 0.08, 0.2); fx.addMono(I.thud(150, 0.05), ev.law, 0.35);
// tip + logo + cta
fx.addMono(I.pop(1500, 50), ev.tip, 0.35); fx.addMono(I.thud(120, 0.05), ev.tip, 0.4);
['F5', 'A5', 'C6', 'E6'].forEach((f, i) => keys.addMono(I.bell(mtof(m(f)), 1.2, 1.5, 3.5), ev.logo + i * 0.06, 0.08));
fx.addMono(I.subBoom(1.0), ev.logo, 0.3); fx.addMono(I.thud(100, 0.07), ev.logo, 0.4);
fx.addMono(I.pop(1600, 60), ev.cta, 0.2); fx.addMono(I.pop(1800, 61), ev.link, 0.2);

// ---------- mix ----------
MIX.sidechain([keys, bass], kicks, { depth: 0.25 });
const stems = { drums, bass, keys, lead, fx, verb: reverb(verb, { room: 0.8, damp: 0.5 }), dly: pingpong(dly, BEAT * 0.75, 0.32, 3000) };
const GAIN = { drums: 0.8, bass: 0.6, keys: 1.6, lead: 1.5, fx: 1.0, verb: 1, dly: 1 };
const out = path.join(__dirname, 'out');
const mix = MIX.mixdown(stems, GAIN, { stemDir: process.env.STEMS ? out : null });
MIX.lofi(mix, { wow: 0.6, flutter: 0.5, lowpass: 7000 });
MIX.highpass(mix, 24);
MIX.fadeOut(mix, DURATION - 1.0, DURATION);
const M = MIX.master(mix, parseFloat(process.env.DRIVE || '0.8'), undefined, { lufs: process.env.LUFS ? parseFloat(process.env.LUFS) : null });
MIX.writeWav(path.join(out, 'music.wav'), mix);
console.log(`wrote out/music.wav (${DURATION.toFixed(2)}s${M.lufs !== undefined ? `, ${M.lufs.toFixed(1)} LUFS at drive ${M.drive.toFixed(2)}` : ''})`);
