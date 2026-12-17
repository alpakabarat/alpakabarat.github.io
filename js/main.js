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
  const startupLoader = document.getElementById('startup-loader');
  if (startupLoader) {
    requestAnimationFrame(() => {
      startupLoader.hidden = true;
    });
  }
}

bootstrap().catch((error) => {
  console.error('Application startup failed', error);
  const startupLoader = document.getElementById('startup-loader');
  if (!startupLoader) return;

  startupLoader.setAttribute('role', 'alert');
  startupLoader.setAttribute('aria-live', 'assertive');
  startupLoader.replaceChildren(
    document.createTextNode('Nem sikerült betölteni az alkalmazást. Frissítsd az oldalt.')
  );
});
