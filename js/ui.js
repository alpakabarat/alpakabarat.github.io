import { GAME_CONFIG } from './config.js';
import { isSleepTime, saveState } from './storage.js';

export class GameUI {
  constructor({ state, audio, game }) {
    this.state = state;
    this.audio = audio;
    this.game = game;

    this.deferredInstallPrompt = null;
    this.isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    this.isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent);

    this.els = {
      valHunger: document.getElementById('val-hunger'),
      barHunger: document.getElementById('bar-hunger'),
      statHunger: document.querySelector('[data-stat="hunger"]'),

      valThirst: document.getElementById('val-thirst'),
      barThirst: document.getElementById('bar-thirst'),
      statThirst: document.querySelector('[data-stat="thirst"]'),

      valHappiness: document.getElementById('val-happiness'),
      barHappiness: document.getElementById('bar-happiness'),
      statHappiness: document.querySelector('[data-stat="happiness"]'),

      valFleece: document.getElementById('val-fleece'),
      barFleece: document.getElementById('bar-fleece'),
      statFleece: document.getElementById('stat-fleece'),

      sleepBanner: document.getElementById('sleep-banner'),
      offlineBanner: document.getElementById('offline-banner'),

      btnMute: document.getElementById('btn-mute'),
      iconSoundOn: document.getElementById('icon-sound-on'),
      iconSoundOff: document.getElementById('icon-sound-off'),

      btnInstall: document.getElementById('btn-install'),
      iosModal: document.getElementById('ios-install-modal'),
      btnCloseIosModal: document.getElementById('btn-close-ios-modal'),

      btnFeed: document.getElementById('btn-feed'),
      btnWater: document.getElementById('btn-water'),
      btnPlay: document.getElementById('btn-play'),
      btnCat: document.getElementById('btn-cat'),
      btnShear: document.getElementById('btn-shear')
    };

    this._bindEvents();
    this._syncConnectivity();
    this._syncInstallButton();
    this.render();
  }

  _bindEvents() {
    const actionMap = [
      [this.els.btnFeed, 'feed'],
      [this.els.btnWater, 'water'],
      [this.els.btnPlay, 'play'],
      [this.els.btnCat, 'cat'],
      [this.els.btnShear, 'shear']
    ];

    for (const [btn, action] of actionMap) {
      btn?.addEventListener('click', () => {
        this.game.performAction(action);
        this.render();
      });
    }

    this.els.btnMute?.addEventListener('click', () => {
      const nextMuted = !this.audio.isMuted();
      this.audio.setMuted(nextMuted);
      this.state.muted = nextMuted;
      saveState(this.state);
      if (!nextMuted) {
        this.audio.unlock();
        this.audio.playTap();
      }
      this.render();
    });

    // In-App PWA Install Prompt
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      this._syncInstallButton();
    });

    window.addEventListener('appinstalled', () => {
      this.isStandalone = true;
      this.deferredInstallPrompt = null;
      this._syncInstallButton();
    });

    this.els.btnInstall?.addEventListener('click', async () => {
      this.audio.unlock();
      this.audio.playTap();
      if (this.deferredInstallPrompt) {
        await this.deferredInstallPrompt.prompt();
        const choice = await this.deferredInstallPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          this.isStandalone = true;
        }
        this.deferredInstallPrompt = null;
        this._syncInstallButton();
      } else if (this.isIOS && this.els.iosModal) {
        this.els.iosModal.hidden = false;
      }
    });

    this.els.btnCloseIosModal?.addEventListener('click', () => {
      if (this.els.iosModal) this.els.iosModal.hidden = true;
    });

    this.els.iosModal?.addEventListener('click', (e) => {
      if (e.target === this.els.iosModal) {
        this.els.iosModal.hidden = true;
      }
    });

    // Offline status indicator
    window.addEventListener('online', () => this._syncConnectivity());
    window.addEventListener('offline', () => this._syncConnectivity());
  }

  _syncConnectivity() {
    if (!this.els.offlineBanner) return;
    this.els.offlineBanner.hidden = navigator.onLine !== false;
  }

  _syncInstallButton() {
    if (!this.els.btnInstall) return;
    if (this.isStandalone) {
      this.els.btnInstall.hidden = true;
      return;
    }
    const canShow = Boolean(this.deferredInstallPrompt) || this.isIOS;
    this.els.btnInstall.hidden = !canShow;
  }

  _updateBar(valEl, barEl, statEl, value, lowThreshold) {
    const rounded = Math.round(value);
    if (valEl) valEl.textContent = `${rounded}%`;
    if (barEl) barEl.style.width = `${rounded}%`;
    if (statEl && lowThreshold !== null) {
      statEl.classList.toggle('is-low', value < lowThreshold);
    }
  }

  render() {
    const s = this.state;
    const grumpyCutoff = GAME_CONFIG.thresholds.grumpyStat;

    this._updateBar(this.els.valHunger, this.els.barHunger, this.els.statHunger, s.hunger, grumpyCutoff);
    this._updateBar(this.els.valThirst, this.els.barThirst, this.els.statThirst, s.thirst, grumpyCutoff);
    this._updateBar(this.els.valHappiness, this.els.barHappiness, this.els.statHappiness, s.happiness, grumpyCutoff);
    this._updateBar(this.els.valFleece, this.els.barFleece, null, s.fleece, null);

    const fleeceReady = s.fleece >= GAME_CONFIG.thresholds.shearHighlight;
    const shearAllowed = s.fleece >= GAME_CONFIG.thresholds.shearMin;

    this.els.statFleece?.classList.toggle('is-shear-ready', fleeceReady);

    const sleeping = isSleepTime();
    const busy = this.game.isBusy();

    if (this.els.sleepBanner) {
      this.els.sleepBanner.hidden = !sleeping;
    }

    if (this.els.btnFeed) this.els.btnFeed.disabled = sleeping || busy;
    if (this.els.btnWater) this.els.btnWater.disabled = sleeping || busy;
    if (this.els.btnPlay) this.els.btnPlay.disabled = sleeping || busy;
    if (this.els.btnCat) this.els.btnCat.disabled = sleeping || busy;
    if (this.els.btnShear) {
      this.els.btnShear.disabled = sleeping || busy || !shearAllowed;
      this.els.btnShear.classList.toggle('is-highlighted', !sleeping && !busy && fleeceReady);
    }

    const muted = this.audio.isMuted();
    if (this.els.btnMute) {
      this.els.btnMute.setAttribute('aria-pressed', String(muted));
      this.els.btnMute.setAttribute('aria-label', muted ? 'Hang bekapcsolása' : 'Hang némítása');
    }
    if (this.els.iconSoundOn) this.els.iconSoundOn.hidden = muted;
    if (this.els.iconSoundOff) this.els.iconSoundOff.hidden = !muted;
  }
}
