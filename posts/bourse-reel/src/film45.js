import { film, E, words, pills, graph, lockup, panel, tw, kick, spring, env } from '/engine/index.js';
export default film({
  size: [1080, 1350], duration: 16.5,
  async build(F) {
    const board = await F.tex('assets/board.jpg');
    const Q1 = [0, 0], GR = [5200, 0], PL = [5200, -2600], BD = [9400, -2600], END = [9400, 0];
    // 1 · the question in the dark
    F.world(0, { dots: 1, silk: 0 }, .01); F.cam(0, { at: Q1, yaw: .03 }); F.cam(2.6, { at: Q1, yaw: -.03, dist: .95, ease: E.lin }); F.dot(0, [380, 520]);
    F.scene(Q1, [0, 3.1], G => {
      const a = words(G, 'شكد سعر', 140, { at: [.4, .8], y: 110, mode: 'lit' });
      const b = words(G, 'البطارية اليوم؟', 140, { at: [1.2, 1.6], y: -90, mode: 'lit', keep: .5 });
      F.dot(.4, a.top(0), { arc: 80 }); F.dot(.8, a.top(1), { arc: 70 }); F.dot(1.2, b.top(0), { arc: 70 }); F.dot(1.6, b.top(1), { arc: 70 }); F.dot(2.1, b.top(1, 1.8), { ease: E.outC }); F.dot(2.5, b.end(-1, 30), { ease: E.inC }); [.4, .8, 1.2, 1.6].forEach(t => F.tap(t)); F.hit(2.5, { R: 520 });
    });
    // 2 · every dealer has a price: the curve falls, old prices struck out
    F.dive(3, { silk: 1, dots: 0, gain: .9 }); F.cam(3, { at: GR, dist: .35 }); F.cam(3.6, { at: GR, ease: E.out5 }); F.cam(6.6, { at: GR, yaw: -.06, dist: .96, ease: E.lin });
    F.dot(3, F.abs(GR, 0, 700));
    F.scene(GR, [3, 7.2], G => {
      const t = words(G, 'كل تاجر بسعر', 120, { at: [3.6, 4, 4.4], y: 470, mode: 'pop', out: 6.9 });
      const g = graph(G, { p0: [330, 220], p3: [-330, -300], draw: 4.5, ride: [5, 6.3], ghosts: ['3,050,000', '2,800,000'] });
      F.walk(t); F.dot(5, g.start, { arc: 140, ease: E.inC }); F.hit(5, { R: 300 }); F.ride(5, 6.3, g.curve); F.hit(6.3, { R: 420, p: 1 });
      const low = words(G, '2,450,000', 110, { at: 6.35, y: -470, mode: 'grow', keep: .5, out: 6.95 });
    });
    // 3 · three kinds, every day
    F.travel(7, 7.5, { at: PL }, F.abs(PL, 0, 500));
    F.scene(PL, [7, 9.9], G => {
      const P = pills(G, [{ s: 'بطاريات', at: 8, act: 'hit' }, { s: 'انفرترات', at: 8.5, act: 'sink' }, { s: 'ألواح', at: 9, act: 'light' }], { from: 7.6, out: 9.6, size: 58, gap: 26 });
      F.dot(7.6, F.abs(PL, 0, 60), { ease: E.inC }); F.hit(7.6);
      P.pills.forEach((p, i) => { F.cam(p.at - .3, { at: P.pills[Math.max(0, i - 1)].at0, yaw: .04, dist: .97, ease: E.lin }); F.cam(p.at + .04, { at: p.at0, dist: .93, ease: E.ioC }); F.dot(p.at, p.top, { arc: 170, ease: E.inQ }); F.hit(p.at, { R: 320 }); });
    });
    // 4 · the real board on glass (the turn)
    F.travel(9.6, 10.1, { at: BD, dist: 1 }, F.abs(BD, 0, 600)); F.cam(12, { at: BD, yaw: -.05, dist: .94, ease: E.lin });
    F.scene(BD, [9.6, 12.7], G => {
      const W0 = 860, H0 = 1075, p = panel(W0, H0, 34, { map: board, order: 6 }); G.add(p);
      F.dot(10.5, F.abs(BD, 0, 540), { arc: 120, ease: E.inC }); F.slam(10.5, { R: 1100 });
      F.dot(11.4, F.abs(BD, 300, -420), { arc: 90 }); F.dot(12.35, F.abs(BD, 0, 0), { ease: E.ioC });
      return t => { const k = kick(t - 10.5, 3, .3), on = tw(t, 9.9, .35), gone = tw(t, 12.1, .3, E.inQ);
        p.set({ x: 0, y: -k * 26, z: 0, s: (1 - gone * .85) * (.96 + on * .04), a: on * (1 - gone), e: .7 + (t > 10.5 ? 1.6 * Math.exp(-(t - 10.5) * 2) : 0), gray: t < 10.5 ? .9 : .9 * Math.exp(-(t - 10.5) * 6), rx: k * .12, ry: Math.sin(t * .6) * .04 }); };
    });
    F.world(12.3, { silk: 0, dots: 1 }, .25);
    // 5 · the end
    F.travel(12.55, 13.2, { at: END }, F.abs(END, 0, 420)); F.cam(16.5, { at: END, dist: .96, ease: E.lin }); F.world(13.6, { silk: 1, dots: 0 }, .04);
    F.scene(END, [12.6, 99], G => { lockup(G, 'بورصة', 'شمسية', { at: 13.6, tag: 'أسعار العراق كل يوم', hop: 15.4, size: 150 }); });
    F.fade(16.1, 16.5);
  }
});
