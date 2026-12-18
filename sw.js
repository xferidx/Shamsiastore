/* Shamsia Store service worker — speeds up repeat visits and keeps the site usable offline.
   - Pages (HTML): network first (fresh when online); the saved copy is used only if the network
     is slow (> 4 s) or offline, so visitors never get stuck on an old version.
   - config.js?v=NNN and the Firebase SDK: their URLs change with every version, so they are
     served straight from the cache (instant) and old versions are dropped.
   - Images, icons and fonts: shown from the cache at once and refreshed in the background.
   - Everything else (Firestore, sign-in, analytics, Telegram, POST requests) is never touched.
   To clear everything, the page's "reset" button unregisters this worker and deletes its caches. */
const V = 'v1', STATIC = 'shamsia-static-' + V, PAGES = 'shamsia-pages-' + V, MAX_IMG = 400;

// On install, save the home page plus the exact config.js and Firebase files it uses, so the
// site opens offline even after only one visit (that first visit loads before this worker runs).
async function warm() {
  try {
    const scope = self.registration.scope, res = await fetch(scope);
    if (!res.ok) return;
    const html = await res.clone().text();
    await (await caches.open(PAGES)).put(scope, res);
    const urls = [...new Set(html.match(/https:\/\/www\.gstatic\.com\/firebasejs\/[\w.\-\/]+\.js|config\.js\?v=\d+/g) || [])];
    const c = await caches.open(STATIC);
    await Promise.all(urls.map(u => {
      const r = new Request(new URL(u, scope).href, u.startsWith('http') ? { mode: 'cors', credentials: 'omit' } : {});
      return c.match(r).then(h => h || fetch(r).then(x => { if (x.ok) return c.put(r, x); })).catch(() => {});
    }));
  } catch (_) {}
}
self.addEventListener('install', e => e.waitUntil(warm().finally(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== STATIC && k !== PAGES).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

const ok = r => r && (r.ok || r.type === 'opaque');
const put = (name, req, res) => caches.open(name).then(c => c.put(req, res)).catch(() => {});

function networkFirst(req) {
  const key = req.url.split('#')[0].split('?')[0];
  const saved = () => caches.open(PAGES).then(c => c.match(key).then(m => m || (req.mode === 'navigate' ? c.match(self.registration.scope) : undefined)));
  return new Promise(resolve => {
    let done = false, failed = false;
    const fin = r => { if (!done) { done = true; resolve(r); } };
    fetch(req).then(res => { if (res.ok) put(PAGES, key, res.clone()); fin(res); },
      () => { failed = true; saved().then(m => fin(m || Response.error())); });
    // slow network: show the saved copy after 4 s; the fresh copy is still saved for next time
    setTimeout(() => saved().then(m => { if (m) fin(m); else if (failed) fin(Response.error()); }), 4000);
  });
}

function cacheFirst(req, drop) {
  return caches.open(STATIC).then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
    if (ok(res)) {
      c.put(req, res.clone());
      if (drop) c.keys().then(ks => ks.forEach(k => { if (k.url !== req.url && drop(k.url)) c.delete(k); }));
    }
    return res;
  })));
}

function staleWhileRevalidate(req) {
  return caches.open(STATIC).then(c => c.match(req).then(hit => {
    const net = fetch(req).then(res => {
      if (ok(res)) c.put(req, res.clone()).then(() => trim(c));
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
}

let trimming = false;
function trim(c) {
  if (trimming) return; trimming = true;
  c.keys().then(ks => {
    const img = ks.filter(k => /\.(webp|png|jpe?g|gif|svg|ico|woff2?)(\?|$)/i.test(k.url));
    return Promise.all(img.slice(0, Math.max(0, img.length - MAX_IMG)).map(k => c.delete(k)));
  }).finally(() => { trimming = false; });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin === self.location.origin) {
    if (req.mode === 'navigate' || /\.html$/.test(u.pathname)) return e.respondWith(networkFirst(req));
    if (/\/config\.js$/.test(u.pathname) && u.searchParams.has('v'))
      return e.respondWith(cacheFirst(req, url => /\/config\.js(\?|$)/.test(url)));
    if (/\/sw\.js$/.test(u.pathname)) return;
    if (/\.(webp|png|jpe?g|gif|svg|ico|woff2?)$/i.test(u.pathname)) return e.respondWith(staleWhileRevalidate(req));
    if (/\/manifest\.json$/.test(u.pathname)) return e.respondWith(networkFirst(req));
    return;
  }
  if (u.hostname === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/'))
    return e.respondWith(cacheFirst(req, url => url.includes('/firebasejs/') && !url.includes('/firebasejs/' + u.pathname.split('/')[2] + '/')));
});
