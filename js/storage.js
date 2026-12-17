import { isValidAccessoryId, isValidGlassesId } from './accessories.js';
import { GAME_CONFIG } from './config.js';

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function openStateDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(GAME_CONFIG.idbName, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(GAME_CONFIG.idbStore)) {
        db.createObjectStore(GAME_CONFIG.idbStore);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

export async function mirrorStateToIndexedDB(payload) {
  try {
    const db = await openStateDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(GAME_CONFIG.idbStore, 'readwrite');
      tx.objectStore(GAME_CONFIG.idbStore).put(payload, 'companion');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (_) {
    // Ignore IndexedDB unavailability in restricted environments
  }
}

export async function clearNotificationMetaInIndexedDB() {
  try {
    const db = await openStateDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(GAME_CONFIG.idbStore, 'readwrite');
      tx.objectStore(GAME_CONFIG.idbStore).delete('notification_meta');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch (_) {
    // Ignore IndexedDB unavailability
  }
}

function buildPersistedPayload(state) {
  return {
    name: typeof state.name === 'string' ? state.name.trim().slice(0, 26) : '',
    bornTimestamp:
      Number.isFinite(state.bornTimestamp) && state.bornTimestamp > 0
        ? state.bornTimestamp
        : null,
    introCompleted: Boolean(state.introCompleted),
    splashSeen: Boolean(state.splashSeen),
    notificationsEnabled: Boolean(state.notificationsEnabled),
    hunger: Math.round(clamp(state.hunger, 0, 100) * 1000) / 1000,
    thirst: Math.round(clamp(state.thirst, 0, 100) * 1000) / 1000,
    happiness: Math.round(clamp(state.happiness, 0, 100) * 1000) / 1000,
    fleece: Math.round(clamp(state.fleece, 0, 100) * 1000) / 1000,
    lastUpdatedTimestamp: state.lastUpdatedTimestamp,
    muted: Boolean(state.muted),
    equippedHat: isValidAccessoryId(state.equippedHat) ? state.equippedHat : 'none',
    equippedGlasses: isValidGlassesId(state.equippedGlasses) ? state.equippedGlasses : 'none'
  };
}

export function createDefaultState(now = Date.now()) {
  return {
    name: '',
    bornTimestamp: null,
    introCompleted: false,
    splashSeen: false,
    notificationsEnabled: false,
    hunger: 82,
    thirst: 80,
    happiness: 85,
    fleece: 52,
    lastUpdatedTimestamp: now,
    muted: false,
    equippedHat: 'none',
    equippedGlasses: 'none'
  };
}

export function loadState() {
  const now = Date.now();
  try {
    const raw = localStorage.getItem(GAME_CONFIG.storageKey);
    if (!raw) {
      const fresh = createDefaultState(now);
      saveState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    const parsedBorn = Number(parsed.bornTimestamp);
    const parsedName = typeof parsed.name === 'string' ? parsed.name.trim().slice(0, 26) : '';
    const introCompleted =
      typeof parsed.introCompleted === 'boolean'
        ? parsed.introCompleted
        : Boolean(parsedName);
    const splashSeen =
      typeof parsed.splashSeen === 'boolean'
        ? parsed.splashSeen
        : Boolean(parsedName);
    const state = {
      name: parsedName,
      bornTimestamp: Number.isFinite(parsedBorn) && parsedBorn > 0 ? parsedBorn : null,
      introCompleted,
      splashSeen,
      notificationsEnabled: Boolean(parsed.notificationsEnabled),
      hunger: clamp(Number(parsed.hunger ?? 82), 0, 100),
      thirst: clamp(Number(parsed.thirst ?? 80), 0, 100),
      happiness: clamp(Number(parsed.happiness ?? 85), 0, 100),
      fleece: clamp(Number(parsed.fleece ?? 52), 0, 100),
      lastUpdatedTimestamp: Number(parsed.lastUpdatedTimestamp ?? now),
      muted: Boolean(parsed.muted),
      equippedHat: isValidAccessoryId(parsed.equippedHat) ? parsed.equippedHat : 'none',
      equippedGlasses: isValidGlassesId(parsed.equippedGlasses) ? parsed.equippedGlasses : 'none'
    };
    const updated = applyElapsedDecay(state, now);
    mirrorStateToIndexedDB(buildPersistedPayload(updated));
    return updated;
  } catch (_) {
    return createDefaultState(now);
  }
}

export function saveState(state) {
  try {
    const payload = buildPersistedPayload(state);
    localStorage.setItem(GAME_CONFIG.storageKey, JSON.stringify(payload));
    mirrorStateToIndexedDB(payload);
  } catch (_) {
    // Ignore storage quota errors gracefully
  }
}

export function resetState(targetState = null) {
  const keepSplashSeen = Boolean(targetState?.splashSeen);
  const fresh = createDefaultState(Date.now());
  fresh.splashSeen = keepSplashSeen;
  const next = targetState ? Object.assign(targetState, fresh) : fresh;
  try {
    localStorage.removeItem(GAME_CONFIG.storageKey);
  } catch (_) {
    // Ignore storage errors
  }
  clearNotificationMetaInIndexedDB();
  saveState(next);
  return next;
}

export function getAgeInDays(bornTimestamp, now = Date.now()) {
  if (!Number.isFinite(bornTimestamp) || bornTimestamp <= 0) return 0;
  return Math.max(0, Math.floor((now - bornTimestamp) / 86400000));
}

export function applyElapsedDecay(state, now = Date.now()) {
  const elapsedMs = Math.max(0, now - (state.lastUpdatedTimestamp || now));
  const elapsedHours = elapsedMs / 3600000;

  if (elapsedHours > 0) {
    state.hunger = clamp(state.hunger - elapsedHours * GAME_CONFIG.decayRatesPerHour.hunger, 0, 100);
    state.thirst = clamp(state.thirst - elapsedHours * GAME_CONFIG.decayRatesPerHour.thirst, 0, 100);
    state.happiness = clamp(state.happiness - elapsedHours * GAME_CONFIG.decayRatesPerHour.happiness, 0, 100);
    state.fleece = clamp(state.fleece + elapsedHours * GAME_CONFIG.decayRatesPerHour.fleece, 0, 100);
  }

  state.lastUpdatedTimestamp = now;
  return state;
}

export function isSleepTime(date = new Date()) {
  const hour = date.getHours();
  return hour >= GAME_CONFIG.sleepStartHour || hour < GAME_CONFIG.sleepEndHour;
}

export function isNightTime(date = new Date()) {
  return isSleepTime(date);
}

export function isGrumpy(state) {
  return (
    state.hunger < GAME_CONFIG.thresholds.grumpyStat ||
    state.thirst < GAME_CONFIG.thresholds.grumpyStat ||
    state.happiness < GAME_CONFIG.thresholds.grumpyStat
  );
}

export function getFleeceTier(fleece) {
  if (fleece >= GAME_CONFIG.thresholds.fleeceUltraFluffy) return 'ultra_fluffy';
  if (fleece >= GAME_CONFIG.thresholds.fleeceFluffy) return 'fluffy';
  if (fleece >= GAME_CONFIG.thresholds.fleeceMedium) return 'medium';
  return 'sheared';
}
