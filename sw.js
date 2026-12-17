const CACHE_NAME = 'alpaca-friend-v13';

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './assets/icons/icon.svg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon.png',
  './assets/sprites/cat_lying.png',
  './assets/sprites/cat_walk.png',
  './assets/sprites/ear_alert.png',
  './assets/sprites/ear_neutral.png',
  './assets/sprites/ear_pinned.png',
  './assets/sprites/sheared/idle_profile.png',
  './assets/sprites/sheared/look_at_player.png',
  './assets/sprites/sheared/walk.png',
  './assets/sprites/sheared/jump.png',
  './assets/sprites/sheared/lower_head.png',
  './assets/sprites/sheared/play_ball.png',
  './assets/sprites/sheared/pet_happy.png',
  './assets/sprites/sheared/lie_down.png',
  './assets/sprites/sheared/stand_up.png',
  './assets/sprites/sheared/sleep.png',
  './assets/sprites/medium/idle_profile.png',
  './assets/sprites/medium/look_at_player.png',
  './assets/sprites/medium/walk.png',
  './assets/sprites/medium/jump.png',
  './assets/sprites/medium/lower_head.png',
  './assets/sprites/medium/play_ball.png',
  './assets/sprites/medium/pet_happy.png',
  './assets/sprites/medium/lie_down.png',
  './assets/sprites/medium/stand_up.png',
  './assets/sprites/medium/sleep.png',
  './assets/sprites/fluffy/idle_profile.png',
  './assets/sprites/fluffy/look_at_player.png',
  './assets/sprites/fluffy/walk.png',
  './assets/sprites/fluffy/jump.png',
  './assets/sprites/fluffy/lower_head.png',
  './assets/sprites/fluffy/play_ball.png',
  './assets/sprites/fluffy/pet_happy.png',
  './assets/sprites/fluffy/lie_down.png',
  './assets/sprites/fluffy/stand_up.png',
  './assets/sprites/fluffy/sleep.png',
  './assets/sprites/ultra-fluffy/idle_profile.png',
  './assets/sprites/ultra-fluffy/look_at_player.png',
  './assets/sprites/ultra-fluffy/walk.png',
  './assets/sprites/ultra-fluffy/jump.png',
  './assets/sprites/ultra-fluffy/lower_head.png',
  './assets/sprites/ultra-fluffy/play_ball.png',
  './assets/sprites/ultra-fluffy/pet_happy.png',
  './assets/sprites/ultra-fluffy/lie_down.png',
  './assets/sprites/ultra-fluffy/stand_up.png',
  './assets/sprites/ultra-fluffy/sleep.png',
  './js/config.js',
  './js/storage.js',
  './js/audio.js',
  './js/sprites.js',
  './js/game.js',
  './js/ui.js',
  './js/main.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Revalidate in background for fresh updates when online
        fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.ok) {
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(request, networkResponse.clone());
              });
            }
          })
          .catch(() => {});
        return cachedResponse;
      }

      return fetch(request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(request, copy);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          if (request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        });
    })
  );
});
