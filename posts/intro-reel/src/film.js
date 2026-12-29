import { film, E, words, pills, prompt, lockup, panel, tw, kick } from '/engine/index.js';
export default film({
  size: [1080, 1920], duration: 40,
  async build(F) {
    const tex = {}; for (const n of ['cards', 'gauge', 'installers', 'directory']) tex[n] = await F.tex(`assets/${n}.png`);
    const Q = [0, 0], PL = [5200, 0], NM = [5200, -2600], CA = [9400, -2600], GA = [9400, 0], PR = [13600, 0], IN = [13600, -2600], DI = [17800, -2600], END = [17800, 0];
    // a real screenshot on glass: grey and asleep until the dot hits it, then it lights up; it shrinks away at `out`
    const shot = (G, map, w, h, y, on, hit, out) => { const p = panel(w, h, 34, { map, order: 6 }); G.add(p);
      return t => { const k = kick(t - hit, 3, .3), a = tw(t, on, .35), g = tw(t, out, .35, E.inQ);
        p.set({ x: 0, y: y - k * 24, z: 0, s: (1 - g * .85) * (.96 + a * .04), a: a * (1 - g), e: .7 + (t > hit ? 1.6 * Math.exp(-(t - hit) * 2) : 0), gray: t < hit ? .9 : .9 * Math.exp(-(t - hit) * 6), rx: k * .1, ry: Math.sin(t * .6) * .035 }); }; };

    // 1 · the question (0–4)
    F.world(0, { dots: 1, silk: 0 }, .01); F.cam(0, { at: Q, yaw: .03 }); F.cam(3.6, { at: Q, yaw: -.03, dist: .95, ease: E.lin }); F.dot(0, [380, 520]);
    F.scene(Q, [0, 4.1], G => {
      const a = words(G, 'تفكر تركّب', 140, { at: [.5, 1], y: 110, mode: 'lit' }), b = words(G, 'طاقة شمسية؟', 150, { at: [1.5, 2], y: -90, mode: 'lit', keep: .5 });
      [[.5, a.top(0)], [1, a.top(1)], [1.5, b.top(0)], [2, b.top(1)]].forEach(([t, q]) => { F.dot(t, q, { arc: 70 }); F.tap(t); });
      F.dot(2.6, b.top(1, 1.8), { ease: E.outC }); F.dot(3, b.end(-1, 30), { ease: E.inC }); F.hit(3, { R: 560 });
    });
    // 2 · too many questions (4–9.5)
    F.dive(4, { silk: 1, dots: 0, gain: .9 }); F.cam(4, { at: PL, dist: .35 }); F.cam(4.6, { at: PL, ease: E.out5 }); F.dot(4, F.abs(PL, 0, 700));
    F.scene(PL, [4, 9.6], G => {
      const h = words(G, 'أسئلة كثيرة…', 110, { at: 4.6, y: 360, mode: 'pop', out: 5.6 });
      const P = pills(G, [{ s: 'السعر', at: 6, act: 'hit' }, { s: 'الكفالة', at: 6.6, act: 'sink' }, { s: 'المواصفات', at: 7.2, act: 'circle' }, { s: 'التاجر', at: 7.8, act: 'spin' }, { s: 'الفني', at: 8.4, act: 'light' }], { from: 5.5, out: 9.2, size: 60, gap: 28 });
      F.dot(5.1, F.abs(PL, 0, 300), { arc: 60 }); F.dot(5.5, F.abs(PL, 0, 60), { ease: E.inC }); F.hit(5.5);
      P.pills.forEach((p, i) => { F.cam(p.at - .3, { at: P.pills[Math.max(0, i - 1)].at0, yaw: .04, dist: .97, ease: E.lin }); F.cam(p.at + .04, { at: p.at0, dist: .93, ease: E.ioC }); F.dot(p.at, p.top, { arc: 160, ease: E.inQ }); F.hit(p.at, { R: 320 }); });
      F.ride(7.22, 7.78, P.circle(2, 7.22, 7.78)); F.dot(9.1, F.abs(P.pills[4].top, 0, 160), { ease: E.outC });
    });
    // 3 · the answer: Shamsia (9.5–13)
    F.travel(9.3, 9.9, { at: NM }, F.abs(NM, 0, 520)); F.cam(12.8, { at: NM, dist: .95, ease: E.lin });
    F.scene(NM, [9.4, 13.2], G => {
      const n = words(G, 'شمسية', 260, { at: 10.4, y: 120, mode: 'grow', keep: .5, out: 12.9 });
      const s = words(G, 'كل السوق بمكان واحد', 96, { at: [11.2, 11.5, 11.8, 12.1], y: -120, mode: 'lit', out: 12.9 });
      F.dot(10.4, n.top(0), { arc: 140, ease: E.inC }); F.slam(10.4, { R: 1000 }); F.walk(s);
    });
    // 4 · compare dealers' prices (13–18)
    F.travel(12.9, 13.5, { at: CA }, F.abs(CA, 0, 700)); F.cam(17.6, { at: CA, yaw: -.05, dist: .95, ease: E.lin });
    F.scene(CA, [12.9, 18.2], G => {
      const tl = words(G, 'قارن أسعار التجار', 104, { at: [13.6, 14, 14.4], y: 640, mode: 'pop', out: 17.7 });
      F.walk(tl); F.dot(15, F.abs(CA, 0, 320), { arc: 120, ease: E.inC }); F.slam(15, { R: 1000 });
      F.dot(16.2, F.abs(CA, -220, -240), { arc: 80 }); F.dot(17.2, F.abs(CA, 220, 100), { arc: 80 }); F.tap(16.2); F.tap(17.2);
      return shot(G, tex.cards, 600, 990, -150, 13.6, 15, 17.7);
    });
    // 5 · the calculator (18–22.5)
    F.travel(17.8, 18.4, { at: GA }, F.abs(GA, 0, 600)); F.cam(22.2, { at: GA, yaw: .05, dist: .95, ease: E.lin });
    F.scene(GA, [17.8, 22.7], G => {
      const a = words(G, 'احسب منظومتك', 120, { at: [18.6, 19], y: 560, mode: 'pop', out: 22.2 }), b = words(G, 'بالأمبير', 120, { at: 19.4, y: 410, mode: 'grow', keep: .5, out: 22.2 });
      const c = words(G, 'مجاناً وبدون تسجيل', 80, { at: [20.8, 21.1, 21.4], y: -480, mode: 'lit', out: 22.2 });
      F.walk(a); F.dot(19.4, b.top(0)); F.dot(20, F.abs(GA, 0, 230), { arc: 100, ease: E.inC }); F.hit(20, { R: 700 });
      F.ride(20.1, 20.7, u => F.abs(GA, Math.cos(Math.PI * (1 - u * .35)) * -300, -60 + Math.sin(Math.PI * (1 - u * .35)) * 300)); F.walk(c);
      return shot(G, tex.gauge, 760, 568, -40, 18.4, 20, 22.2);
    });
    // 6 · ask the dealer directly (22.5–27)
    F.travel(22.3, 22.9, { at: PR }, F.abs(PR, 0, 500)); F.cam(26.8, { at: PR, yaw: -.05, dist: .95, ease: E.lin });
    F.scene(PR, [22.3, 27.2], G => {
      const box = prompt(G, { y: 120, label: 'أنت', at: 23, out: 25.9 }); box.ask({ w: ['أريد', 'بطارية', '16 kWh'], at: [23.6, 24, 24.4] }, 25.1); F.hit(25.12, { R: 700 });
      const w1 = words(G, 'تواصل مع التاجر', 120, { at: [25.6, 26], y: 120, mode: 'pop', out: 26.9 }), w2 = words(G, 'مباشرة عبر واتساب', 96, { at: [26.2, 26.4, 26.6], y: -60, mode: 'lit', out: 26.9 });
      F.dot(25.6, w1.top(0), { arc: 90 }); F.walk(w2);
    });
    // 7 · installers ranked (27–31)
    F.world(27, { dots: 1, silk: 0 }, .4); F.travel(26.9, 27.5, { at: IN }, F.abs(IN, 0, 700)); F.cam(30.7, { at: IN, yaw: .05, dist: .95, ease: E.lin });
    F.scene(IN, [26.9, 31.2], G => {
      const tl = words(G, 'فنيين مرتّبين بالتقييم', 96, { at: [27.6, 28, 28.4], y: 640, mode: 'pop', out: 30.8 }); F.walk(tl);
      F.dot(29, F.abs(IN, 0, 300), { arc: 120, ease: E.inC }); F.slam(29, { R: 900 }); F.dot(29.8, F.abs(IN, -200, 40), { arc: 90 }); F.tap(29.8); F.dot(30.5, F.abs(IN, 180, -260), { arc: 90 }); F.tap(30.5);
      return shot(G, tex.installers, 620, 963, -150, 27.6, 29, 30.8);
    });
    // 8 · for companies (31–35.5): the colour changes from the dot
    F.travel(30.9, 31.4, { at: DI }, F.abs(DI, 0, 640)); F.world(31.4, { silk: 1, dots: 0, gain: .9 }, .04); F.cam(35.2, { at: DI, yaw: -.05, dist: .95, ease: E.lin });
    F.scene(DI, [30.9, 35.7], G => {
      const a = words(G, 'للشركات والتجار', 120, { at: [31.6, 32], y: 640, mode: 'pop', keep: .5, out: 35.2 });
      const b = words(G, 'اعرض منتجاتك لكل العراق', 84, { at: [33.2, 33.5, 33.8, 34.1], y: -470, mode: 'lit', out: 35.2 });
      const c = words(G, 'التسجيل مجاني', 96, { at: [34.5, 34.8], y: -600, mode: 'pop', out: 35.2 });
      F.dot(32.4, a.end(-1, 30), { arc: 80 }); F.wipe(32.4, { pal: 'blue' }); F.hit(32.4, { R: 900 }); F.walk(b); F.dot(34.8, c.top(1));
      return shot(G, tex.directory, 520, 808, 60, 31.8, 32.4, 35.2);
    });
    F.world(35.5, { pal: 'amber', silk: 0, dots: 1 }, .04);
    // 9 · the end (35.5–40)
    F.travel(35.4, 36, { at: END }, F.abs(END, 0, 420)); F.cam(40, { at: END, dist: .96, ease: E.lin }); F.world(36.4, { silk: 1, dots: 0 }, .04);
    F.scene(END, [35.4, 99], G => { lockup(G, 'شمسية', 'ستور', { at: 36.4, tag: 'سوق الطاقة الشمسية في العراق', hop: 38.4, size: 150 });
      words(G, 'xferidx.github.io/Shamsiastore', 50, { at: 37.4, y: -330, mode: 'pop' }); });
    F.fade(39.5, 40);
  }
});
