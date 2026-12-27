const CACHE_NAME = 'kisakod-pwa-shell-v1';
const SHELL = [
  './pwa-login.html',
  './pwa-auth-callback.html',
  './pwa-home.html',
  './manifest.webmanifest',
  './pwa-icon.svg'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  // Never cache authentication or Apps Script API requests.
  if (url.origin !== self.location.origin || url.pathname.includes('pwa-auth-callback')) return;
  if (event.request.method !== 'GET') return;
  event.respondWith(fetch(event.request).then(response => {
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match(event.request)));
});
