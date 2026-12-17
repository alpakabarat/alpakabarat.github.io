import { GAME_CONFIG } from './config.js';

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function createDefaultState(now = Date.now()) {
  return {
    hunger: 82,
    thirst: 80,
    happiness: 85,
    fleece: 52,
    lastUpdatedTimestamp: now,
    muted: false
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
    const state = {
      hunger: clamp(Number(parsed.hunger ?? 82), 0, 100),
      thirst: clamp(Number(parsed.thirst ?? 80), 0, 100),
      happiness: clamp(Number(parsed.happiness ?? 85), 0, 100),
      fleece: clamp(Number(parsed.fleece ?? 52), 0, 100),
      lastUpdatedTimestamp: Number(parsed.lastUpdatedTimestamp ?? now),
      muted: Boolean(parsed.muted)
    };
    return applyElapsedDecay(state, now);
  } catch (_) {
    return createDefaultState(now);
  }
}

export function saveState(state) {
  try {
    const payload = {
      hunger: Math.round(clamp(state.hunger, 0, 100) * 1000) / 1000,
      thirst: Math.round(clamp(state.thirst, 0, 100) * 1000) / 1000,
      happiness: Math.round(clamp(state.happiness, 0, 100) * 1000) / 1000,
      fleece: Math.round(clamp(state.fleece, 0, 100) * 1000) / 1000,
      lastUpdatedTimestamp: state.lastUpdatedTimestamp,
      muted: Boolean(state.muted)
    };
    localStorage.setItem(GAME_CONFIG.storageKey, JSON.stringify(payload));
  } catch (_) {
    // Ignore storage quota errors gracefully
  }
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

export function isSleepTime(date = new Date()) { return false;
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
