import { GAME_CONFIG } from './config.js';
import {
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermissionAndSync,
  syncPeriodicRegistration
} from './notifications.js';
import {
  getAgeInDays,
  getFleeceTier,
  resetState,
  saveState
} from './storage.js';

export class GameUI {
  constructor({ state, audio, game, sprites }) {
    this.state = state;
    this.audio = audio;
    this.game = game;
    this.sprites = sprites;

    this.deferredInstallPrompt = null;
    this.isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    this.isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent);

    this.els = {
      btnProfile: document.getElementById('btn-profile'),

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

      namingModal: document.getElementById('naming-modal'),
      namingPortrait: document.getElementById('naming-portrait'),
      namingForm: document.getElementById('naming-form'),
      inputAlpacaName: document.getElementById('input-alpaca-name'),
      namingError: document.getElementById('naming-error'),

      profileModal: document.getElementById('profile-modal'),
      profilePortrait: document.getElementById('profile-portrait'),
      profileName: document.getElementById('profile-name'),
      profileAgeValue: document.getElementById('profile-age-value'),
      profileActions: document.getElementById('profile-actions'),
      btnToggleNotifications: document.getElementById('btn-toggle-notifications'),
      notificationsToggleLabel: document.getElementById('notifications-toggle-label'),
      notificationsHint: document.getElementById('notifications-hint'),
      btnCloseProfile: document.getElementById('btn-close-profile'),
      btnResetPrompt: document.getElementById('btn-reset-prompt'),
      resetConfirmBox: document.getElementById('reset-confirm-box'),
      btnCancelReset: document.getElementById('btn-cancel-reset'),
      btnConfirmReset: document.getElementById('btn-confirm-reset'),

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

    if (!this.state.name) {
      this._openNamingModal();
    } else if (!this.state.introCompleted) {
      this.game.startIntro(this.state.name);
    }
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

    // Header name button -> Companion Profile Modal
    this.els.btnProfile?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playTap();
      this._openProfileModal();
    });

    this.els.btnCloseProfile?.addEventListener('click', () => {
      this.audio.playTap();
      this._closeProfileModal();
    });

    this.els.profileModal?.addEventListener('click', (e) => {
      if (e.target === this.els.profileModal) {
        this._closeProfileModal();
      }
    });

    this.els.btnResetPrompt?.addEventListener('click', () => {
      this.audio.playTap();
      if (this.els.profileActions) this.els.profileActions.hidden = true;
      if (this.els.resetConfirmBox) this.els.resetConfirmBox.hidden = false;
    });

    this.els.btnCancelReset?.addEventListener('click', () => {
      this.audio.playTap();
      if (this.els.resetConfirmBox) this.els.resetConfirmBox.hidden = true;
      if (this.els.profileActions) this.els.profileActions.hidden = false;
    });

    this.els.btnToggleNotifications?.addEventListener('click', async () => {
      this.audio.unlock();
      this.audio.playTap();
      if (!isNotificationSupported()) {
        this._syncNotificationToggle();
        return;
      }

      const perm = getNotificationPermission();
      if (perm === 'denied') {
        this.state.notificationsEnabled = false;
        saveState(this.state);
        this._syncNotificationToggle();
        return;
      }

      if (!this.state.notificationsEnabled || perm === 'default') {
        await requestNotificationPermissionAndSync(this.state);
      } else {
        this.state.notificationsEnabled = false;
        saveState(this.state);
        await syncPeriodicRegistration(false);
      }
      this._syncNotificationToggle();
    });

    this.els.btnConfirmReset?.addEventListener('click', () => {
      this.audio.playTap();
      resetState(this.state);
      syncPeriodicRegistration(false);
      this.audio.setMuted(this.state.muted);
      this.game.resetSimulation(this.state);
      this._closeProfileModal();
      this.render();
      this._openNamingModal();
    });

    // First-Launch Naming Form
    this.els.inputAlpacaName?.addEventListener('input', () => {
      if (this.els.namingError) {
        this.els.namingError.hidden = true;
      }
    });

    this.els.namingForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const chosenName = (this.els.inputAlpacaName?.value || '').trim().slice(0, 26);
      if (!chosenName) {
        if (this.els.namingError) {
          this.els.namingError.hidden = false;
        }
        this.els.inputAlpacaName?.focus();
        return;
      }

      this.audio.unlock();
      this.audio.playChime();
      this.state.name = chosenName;
      this.state.bornTimestamp = Date.now();
      this.state.introCompleted = false;
      this.state.lastUpdatedTimestamp = Date.now();
      saveState(this.state);

      if (isNotificationSupported() && getNotificationPermission() !== 'denied') {
        requestNotificationPermissionAndSync(this.state).then(() => {
          this._syncNotificationToggle();
        });
      }

      if (this.els.namingModal) this.els.namingModal.hidden = true;
      this.game.setModalOpen(false);
      this.game.startIntro(chosenName);
      this.render();
    });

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
      if (this.state.notificationsEnabled && getNotificationPermission() === 'granted') {
        syncPeriodicRegistration(true);
      }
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

    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (this.els.profileModal && !this.els.profileModal.hidden) {
        this._closeProfileModal();
      }
      if (this.els.iosModal && !this.els.iosModal.hidden) {
        this.els.iosModal.hidden = true;
      }
    });

    // Offline status indicator
    window.addEventListener('online', () => this._syncConnectivity());
    window.addEventListener('offline', () => this._syncConnectivity());
  }

  _openNamingModal() {
    const tier = getFleeceTier(this.state.fleece);
    this.sprites?.drawAlpacaPortrait(this.els.namingPortrait, tier);
    if (this.els.inputAlpacaName) this.els.inputAlpacaName.value = '';
    if (this.els.namingError) this.els.namingError.hidden = true;
    if (this.els.namingModal) this.els.namingModal.hidden = false;
    this.game.setModalOpen(true);
    this.render();
    requestAnimationFrame(() => {
      this.els.inputAlpacaName?.focus();
    });
  }

  _openProfileModal() {
    const tier = getFleeceTier(this.state.fleece);
    this.sprites?.drawAlpacaPortrait(this.els.profilePortrait, tier);
    if (this.els.profileName) {
      this.els.profileName.textContent = this.state.name || 'Alpaka barát';
    }
    if (this.els.profileAgeValue) {
      const days = getAgeInDays(this.state.bornTimestamp);
      this.els.profileAgeValue.textContent = `${days} napos`;
    }
    if (this.els.resetConfirmBox) this.els.resetConfirmBox.hidden = true;
    if (this.els.profileActions) this.els.profileActions.hidden = false;
    this._syncNotificationToggle();
    if (this.els.profileModal) this.els.profileModal.hidden = false;
    this.game.setModalOpen(true);
    this.render();
  }

  _syncNotificationToggle() {
    const btn = this.els.btnToggleNotifications;
    const label = this.els.notificationsToggleLabel;
    const hint = this.els.notificationsHint;
    if (!btn || !label) return;

    if (!isNotificationSupported()) {
      btn.disabled = true;
      btn.classList.remove('is-enabled');
      btn.setAttribute('aria-pressed', 'false');
      label.textContent = 'Értesítések nem támogatottak';
      if (hint) {
        hint.textContent = 'Ez a böngésző nem támogatja az értesítéseket.';
        hint.hidden = false;
      }
      return;
    }

    const perm = getNotificationPermission();
    btn.disabled = false;

    if (perm === 'denied') {
      btn.classList.remove('is-enabled');
      btn.setAttribute('aria-pressed', 'false');
      label.textContent = 'Értesítések: Letiltva';
      if (hint) {
        hint.textContent = 'Engedélyezd az értesítéseket a böngésző beállításaiban.';
        hint.hidden = false;
      }
      return;
    }

    const enabled = Boolean(this.state.notificationsEnabled && perm === 'granted');
    btn.classList.toggle('is-enabled', enabled);
    btn.setAttribute('aria-pressed', String(enabled));
    label.textContent = enabled
      ? 'Értesítések: Bekapcsolva'
      : 'Értesítések: Kikapcsolva';
    if (hint) hint.hidden = true;
  }

  _closeProfileModal() {
    if (this.els.profileModal) this.els.profileModal.hidden = true;
    const namingOpen = this.els.namingModal && !this.els.namingModal.hidden;
    this.game.setModalOpen(Boolean(namingOpen));
    this.render();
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

    if (this.els.btnProfile) {
      const displayName = s.name || 'Alpaka barát';
      this.els.btnProfile.textContent = displayName;
      this.els.btnProfile.setAttribute('aria-label', `${displayName} profilja`);
    }

    this._updateBar(this.els.valHunger, this.els.barHunger, this.els.statHunger, s.hunger, grumpyCutoff);
    this._updateBar(this.els.valThirst, this.els.barThirst, this.els.statThirst, s.thirst, grumpyCutoff);
    this._updateBar(this.els.valHappiness, this.els.barHappiness, this.els.statHappiness, s.happiness, grumpyCutoff);
    this._updateBar(this.els.valFleece, this.els.barFleece, null, s.fleece, null);

    const fleeceReady = s.fleece >= GAME_CONFIG.thresholds.shearHighlight;
    const shearAllowed = s.fleece >= GAME_CONFIG.thresholds.shearMin;

    this.els.statFleece?.classList.toggle('is-shear-ready', fleeceReady);

    const sleeping = Boolean(this.game.isSleeping);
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
