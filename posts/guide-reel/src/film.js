// THE FILM (9:16) — a hand-drawn paper picture book: boiling pencil lines, hatching, torn-paper notes and tape.
// Four little product mascots in the guide's colours: battery (green, kWh), inverter (yellow, kW), panel (blue, W), EV charger (purple).
(function () {
  const U = globalThis.U, G = globalThis.G, UI = globalThis.UI, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, BEAT, ev, clock } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SF = G.SAFE, CX = SF.x + SF.w / 2;
  const FONT = 'Marhey', INK = '#2A2320';
  const COL = { battery: '#3FBF7A', inverter: '#F5C232', panel: '#4A97DD', ev: '#A86FDB' };
  const UNIT = { battery: 'kWh', inverter: 'kW', panel: 'W', ev: 'kW' };
  const IMG = { logos: {}, shots: [] };
  let LOGO = null;
  const popIn = (t, t0, d = 0.3, s = 2.2) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / d), s));
  const hop = (t, amp, ph = 0) => amp * Math.abs(Math.sin(Math.PI * clock.phase(t + ph)));
  const sqz = (t, t0, amp = 0.2, f = 2.4, d = 7) => { const x = t - t0; if (x < 0) return [1, 1]; const k = amp * Math.exp(-d * x) * Math.cos(2 * Math.PI * f * x); return [1 + k, 1 - k]; };

  // ---------- text: the handwritten Arabic font, with a soft paper outline ----------
  function txt(ctx, str, x, y, size, o = {}) {
    ctx.save(); ctx.font = `${o.weight || 800} ${size}px "${FONT}"`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
    ctx.direction = o.ltr ? 'ltr' : 'rtl'; ctx.globalAlpha = o.alpha == null ? 1 : o.alpha; ctx.lineJoin = 'round';
    if (o.stroke !== false) { ctx.strokeStyle = o.stroke || '#FFF8EA'; ctx.lineWidth = o.sw || size * 0.2; ctx.strokeText(str, x, y); }
    ctx.fillStyle = o.color || INK; ctx.fillText(str, x, y); ctx.restore();
  }
  function measure(ctx, str, size) { ctx.save(); ctx.font = `800 ${size}px "${FONT}"`; ctx.direction = 'rtl'; const w = ctx.measureText(str).width; ctx.restore(); return w; }
  // a caption on a torn paper note with tape, popping in
  function note(ctx, t, t0, str, x, y, size, o = {}) {
    const p = popIn(t, t0, 0.32); if (p <= 0) return;
    const w = measure(ctx, str, size) + size * 1.3, h = size * 1.75;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(p, p);
    G.tornPaper(ctx, -w / 2, -h / 2, w, h, { fill: o.bg || '#FFF8EA', seed: o.seed || 3, shadow: true });
    if (o.tape !== false) G.tape(ctx, -w / 2 + 30, -h / 2 - 8, 90, 30, -0.25, (o.seed || 3) + 1);
    txt(ctx, str, 0, size * 0.06, size, { stroke: false, color: o.color || INK });
    ctx.restore();
  }

  // ---------- the mascots ----------
  function face(ctx, x, y, s, t, mood, look = 0, seed = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const blink = (Math.floor((t + seed * 0.37) * 1.3) % 5 === 0) && ((t + seed * 0.37) * 1.3 % 1) < 0.12;
    for (const sg of [-1, 1]) {
      const ex = sg * 26 + look * 6;
      if (mood === 'happy') { G.line(ctx, [[ex - 12, 4], [ex, -8], [ex + 12, 4]], { lw: 6, seed: seed + sg, color: INK }); }
      else if (mood === 'dizzy') { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); for (let a = 0; a < 12; a += 0.3) { const r = a * 1.2; ctx.lineTo(ex + Math.cos(a + t * 8 * sg) * r, Math.sin(a + t * 8 * sg) * r); } ctx.stroke(); ctx.restore(); }
      else if (blink) G.line(ctx, [[ex - 10, 0], [ex + 10, 0]], { lw: 6, seed: seed + sg, color: INK });
      else { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex, 0, 10, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex + 3, -5, 4, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = 'rgba(240,120,130,0.5)'; ctx.beginPath(); ctx.ellipse(sg * 46, 18, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (mood === 'dizzy') G.ellipse(ctx, 0, 30, 10, 12, { fill: '#7A2E3A', lw: 3, seed });
    else { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 16, mood === 'happy' ? 16 : 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  const hatchOf = (c) => ({ color: G.tint(c, -0.45) + '55', gap: 8 });
  // feet at (x, y)
  function mascot(ctx, kind, x, y, s, t, o = {}) {
    const [sx, sy] = o.sq || [1, 1], c = COL[kind], seed = o.seed || 1, mood = o.mood || 'normal';
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * sx, s * sy);
    if (o.shadow !== false) { ctx.fillStyle = 'rgba(42,35,32,0.14)'; ctx.beginPath(); ctx.ellipse(0, 0, 90, 14, 0, 0, Math.PI * 2); ctx.fill(); }
    const wave = Math.sin(t * 7 + seed) * 0.5;
    const arms = (ax, ay) => { if (o.arms === false) return; G.limb(ctx, [[-ax, ay], [-ax - 30, ay - 20 - (o.cheer ? 40 : 0) + wave * 20], [-ax - 44, ay - 50 - (o.cheer ? 50 : 0)]], { color: c, lw: 16, seed: seed + 3 }); G.limb(ctx, [[ax, ay], [ax + 30, ay - 20 - (o.cheer ? 40 : 0) - wave * 20], [ax + 44, ay - 50 - (o.cheer ? 50 : 0)]], { color: c, lw: 16, seed: seed + 4 }); };
    G.limb(ctx, [[-30, -40], [-34, -4]], { color: G.tint(c, -0.25), lw: 18, seed: seed + 5 }); G.limb(ctx, [[30, -40], [34, -4]], { color: G.tint(c, -0.25), lw: 18, seed: seed + 6 });
    if (kind === 'battery') {
      arms(70, -150);
      G.rrect(ctx, -26, -262, 52, 28, 8, { fill: '#9AA3A0', lw: 4, seed: seed + 7 });
      G.rrect(ctx, -72, -244, 144, 214, 32, { fill: c, lw: 5, seed: seed + 8, hatch: hatchOf(c) });
      for (let i = 0; i < 3; i++) G.rrect(ctx, -44, -96 + i * -0 + i * 0, 88, 14, 6, { fill: '#C9F2D9', lw: 0, stroke: 'transparent', seed: seed + 9 + i, second: false }) || 0;
      for (let i = 0; i < 3; i++) G.rrect(ctx, -44, -110 + i * 24, 88, 14, 6, { fill: i < 2 ? '#C9F2D9' : '#8EDCB0', lw: 0, stroke: 'transparent', seed: seed + 12 + i, second: false });
      face(ctx, 0, -180, 1, t, mood, o.look, seed);
    } else if (kind === 'inverter') {
      arms(92, -110);
      G.rrect(ctx, -94, -214, 188, 186, 28, { fill: c, lw: 5, seed: seed + 8, hatch: hatchOf(c) });
      G.rrect(ctx, -62, -196, 124, 52, 12, { fill: '#2B3A35', lw: 4, seed: seed + 9 });
      txt(ctx, 'kW', 0, -169, 30, { stroke: false, color: '#7CF0B0', ltr: true });
      face(ctx, 0, -92, 1, t, mood, o.look, seed);
    } else if (kind === 'panel') {
      arms(100, -130);
      G.limb(ctx, [[0, -60], [0, -10]], { color: '#8D9699', lw: 14, seed: seed + 2 });
      G.poly(ctx, [[-110, -250], [110, -250], [124, -70], [-124, -70]], { fill: c, lw: 5, seed: seed + 8, hatch: hatchOf(c) });
      ctx.save(); ctx.strokeStyle = 'rgba(220,240,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath();
      for (const fx of [-0.33, 0.33]) { ctx.moveTo(fx * 110, -250); ctx.lineTo(fx * 124, -70); } ctx.moveTo(-117, -160); ctx.lineTo(117, -160); ctx.stroke(); ctx.restore();
      face(ctx, 0, -165, 0.95, t, mood, o.look, seed);
    } else if (kind === 'ev') {
      arms(62, -140);
      G.rrect(ctx, -60, -280, 120, 252, 30, { fill: c, lw: 5, seed: seed + 8, hatch: hatchOf(c) });
      G.rrect(ctx, -38, -258, 76, 40, 10, { fill: '#2B3A35', lw: 4, seed: seed + 9 });
      txt(ctx, '⚡', 0, -238, 26, { stroke: false, color: '#FFE36E', ltr: true });
      G.line(ctx, [[60, -120], [100, -100], [110, -40], [90, -10]], { lw: 8, seed: seed + 10, color: INK });
      G.rrect(ctx, 76, -20, 30, 26, 8, { fill: '#5A5F66', lw: 4, seed: seed + 11 });
      face(ctx, 0, -160, 0.9, t, mood, o.look, seed);
    }
    ctx.restore();
  }

  // ---------- backgrounds ----------
  function paper(ctx, tint) {
    G.bg(ctx, tint || '#F4EDE0');
    ctx.save(); ctx.strokeStyle = 'rgba(120,90,60,0.08)'; ctx.lineWidth = 2;
    for (let y = 140; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();
  }
  function floor(ctx, y = 1500) { G.line(ctx, [[-20, y], [W / 2, y - 6], [W + 20, y]], { lw: 6, seed: 2 }); }

  // ---------- SCENES ----------
  const pilePos = (p) => [SF.x + p.x * SF.w, 1490 - p.y * 330];
  function sPile(ctx, t) {
    paper(ctx); floor(ctx);
    const shake = t >= ev.lost ? Math.sin(t * 40) * 6 * pulse(t, ev.qs[Math.max(0, ev.qs.filter((q) => t >= q).length - 1)] || ev.lost, 6) : 0;
    for (const p of S.pile) {
      if (t < p.t - 0.6) continue;
      const [px, py] = pilePos(p), a = clamp((t - (p.t - 0.6)) / 0.6), e = a < 1 ? ease.inQuad(a) : 1;
      const y = lerp(-300, py, e), sq = sqz(t, p.t, 0.25);
      mascot(ctx, p.kind, px + shake, y, 0.68 * p.s, t, { rot: p.rot * e, sq, seed: p.seed, mood: t > ev.lost ? 'dizzy' : 'normal', shadow: false, arms: false });
    }
    note(ctx, t, ev.title, 'أكثر من 700 موديل!', CX, SF.y + 120, 78, { rot: -0.04, seed: 5 });
    note(ctx, t, ev.lost, 'وين ألقى اللي أريده؟', CX, SF.y + 330, 84, { rot: 0.03, seed: 7, bg: '#FFE7A8' });
    ev.qs.forEach((q, i) => { const p = popIn(t, q, 0.25); if (p <= 0) return; ctx.save(); ctx.translate(SF.x + SF.w * (0.25 + i * 0.25), 900 - i * 30); ctx.rotate((i - 1) * 0.25); ctx.scale(p, p); txt(ctx, '؟', 0, 0, 170, { color: ['#E4572E', '#3C8FD6', '#2FA866'][i] }); ctx.restore(); });
  }
  function sMagic(ctx, t) {
    paper(ctx, '#FFF3DA');
    const burst = pulse(t, ev.magic, 3);
    ctx.save(); ctx.globalAlpha = 0.6; G.rays(ctx, CX, 900, { n: 18, r0: 220, r1: 1300, color: '#FFD86B', lw: 50, alpha: 1, spin: t * 0.3 }); ctx.restore();
    // the products swirl up and away, sorted
    S.pile.forEach((p, i) => { const a = clamp((t - ev.magic) / 1.0), ang = i / S.pile.length * Math.PI * 2 + a * 5, r = lerp(520, 160, a) + 40 * Math.sin(i);
      if (a >= 1) return; mascot(ctx, p.kind, CX + Math.cos(ang) * r, 900 + Math.sin(ang) * r * 0.8, 0.32 * (1 - a * 0.6), t, { seed: p.seed, mood: 'happy', shadow: false, arms: false, rot: ang }); });
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + t; G.star(ctx, CX + Math.cos(a) * (300 + burst * 200), 900 + Math.sin(a) * (300 + burst * 200), 22 + 10 * burst, { fill: '#FFE36E', rot: a, seed: i }); }
    // the big guide button, pressed on the downbeat
    const pr = sqz(t, ev.magic, 0.18);
    ctx.save(); ctx.translate(CX, 900); ctx.scale(pr[0], pr[1]); ctx.rotate(-0.03);
    G.rrect(ctx, -330, -95, 660, 190, 60, { fill: '#F5A623', lw: 6, seed: 21, hatch: hatchOf('#F5A623') });
    txt(ctx, 'دليل شمسية 📚'.replace(' 📚', ''), 0, 6, 92, { stroke: false, color: '#3A2600' });
    ctx.restore();
    note(ctx, t, ev.sorted, 'رتّبناها لك!', CX, SF.y + 150, 96, { rot: -0.04, seed: 9, bg: '#DFF6E8' });
  }
  const shelfY = (i) => SF.y + 300 + i * 290;
  function sShelves(ctx, t) {
    paper(ctx);
    note(ctx, t, T(3), 'كل قسم بلونه', CX, SF.y + 90, 74, { rot: 0.02, seed: 11 });
    S.SHELVES.forEach((sh, i) => {
      const p = popIn(t, S.shelfT[i], 0.3); if (p <= 0) return; const y = shelfY(i);
      ctx.save(); ctx.translate(CX, y); ctx.scale(1, p);
      G.rrect(ctx, -SF.w / 2 + 10, 0, SF.w - 20, 26, 8, { fill: '#C89A68', lw: 5, seed: 30 + i, hatch: { color: 'rgba(90,50,20,0.25)', gap: 8 } });
      ctx.restore();
      // the label: a coloured tag with the unit
      const lp = popIn(t, S.shelfT[i] + 0.08, 0.3);
      if (lp > 0) { ctx.save(); ctx.translate(SF.x + SF.w - 170, y - 120); ctx.scale(lp, lp); ctx.rotate(0.04 * (i % 2 ? 1 : -1));
        G.rrect(ctx, -150, -62, 300, 124, 26, { fill: sh.col, lw: 5, seed: 40 + i, hatch: hatchOf(sh.col) });
        txt(ctx, sh.ar, 0, -18, 44, { stroke: false, color: '#FFFFFF' });
        txt(ctx, sh.unit, 0, 32, 38, { stroke: false, color: '#FFFFFF', ltr: true });
        ctx.restore(); }
    });
    // items fly from the bottom into the shelves
    S.fly.forEach((f, j) => { const a = clamp((t - (f.t - 0.35)) / 0.35); if (a <= 0) return; const tx = SF.x + 110 + f.slot * 175, ty = shelfY(f.shelf) - 2, e = ease.outQuad(a);
      const x = lerp(CX, tx, e), y = lerp(H + 100, ty, e) - Math.sin(a * Math.PI) * 220, sq = sqz(t, f.t, 0.22);
      mascot(ctx, S.SHELVES[f.shelf].kind, x, y, 0.48, t, { sq, seed: 60 + j, mood: 'happy', look: 0, shadow: false, arms: a >= 1 }); });
  }
  function sizeRow(ctx, t, kind, list, scales, unit, col, title) {
    paper(ctx, '#F7F0E2'); floor(ctx, 1460);
    note(ctx, t, list[0][1], title, CX, SF.y + 110, 76, { rot: -0.03, seed: 13 });
    list.forEach(([v, t0], i) => {
      const p = popIn(t, t0, 0.35, 2.6); if (p <= 0) return;
      const x = SF.x + 110 + i * (SF.w - 220) / 3, s = scales[i] * 1.45 * p, sq = sqz(t, t0, 0.2);
      mascot(ctx, kind, x, 1460 - hop(t, 18, i * 0.12) * (t > t0 + 0.4 ? 1 : 0), s, t, { sq, seed: 80 + i, mood: i === list.length - 1 ? 'happy' : 'normal', cheer: i === list.length - 1 });
      const tp = popIn(t, t0 + 0.08, 0.3);
      if (tp > 0) { ctx.save(); ctx.translate(x, 1460 - 300 * scales[i] * 1.45 - 90 - (i % 2) * 70); ctx.scale(tp, tp); G.rrect(ctx, -86, -38, 172, 76, 38, { fill: col, lw: 5, seed: 90 + i });
        txt(ctx, `${v} ${unit}`, 0, 3, 40, { stroke: false, color: '#FFFFFF', ltr: true }); ctx.restore(); }
    });
  }
  function sSizes(ctx, t) {
    if (t < ev.sizesI) sizeRow(ctx, t, 'battery', S.batSizes, [0.62, 0.8, 0.98, 1.18], 'kWh', COL.battery, 'البطاريات بالأخضر: kWh');
    else sizeRow(ctx, t, 'inverter', S.invSizes, [0.6, 0.78, 0.96, 1.15], 'kW', '#E0A814', 'الانفرترات بالأصفر: kW');
  }
  function sBrands(ctx, t) {
    paper(ctx, '#FBF5EA');
    S.stickers.forEach((s, i) => {
      const p = t < s.t ? 0 : 1 + 0.6 * Math.exp(-14 * (t - s.t)) * Math.cos((t - s.t) * 30); if (t < s.t) return;
      const img = IMG.logos[s.k], col = i % 3, row = Math.floor(i / 3), x = SF.x + SF.w * (0.18 + col * 0.32), y = row < 3 ? 380 + row * 150 : 1160 + (row - 3) * 150;
      ctx.save(); ctx.translate(x, y); ctx.rotate(s.rot); ctx.scale(Math.max(0.8, p), Math.max(0.8, p));
      G.rrect(ctx, -135, -56, 270, 112, 22, { fill: '#FFFFFF', lw: 4, seed: 100 + i });
      if (img) { const r = Math.min(220 / img.width, 76 / img.height); ctx.drawImage(img, -img.width * r / 2, -img.height * r / 2, img.width * r, img.height * r); }
      G.tape(ctx, -40, -80, 80, 28, 0.1, 110 + i);
      ctx.restore();
    });
    note(ctx, t, ev.brands, '32 ماركة… بشعاراتها', CX, 860, 92, { rot: -0.03, seed: 15, bg: '#FFE7A8' });
    note(ctx, t, ev.brands + BEAT * 4, 'اضغط الشعار وشوف موديلاتها', CX, 1010, 54, { rot: 0.02, seed: 16, tape: false });
  }
  const TAPS = [[75, 325], [112, 489]];
  function shotScreen(ctx, w, h, t) {
    const k = t < ev.tap1 ? 0 : t < ev.tap2 ? 1 : 2, img = IMG.shots[k];
    ctx.fillStyle = '#0d1412'; ctx.fillRect(0, 0, w, h);
    if (img) ctx.drawImage(img, 0, 0, w, w * img.height / img.width);
    UI.tap(ctx, TAPS[0][0], TAPS[0][1], t, ev.tap1, { color: 'rgba(255,211,78,0.75)', size: 70 });
    UI.tap(ctx, TAPS[1][0], TAPS[1][1], t, ev.tap2, { color: 'rgba(61,220,132,0.75)', size: 70 });
  }
  function sPhone(ctx, t) {
    paper(ctx, '#EEF6EF');
    const up = ease.outBack(clamp((t - ev.phone) / 0.45), 1.3);
    UI.phone(ctx, CX + 40, lerp(H + 700, 1080, up), 1130, shotScreen, t, { rot: lerp(0.12, 0.015, up), dark: true });
    // the finger
    const tgt = t < ev.tap2 - 0.35 ? TAPS[0] : TAPS[1], tt = t < ev.tap2 - 0.35 ? ev.tap1 : ev.tap2;
    if (t > ev.phone + 0.4 && t < ev.found + 0.2) { const sc = 1130 / 892 * 0.93, fx = CX + 40 + (tgt[0] - 206) * sc, fy = 1080 + (tgt[1] - 446) * sc; const d = clamp(Math.abs(t - tt) / 0.3);
      const oy = d * 60; G.limb(ctx, [[fx + 6, fy + 10 + oy], [fx + 14, fy + 120 + oy]], { color: '#F6D2AE', lw: 34, seed: 120 }); G.ellipse(ctx, fx + 40, fy + 190 + oy, 70, 80, { fill: '#F6D2AE', lw: 5, seed: 121 }); G.rrect(ctx, fx - 20, fy + 260 + oy, 120, 200, 30, { fill: '#3C8FD6', lw: 5, seed: 122 }); }
    note(ctx, t, ev.phone + 0.1, 'اضغط القسم… ثم الحجم', CX, SF.y + 80, 66, { rot: -0.03, seed: 17 });
    if (t >= ev.found) note(ctx, t, ev.found, 'لقيتها!', SF.x + 170, 1330, 90, { rot: -0.1, seed: 18, bg: '#DFF6E8' });
    mascot(ctx, 'battery', SF.x + 110, 1530 - hop(t, 20), 0.55, t, { mood: t >= ev.found ? 'happy' : 'normal', cheer: t >= ev.found, seed: 130 });
  }
  function sStats(ctx, t) {
    paper(ctx);
    const rows = [['موديل', 704, COL.battery], ['موديل بسعر التاجر', 36, '#E0A814'], ['ماركة', 32, COL.panel]];
    rows.forEach(([lab, n, col], i) => { const t0 = ev.stats[i], p = popIn(t, t0, 0.35); if (p <= 0) return; const v = Math.round(n * ease.outCubic(clamp((t - t0) / 0.45)));
      ctx.save(); ctx.translate(CX, SF.y + 260 + i * 330); ctx.rotate((i - 1) * 0.03); ctx.scale(p, p);
      G.tornPaper(ctx, -380, -130, 760, 260, { fill: '#FFF8EA', seed: 140 + i, shadow: true });
      txt(ctx, String(v), 250, 0, 140, { stroke: false, color: col, ltr: true });
      txt(ctx, lab, 50, 8, 56, { stroke: false, align: 'right' });
      ctx.restore(); });
  }
  function sEnd(ctx, t) {
    paper(ctx, '#FFF3DA');
    const p = popIn(t, ev.logo, 0.4);
    if (LOGO && p > 0) { const s = 400 * p; ctx.save(); ctx.translate(CX, SF.y + 250); ctx.rotate((1 - p) * 0.3); ctx.drawImage(LOGO, -s / 2, -s / 2 * (LOGO.height / LOGO.width), s, s * (LOGO.height / LOGO.width)); ctx.restore(); }
    note(ctx, t, ev.cta, 'دليل المنتجات والأسعار', CX, SF.y + 590, 76, { rot: -0.03, seed: 19, bg: '#FFE7A8' });
    note(ctx, t, ev.cta + BEAT, 'الزر الذهبي في الصفحة الرئيسية', CX, SF.y + 730, 50, { rot: 0.02, seed: 20, tape: false });
    note(ctx, t, ev.link, 'xferidx.github.io/Shamsiastore/c', CX, SF.y + 860, 42, { seed: 22, tape: false });
    ['battery', 'inverter', 'panel', 'ev'].forEach((k, i) => mascot(ctx, k, SF.x + 90 + i * (SF.w - 180) / 3, 1520 - hop(t, 26, i * 0.14), 0.55, t, { mood: 'happy', cheer: Math.floor((t - ev.logo) / BEAT + i) % 2 === 0, seed: 150 + i }));
  }

  const SCENES = [[0, sPile], [T(2), sMagic], [T(3), sShelves], [T(5), sSizes], [T(7), sBrands], [T(9), sPhone], [T(11), sStats], [T(12), sEnd]];
  Studio.film({
    async init() {
      try { await Studio.loadFont(FONT, 'assets/Marhey.ttf', '800'); } catch (e) { console.error('font', String(e)); }
      const files = { deye: 'deye.svg', growatt: 'growatt.webp', longi: 'longi.svg', jinko: 'jinko.webp', pylontech: 'pylontech.svg', srne: 'srne.webp', livoltek: 'livoltek.webp', dyness: 'dyness.svg', goodwe: 'goodwe.svg', sungrow: 'sungrow.svg', solis: 'solis.webp', felicity: 'felicity.webp', must: 'must.webp', aiko: 'aiko.svg', hithium: 'hithium.svg', zetara: 'zetara.webp' };
      for (const [k, f] of Object.entries(files)) { try { IMG.logos[k] = await Studio.loadImage('assets/logos/' + f); } catch (e) { console.error('logo', k); } }
      for (const f of ['s1', 's2', 's3']) { try { IMG.shots.push(await Studio.loadImage('assets/' + f + '.png')); } catch (e) { console.error('shot', f); } }
      try { LOGO = await Studio.loadImage('assets/logo-full.webp'); } catch (e) { LOGO = null; }
    },
    draw(ctx, t) {
      let k = 0; for (let i = 0; i < SCENES.length; i++) if (t >= SCENES[i][0]) k = i;
      const t0 = SCENES[k][0], b = k && t - t0 < 0.3 ? 1 + 0.05 * (1 - ease.outCubic((t - t0) / 0.3)) : 1;
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(b, b); ctx.translate(-W / 2, -H / 2); SCENES[k][1](ctx, t); ctx.restore();
    },
    post: { paper: 0.45, vignette: 0.22, grain: 0.05 },
    fadeOut: 0.9,
  });
})();
