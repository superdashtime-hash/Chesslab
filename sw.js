// Chess Lab service worker: makes the website installable and usable offline.
// Built by tools/build.mjs into /sw.js with VERSION set from the app's contents, so every deploy
// replaces the cache. Not used inside the native (Capacitor) app, which ships its files itself.
const VERSION = '8ed72ab4cc60', CACHE = 'chesslab-' + VERSION, RUNTIME = 'chesslab-runtime';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'privacy.html', 'icons/icon-192.png', 'icons/icon-512.png',
  'icons/apple-touch-icon.png', 'icons/favicon.svg', 'vendor/stockfish/stockfish.wasm.js', 'vendor/stockfish/stockfish.wasm'];
// Firebase SDK modules, fonts and the Stockfish CDN fallback are cached as they're used.
const RUNTIME_HOSTS = ['www.gstatic.com', 'fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k.startsWith('chesslab-') && k !== CACHE && k !== RUNTIME).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));

const fresh = (req, cache) => fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(cache).then((c) => c.put(req, copy)); } return res; });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // pages: network first so updates show up straight away; the cached copy when offline
    if (req.mode === 'navigate') { e.respondWith(fresh(req, CACHE).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('./')))); return; }
    // app files: cached copy first, refreshed in the background
    e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => { const net = fresh(req, CACHE).catch(() => hit); return hit || net; }));
    return;
  }
  if (RUNTIME_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.open(RUNTIME).then((c) => c.match(req).then((hit) => { const net = fresh(req, RUNTIME).catch(() => hit); return hit || net; })));
  }
  // everything else (Firebase sign-in and database traffic) goes straight to the network
});
