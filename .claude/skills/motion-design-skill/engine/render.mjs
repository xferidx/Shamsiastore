#!/usr/bin/env node
// Draws the film with the Chrome or Edge that is already installed. Needs Node 18+ and ffmpeg, no npm packages. Run it inside the project folder.
//   node engine/render.mjs sheet  0:12:.4 cache/a.jpg   [--cols 8] [--scale .2]     overview: from : to : step
//   node engine/render.mjs still  1.2,3.4 cache/stills  [--scale 1]                 exact frames as PNG
//   node engine/render.mjs video  renders/v1.mp4        [--audio audio/mix.wav] [--from 0 --to 5] [--scale 1] [--workers 3] [--crf 17] [--force]
//   node engine/render.mjs check                        [--step .1]                 text off the frame, texts on top of each other, frozen moments, lost dot
//   node engine/render.mjs events plan/events.json                                  every hit, click, whip and wipe with its time, for scripts/sound.py
//   node engine/render.mjs atlas  clip.mp4 assets/clips/a.jpg [--from 3 --for 3.2] [--w 270] [--crop w:h:x:y] [--grid 8x6]     a video as one picture sheet
//   all: [--film src/film.js]
import http from 'node:http'; import os from 'node:os'; import path from 'node:path'; import { spawn } from 'node:child_process'; import { existsSync } from 'node:fs'; import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';

const argv = process.argv.slice(2), opt = {}, pos = []; for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) { const k = argv[i].slice(2); opt[k] = k === 'force' ? true : argv[++i]; } else pos.push(argv[i]);
const [cmd, a1, a2] = pos, ROOT = process.cwd(), FFMPEG = process.env.FFMPEG || 'ffmpeg', filmFile = (opt.film ?? 'src/film.js').replaceAll('\\', '/'); class Stop extends Error { }
const need = (ok, m) => { if (!ok) throw new Stop(m); return ok; }, dirOf = f => mkdir(path.dirname(path.resolve(f)), { recursive: true }), range = (a, b, s) => Array.from({ length: Math.max(1, Math.floor((b - a) / s + 1e-6) + 1) }, (_, i) => a + i * s);
const ffmpeg = (args, feed) => { const p = spawn(FFMPEG, ['-hide_banner', '-v', 'error', '-y', ...args], { stdio: [feed ? 'pipe' : 'ignore', 'ignore', 'pipe'] }); let log = ''; p.stderr.on('data', d => log += d); const done = new Promise((ok, no) => { p.on('error', () => no(new Stop('ffmpeg was not found. Install it, or set the FFMPEG variable to its path.'))); p.on('close', c => c ? no(new Stop('ffmpeg: ' + log.slice(-800))) : ok()); }); done.catch(() => { }); return { done, write: b => new Promise((ok, no) => p.stdin.write(b, e => e ? no(new Stop('ffmpeg: ' + log.slice(-800))) : ok())), end: () => { p.stdin.end(); return done; } }; };

function browserPath() {
  const L = process.env.LOCALAPPDATA ?? '', win = ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe'].flatMap(x => ['C:/Program Files/' + x, 'C:/Program Files (x86)/' + x, L + '/' + x]);
  return [process.env.CHROME, ...win, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium', '/usr/bin/microsoft-edge'].find(p => p && existsSync(p));
}
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2' };

/** opens n browser pages on the film; do(job) → answer of the page that took it */
async function studio(scale, n = 1) {
  need(existsSync(path.join(ROOT, filmFile)), `No film at ${filmFile}. Run this inside the project folder.`); const bin = need(browserPath(), 'Chrome or Edge was not found. Install one, or set the CHROME variable to its path.');
  const jobs = [], waiting = [], open = new Map(); let id = 0, info, up, down, ended = false; const ready = new Promise((ok, no) => { up = ok; down = no; }); const fail = e => { down(e); for (const o of open.values()) o.no(e); open.clear(); };
  const body = async r => { const p = []; for await (const c of r) p.push(c); return Buffer.concat(p); };
  const server = http.createServer(async (req, res) => {
    try {
      const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (req.method === 'POST') { const b = await body(req); if (url === '/ready') { info = JSON.parse(b); up(); } else if (url === '/fail') fail(new Stop('Error in the film:\n' + b.toString().replace(/http:\/\/127\.0\.0\.1:\d+\//g, ''))); else if (url.startsWith('/out/')) { const o = open.get(+url.slice(5)); open.delete(+url.slice(5)); await o?.take(b); } return res.end(); }
      if (url === '/job') { if (ended) return res.end('{"type":"done"}'); if (jobs.length) return res.end(JSON.stringify(jobs.shift())); waiting.push(res); return; }
      if (url === '/') { res.setHeader('content-type', 'text/html'); return res.end('<!doctype html><meta charset="utf-8"><script type="importmap">{"imports":{"three":"/engine/vendor/three.module.min.js"}}</script><script type="module" src="/engine/page.js"></script>'); }
      const f = path.resolve(ROOT, '.' + url); if (!f.startsWith(ROOT + path.sep) || /\/\./.test(url)) { res.statusCode = 403; return res.end(); }                       // only files of this project
      const data = await readFile(f).catch(() => null); if (!data) { res.statusCode = 404; return res.end(); } res.setHeader('content-type', TYPES[path.extname(f).toLowerCase()] ?? 'application/octet-stream'); res.end(data);
    } catch (e) { fail(e); res.end(); }
  }); await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const link = `http://127.0.0.1:${server.address().port}/?film=${encodeURIComponent(filmFile)}&scale=${scale}`, tabs = await Promise.all(Array.from({ length: n }, async () => { const dir = await mkdtemp(path.join(os.tmpdir(), 'motion-')); const p = spawn(bin, ['--headless=new', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--remote-debugging-port=0', link], { stdio: 'ignore' }); p.on('error', () => fail(new Stop('Chrome did not start: ' + bin))); p.on('exit', () => { if (!ended) fail(new Stop('Chrome closed. Try --workers 1.')); }); return { p, dir }; }));
  const slow = setTimeout(() => fail(new Stop('The film did not load within two minutes.')), 120000);
  const S = { do: (job, take = b => b) => new Promise((ok, no) => { const j = { ...job, id: ++id }; open.set(j.id, { no, take: async b => { try { ok(await take(b)); } catch (e) { no(e); } } }); const w = waiting.shift(); w ? w.end(JSON.stringify(j)) : jobs.push(j); }), async close() { ended = true; clearTimeout(slow); for (const w of waiting) w.end('{"type":"done"}'); server.close(); server.closeAllConnections?.(); await Promise.all(tabs.map(async ({ p, dir }) => { if (p.exitCode === null) { const gone = new Promise(r => p.once('exit', r)); p.kill(); await Promise.race([gone, new Promise(r => setTimeout(r, 3000))]); } await rm(dir, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }).catch(() => { }); })); } };
  try { await ready; } catch (e) { await S.close(); throw e; } clearTimeout(slow); S.info = info; return S;
}
const using = async (scale, n, f) => { const s = await studio(scale, n); try { return await f(s, s.info); } finally { await s.close(); } };

const commands = {
  async sheet() { const [a, b, step] = need(a1, 'Times: from:to:step').split(':').map(Number), out = a2 ?? 'cache/sheet.jpg'; await dirOf(out); await using(+(opt.scale ?? .2), 1, async (s, i) => { const T = range(a, Math.min(b, i.duration - .001), step || .4); await writeFile(out, await s.do({ type: 'sheet', times: T, cols: +(opt.cols ?? 8) })); console.log(`${T.length} frames → ${out}`); }); },
  async still() { const dir = a2 ?? 'cache/stills'; await mkdir(dir, { recursive: true }); await using(+(opt.scale ?? 1), 1, async s => { for (const t of a1.split(',').map(Number)) { const f = path.join(dir, t.toFixed(2).padStart(6, '0') + '.png'); await writeFile(f, await s.do({ type: 'still', t })); console.log(f); } }); },
  async video() {
    const out = need(a1, 'Name the output file.'), t0 = Date.now(); need(opt.force || !existsSync(out), out + ' already exists. Take the next version name, or --force.'); if (opt.audio) need(existsSync(opt.audio), 'Sound file not found: ' + opt.audio); await dirOf(out); const n = +(opt.workers ?? 3);
    await using(+(opt.scale ?? 1), n, async (s, i) => {
      const from = +(opt.from ?? 0), to = Math.min(+(opt.to ?? i.duration), i.duration), total = Math.round((to - from) * i.fps), silent = out + '.part.mp4';
      const e = ffmpeg(['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${i.w}x${i.h}`, '-r', String(i.fps), '-i', 'pipe:0', '-vf', 'vflip,scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-preset', 'medium', '-crf', String(opt.crf ?? 17), '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-g', String(i.fps * 2), '-movflags', '+faststart', silent], true);
      // the pages draw in any order, ffmpeg gets the frames in the right one
      const ready = new Map(); let next = 0, sent = 0, chain = Promise.resolve(); const flush = () => chain = chain.then(async () => { while (ready.has(next)) { const b = ready.get(next); ready.delete(next++); await e.write(b); if (next % 150 === 0) console.log(`${next}/${total}`); } });
      await Promise.all(Array.from({ length: n * 2 }, async () => { while (sent < total) { const k = sent++; await s.do({ type: 'frame', t: from + k / i.fps }, b => { ready.set(k, b); }); await flush(); } })); await flush(); await e.end();
      const sec = total / i.fps; await ffmpeg(['-i', silent, ...(opt.audio ? ['-ss', String(from), '-i', opt.audio, '-map', '0:v', '-map', '1:a', '-af', 'apad', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000'] : []), '-c:v', 'copy', '-t', String(sec), '-movflags', '+faststart', out]).done; await rm(silent, { force: true });
      console.log(`${total} frames, ${sec.toFixed(2)} s, ${i.w}x${i.h}, ${((Date.now() - t0) / 1000).toFixed(0)} s of work → ${out}${opt.audio ? '' : ' (no sound)'}`);
    });
  },
  async events() { const out = a1 ?? 'plan/events.json'; await dirOf(out); await using(.1, 1, async s => { const i = JSON.parse(await s.do({ type: 'info' })); await writeFile(out, JSON.stringify(i.events, null, 0).replaceAll('},{', '},\n{')); const n = {}; for (const e of i.events) n[e.kind] = (n[e.kind] ?? 0) + 1; console.log(`${i.events.length} events → ${out}\n${Object.entries(n).map(x => x.join(' ')).join(' · ')}`); }); },
  async check() {
    const step = +(opt.step ?? .1); await using(.1, 1, async (s, i) => {
      const L = JSON.parse(await s.do({ type: 'probe', times: range(0, i.duration - .001, step) })), info = JSON.parse(await s.do({ type: 'info' })), [W, H] = [i.w * 10, i.h * 10], runs = new Map(), found = [];
      const mark = (key, t, what) => { const r = runs.get(key); if (r && t - r.b < step * 1.6) r.b = t; else { if (r) found.push(r); runs.set(key, { a: t, b: t, what, min: what.min }); } };
      for (const { t, texts, dot, on, speed } of L) {
        for (const x of texts) { const w = x.x1 - x.x0, cut = Math.max(0, -x.x0) + Math.max(0, x.x1 - W) + Math.max(0, -x.y0) + Math.max(0, x.y1 - H), cx = (x.x0 + x.x1) / 2, cy = (x.y0 + x.y1) / 2; if (cut > w * .04 && cx > 0 && cx < W && cy > 0 && cy < H && x.dim > .4) mark('cut' + x.id, t, { s: `"${x.s}" is cut by the edge of the frame`, min: .4 }); }
        for (let a = 0; a < texts.length; a++) for (let b = a + 1; b < texts.length; b++) { const p = texts[a], q = texts[b], ox = Math.min(p.x1, q.x1) - Math.max(p.x0, q.x0), oy = Math.min(p.y1, q.y1) - Math.max(p.y0, q.y0), m = Math.min((p.x1 - p.x0) * (p.y1 - p.y0), (q.x1 - q.x0) * (q.y1 - q.y0)); if (ox > 0 && oy > 0 && ox * oy > m * .2) mark(`on${p.id},${q.id}`, t, { s: `"${p.s}" and "${q.s}" are on top of each other`, min: .25 }); }
        if (on && (dot[0] < -40 || dot[0] > W + 40 || dot[1] < -40 || dot[1] > H + 40)) mark('dot', t, { s: 'the dot is outside the frame', min: .5 }); if (speed < .3 && t < i.duration - 2.5) mark('still', t, { s: 'nothing moves', min: .8 });
      }
      for (const r of runs.values()) found.push(r); const bad = found.filter(r => r.b - r.a + step >= r.min).sort((a, b) => a.a - b.a); console.log(`${L.length} moments looked at, ${W}x${H}, ${i.duration.toFixed(2)} s, cuts at ${info.cuts.map(c => c.toFixed(2)).join(', ') || 'none'}`); for (const r of bad) console.log(`  ${r.a.toFixed(2)}–${(r.b + step).toFixed(2)}  ${r.what.s}`); console.log(bad.length ? `${bad.length} places to look at` : 'nothing found');
    });
  },
  async atlas() { need(existsSync(a1 ?? ''), 'Clip not found: ' + a1); const out = need(a2, 'Name the picture sheet.'), [c, r] = (opt.grid ?? '8x6').split('x').map(Number), len = +(opt.for ?? 3.2); await dirOf(out); await ffmpeg(['-ss', String(opt.from ?? 0), '-t', String(len), '-i', a1, '-vf', [`fps=${c * r}/${len}`, ...(opt.crop ? ['crop=' + opt.crop] : []), `scale=${opt.w ?? 270}:-2:flags=lanczos`, `tile=${c}x${r}`].join(','), '-frames:v', '1', '-update', '1', '-q:v', '3', out]).done; console.log(`${c * r} pictures of ${len} s → ${out}`); },
};
try { await need(commands[cmd], 'Use: sheet, still, video, check, events or atlas. The top of this file explains each one.')(); } catch (e) { console.error(e instanceof Stop ? e.message : e); process.exitCode = 1; }
