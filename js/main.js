import { SoundManager } from './audio.js';
import { PastureGame } from './game.js';
import { syncPeriodicRegistration } from './notifications.js';
import { SpriteSystem } from './sprites.js';
import { applyElapsedDecay, loadState, saveState } from './storage.js';
import { GameUI } from './ui.js';

async function bootstrap() {
  const canvas = document.getElementById('pasture-canvas');
  if (!canvas) return;

  const state = loadState();
  const audio = new SoundManager(state.muted);
  const sprites = new SpriteSystem();
  await sprites.init();

  let ui = null;
  const game = new PastureGame({
    canvas,
    sprites,
    audio,
    state,
    onStateChange: () => {
      if (ui) ui.render();
    }
  });

  ui = new GameUI({ state, audio, game, sprites });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      state.lastUpdatedTimestamp = Date.now();
      saveState(state);
    } else {
      applyElapsedDecay(state, Date.now());
      saveState(state);
      ui.render();
    }
  });

  window.addEventListener('beforeunload', () => {
    state.lastUpdatedTimestamp = Date.now();
    saveState(state);
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .register('./sw.js', { scope: './' })
      .then(() => {
        if (state.notificationsEnabled) {
          syncPeriodicRegistration(true);
        }
      })
      .catch(() => {
        // Service worker registration skipped if unsupported
      });
  }

  game.start();
}

bootstrap();
