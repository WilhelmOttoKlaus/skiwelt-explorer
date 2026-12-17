// Increment with every static release. Dynamic JSON is refreshed as one validated snapshot in app.js.
const cacheName = 'skiwelt-app-1.1.0'
const files = [
  './',
  'index.html',
  'manifest.json',
  'icon.svg',
  'icon-192.png',
  'icon-512.png',
  'icon-180.png',
  'alpen.svg',
  'style.css',
  'app.js',
  'gps/analysis.js',
  'gps/files.js',
  'gps/layers.js',
  'gps/match.js',
  'gps/progress.js',
  'gps/storage.js',
  'gps/tracker.js',
  'gps/view.js',

  'engine.js',
  'progress.js',
  'map.js',
  'ui.js',
  'vendor/leaflet.js',
  'vendor/leaflet.css',
  'vendor/Leaflet-LICENSE.txt',
  'vendor/images/marker-icon.png',
  'vendor/images/marker-icon-2x.png',
  'vendor/images/marker-shadow.png',
  'vendor/images/layers.png',
  'vendor/images/layers-2x.png',
  'data/terrain.webp',
  'data/NOTICE.md',
  ...[
    'catalog',
    'network',
    'measures',
    'geo',
    'tracks',
    'hours',
    'weather',
    'snow',
    'operations',
    'tours',
  ].map((k) => 'data/' + k + '.json'),
]
self.addEventListener('install', (event) =>
  event.waitUntil(
    (async () => {
      const cache = await caches.open(cacheName)
      await cache.addAll(
        files.map((f) => {
          // A separate HTTP cache key also protects rollbacks with older file dates.
          const url = new URL(f, self.registration.scope)
          url.searchParams.set('release', cacheName)
          return new Request(url, { cache: 'reload' })
        }),
      )
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key !== cacheName && /^skiwelt-(app-|v\d)/.test(key)) await caches.delete(key)
      await self.clients.claim()
    })(),
  ),
)
self.addEventListener('fetch', (event) => {
  const req = event.request,
    u = new URL(req.url)
  if (
    req.method !== 'GET' ||
    !req.url.startsWith(self.registration.scope) ||
    u.searchParams.has('fresh')
  )
    return
  event.respondWith(
    (async () => {
      const cache = await caches.open(cacheName)
      const hit = await cache.match(req, { ignoreSearch: true })
      if (hit) return hit
      return fetch(req)
    })(),
  )
})
