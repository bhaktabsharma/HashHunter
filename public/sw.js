/**
 * HashHunter service worker — runtime caching, not a build-time precache
 * manifest. There's no Workbox/vite-plugin-pwa dependency here (keeping
 * the dependency list small and auditable per the project's own
 * standards), so instead of precaching a known list of hashed asset
 * filenames, this caches each page/asset the FIRST time it's actually
 * requested, and serves from that cache afterwards. That means: a page
 * must be visited online once before it's available offline. First-time
 * loads and app updates always need a connection — this is stated
 * plainly rather than implied otherwise.
 *
 * Nothing sensitive is ever cached here: this only stores the app's own
 * static shell (HTML/JS/CSS/icons) that every visitor gets regardless of
 * what they type into a tool — never a hash input, password, key, or any
 * other tool output, none of which ever leaves the page via a network
 * request in the first place (see docs/PRIVACY.md).
 */

const CACHE_VERSION = 'hashhunter-shell-v1';
const OFFLINE_URL = new URL('./offline.html', self.location).toString();

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) => cache.add(OFFLINE_URL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirstForNavigation(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open(CACHE_VERSION);
    cache.put(request, response.clone());
    return response;
  } catch {
    const cache = await caches.open(CACHE_VERSION);
    return (await cache.match(request)) || (await cache.match(OFFLINE_URL));
  }
}

async function cacheFirstForAssets(request) {
  const cache = await caches.open(CACHE_VERSION);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response && response.status === 200) cache.put(request, response.clone());
    return response;
  } catch {
    // No cached copy and no network — nothing sensible to return for a
    // sub-resource request (unlike a navigation, there's no offline page
    // that makes sense to substitute for, e.g., a missing CSS file).
    return new Response('', { status: 504, statusText: 'Offline and not cached' });
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin) return; // never intercept cross-origin requests

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstForNavigation(request));
  } else {
    event.respondWith(cacheFirstForAssets(request));
  }
});
