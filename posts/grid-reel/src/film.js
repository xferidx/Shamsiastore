// THE FILM (9:16) — a soft watercolour picture: washes of sky, a little house with panels, a grid pole, coins.
(function () {
  const U = globalThis.U, G = globalThis.G, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, BEAT, ev, clock } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SF = G.SAFE, CX = SF.x + SF.w / 2;
  const FONT = 'Lalezar', INK = '#2B3440';
  let LOGO = null;
  const popIn = (t, t0, d = 0.35, s = 2) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / d), s));
  const fadeIn = (t, t0, d = 0.3) => clamp((t - t0) / d);
  const hop = (t, a) => a * Math.abs(Math.sin(Math.PI * clock.phase(t)));

  function txt(ctx, str, x, y, size, o = {}) {
    ctx.save(); ctx.font = `${size}px "${FONT}"`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
    ctx.direction = o.ltr ? 'ltr' : 'rtl'; ctx.globalAlpha = o.alpha == null ? 1 : o.alpha; ctx.lineJoin = 'round';
    if (o.stroke !== false) { ctx.strokeStyle = o.stroke || 'rgba(255,252,244,0.95)'; ctx.lineWidth = o.sw || size * 0.18; ctx.strokeText(str, x, y); }
    ctx.fillStyle = o.color || INK; ctx.fillText(str, x, y); ctx.restore();
  }
  // a caption on a watercolour wash blob
  function wash(ctx, t, t0, str, x, y, size, col, o = {}) {
    const p = popIn(t, t0, 0.35, 1.6); if (p <= 0) return;
    ctx.save(); ctx.font = `${size}px "${FONT}"`; ctx.direction = 'rtl'; const w = ctx.measureText(str).width + size * 1.2; ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(p, p);
    G.rrect(ctx, -w / 2, -size * 0.8, w, size * 1.6, size * 0.6, { fill: col, lw: 0, stroke: 'transparent', seed: o.seed || 3 });
    txt(ctx, str, 0, size * 0.05, size, { color: o.color || INK, stroke: false });
    ctx.restore();
  }

  // ---------- scenery ----------
  function sky(ctx, t, tone = 0) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, tone ? '#F7E3C8' : '#CFE6F3'); g.addColorStop(0.6, tone ? '#FCEFD9' : '#EAF4F2'); g.addColorStop(1, '#F4EEDF');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // drifting clouds
    for (let i = 0; i < 3; i++) { const x = ((i * 420 + t * 18) % (W + 400)) - 200, y = 330 + i * 120;
      G.ellipse(ctx, x, y, 130, 46, { fill: 'rgba(255,255,255,0.75)', lw: 0, stroke: 'transparent', seed: 10 + i }); G.ellipse(ctx, x + 70, y - 24, 80, 40, { fill: 'rgba(255,255,255,0.75)', lw: 0, stroke: 'transparent', seed: 20 + i }); }
  }
  function sun(ctx, x, y, r, t) {
    ctx.save(); ctx.globalAlpha = 0.35; G.rays(ctx, x, y, { n: 14, r0: r * 1.25, r1: r * 2.2, color: '#F6B93B', lw: 16, spin: t * 0.25 }); ctx.restore();
    G.ellipse(ctx, x, y, r, r, { fill: '#F9C74F', lw: 0, stroke: 'transparent', seed: 31 });
    ctx.fillStyle = INK; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * r * 0.3, y - r * 0.08, r * 0.07, r * 0.1, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = r * 0.06; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y + r * 0.12, r * 0.26, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = 'rgba(240,120,110,0.45)'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * r * 0.5, y + r * 0.18, r * 0.12, r * 0.07, 0, 0, Math.PI * 2); ctx.fill(); }
  }
  function ground(ctx, y = 1440) { G.rrect(ctx, -40, y, W + 80, H - y + 60, 30, { fill: '#B9D99A', lw: 0, stroke: 'transparent', seed: 41 }); }
  // the house; (x,y) = bottom centre. Returns the panel and battery anchor points.
  function house(ctx, x, y, s, t) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.rrect(ctx, -170, -260, 340, 260, 10, { fill: '#F2D7B6', lw: 2, seed: 51 });
    G.poly(ctx, [[-200, -255], [0, -430], [200, -255]], { fill: '#D96C4E', lw: 2, seed: 52 });
    // panels on the roof
    ctx.save(); ctx.translate(-10, -350); ctx.rotate(-0.0);
    for (let i = 0; i < 3; i++) { const px = -120 + i * 82; G.poly(ctx, [[px, 20 - i * 0], [px + 74, 20], [px + 64 + 0, -28], [px + 8, -28]].map(([a, b]) => [a, b + (i - 1) * 0]), { fill: '#3E78B2', lw: 2, seed: 53 + i });
      const gl = 0.25 + 0.25 * Math.sin(t * 3 + i); ctx.fillStyle = `rgba(255,255,255,${gl})`; ctx.fillRect(px + 14, -20, 10, 34); }
    ctx.restore();
    G.rrect(ctx, -40, -140, 80, 140, 8, { fill: '#8C5A3C', lw: 2, seed: 56 });
    G.rrect(ctx, 70, -200, 70, 64, 6, { fill: '#BFE3F0', lw: 2, seed: 57 }); G.rrect(ctx, -140, -200, 70, 64, 6, { fill: '#BFE3F0', lw: 2, seed: 58 });
    ctx.restore();
  }
  function battery(ctx, x, y, s, lvl, t, glow = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (glow) { ctx.save(); ctx.globalAlpha = 0.4 * glow; G.ellipse(ctx, 0, -110, 150, 170, { fill: '#7BE0A0', lw: 0, stroke: 'transparent', seed: 61 }); ctx.restore(); }
    G.rrect(ctx, -26, -232, 52, 22, 6, { fill: '#8D9699', lw: 2, seed: 62 });
    G.rrect(ctx, -80, -215, 160, 215, 26, { fill: '#FFFFFF', lw: 3, seed: 63 });
    const h = 185 * clamp(lvl), c = lvl >= 1 ? '#2FA866' : '#5CC98A';
    if (h > 2) G.rrect(ctx, -66, -15 - h, 132, h, 16, { fill: c, lw: 0, stroke: 'transparent', seed: 64 });
    txt(ctx, Math.round(clamp(lvl) * 100) + '%', 0, -108, 54, { ltr: true, color: INK });
    ctx.restore();
  }
  function pole(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.rrect(ctx, -14, -620, 28, 620, 6, { fill: '#8A6A4F', lw: 2, seed: 71 });
    G.rrect(ctx, -110, -600, 220, 22, 6, { fill: '#8A6A4F', lw: 2, seed: 72 });
    for (const dx of [-90, 0, 90]) G.ellipse(ctx, dx, -612, 12, 14, { fill: '#DDE6EA', lw: 2, seed: 73 + dx });
    ctx.restore();
  }
  function meter(ctx, x, y, s, val, back) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    G.rrect(ctx, -110, -90, 220, 180, 24, { fill: '#EFF3F5', lw: 3, seed: 81 });
    G.rrect(ctx, -86, -62, 172, 64, 10, { fill: '#2B3440', lw: 0, stroke: 'transparent', seed: 82 });
    txt(ctx, String(Math.round(val)).padStart(5, '0'), 0, -30, 50, { ltr: true, color: '#7CF0B0', stroke: false });
    txt(ctx, back ? '◀ kWh' : 'kWh ▶', 0, 48, 34, { ltr: true, color: back ? '#2FA866' : '#7A8590', stroke: false });
    ctx.restore();
  }
  function coin(ctx, x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.scale(Math.abs(Math.cos(rot)) * 0.8 + 0.2, 1);
    G.ellipse(ctx, 0, 0, r, r, { fill: '#F5C542', lw: 3, seed: 91 }); G.ellipse(ctx, 0, 0, r * 0.72, r * 0.72, { fill: '#F9D769', lw: 2, seed: 92 });
    txt(ctx, 'د.ع', 0, 3, r * 0.6, { color: '#9A6B10', stroke: false });
    ctx.restore();
  }

  // ---------- scenes ----------
  const CITY = [['البصرة', 0.72, 0.8], ['السماوة', 0.42, 0.62], ['كربلاء', 0.24, 0.42]];
  function sNews(ctx, t) {
    sky(ctx, t, 1); sun(ctx, SF.x + SF.w - 150, SF.y + 120, 90, t);
    wash(ctx, t, ev.title, 'خبر من وزارة الكهرباء ⚡', CX, SF.y + 300, 70, 'rgba(255,214,140,0.85)', { rot: -0.03, seed: 5 });
    const p = t < ev.mw ? 0 : 1 + 0.25 * Math.exp(-10 * (t - ev.mw)) * Math.cos((t - ev.mw) * 22);
    if (p > 0) { const n = Math.round(800 * ease.outCubic(clamp((t - ev.mw) / 0.6)));
      ctx.save(); ctx.translate(CX, 760); ctx.scale(p, p); txt(ctx, n + ' ميغاواط', 0, 0, 160, { color: '#E07A1F' }); ctx.restore();
      txt(ctx, 'طاقة شمسية تدخل الخدمة في 2027', CX, 900, 56, { alpha: fadeIn(t, ev.mw + 0.2) }); }
    // a soft map strip with three pins
    const mp = fadeIn(t, ev.pins[0] - 0.3, 0.4);
    if (mp > 0) { ctx.save(); ctx.globalAlpha = mp; G.rrect(ctx, SF.x + 40, 1010, SF.w - 80, 460, 60, { fill: 'rgba(185,217,154,0.6)', lw: 0, stroke: 'transparent', seed: 9 }); ctx.restore();
      CITY.forEach(([name, fx, fy], i) => { const pp = popIn(t, ev.pins[i], 0.3, 2.6); if (pp <= 0) return; const x = SF.x + 40 + fx * (SF.w - 80), y = 1010 + fy * 400 - 40;
        ctx.save(); ctx.translate(x, y); ctx.scale(pp, pp); G.ellipse(ctx, 0, -40, 30, 30, { fill: '#E4572E', lw: 2, seed: 100 + i }); G.poly(ctx, [[-20, -26], [20, -26], [0, 10]], { fill: '#E4572E', lw: 0, stroke: 'transparent', seed: 110 + i });
        G.ellipse(ctx, 0, -40, 11, 11, { fill: '#FFFFFF', lw: 0, stroke: 'transparent', seed: 120 + i }); txt(ctx, name, 0, -100, 50); ctx.restore(); }); }
  }
  const HX = SF.x + SF.w * 0.38, HY = 1440;
  function sFull(ctx, t) {
    sky(ctx, t); ground(ctx); sun(ctx, SF.x + SF.w - 140, SF.y + 120, 80, t);
    const hp = popIn(t, ev.house, 0.4, 1.8);
    if (hp > 0) house(ctx, HX, HY, 1.35 * hp, t);
    // sun beams into the panels
    if (t > ev.house + 0.3) { ctx.save(); ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 6); ctx.strokeStyle = '#F6B93B'; ctx.lineWidth = 12; ctx.setLineDash([30, 26]); ctx.lineDashOffset = -t * 120;
      ctx.beginPath(); ctx.moveTo(SF.x + SF.w - 180, SF.y + 190); ctx.lineTo(HX + 10, HY - 500); ctx.stroke(); ctx.restore(); }
    const lvl = S.fill.reduce((a, f, i) => (t >= f ? (i + 1) / 4 : a), 0);
    const bx = SF.x + SF.w * 0.82, by = HY + 10;
    if (t > ev.house) battery(ctx, bx, by, 1.3, lvl, t, t > ev.full ? pulse(t, ev.full, 3) + 0.3 : 0);
    wash(ctx, t, ev.house, 'الشمس تشحن البطارية…', CX, SF.y + 300, 64, 'rgba(255,255,255,0.8)', { seed: 7 });
    wash(ctx, t, ev.full, 'امتلأت! والشمس بعدها تشتغل ☀️', CX, SF.y + 440, 58, 'rgba(123,224,160,0.7)', { seed: 8 });
    // surplus sparks drift away and fade
    S.sparks.forEach((t0, i) => { if (t < t0) return; const a = clamp((t - t0) / 1.6), x = HX + 40 + i * 30 + a * (200 + i * 40), y = HY - 540 - a * (500 + i * 30);
      ctx.save(); ctx.globalAlpha = 1 - a; G.star(ctx, x, y, 26 - a * 10, { fill: '#FFE36E', rot: a * 4, seed: 130 + i }); ctx.restore(); });
    wash(ctx, t, ev.waste + BEAT * 2, 'والفائض… يضيع 😢', CX, 1000, 76, 'rgba(255,190,170,0.85)', { rot: 0.03, seed: 9 });
  }
  function sGrid(ctx, t) {
    sky(ctx, t); ground(ctx); sun(ctx, SF.x + SF.w - 140, SF.y + 120, 70, t);
    const hx = SF.x + SF.w * 0.3, px = SF.x + SF.w * 0.84;
    house(ctx, hx, HY, 1.05, t); pole(ctx, px, HY, 1.15);
    // the wire draws itself from the house to the pole on the downbeat
    const wp = clamp((t - ev.connect) / 0.25), x0 = hx + 150, y0 = HY - 380, x1 = px - 104, y1 = HY - 704;
    const wire = (u) => [lerp(x0, x1, u), lerp(y0, y1, u) + Math.sin(u * Math.PI) * 60];
    if (wp > 0) { ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); for (let u = 0; u <= wp; u += 0.02) { const [a, b] = wire(u); u ? ctx.lineTo(a, b) : ctx.moveTo(a, b); } ctx.stroke(); ctx.restore(); }
    if (t >= ev.connect && t < ev.connect + 0.12) { ctx.save(); ctx.fillStyle = 'rgba(255,240,170,0.5)'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
    // energy dots travel house → pole and land on 8ths
    S.dots.forEach((t1, i) => { const a = clamp((t - (t1 - 0.6)) / 0.6); if (a <= 0 || a >= 1) return; const [x, y] = wire(a); G.ellipse(ctx, x, y, 18, 18, { fill: '#FFD84D', lw: 2, seed: 140 + i }); });
    // the meter runs backwards
    const back = S.ticks.filter((tt) => t >= tt).length;
    meter(ctx, hx + 10, HY - 150, 0.95, 1250 - back * 37, back > 0);
    // coins fly back from the pole to the house
    S.coins.forEach((tc, i) => { const a = clamp((t - (tc - 0.5)) / 0.5); if (a <= 0) return; const x = lerp(px, CX - 60 + i * 40, ease.outQuad(a)), y = lerp(HY - 730, 900 - i * 10, a) - Math.sin(a * Math.PI) * 200;
      coin(ctx, x, y, 48, t * 6 + i); });
    wash(ctx, t, ev.connect, 'الجديد: بيع الفائض للشبكة الوطنية', CX, SF.y + 300, 58, 'rgba(255,214,140,0.9)', { seed: 11 });
    wash(ctx, t, ev.sell, 'العدّاد يرجع لورا… والفلوس ترجع لك 💰', CX, SF.y + 430, 50, 'rgba(255,255,255,0.85)', { seed: 12 });
  }
  function sStudy(ctx, t) {
    sky(ctx, t, 1);
    const p = popIn(t, ev.study, 0.4, 1.6);
    ctx.save(); ctx.translate(CX, 820); ctx.rotate(-0.02); ctx.scale(p, p);
    G.rrect(ctx, -400, -330, 800, 660, 40, { fill: '#FFFDF6', lw: 3, seed: 150 });
    txt(ctx, 'قيد الدراسة 📝', 0, -220, 96, { color: '#E07A1F', stroke: false });
    txt(ctx, 'الوزارة فاتحت', 0, -80, 60, { stroke: false }); txt(ctx, 'مجلس شورى الدولة', 0, 10, 72, { color: '#2F7D5B', stroke: false });
    txt(ctx, 'لإعداد الإطار القانوني', 0, 110, 60, { stroke: false }); txt(ctx, 'لربط المنظومات المنزلية بالشبكة', 0, 200, 48, { stroke: false, color: '#5A6470' });
    ctx.restore();
    const sp = popIn(t, ev.law, 0.25, 3);
    if (sp > 0) { ctx.save(); ctx.translate(CX + 230, 1230); ctx.rotate(-0.15); ctx.scale(sp, sp); G.rrect(ctx, -200, -60, 400, 120, 20, { fill: 'rgba(224,122,31,0.2)', lw: 4, stroke: '#E07A1F', seed: 151 }); txt(ctx, 'بضوابط فنية', 0, 4, 58, { color: '#E07A1F', stroke: false }); ctx.restore(); }
  }
  function sTip(ctx, t) {
    sky(ctx, t); ground(ctx, 1500);
    wash(ctx, t, ev.tip, 'جهّز منظومتك من الآن 👇', CX, SF.y + 280, 70, 'rgba(255,214,140,0.9)', { seed: 13 });
    const p = popIn(t, ev.tip + 0.15, 0.4, 2);
    if (p > 0) { ctx.save(); ctx.translate(CX, 900 + hop(t, 10)); ctx.scale(p, p);
      G.rrect(ctx, -230, -260, 460, 460, 46, { fill: '#F5C232', lw: 3, seed: 160 }); G.rrect(ctx, -150, -210, 300, 120, 20, { fill: '#2B3440', lw: 0, stroke: 'transparent', seed: 161 });
      txt(ctx, 'HYBRID', 0, -150, 64, { ltr: true, color: '#7CF0B0', stroke: false });
      txt(ctx, 'انفرتر يدعم الربط بالشبكة', 0, 20, 52, { stroke: false }); txt(ctx, '(هايبرد / On-Grid)', 0, 100, 46, { ltr: true, stroke: false, color: '#5A4A10' }); ctx.restore(); }
    txt(ctx, 'قارن الانفرترات وأسعارها في شمسية', CX, 1290, 54, { alpha: fadeIn(t, ev.tip + BEAT * 2) });
  }
  function sEnd(ctx, t) {
    sky(ctx, t, 1); sun(ctx, CX, 1500, 130, t);
    const p = popIn(t, ev.logo, 0.45, 1.8);
    if (LOGO && p > 0) { const s = 420 * p, h = s * (LOGO.height / LOGO.width); ctx.drawImage(LOGO, CX - s / 2, SF.y + 330 - h / 2, s, h); }
    wash(ctx, t, ev.cta, 'تابع الأخبار والأسعار في شمسية', CX, SF.y + 660, 62, 'rgba(255,214,140,0.9)', { seed: 15 });
    wash(ctx, t, ev.link, 'xferidx.github.io/Shamsiastore', CX, SF.y + 800, 44, 'rgba(255,255,255,0.85)', { seed: 16 });
  }

  const SCENES = [[0, sNews], [T(2), sFull], [T(4), sGrid], [T(6), sStudy], [T(7), sTip], [T(8), sEnd]];
  Studio.film({
    async init() {
      try { await Studio.loadFont(FONT, 'assets/Lalezar.ttf', '400'); } catch (e) { console.error('font', String(e)); }
      try { LOGO = await Studio.loadImage('assets/logo-full.webp'); } catch (e) { LOGO = null; }
    },
    draw(ctx, t) {
      let k = 0; for (let i = 0; i < SCENES.length; i++) if (t >= SCENES[i][0]) k = i;
      const t0 = SCENES[k][0], d = t - t0;
      SCENES[k][1](ctx, t);
      for (const [tf, c] of [[ev.mw, '240,140,50'], [ev.sell, '255,220,120']]) if (t >= tf && t < tf + 0.1) { ctx.save(); ctx.fillStyle = `rgba(${c},${0.75 * (1 - (t - tf) / 0.1)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (k && d < 0.12) { ctx.save(); ctx.fillStyle = `rgba(255,250,235,${0.8 * (1 - d / 0.12)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } // a soft wash flash on each cut
    },
    post: (t) => ({ paper: 0.9, grain: 0.03, vignette: 0.2 }),
    fadeOut: 0.9,
  });
})();
