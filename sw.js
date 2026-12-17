const CACHE_NAME = 'alpaca-friend-v22';

const PERIODIC_SYNC_TAG = 'alpaca-care-check';
const IDB_NAME = 'alpaca_friend_db';
const IDB_STORE = 'app_state';
const NOTIFICATION_COOLDOWN_MS = 4 * 60 * 60 * 1000;

const CARE_RATES_PER_HOUR = {
  hunger: 100 / 14,
  thirst: 100 / 10,
  happiness: 100 / 16,
  fleece: 100 / 48
};

const CARE_THRESHOLDS = {
  needLow: 35,
  fleeceHigh: 80,
  sleepStartHour: 22,
  sleepEndHour: 8
};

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
  './js/accessories.js',
  './js/storage.js',
  './js/notifications.js',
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

function clampStat(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function isSleepHour(date) {
  const hour = date.getHours();
  return hour >= CARE_THRESHOLDS.sleepStartHour || hour < CARE_THRESHOLDS.sleepEndHour;
}

function openCompanionDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

async function readBackgroundRecords() {
  const db = await openCompanionDb();
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const compReq = store.get('companion');
      const metaReq = store.get('notification_meta');
      tx.oncomplete = () => {
        resolve({
          companion: compReq.result || null,
          meta: metaReq.result || { lastNotifiedByType: {} }
        });
      };
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

async function writeNotificationMeta(meta) {
  const db = await openCompanionDb();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(meta, 'notification_meta');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

function evaluateCareNotification(companion, meta, nowMs = Date.now(), nowDate = new Date(nowMs)) {
  if (!companion || !companion.name || !companion.introCompleted || !companion.notificationsEnabled) {
    return null;
  }
  if (isSleepHour(nowDate)) {
    return null;
  }

  const elapsedMs = Math.max(0, nowMs - (Number(companion.lastUpdatedTimestamp) || nowMs));
  const elapsedHours = elapsedMs / 3600000;

  const hunger = clampStat(Number(companion.hunger ?? 100) - elapsedHours * CARE_RATES_PER_HOUR.hunger, 0, 100);
  const thirst = clampStat(Number(companion.thirst ?? 100) - elapsedHours * CARE_RATES_PER_HOUR.thirst, 0, 100);
  const happiness = clampStat(Number(companion.happiness ?? 100) - elapsedHours * CARE_RATES_PER_HOUR.happiness, 0, 100);
  const fleece = clampStat(Number(companion.fleece ?? 0) + elapsedHours * CARE_RATES_PER_HOUR.fleece, 0, 100);

  const name = companion.name.trim();
  const candidates = [];

  if (hunger < CARE_THRESHOLDS.needLow) {
    candidates.push({
      type: 'hunger',
      urgency: CARE_THRESHOLDS.needLow - hunger,
      body: `${name} kezd éhes lenni, ideje meglátogatnod`
    });
  }
  if (thirst < CARE_THRESHOLDS.needLow) {
    candidates.push({
      type: 'thirst',
      urgency: CARE_THRESHOLDS.needLow - thirst,
      body: `${name} szomjazik, adj neki inni!`
    });
  }
  if (happiness < CARE_THRESHOLDS.needLow) {
    candidates.push({
      type: 'happiness',
      urgency: CARE_THRESHOLDS.needLow - happiness,
      body: `${name} nagyon hiányol! Játssz vele egy kicsit!`
    });
  }
  if (fleece >= CARE_THRESHOLDS.fleeceHigh) {
    candidates.push({
      type: 'fleece',
      urgency: (fleece - CARE_THRESHOLDS.fleeceHigh) * 1.5 + 1,
      body: `${name} bundáját ideje lenyírni!`
    });
  }

  if (candidates.length === 0) return null;

  const lastByType = (meta && meta.lastNotifiedByType) || {};
  const eligible = candidates
    .filter((c) => nowMs - (Number(lastByType[c.type]) || 0) >= NOTIFICATION_COOLDOWN_MS)
    .sort((a, b) => b.urgency - a.urgency);

  if (eligible.length === 0) return null;

  const chosen = eligible[0];
  return {
    type: chosen.type,
    title: 'Alpaka barát',
    body: chosen.body,
    tag: `alpaca-care-${chosen.type}`
  };
}

async function runPeriodicCareCheck() {
  if (typeof self.Notification === 'undefined' || self.Notification.permission !== 'granted') {
    return;
  }

  const { companion, meta } = await readBackgroundRecords();
  const nowMs = Date.now();
  const alert = evaluateCareNotification(companion, meta, nowMs, new Date(nowMs));
  if (!alert) return;

  await self.registration.showNotification(alert.title, {
    body: alert.body,
    icon: './assets/icons/icon-192.png',
    badge: './assets/icons/icon-192.png',
    tag: alert.tag,
    renotify: false,
    data: { url: './', type: alert.type }
  });

  const nextMeta = {
    lastNotifiedByType: {
      ...((meta && meta.lastNotifiedByType) || {}),
      [alert.type]: nowMs
    }
  };
  await writeNotificationMeta(nextMeta);
}

self.addEventListener('periodicsync', (event) => {
  if (event.tag === PERIODIC_SYNC_TAG) {
    event.waitUntil(runPeriodicCareCheck().catch(() => {}));
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = new URL('./', self.registration.scope).href;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.registration.scope) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
