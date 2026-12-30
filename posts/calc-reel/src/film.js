// THE FILM (9:16) — cute flat cartoon: a grumpy generator that eats money vs a happy sun.
// Every frame is a pure function of t; text, faces and the logo stay inside G.SAFE.
(function () {
  const U = globalThis.U, G = globalThis.G, UI = globalThis.UI, S = globalThis.SCORE, Studio = globalThis.Studio;
  const { T, BEAT, ev, clock, NUM } = S;
  const { clamp, lerp, ease, pulse } = U;
  const W = G.W, H = G.H, SF = G.SAFE;
  const CX = SF.x + SF.w / 2;
  const INK = '#3B2A2A', FONT = 'Baloo Bhaijaan 2';
  const C = { peach: '#FFE6D2', smog: '#F3CDB4', red: '#EF6A4F', redD: '#C94B35', sun: '#FFD34E', sunD: '#F5A623', sky: '#CDEBFF', sky2: '#FFF4D6', green: '#12A271', greenD: '#0B6B4F', mint: '#DDF6EA', bill: '#9AD69A', billD: '#5FAE6A', cream: '#FFFBF2', pink: '#FF9FB0', panel: '#2F5D9E', panelL: '#6FA6E8', wa: '#25D366' };
  let LOGO = null;
  const fmt = (n) => Math.round(n).toLocaleString('en-US');
  const sqz = (t, t0, amp = 0.28, f = 2.4, d = 6) => { const x = t - t0; if (x < 0) return [1, 1]; const k = amp * Math.exp(-d * x) * Math.cos(2 * Math.PI * f * x); return [1 + k, 1 - k]; };
  const hop = (t, amp) => amp * Math.abs(Math.sin(Math.PI * clock.phase(t)));
  const popIn = (t, t0, d = 0.3) => (t < t0 ? 0 : ease.outBack(clamp((t - t0) / d), 2.2));

  // ---------- text ----------
  function txt(ctx, str, x, y, size, o = {}) {
    ctx.save();
    ctx.font = `${o.weight || 800} ${size}px "${FONT}"`;
    ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.direction = o.ltr ? 'ltr' : 'rtl';
    ctx.globalAlpha = o.alpha == null ? 1 : o.alpha;
    ctx.lineJoin = 'round';
    if (o.stroke !== false) { ctx.strokeStyle = o.stroke || '#FFFFFF'; ctx.lineWidth = o.sw || size * 0.22; ctx.strokeText(str, x, y); }
    ctx.fillStyle = o.color || INK; ctx.fillText(str, x, y);
    ctx.restore();
  }
  // a text that pops in with a little overshoot and a tilt
  function popTxt(ctx, t, t0, str, x, y, size, o = {}) {
    const p = popIn(t, t0, 0.32); if (p <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot || 0) * (2 - p)); ctx.scale(p, p);
    txt(ctx, str, 0, 0, size, o); ctx.restore();
  }
  function sticker(ctx, t, t0, str, x, y, size, o = {}) { // text on a rounded cream sticker
    const p = popIn(t, t0, 0.32); if (p <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(p, p);
    ctx.font = `800 ${size}px "${FONT}"`; ctx.direction = 'rtl';
    const w = ctx.measureText(str).width + size * 1.1, h = size * 1.55;
    rr(ctx, -w / 2, -h / 2 + 8, w, h, h / 2, 'rgba(59,42,42,0.18)', null);
    rr(ctx, -w / 2, -h / 2, w, h, h / 2, o.bg || C.cream, INK, 7);
    txt(ctx, str, 0, 4, size, { stroke: false, color: o.color || INK });
    ctx.restore();
  }

  // ---------- shapes ----------
  function rr(ctx, x, y, w, h, r, fill, stroke, lw = 8) {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2));
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  }
  function circ(ctx, x, y, r, fill, stroke, lw = 8) {
    ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }
  function cloud(ctx, x, y, s, fill = '#FFFFFF', stroke = INK, a = 1) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); for (const [dx, dy, r] of [[-60, 10, 42], [-15, -20, 55], [40, -5, 46], [75, 18, 34], [10, 25, 48]]) { ctx.moveTo(dx + r, dy); ctx.arc(dx, dy, r, 0, Math.PI * 2); }
    ctx.fillStyle = fill; if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 14; ctx.stroke(); } ctx.fill();
    ctx.restore();
  }
  function shadow(ctx, x, y, w, a = 0.16) { ctx.save(); ctx.fillStyle = `rgba(59,42,42,${a})`; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.16, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
  function sparkle(ctx, x, y, r, rot = 0, fill = '#FFFFFF') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rad = i % 2 ? r * 0.32 : r; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  }
  function heart(ctx, x, y, s, fill = C.pink) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath();
    ctx.moveTo(0, 18); ctx.bezierCurveTo(-40, -8, -22, -40, 0, -18); ctx.bezierCurveTo(22, -40, 40, -8, 0, 18);
    ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  }

  // ---------- the grumpy generator ----------
  // feet at (x, y); o: s, fat, mouth (0..1), mood ('grumpy'|'shock'|'sad'), look, chew, sweat, t
  function generator(ctx, x, y, o) {
    const s = o.s || 1, fat = o.fat || 1, t = o.t;
    const [sx, sy] = o.sq || [1, 1];
    ctx.save(); ctx.translate(x, y); ctx.scale(s * sx * fat, s * sy);
    shadow(ctx, 0, 0, 170);
    // feet
    rr(ctx, -120, -36, 70, 40, 18, INK, null); rr(ctx, 50, -36, 70, 40, 18, INK, null);
    // exhaust pipe (top right)
    rr(ctx, 70, -380, 46, 90, 14, '#8C8C96', INK, 9);
    rr(ctx, 60, -392, 66, 26, 10, '#6E6E78', INK, 9);
    // handle
    ctx.save(); ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-110, -300); ctx.lineTo(-110, -345); ctx.lineTo(-10, -345); ctx.lineTo(-10, -300); ctx.stroke(); ctx.restore();
    // body
    rr(ctx, -170, -310, 340, 280, 70, C.red, INK, 10);
    rr(ctx, -150, -292, 300, 58, 30, C.redD, null);
    circ(ctx, 120, -262, 16, '#FFD34E', INK, 6); // fuel cap
    // cheeks
    circ(ctx, -112, -120, 22, 'rgba(255,170,170,0.65)'); circ(ctx, 112, -120, 22, 'rgba(255,170,170,0.65)');
    // eyes
    const mood = o.mood || 'grumpy', look = o.look || 0;
    const ey = -175, er = mood === 'shock' ? 40 : 34;
    for (const sgn of [-1, 1]) {
      circ(ctx, sgn * 62, ey, er, '#FFFFFF', INK, 8);
      circ(ctx, sgn * 62 + look * 12, ey + (mood === 'sad' ? 8 : 4), er * 0.45, INK);
      circ(ctx, sgn * 62 + look * 12 + 6, ey - 4, er * 0.15, '#FFFFFF');
      ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath();
      if (mood === 'grumpy') { ctx.moveTo(sgn * 100, ey - 58); ctx.lineTo(sgn * 30, ey - 40); }
      else if (mood === 'sad') { ctx.moveTo(sgn * 100, ey - 40); ctx.lineTo(sgn * 34, ey - 58); }
      else { ctx.moveTo(sgn * 92, ey - 66); ctx.quadraticCurveTo(sgn * 62, ey - 82, sgn * 32, ey - 66); }
      ctx.stroke(); ctx.restore();
    }
    // mouth: a grille that opens wide to eat
    const mo = clamp(o.mouth || 0), mw = 120 + 40 * mo, mh = 18 + 92 * mo;
    rr(ctx, -mw / 2, -110 - mh / 2 + 20, mw, mh, Math.min(28, mh / 2), '#5A2330', INK, 8);
    if (mo > 0.25) { ctx.save(); ctx.fillStyle = '#FFFFFF'; for (const dx of [-30, 0, 30]) ctx.fillRect(dx - 11, -110 - mh / 2 + 22, 20, 16); ctx.restore(); circ(ctx, 0, -110 + mh / 2 - 2, 22 * mo, '#FF8C9E'); }
    else { ctx.save(); ctx.strokeStyle = '#B04A3C'; ctx.lineWidth = 4; for (const dx of [-30, 0, 30]) { ctx.beginPath(); ctx.moveTo(dx, -96); ctx.lineTo(dx, -84); ctx.stroke(); } ctx.restore(); }
    if (o.sweat) { ctx.save(); ctx.fillStyle = '#8FD3FF'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(150, -250); ctx.quadraticCurveTo(180, -200, 150, -190); ctx.quadraticCurveTo(122, -200, 150, -250); ctx.fill(); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  // smoke puffs from the pipe: a puff per beat that rises and grows
  function smoke(ctx, x, y, s, t, t0, t1, big = 1) {
    for (let k = 0; k < 8; k++) {
      const born = Math.floor((t - t0) / BEAT) - k; const tb = t0 + born * BEAT;
      if (born < 0 || tb > t1) continue;
      const a = (t - tb) / 1.6; if (a > 1) continue;
      cloud(ctx, x + (90 + a * 60) * s, y - (400 + a * 260) * s, (0.35 + a * 0.6) * s * big, '#C9C2C2', INK, 1 - a);
    }
  }
  function banknote(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rr(ctx, -110, -56, 220, 112, 18, C.bill, INK, 8);
    rr(ctx, -92, -40, 184, 80, 12, null, C.billD, 5);
    circ(ctx, 0, 0, 28, '#C9EFC4', C.billD, 5);
    txt(ctx, 'IQD', 0, 2, 26, { stroke: false, color: C.billD, ltr: true });
    ctx.restore();
  }
  function coin(ctx, x, y, s, spin) {
    const w = Math.abs(Math.cos(spin));
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (0.25 + 0.75 * w), s);
    circ(ctx, 0, 0, 34, '#FFD34E', INK, 7); circ(ctx, 0, 0, 20, null, '#E0A21A', 5); ctx.restore();
  }

  // ---------- the happy sun ----------
  function sun(ctx, x, y, r, t, o = {}) {
    ctx.save(); ctx.translate(x, y);
    const n = 12, spin = t * 0.5;
    for (let i = 0; i < n; i++) {
      const a = spin + i * Math.PI * 2 / n, r0 = r * 1.12, r1 = r * (1.5 + 0.06 * Math.sin(t * 6 + i));
      ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.13) * r0, Math.sin(a - 0.13) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.lineTo(Math.cos(a + 0.13) * r0, Math.sin(a + 0.13) * r0); ctx.closePath();
      ctx.fillStyle = i % 2 ? C.sunD : '#FFB938'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.stroke();
    }
    circ(ctx, 0, 0, r, C.sun, INK, 10);
    circ(ctx, -r * 0.3, -r * 0.35, r * 0.18, 'rgba(255,255,255,0.55)');
    circ(ctx, -r * 0.52, r * 0.18, r * 0.14, 'rgba(255,140,150,0.6)'); circ(ctx, r * 0.52, r * 0.18, r * 0.14, 'rgba(255,140,150,0.6)');
    // eyes: happy arcs (blink-free, always smiling)
    ctx.strokeStyle = INK; ctx.lineWidth = r * 0.07; ctx.lineCap = 'round';
    for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.arc(sgn * r * 0.32, -r * 0.08, r * 0.13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    // mouth
    ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.2); ctx.quadraticCurveTo(0, r * 0.62, r * 0.3, r * 0.2); ctx.closePath();
    ctx.fillStyle = '#7A2E3A'; ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function house(ctx, x, y, s, t) { // feet at y
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    shadow(ctx, 0, 0, 260);
    rr(ctx, -200, -260, 400, 260, 24, C.cream, INK, 10);
    ctx.beginPath(); ctx.moveTo(-250, -240); ctx.lineTo(0, -450); ctx.lineTo(250, -240); ctx.closePath(); ctx.fillStyle = '#F28B6B'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.stroke();
    // solar panels on the roof
    for (let i = 0; i < 3; i++) {
      const px = -150 + i * 85, py = -300 - i * 34;
      ctx.save(); ctx.translate(px + 40, py + 10); ctx.rotate(-0.68);
      rr(ctx, -44, -26, 88, 52, 6, C.panel, INK, 6);
      ctx.strokeStyle = C.panelL; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(0, 26); ctx.moveTo(-44, 0); ctx.lineTo(44, 0); ctx.stroke();
      const g = 0.5 + 0.5 * Math.sin(t * 4 + i); ctx.globalAlpha = 0.35 * g; rr(ctx, -40, -22, 30, 16, 4, '#FFFFFF', null); ctx.restore();
    }
    rr(ctx, -40, -140, 80, 140, 14, '#C77B4E', INK, 8);
    circ(ctx, 22, -70, 7, INK);
    for (const wx of [-140, 100]) { rr(ctx, wx, -200, 50, 50, 10, '#FFE9A6', INK, 7); }
    ctx.restore();
  }

  // ---------- backgrounds ----------
  function bgSmog(ctx, t, k = 0) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, lerp(0, 1, k) > 0.5 ? '#E9C2AA' : '#FFE2CC'); g.addColorStop(1, '#F7C9AE');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 4; i++) cloud(ctx, ((i * 330 + t * 30) % (W + 400)) - 200, 330 + i * 70, 0.9, 'rgba(255,255,255,0.4)', null);
    ctx.fillStyle = '#E8B48F'; ctx.fillRect(0, 1500, W, H - 1500);
    ctx.fillStyle = '#DDA27B'; ctx.fillRect(0, 1500, W, 14);
  }
  function bgSky(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9FD8FF'); g.addColorStop(0.65, '#E6F6FF'); g.addColorStop(1, '#FFF4D6');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 3; i++) cloud(ctx, ((i * 420 + t * 40) % (W + 400)) - 200, 300 + i * 150, 0.8, '#FFFFFF', null);
    ctx.fillStyle = '#9BDB8A'; ctx.beginPath(); ctx.moveTo(0, 1520); ctx.quadraticCurveTo(W / 2, 1440, W, 1520); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 1520); ctx.quadraticCurveTo(W / 2, 1440, W, 1520); ctx.stroke();
  }
  function bgMint(ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#E9FBF2'); g.addColorStop(1, '#CFF1E1');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.5; for (const st of S.stars) sparkle(ctx, st.x * W, st.y * H, 10 * st.s, st.ph, '#FFFFFF'); ctx.restore();
  }

  // ---------- SCENES ----------
  function sHook(ctx, t) { // bars 0–1: the generator lands and chugs
    bgSmog(ctx, t);
    const fall = t < ev.land ? ease.inQuad(clamp(t / ev.land)) : 1;
    const gy = lerp(-200, 1480, fall);
    const sq = sqz(t, ev.land, 0.3);
    const chug = t > ev.land + 0.3 ? sqz(t, ev.land + BEAT * Math.floor((t - ev.land) / BEAT), 0.06, 3, 9) : [1, 1];
    smoke(ctx, CX, gy, 1, t, T(1), T(2));
    generator(ctx, CX, gy, { t, s: 1.15, sq: [sq[0] * chug[0], sq[1] * chug[1]], mood: 'grumpy', mouth: 0, look: Math.sin(t * 2) * 0.5 });
    popTxt(ctx, t, ev.title, 'مولدة الحي جوعانة!', CX, SF.y + 150, 104, { rot: -0.04 });
    sticker(ctx, t, ev.price, 'اشتراك 10 أمبير × 15,000 دينار', CX, SF.y + 330, 50, { rot: 0.02 });
  }
  function sMonth(ctx, t) { // bars 2–3: gag 1 — four banknotes gulped, one per beat
    bgSmog(ctx, t);
    const gy = 1480;
    let mouth = 0, sq = [1, 1];
    ev.bills.forEach((tb) => { const d = t - tb; if (d > -0.3 && d < 0) mouth = Math.max(mouth, 1 + d / 0.3 * 0.2); if (d >= 0 && d < 0.25) { mouth = Math.max(mouth, 1 - d / 0.25); } if (d >= 0) sq = sqz(t, tb, 0.12, 3, 8); });
    if (t > ev.lick && t < ev.lick + 0.5) mouth = 0.4;
    generator(ctx, CX, gy, { t, s: 1.15, sq, mood: 'grumpy', mouth, look: 0 });
    // the banknotes fly in from the top right in an arc, one per beat
    ev.bills.forEach((tb, i) => { const a = clamp((t - (tb - 0.5)) / 0.5); if (a <= 0 || a >= 1) return; const e = ease.inQuad(a); banknote(ctx, lerp(W + 80, CX, e), lerp(SF.y + 260 + i * 30, gy - 130 * 1.15, e) - Math.sin(a * Math.PI) * 160, lerp(1, 0.5, e), a * 6); });
    const n = ev.bills.filter((tb) => t >= tb).length;
    if (t < ev.month) txt(ctx, 'نَم نَم نَم…', CX, SF.y + 180, 92, { alpha: n ? 1 : 0 });
    popTxt(ctx, t, ev.month, '150,000 دينار', CX, SF.y + 140, 128, { color: C.redD });
    popTxt(ctx, t, ev.month + 0.12, 'كل شهر!', CX, SF.y + 290, 96);
  }
  function calendarPage(ctx, x, y, s, n, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    rr(ctx, -110, -120, 220, 240, 26, '#FFFFFF', INK, 9); rr(ctx, -110, -120, 220, 64, 26, C.red, INK, 9);
    circ(ctx, -50, -120, 10, INK); circ(ctx, 50, -120, 10, INK);
    txt(ctx, String(n), 0, 30, 110, { stroke: false, ltr: true });
    txt(ctx, 'شهر', 0, -86, 34, { stroke: false, color: '#FFFFFF' });
    ctx.restore();
  }
  function sYear(ctx, t) { // bars 4–5: gag 2 — a year of pages, the generator gets fatter
    bgSmog(ctx, t);
    const n = ev.pages.filter((tp) => t >= tp).length, k = clamp((t - ev.pages[0]) / (ev.year - ev.pages[0]));
    const fat = 1 + 0.25 * k, last = ev.pages[Math.max(0, n - 1)];
    const sq = n ? sqz(t, last, 0.1, 3, 9) : [1, 1];
    generator(ctx, CX + 40, 1480, { t, s: 1.1, fat, sq, mood: 'grumpy', mouth: n && t - last < 0.2 ? 0.8 : 0.15, look: -0.6 });
    // calendar pages fly off to the side as they turn
    for (let i = Math.max(0, n - 3); i < n; i++) { const a = clamp((t - ev.pages[i]) / 0.5); calendarPage(ctx, lerp(SF.x + 230, SF.x + 140, a) - a * 200, SF.y + 520 + a * 380, 0.9 - 0.3 * a, i + 1, -0.1 - a * 1.4); }
    if (n < 12) calendarPage(ctx, SF.x + 230, SF.y + 520, 0.9, n + 1, -0.1);
    const cur = NUM.month * Math.min(12, n + 1);
    if (t < ev.year) txt(ctx, fmt(cur) + ' دينار', CX, SF.y + 150, 104, { color: C.redD });
    popTxt(ctx, t, ev.year, '1,800,000 دينار', CX, SF.y + 150, 118, { color: C.redD });
    popTxt(ctx, t, ev.year + 0.12, 'بالسنة!', CX, SF.y + 300, 100, { rot: 0.05 });
    if (t >= ev.year) { const fl = pulse(t, ev.year, 9); ctx.save(); ctx.fillStyle = `rgba(255,250,235,${0.8 * fl})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
  function sFive(ctx, t) { // bar 6: gag 3 — five years, huge; the record scratch freezes it
    const frozen = t >= ev.scratch;
    const tt = frozen ? ev.scratch : t;
    bgSmog(ctx, tt, 1);
    const grow = ease.outBack(clamp((tt - ev.five) / 0.35), 1.6);
    const sq = sqz(tt, ev.five, 0.2);
    smoke(ctx, CX, 1480, 1.4, tt, ev.five, ev.scratch, 1.6);
    if (tt >= ev.burp) cloud(ctx, CX + 220, 1480 - 600 + (tt - ev.burp) * -200, 1.2 + (tt - ev.burp) * 1.5, '#BDB4B4', INK, clamp(1 - (tt - ev.burp)));
    generator(ctx, CX, 1480, { t: tt, s: lerp(1.1, 1.55, grow), fat: 1.25, sq, mood: frozen ? 'shock' : 'grumpy', mouth: tt >= ev.burp && tt < ev.burp + 0.4 ? 0.7 : 0.1, look: frozen ? 1 : 0 });
    popTxt(ctx, tt, ev.five, '5 سنوات =', CX, SF.y + 120, 92);
    popTxt(ctx, tt, ev.five + 0.1, '9,000,000 دينار', CX, SF.y + 260, 124, { color: C.redD, rot: -0.03 });
    if (frozen) { ctx.save(); ctx.fillStyle = 'rgba(40,30,30,0.35)'; ctx.fillRect(0, 0, W, H); ctx.restore(); popTxt(ctx, t, ev.scratch, 'لحظة…', CX, SF.y + 560, 120, { color: '#FFFFFF', stroke: INK }); }
  }
  function sSun(ctx, t) { // bar 7: the drop — the sun rises, the generator runs away
    bgSky(ctx, t);
    const rise = ease.outBack(clamp((t - ev.sun) / 0.5), 1.4);
    const burst = pulse(t, ev.sun, 4);
    ctx.save(); ctx.globalAlpha = 0.5 * burst; G.rays(ctx, CX, 820, { n: 20, r0: 200, r1: 1400, color: '#FFE89A', lw: 40, alpha: 1, spin: t * 0.4 }); ctx.restore();
    sun(ctx, CX, lerp(1700, 830, rise), 210, t);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + t * 1.5, r = 360 + 30 * Math.sin(t * 5 + i); sparkle(ctx, CX + Math.cos(a) * r, 830 + Math.sin(a) * r, 22 * clamp((t - ev.sun) * 3), a, '#FFFFFF'); }
    // the little generator scurries off to the left, sweating
    const run = clamp((t - ev.sun - 0.3) / 1.4);
    generator(ctx, lerp(SF.x + 180, -260, ease.inQuad(run)), 1560 - hop(t, 26), { t, s: 0.42, mood: 'sad', sweat: true, look: -1, sq: [1, 1] });
    popTxt(ctx, t, ev.sun + 0.05, 'أو…', CX, SF.y + 120, 100);
    popTxt(ctx, t, ev.sun + 0.25, 'الطاقة الشمسية!', CX, SF.y + 260, 120, { color: C.greenD, rot: -0.03 });
  }
  // the calculator screen, as on the site (phone points: 412 wide)
  function calcScreen(ctx, w, h, t) {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0F2A20'); g.addColorStop(1, '#0B1F18');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    rr(ctx, 0, 0, w, 96, 0, C.greenD, null);
    txt(ctx, 'شمسية · الحاسبة', w / 2, 66, 22, { stroke: false, color: '#FFFFFF' });
    txt(ctx, 'المولدة الأهلية أو الطاقة الشمسية؟', w / 2, 150, 26, { stroke: false, color: '#FFFFFF' });
    const slider = (y, label, v, vmin, vmax, unit, tt) => {
      txt(ctx, label, w - 24, y, 23, { stroke: false, color: '#CDEFE0', align: 'right' });
      txt(ctx, fmt(v) + unit, w / 2, y + 56, 48, { stroke: false, color: '#3DDC84', ltr: true });
      const x0 = 40, x1 = w - 40, yy = y + 116, p = (v - vmin) / (vmax - vmin), xt = lerp(x1, x0, p); // RTL track
      rr(ctx, x0, yy - 6, x1 - x0, 12, 6, 'rgba(120,140,130,0.35)', null);
      const gr = ctx.createLinearGradient(x1, 0, xt, 0); gr.addColorStop(0, C.greenD); gr.addColorStop(1, '#12A271');
      ctx.save(); ctx.shadowColor = 'rgba(18,162,113,0.8)'; ctx.shadowBlur = 16; rr(ctx, xt, yy - 6, x1 - xt, 12, 6, gr, null); ctx.restore();
      ctx.save(); ctx.shadowColor = 'rgba(245,166,35,0.95)'; ctx.shadowBlur = 26 + 14 * Math.sin(t * 8); circ(ctx, xt, yy, 17, '#F5A623', '#FFFFFF', 4); ctx.restore();
      if (tt) UI.tap(ctx, xt, yy, t, tt, { color: 'rgba(245,166,35,0.6)', size: 40 });
    };
    const a = ease.inOutCubic(clamp((t - ev.slideA[0]) / (ev.slideA[1] - ev.slideA[0])));
    const pp = ease.inOutCubic(clamp((t - ev.slideP[0]) / (ev.slideP[1] - ev.slideP[0])));
    slider(220, 'أمبير اشتراك المولدة', Math.round(lerp(2, NUM.amps, a)), 1, 40, ' A');
    slider(430, 'سعر الأمبير شهرياً (دينار)', Math.round(lerp(5000, NUM.price, pp) / 500) * 500, 5000, 40000, '');
    // result tiles
    const tile = (x, y, big, small, t0, col) => {
      const p = popIn(t, t0, 0.3); if (p <= 0) return;
      ctx.save(); ctx.translate(x, y); ctx.scale(p, p);
      rr(ctx, -92, -74, 184, 148, 22, 'rgba(255,255,255,0.06)', col, 3);
      txt(ctx, big, 0, -16, 40, { stroke: false, color: col });
      txt(ctx, small, 0, 40, 18, { stroke: false, color: '#CDEFE0' });
      ctx.restore();
    };
    tile(w - 112, 700, '150,000', 'كلفة المولدة شهرياً', ev.result - 0.25, '#3DDC84');
    tile(112, 700, '34 شهر', 'استرجاع الكلفة', ev.result, '#F5B84A');
    const pb = popIn(t, ev.result + 0.3, 0.3);
    if (pb > 0) { ctx.save(); ctx.translate(w / 2, 870); ctx.scale(pb, pb); rr(ctx, -175, -36, 350, 72, 36, C.wa, null); txt(ctx, 'شارك النتيجة على واتساب', 0, 3, 24, { stroke: false, color: '#FFFFFF' }); ctx.restore(); }
  }
  function sCalc(ctx, t) { // bars 8–9: the phone comes up with the calculator
    bgMint(ctx);
    const up = ease.outBack(clamp((t - ev.phone) / 0.45), 1.3);
    popTxt(ctx, t, ev.phone + 0.1, 'احسبها بحاسبة شمسية', CX, SF.y + 90, 82, { color: C.greenD });
    UI.phone(ctx, CX, lerp(H + 600, 1010, up), 1180, calcScreen, t, { rot: lerp(0.14, -0.02, up), dark: true });
    sun(ctx, SF.x + SF.w - 60, 1530 - hop(t, 20), 80, t);
  }
  function sRace(ctx, t) { // bars 10–11: generator money vs the one-time solar cost; they cross at 34 months
    bgMint(ctx);
    const k = clamp((t - ev.race[0]) / (ev.race[1] - ev.race[0]));
    const months = t >= ev.cross ? 34 : Math.round(34 * ease.inOutQuad(k));
    const genV = NUM.month * months, solV = NUM.system, max = NUM.month * 40;
    const base = 1440, top = SF.y + 360, hpx = (v) => (base - top) * v / max;
    const bw = 230, xg = CX + 170, xs = CX - 170;
    txt(ctx, 'متى ترجع فلوسك؟', CX, SF.y + 90, 86);
    if (t < ev.cross) txt(ctx, `الشهر ${Math.floor(months)}`, CX, SF.y + 220, 70, { color: C.greenD });
    // bars
    const solP = ease.outBack(clamp((t - ev.race[0]) / 0.4), 1.4);
    rr(ctx, xs - bw / 2, base - hpx(solV) * solP, bw, hpx(solV) * solP, 30, C.green, INK, 9);
    rr(ctx, xg - bw / 2, base - hpx(genV), bw, Math.max(30, hpx(genV)), 30, C.red, INK, 9);
    ctx.fillStyle = INK; ctx.fillRect(SF.x + 20, base, SF.w - 40, 10);
    txt(ctx, fmt(genV), xg, base - hpx(genV) - 150, 44, { color: C.redD });
    txt(ctx, fmt(solV), xs, base - hpx(solV) * solP - 150, 44, { color: C.greenD });
    generator(ctx, xg, base - Math.max(30, hpx(genV)) - 10, { t, s: 0.34, mood: t >= ev.cross ? 'sad' : 'grumpy', mouth: 0.3, sweat: t >= ev.cross });
    sun(ctx, xs, base - hpx(solV) * solP - 75, 52, t);
    txt(ctx, 'المولدة', xg, base + 60, 46); txt(ctx, 'المنظومة الشمسية', xs, base + 60, 46);
    if (t >= ev.cross) {
      const fl = pulse(t, ev.cross, 10); ctx.save(); ctx.fillStyle = `rgba(255,255,255,${0.85 * fl})`; ctx.fillRect(0, 0, W, H); ctx.restore();
      sticker(ctx, t, ev.cross, 'ترجع فلوسك خلال 34 شهراً!', CX, SF.y + 230, 62, { bg: '#FFF3C4', rot: -0.04 });
      for (let i = 0; i < 4; i++) heart(ctx, xs - 130 + i * 86, base - hpx(solV) - 150 - ((t - ev.cross) * 90 + i * 23) % 70, 0.8, C.pink);
    }
  }
  function sSave(ctx, t) { // bar 12: savings rain on the happy house
    bgSky(ctx, t);
    sun(ctx, SF.x + SF.w - 140, SF.y + 520, 110, t);
    house(ctx, CX, 1500 - hop(t, 14), 1.05, t);
    for (const c of S.coins) { const t0 = ev.save + c.d; const a = (t - t0) / 1.2; if (a < 0) continue; const y = lerp(SF.y + 300, 1450, Math.min(1, a)); coin(ctx, SF.x + c.x * SF.w, y, c.s, c.spin + t * 8); }
    popTxt(ctx, t, ev.save, 'توفّر خلال 5 سنوات', CX, SF.y + 90, 80);
    popTxt(ctx, t, ev.save + 0.2, '+4,038,000 دينار', CX, SF.y + 230, 112, { color: C.greenD, rot: -0.03 });
  }
  function waIcon(ctx, x, y, r) {
    ctx.beginPath(); ctx.moveTo(x - r * 0.75, y + r * 0.55); ctx.lineTo(x - r * 1.0, y + r * 1.0); ctx.lineTo(x - r * 0.3, y + r * 0.85); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    circ(ctx, x, y, r, '#FFFFFF'); circ(ctx, x, y, r * 0.78, C.wa);
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.45, Math.PI * 0.75, Math.PI * 1.25); ctx.stroke(); ctx.restore();
  }
  function sEnd(ctx, t) { // bars 13–14: share on WhatsApp, then the logo
    bgMint(ctx);
    if (t < ev.logo) {
      popTxt(ctx, t, ev.share, 'شارك الحساب مع أهلك', CX, SF.y + 200, 84);
      const p = popIn(t, ev.share + 0.15, 0.35), press = t >= ev.tap ? sqz(t, ev.tap, 0.12, 3, 8) : [1, 1];
      if (p > 0) {
        ctx.save(); ctx.translate(CX, 900); ctx.scale(p * press[0], p * press[1]);
        rr(ctx, -380, -80 + 12, 760, 160, 80, 'rgba(59,42,42,0.2)', null);
        rr(ctx, -380, -80, 760, 160, 80, C.wa, INK, 10);
        txt(ctx, 'شارك النتيجة على واتساب', -55, 6, 50, { stroke: false, color: '#FFFFFF' });
        waIcon(ctx, 300, 0, 50);
        ctx.restore();
        UI.tap(ctx, CX + 80, 900, t, ev.tap, { color: 'rgba(37,211,102,0.5)', size: 160 });
      }
      // a little hand (a cute round finger) taps it
      const hp = clamp((t - ev.tap + 0.5) / 0.5), back = clamp((t - ev.tap) / 0.4);
      const fx = CX + 80 + 60, fy = lerp(1300, 950, ease.outQuad(hp)) + back * 80;
      if (hp > 0) { rr(ctx, fx - 40, fy, 80, 200, 40, '#FFD7B5', INK, 8); circ(ctx, fx, fy + 30, 12, 'rgba(255,255,255,0.6)'); }
      if (t >= ev.tap) for (let i = 0; i < 5; i++) heart(ctx, CX - 300 + i * 150, 700 - ((t - ev.tap) * 260 + i * 37) % 300, 0.9 + (i % 2) * 0.3);
    } else {
      const p = popIn(t, ev.logo, 0.4);
      if (LOGO && p > 0) { const s = 430 * p; ctx.save(); ctx.translate(CX, SF.y + 330); ctx.rotate((1 - p) * 0.3); ctx.drawImage(LOGO, -s / 2, -s / 2 * (LOGO.height / LOGO.width), s, s * (LOGO.height / LOGO.width)); ctx.restore(); }
      popTxt(ctx, t, ev.logo + 0.25, 'احسبها لبيتك مجاناً', CX, SF.y + 700, 88, { color: C.greenD });
      sticker(ctx, t, ev.logo + 0.45, 'xferidx.github.io/Shamsiastore', CX, SF.y + 860, 42, { bg: '#FFFFFF' });
      popTxt(ctx, t, ev.logo + 0.6, 'سوق الطاقة الشمسية في العراق', CX, SF.y + 1000, 54);
      sun(ctx, SF.x + 120, 1560 - hop(t, 22), 80, t);
      generator(ctx, SF.x + SF.w - 120, 1610 - hop(t + 0.25, 18), { t, s: 0.36, mood: 'sad', look: -1 });
    }
  }

  const SCENES = [[0, sHook], [T(2), sMonth], [T(4), sYear], [T(6), sFive], [T(7), sSun], [T(8), sCalc], [T(10), sRace], [T(12), sSave], [T(13), sEnd]];

  Studio.film({
    async init() {
      try { await Studio.loadFont(FONT, 'assets/Baloo.ttf', '800'); } catch (e) { console.error('font', String(e)); }
      try { LOGO = await Studio.loadImage('assets/logo-full.webp'); } catch (e) { LOGO = null; }
    },
    draw(ctx, t) {
      let k = 0; for (let i = 0; i < SCENES.length; i++) if (t >= SCENES[i][0]) k = i;
      const t0 = SCENES[k][0];
      // a tiny bounce on every cut so each new scene lands on its downbeat
      const b = k && t - t0 < 0.3 ? 1 + 0.05 * (1 - ease.outCubic((t - t0) / 0.3)) : 1;
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(b, b); ctx.translate(-W / 2, -H / 2);
      SCENES[k][1](ctx, t);
      ctx.restore();
    },
    post: { paper: 0, vignette: 0.12, grain: 0.02 },
    fadeOut: 0.8,
  });
})();
