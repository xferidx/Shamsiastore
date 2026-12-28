// Runs inside Chrome: loads the fonts and the film, then asks the server for work until there is none.
const q = new URLSearchParams(location.search), post = (u, body) => fetch(u, { method: 'POST', body });
const say = e => post('/fail', String(e?.stack ?? e)); addEventListener('error', e => say(e.error ?? e.message)); addEventListener('unhandledrejection', e => say(e.reason));
const own = await fetch('/assets/fonts/fonts.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
const F = { latin: own.latin ?? [['/engine/fonts/InterTight-Variable.ttf', '100 900']], arabic: own.arabic ?? [['/engine/fonts/IBMPlexSansArabic-Regular.ttf', '400'], ['/engine/fonts/IBMPlexSansArabic-Bold.ttf', '700']] };
for (const [name, L] of [['Film Latin', F.latin], ['Film Arabic', F.arabic]]) for (const [u, weight] of L) document.fonts.add(await new FontFace(name, `url("${u}")`, { weight }).load().catch(() => { throw Error('Font not found: ' + u + ' (assets/fonts/fonts.json)'); }));
const { default: film } = await import('/' + q.get('film')); await film.open(+q.get('scale') || 1);
const gl = film.R.getContext(), { cw, ch } = film, raw = new Uint8Array(cw * ch * 4), flat = document.createElement('canvas'), g = flat.getContext('2d');
const blob = (type, k) => new Promise(ok => flat.toBlob(ok, type, k));
const work = {
  async frame({ id, t }) { film.render(t); gl.readPixels(0, 0, cw, ch, gl.RGBA, gl.UNSIGNED_BYTE, raw); await post('/out/' + id, raw); },                       // bottom row first, ffmpeg turns it
  async still({ id, t }) { film.render(t); flat.width = cw; flat.height = ch; g.drawImage(film.R.domElement, 0, 0); await post('/out/' + id, await blob('image/png')); },
  async sheet({ id, times, cols }) { const p = 4, rows = Math.ceil(times.length / cols); flat.width = cols * (cw + p) + p; flat.height = rows * (ch + p) + p; g.fillStyle = '#303030'; g.fillRect(0, 0, flat.width, flat.height); const h = Math.max(13, ch * .07); g.font = `600 ${h}px monospace`; g.textBaseline = 'top'; times.forEach((t, i) => { film.render(t); const x = p + i % cols * (cw + p), y = p + Math.floor(i / cols) * (ch + p); g.drawImage(film.R.domElement, x, y); const s = t.toFixed(2); g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(x, y, g.measureText(s).width + 8, h + 5); g.fillStyle = '#7dffb0'; g.fillText(s, x + 4, y + 3); }); await post('/out/' + id, await blob('image/jpeg', .9)); },
  async probe({ id, times }) { await post('/out/' + id, JSON.stringify(times.map(t => film.probe(t)))); },
  async info({ id }) { await post('/out/' + id, JSON.stringify(film.info())); },
};
await post('/ready', JSON.stringify({ w: cw, h: ch, fps: film.fps, duration: film.duration }));
for (;;) { const j = await fetch('/job').then(r => r.json()); if (j.type === 'done') break; await work[j.type](j); }
