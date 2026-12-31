// SHAMSIA — "selling surplus solar to the grid" news reel (9:16), watercolour look, lo-fi e-piano.
// Facts only from the INA article of 31 Dec 2026: ~800 MW solar in 2027 (Basra, Samawah, Karbala);
// the ministry asked the State Consultative Council to draft the legal framework for home-solar grid connection.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, placeBar, makeChords } = MU;

  const FPS = 30, FORMAT = '9:16', STYLE = 'watercolor';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 90, offset: 0 });
  const { T, BEAT, BAR } = clock;            // beat 0.667 s, bar 2.667 s
  const DURATION = T(10) + 1.2;              // ≈ 27.9 s

  const S = { news: [0, T(2)], full: [T(2), T(4)], grid: [T(4), T(6)], study: [T(6), T(7)], tip: [T(7), T(8)], end: [T(8), DURATION] };

  const { chords, chordAt } = makeChords(clock, {
    Fmaj: { notes: ['A3', 'C4', 'E4'], bass: 'F1' }, Em: { notes: ['G3', 'B3', 'E4'], bass: 'E2' },
    Dm: { notes: ['F3', 'A3', 'D4'], bass: 'D2' }, C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' },
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' }, G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' },
  }, [
    [0, 0, 4, 'Fmaj'], [1, 0, 4, 'Em'], [2, 0, 4, 'Dm'], [3, 0, 4, 'Am'], [4, 0, 4, 'Fmaj'], [5, 0, 4, 'G'],
    [6, 0, 4, 'Dm'], [7, 0, 4, 'Em'], [8, 0, 4, 'Fmaj'], [9, 0, 4, 'C'],
  ]);

  // e-piano hook (8th grid)
  const HK = {
    a: [['E5', 0, 1], ['G5', 1, 1], ['A5', 2, 3], ['G5', 5, 1], ['E5', 6, 2]],
    b: [['D5', 0, 1], ['E5', 1, 1], ['G5', 2, 2], ['B5', 4, 2], ['A5', 6, 2]],
    c: [['C5', 0, 1], ['E5', 1, 1], ['G5', 2, 1], ['C6', 3, 3], ['B5', 6, 2]],
  };
  const hook = [...placeBar(clock, HK.a, 4), ...placeBar(clock, HK.b, 5), ...placeBar(clock, HK.c, 8)];

  // battery fills on each beat of bar 2 (25% steps), then surplus sparks drift away on 8ths in bar 3
  const fill = [0, 1, 2, 3].map((i) => T(2, i));
  const sparks = Array.from({ length: 8 }, (_, i) => T(3, i * 0.5));
  // bar 4–5: energy dots arrive at the grid pole on 8ths; the meter ticks back each beat; coins on beats of bar 5
  const dots = Array.from({ length: 12 }, (_, i) => T(4, 1 + i * 0.5));
  const ticks = Array.from({ length: 6 }, (_, i) => T(4, 2 + i));
  const coins = [0, 1, 2, 3].map((i) => T(5, i));
  const pins = [T(0, 2), T(0, 2.5), T(0, 3)]; // Basra, Samawah, Karbala

  const ev = {
    open: 0.0, title: T(0, 0), mw: T(0, 1), pins, cities: T(1, 0),
    house: T(2, 0), full: T(2, 3.5), waste: T(3, 0),
    connect: T(4, 0), dots, ticks, coins, sell: T(5, 0),
    study: T(6, 0), law: T(6, 2),
    tip: T(7, 0), logo: T(8, 0), cta: T(8, 2), link: T(9, 0),
  };
  const markers = {
    title: { t: ev.title + 0.0001, sync: 'a' }, mw: { t: ev.mw, sync: 'av' }, house: { t: ev.house, sync: 'av' },
    full: { t: ev.full, sync: 'av' }, connect: { t: ev.connect, sync: 'av' }, sell: { t: ev.sell, sync: 'av' },
    study: { t: ev.study, sync: 'av' }, tip: { t: ev.tip, sync: 'av' }, logo: { t: ev.logo, sync: 'av' },
  };

  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, hook, fill, sparks, dots, ticks, coins, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
