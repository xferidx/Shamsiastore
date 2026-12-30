// SHAMSIA: "the generator or the sun?" — a cute comic-escalation reel (9:16) for the payback calculator.
// The neighbourhood generator eats money (month → year → 5 years), a record scratch, the sun rises,
// the calculator works it out (34 months), savings rain, share on WhatsApp. One timeline for music AND picture.
// Example numbers are the site's own default calculator example (10 A × 15,000 IQD; system 4,962,000 IQD).
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, placeBar, makeChords } = MU;

  const FPS = 30;
  const FORMAT = '9:16';
  const STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 120, offset: 0 });
  const { T, BEAT, BAR } = clock; // 1 beat = 0.5 s, 1 bar = 2 s
  const DURATION = T(15); // 30 s

  const S = {
    hook: [0, T(2)], month: [T(2), T(4)], year: [T(4), T(6)], five: [T(6), T(7)],
    sun: [T(7), T(8)], calc: [T(8), T(10)], race: [T(10), T(12)], save: [T(12), T(13)], end: [T(13), DURATION],
  };

  const { chords, chordAt } = makeChords(clock, {
    C: { notes: ['E4', 'G4', 'C5'], bass: 'C2' }, Am: { notes: ['E4', 'A4', 'C5'], bass: 'A1' },
    F: { notes: ['F4', 'A4', 'C5'], bass: 'F1' }, G: { notes: ['D4', 'G4', 'B4'], bass: 'G1' },
    Dm: { notes: ['D4', 'F4', 'A4'], bass: 'D2' }, E: { notes: ['E4', 'G#4', 'B4'], bass: 'E2' },
  }, [
    [0, 0, 4, 'C'], [1, 0, 4, 'G'], [2, 0, 4, 'Am'], [3, 0, 4, 'F'], [4, 0, 4, 'Dm'], [5, 0, 4, 'E'],
    [6, 0, 3, 'E'], [7, 0, 4, 'C'], [8, 0, 4, 'F'], [9, 0, 4, 'G'], [10, 0, 4, 'Am'], [11, 0, 4, 'F'],
    [12, 0, 4, 'C'], [13, 0, 4, 'F'], [14, 0, 4, 'C'],
  ]);

  // cute bouncy hook on marimba (8th grid: [note, start8th, dur8ths])
  const HK = {
    a: [['C5', 0, 1], ['E5', 1, 1], ['G5', 2, 1], ['E5', 3, 1], ['A5', 4, 2], ['G5', 6, 2]],
    b: [['B4', 0, 1], ['D5', 1, 1], ['G5', 2, 1], ['D5', 3, 1], ['F5', 4, 2], ['D5', 6, 2]],
    c: [['A5', 0, 1], ['G5', 1, 1], ['E5', 2, 1], ['C5', 3, 1], ['D5', 4, 1], ['E5', 5, 1], ['G5', 6, 2]],
    d: [['F5', 0, 1], ['A5', 1, 1], ['C6', 2, 2], ['A5', 4, 1], ['G5', 5, 1], ['F5', 6, 2]],
  };
  const hookA = [...placeBar(clock, HK.a, 0), ...placeBar(clock, HK.b, 1)];
  const hookB = [...placeBar(clock, HK.a, 7), ...placeBar(clock, HK.d, 8), ...placeBar(clock, HK.b, 9),
    ...placeBar(clock, HK.c, 12), ...placeBar(clock, HK.d, 13), ...placeBar(clock, HK.a, 14)];

  const ev = {
    land: T(0, 1),            // the generator drops in and squashes
    title: T(0, 2),
    puffs: [0, 1, 2, 3].map((b) => T(1, b)), // smoke puffs on the beats
    price: T(1, 1),           // "10 A × 15,000"
    bills: [0, 1, 2, 3].map((b) => T(2, b)), // gag 1: one banknote gulped per beat
    month: T(3, 0),           // "150,000 a month"
    lick: T(3, 2),
    pages: Array.from({ length: 12 }, (_, i) => T(4, i * 0.5)), // gag 2: 12 calendar pages on 8ths
    year: T(5, 2),            // "1,800,000 a year"
    five: T(6, 0),            // gag 3: 5 years = 9,000,000, the generator is huge
    burp: T(6, 1.5),
    scratch: T(6, 2.5),       // record scratch, then silence
    breath: [T(6, 3), T(7)],
    sun: T(7),                // the drop: the sun rises
    phone: T(8),
    slideA: [T(8, 1), T(8, 3)], slideP: [T(9, 0), T(9, 2)], result: T(9, 3),
    race: [T(10, 0), T(11, 0)], cross: T(11, 0), // the bars cross at 34 months: stamp
    coins: Array.from({ length: 8 }, (_, i) => T(12, i * 0.5)),
    save: T(12, 0),
    share: T(13, 0), tap: T(13, 2),
    logo: T(14, 0),
  };

  const NUM = { amps: 10, price: 15000, month: 150000, year: 1800000, five: 9000000, system: 4962000, payback: 34, save5: 4038000 };

  const coins = [];
  { const r = U.mulberry32(7); for (let i = 0; i < 26; i++) coins.push({ x: 0.08 + r() * 0.8, d: r() * 0.9, s: 0.7 + r() * 0.6, spin: r() * 6 }); }
  const stars = [];
  { const r = U.mulberry32(11); for (let i = 0; i < 18; i++) stars.push({ x: r(), y: r(), s: 0.5 + r(), ph: r() * 6 }); }

  const markers = {
    land: { t: ev.land, sync: 'av' },
    month: { t: ev.month, sync: 'a' },
    year: { t: ev.year, sync: 'av' },
    five: { t: ev.five, sync: 'av' },
    scratch: { t: ev.scratch, sync: 'a' },
    sun: { t: ev.sun, sync: 'av' },
    phone: { t: ev.phone, sync: 'av' },
    result: { t: ev.result, sync: 'a' },
    cross: { t: ev.cross, sync: 'av' },
    save: ev.save,
    tap: { t: ev.tap, sync: 'a' },
    logo: { t: ev.logo, sync: 'av' },
  };

  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, hookA, hookB, ev, NUM, coins, stars, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
