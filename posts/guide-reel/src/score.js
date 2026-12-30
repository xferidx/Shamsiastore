// SHAMSIA GUIDE — a cute paper picture-book reel (9:16) for the new product guide (c/).
// A messy pile of 700 models → the guide sorts them onto coloured shelves → sizes line up small to big →
// brand-logo stickers → the real guide page on a phone → numbers → logo. One timeline for music AND picture.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const { m, makeClock, placeBar, makeChords } = MU;

  const FPS = 30;
  const FORMAT = '9:16';
  const STYLE = 'paper';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const clock = makeClock({ bpm: 110, offset: 0 });
  const { T, BEAT, BAR } = clock; // 1 beat ≈ 0.545 s, 1 bar ≈ 2.18 s
  const DURATION = T(14);         // ≈ 30.5 s

  const S = {
    pile: [0, T(2)], magic: [T(2), T(3)], shelves: [T(3), T(5)], sizes: [T(5), T(7)],
    brands: [T(7), T(9)], phone: [T(9), T(11)], stats: [T(11), T(12)], end: [T(12), DURATION],
  };

  const { chords, chordAt } = makeChords(clock, {
    G: { notes: ['G3', 'B3', 'D4'], bass: 'G1' }, Em: { notes: ['G3', 'B3', 'E4'], bass: 'E2' },
    C: { notes: ['G3', 'C4', 'E4'], bass: 'C2' }, D: { notes: ['F#3', 'A3', 'D4'], bass: 'D2' },
    Am: { notes: ['A3', 'C4', 'E4'], bass: 'A1' },
  }, [
    [0, 0, 4, 'Em'], [1, 0, 4, 'C'], [2, 0, 4, 'D'], [3, 0, 4, 'G'], [4, 0, 4, 'D'],
    [5, 0, 4, 'Em'], [6, 0, 4, 'C'], [7, 0, 4, 'G'], [8, 0, 4, 'D'], [9, 0, 4, 'Em'],
    [10, 0, 4, 'C'], [11, 0, 4, 'Am'], [11, 2, 2, 'D'], [12, 0, 4, 'G'], [13, 0, 4, 'G'],
  ]);

  // the hook: a sing-song ukulele line (8th grid: [note, start8th, dur8ths])
  const HK = {
    a: [['D5', 0, 1], ['G5', 1, 1], ['B5', 2, 2], ['A5', 4, 1], ['G5', 5, 1], ['E5', 6, 2]],
    b: [['C5', 0, 1], ['E5', 1, 1], ['G5', 2, 2], ['F#5', 4, 1], ['E5', 5, 1], ['D5', 6, 2]],
    c: [['B4', 0, 1], ['D5', 1, 1], ['G5', 2, 1], ['A5', 3, 1], ['B5', 4, 2], ['D6', 6, 2]],
  };
  const hook = [...placeBar(clock, HK.a, 3), ...placeBar(clock, HK.b, 4), ...placeBar(clock, HK.a, 9), ...placeBar(clock, HK.b, 10),
    ...placeBar(clock, HK.c, 12)];
  const quiz = [...placeBar(clock, [['E5', 0, 1], ['D5', 2, 1], ['B4', 4, 1], ['G4', 6, 2]], 1)]; // the confused bar

  // the pile: products of four kinds tumble in on 8ths
  const KINDS = ['battery', 'inverter', 'panel', 'ev'];
  const pile = [];
  { const r = U.mulberry32(5); for (let i = 0; i < 22; i++) pile.push({ kind: KINDS[i % 4], x: 0.16 + r() * 0.62, y: r(), rot: (r() - 0.5) * 1.2, s: 0.75 + r() * 0.35, t: T(0, 0.5 + (i % 8) * 0.5) + Math.floor(i / 8) * 0.03, seed: 40 + i }); }

  const SHELVES = [
    { kind: 'battery', ar: 'البطاريات', unit: 'kWh', col: '#2FA866' },
    { kind: 'inverter', ar: 'الانفرترات', unit: 'kW', col: '#F2B21B' },
    { kind: 'panel', ar: 'الألواح', unit: 'W', col: '#3C8FD6' },
    { kind: 'ev', ar: 'شواحن السيارات', unit: 'kW', col: '#9B5FD0' },
  ];
  const shelfT = SHELVES.map((_, i) => T(3, i));            // a shelf stamps in on each beat
  const fly = Array.from({ length: 12 }, (_, i) => ({ shelf: i % 4, slot: Math.floor(i / 4), t: T(4, i * 0.33) })); // items fly to shelves (triplet feel)

  const batSizes = [[5, T(5, 0)], [10, T(5, 1)], [16, T(5, 2)], [32, T(5, 3)]];
  const invSizes = [[3, T(6, 0)], [6, T(6, 1)], [10, T(6, 2)], [20, T(6, 3)]];

  const LOGOS = ['deye', 'growatt', 'longi', 'jinko', 'pylontech', 'srne', 'livoltek', 'dyness', 'goodwe', 'sungrow', 'solis', 'felicity', 'must', 'aiko', 'hithium', 'zetara'];
  const stickers = [];
  { const r = U.mulberry32(9); LOGOS.forEach((k, i) => stickers.push({ k, t: T(7, 1 + i * 0.4), x: 0.1 + ((i * 0.37) % 0.8), y: 0.08 + (i / LOGOS.length) * 0.84 + (r() - 0.5) * 0.05, rot: (r() - 0.5) * 0.5 })); }

  const ev = {
    land: T(0, 0.5), title: T(0, 1), lost: T(1, 0),
    qs: [T(1, 1), T(1, 2), T(1, 3)],
    magic: T(2, 0), sorted: T(2, 2),
    sizesB: T(5, 0), sizesI: T(6, 0),
    brands: T(7, 0),
    phone: T(9, 0), tap1: T(9, 2), tap2: T(10, 0), found: T(10, 2),
    stats: [T(11, 0), T(11, 1), T(11, 2)],
    logo: T(12, 0), cta: T(12, 2), link: T(13, 0),
  };

  const markers = {
    land: { t: ev.land, sync: 'a' }, lost: { t: ev.lost, sync: 'a' }, magic: { t: ev.magic, sync: 'av' },
    shelves: { t: T(3), sync: 'av' }, sizes: { t: ev.sizesB, sync: 'av' }, inverters: { t: ev.sizesI, sync: 'av' },
    brands: { t: ev.brands, sync: 'av' }, phone: { t: ev.phone, sync: 'av' }, tap1: { t: ev.tap1, sync: 'av' }, tap2: { t: ev.tap2, sync: 'av' },
    stats: { t: ev.stats[0], sync: 'av' }, logo: { t: ev.logo, sync: 'av' },
  };

  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, BAR, S, m, chords, chordAt, hook, quiz, pile, SHELVES, shelfT, fly, batSizes, invSizes, stickers, ev, markers };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
