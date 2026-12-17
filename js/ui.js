import {
  ACCESSORIES,
  GLASSES,
  drawAccessoryPreview,
  drawGlassesPreview,
  getAccessoryById,
  getGlassesById,
  isValidAccessoryId,
  isValidGlassesId
} from './accessories.js';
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
    this.appInstalled = false;
    this.isInstalled = this._detectInstalled();
    this.isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    this._splashRaf = null;
    this._splashHearts = [];
    this._splashLastTime = 0;
    this._splashAnimTime = 0;
    this._splashHeartSpawn = 0;
    this._accessoriesRaf = null;
    this._accessoriesLastTime = 0;
    this._accessoriesAnimTime = 0;
    this._accessoryPreviewCanvases = new Map();
    this._glassesPreviewCanvases = new Map();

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

      btnAccessories: document.getElementById('btn-accessories'),
      accessoriesBtnLabel: document.getElementById('accessories-btn-label'),
      accessoriesModal: document.getElementById('accessories-modal'),
      accessoriesLivePortrait: document.getElementById('accessories-live-portrait'),
      accessoriesHatStatus: document.getElementById('accessories-hat-status'),
      accessoriesGlassesStatus: document.getElementById('accessories-glasses-status'),
      accessoriesGrid: document.getElementById('accessories-grid'),
      glassesGrid: document.getElementById('glasses-grid'),
      btnClearAccessories: document.getElementById('btn-clear-accessories'),
      btnCloseAccessories: document.getElementById('btn-close-accessories'),

      btnInstall: document.getElementById('btn-install'),
      iosModal: document.getElementById('ios-install-modal'),
      installGuideCopy: document.getElementById('install-guide-copy'),
      installGuideSteps: document.getElementById('install-guide-steps'),
      btnCloseIosModal: document.getElementById('btn-close-ios-modal'),

      splashModal: document.getElementById('birthday-splash-modal'),
      splashCanvas: document.getElementById('splash-canvas'),
      btnSplashInstall: document.getElementById('btn-splash-install'),
      btnSplashCancel: document.getElementById('btn-splash-cancel'),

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

    const shouldShowSplash = !this.state.splashSeen && !this.isInstalled;
    if (shouldShowSplash) {
      this._openSplashModal();
    } else {
      if (!this.state.splashSeen && this.isInstalled) {
        this.state.splashSeen = true;
        saveState(this.state);
      }
      if (!this.state.name) {
        this._openNamingModal();
      } else if (!this.state.introCompleted) {
        this.game.startIntro(this.state.name);
      }
    }
  }

  _detectInstalled() {
    if (this.appInstalled) return true;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: minimal-ui)').matches ||
      window.navigator.standalone === true
    );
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

    // Header accessories button -> Multi-config Accessories Modal
    this.els.btnAccessories?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playTap();
      this._openAccessoriesModal();
    });

    this.els.btnClearAccessories?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playTap();
      this.state.equippedHat = 'none';
      this.state.equippedGlasses = 'none';
      saveState(this.state);
      this._renderAccessoriesGrid();
      this.render();
    });

    this.els.btnCloseAccessories?.addEventListener('click', () => {
      this.audio.playTap();
      this._closeAccessoriesModal();
    });

    this.els.accessoriesModal?.addEventListener('click', (e) => {
      if (e.target === this.els.accessoriesModal) {
        this._closeAccessoriesModal();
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

    // Birthday Splash Actions
    this.els.btnSplashInstall?.addEventListener('click', async () => {
      this.audio.unlock();
      this.audio.playTap();
      const accepted = await this._triggerInstallFlow();
      if (accepted) {
        this._closeSplashModalAndProceed();
      }
    });

    this.els.btnSplashCancel?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playTap();
      this._closeSplashModalAndProceed();
    });

    // In-App PWA Install Prompt
    const displayModes = ['fullscreen', 'standalone', 'minimal-ui'];
    for (const mode of displayModes) {
      const media = window.matchMedia(`(display-mode: ${mode})`);
      media.addEventListener?.('change', () => {
        this.isInstalled = this._detectInstalled();
        this._syncInstallButton();
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      this.isInstalled = this._detectInstalled();
      this._syncInstallButton();
    });

    window.addEventListener('appinstalled', () => {
      this.appInstalled = true;
      this.isInstalled = true;
      this.deferredInstallPrompt = null;
      this._syncInstallButton();
      if (this.els.splashModal && !this.els.splashModal.hidden) {
        this._closeSplashModalAndProceed();
      }
      if (this.state.notificationsEnabled && getNotificationPermission() === 'granted') {
        syncPeriodicRegistration(true);
      }
    });

    this.els.btnInstall?.addEventListener('click', async () => {
      this.audio.unlock();
      this.audio.playTap();
      await this._triggerInstallFlow();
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
      if (this.els.iosModal && !this.els.iosModal.hidden) {
        this.els.iosModal.hidden = true;
        return;
      }
      if (this.els.accessoriesModal && !this.els.accessoriesModal.hidden) {
        this._closeAccessoriesModal();
        return;
      }
      if (this.els.profileModal && !this.els.profileModal.hidden) {
        this._closeProfileModal();
      }
    });

    // Offline status indicator
    window.addEventListener('online', () => this._syncConnectivity());
    window.addEventListener('offline', () => this._syncConnectivity());
  }

  async _triggerInstallFlow() {
    if (this.deferredInstallPrompt) {
      await this.deferredInstallPrompt.prompt();
      const choice = await this.deferredInstallPrompt.userChoice;
      if (choice?.outcome === 'accepted') {
        this.appInstalled = true;
        this.isInstalled = true;
        this.deferredInstallPrompt = null;
        this._syncInstallButton();
        return true;
      }
      this.deferredInstallPrompt = null;
      this._syncInstallButton();
      return false;
    }

    this._openInstallGuideModal();
    return false;
  }

  _openInstallGuideModal() {
    const copyEl = this.els.installGuideCopy;
    const stepsEl = this.els.installGuideSteps;
    if (copyEl && stepsEl) {
      stepsEl.replaceChildren();
      const makeStep = (before, boldText, after) => {
        const li = document.createElement('li');
        li.append(document.createTextNode(before));
        if (boldText) {
          const strong = document.createElement('strong');
          strong.textContent = boldText;
          li.append(strong);
        }
        if (after) li.append(document.createTextNode(after));
        return li;
      };

      if (this.isIOS) {
        copyEl.textContent =
          'Add hozzá az Alpaka barátot a kezdőképernyődhöz a teljes képernyős, offline játékhoz:';
        stepsEl.append(
          makeStep('Koppints a ', 'Megosztás', ' ikonra a Safari eszköztárán.'),
          makeStep('Görgess le, és koppints a ', 'Főképernyőhöz adás', ' gombra.')
        );
      } else {
        copyEl.textContent =
          'Telepítsd az Alpaka barát alkalmazást a böngésző menüjéből:';
        stepsEl.append(
          makeStep('Nyisd meg a böngésző menüjét vagy a címsor ', 'Telepítés', ' ikonját.'),
          makeStep('Válaszd a ', 'Telepítés / Kezdőképernyőhöz adás', ' lehetőséget.')
        );
      }
    }
    if (this.els.iosModal) this.els.iosModal.hidden = false;
  }

  _openSplashModal() {
    if (this.els.splashModal) this.els.splashModal.hidden = false;
    this.game.setModalOpen(true);
    this._startSplashAnimation();
    this.render();
  }

  _closeSplashModalAndProceed() {
    this._stopSplashAnimation();
    if (this.els.splashModal) this.els.splashModal.hidden = true;
    this.state.splashSeen = true;
    saveState(this.state);

    if (!this.state.name) {
      this._openNamingModal();
    } else if (!this.state.introCompleted) {
      this.game.setModalOpen(false);
      this.game.startIntro(this.state.name);
      this.render();
    } else {
      this.game.setModalOpen(false);
      this.render();
    }
  }

  _startSplashAnimation() {
    this._stopSplashAnimation();
    const canvas = this.els.splashCanvas;
    if (!canvas) return;

    this._splashAnimTime = 0;
    this._splashLastTime = performance.now();
    this._splashHeartSpawn = 0.12;
    this._splashHearts = [
      { x: 162, y: 122, vx: -12, vy: -34, life: 0.2, maxLife: 1.5, size: 15 },
      { x: 242, y: 106, vx: 14, vy: -38, life: 0.55, maxLife: 1.6, size: 18 },
      { x: 204, y: 88, vx: 4, vy: -32, life: 0.85, maxLife: 1.5, size: 13 }
    ];

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._renderSplashFrame(canvas);
    if (reducedMotion) return;

    const tick = (now) => {
      if (!this.els.splashModal || this.els.splashModal.hidden) {
        this._splashRaf = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this._splashLastTime) / 1000));
      this._splashLastTime = now;
      this._splashAnimTime += dt;
      this._splashHeartSpawn -= dt;

      if (this._splashHeartSpawn <= 0) {
        this._splashHeartSpawn = 0.36 + Math.random() * 0.22;
        this._splashHearts.push({
          x: 200 + (Math.random() - 0.5) * 90,
          y: 134 + (Math.random() - 0.5) * 20,
          vx: (Math.random() - 0.5) * 28,
          vy: -32 - Math.random() * 18,
          life: 0,
          maxLife: 1.3 + Math.random() * 0.5,
          size: 13 + Math.random() * 7
        });
      }

      for (let i = this._splashHearts.length - 1; i >= 0; i--) {
        const h = this._splashHearts[i];
        h.life += dt;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        if (h.life >= h.maxLife) {
          this._splashHearts.splice(i, 1);
        }
      }

      this._renderSplashFrame(canvas);
      this._splashRaf = requestAnimationFrame(tick);
    };
    this._splashRaf = requestAnimationFrame(tick);
  }

  _stopSplashAnimation() {
    if (this._splashRaf !== null) {
      cancelAnimationFrame(this._splashRaf);
      this._splashRaf = null;
    }
  }

  _renderSplashFrame(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Sunlit pastel sky & meadow backdrop
    const sky = ctx.createLinearGradient(0, 0, 0, h * 0.78);
    sky.addColorStop(0, '#CBE9FA');
    sky.addColorStop(0.7, '#FDF4DF');
    sky.addColorStop(1, '#FDEFD6');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Soft sun
    ctx.fillStyle = '#FFE69D';
    ctx.beginPath();
    ctx.arc(w * 0.8, h * 0.22, 34, 0, Math.PI * 2);
    ctx.fill();

    // Rolling meadow hill
    const hill = ctx.createLinearGradient(0, h * 0.68, 0, h);
    hill.addColorStop(0, '#9BD68F');
    hill.addColorStop(1, '#76BC6D');
    ctx.fillStyle = hill;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.quadraticCurveTo(w * 0.35, h * 0.65, w * 0.68, h * 0.71);
    ctx.quadraticCurveTo(w * 0.86, h * 0.74, w, h * 0.7);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Fluffy petting alpaca
    this.sprites?.drawAlpaca(ctx, {
      tier: 'fluffy',
      animName: 'pet_happy',
      animTime: this._splashAnimTime,
      earState: 'alert',
      x: w * 0.5,
      y: h * 0.89,
      scale: 1.75,
      flipX: false,
      grumpy: false
    });

    // Floating hearts
    for (const p of this._splashHearts) {
      const t = p.life / p.maxLife;
      const alpha = Math.max(0, 1 - Math.pow(t, 1.8));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      const s = p.size / 14;
      ctx.scale(s, s);
      ctx.fillStyle = '#F27D93';
      ctx.strokeStyle = '#5C493E';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, 5);
      ctx.bezierCurveTo(-8, -2, -10, -10, -4, -12);
      ctx.bezierCurveTo(-1, -13, 0, -9, 0, -8);
      ctx.bezierCurveTo(0, -9, 1, -13, 4, -12);
      ctx.bezierCurveTo(10, -10, 8, -2, 0, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  _openNamingModal() {
    const tier = getFleeceTier(this.state.fleece);
    const hatId = isValidAccessoryId(this.state.equippedHat) ? this.state.equippedHat : 'none';
    const glassesId = isValidGlassesId(this.state.equippedGlasses) ? this.state.equippedGlasses : 'none';
    this.sprites?.drawAlpacaPortrait(this.els.namingPortrait, tier, hatId, 0, glassesId);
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
    const hatId = isValidAccessoryId(this.state.equippedHat) ? this.state.equippedHat : 'none';
    const glassesId = isValidGlassesId(this.state.equippedGlasses) ? this.state.equippedGlasses : 'none';
    this.sprites?.drawAlpacaPortrait(this.els.profilePortrait, tier, hatId, 0, glassesId);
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
    this._syncModalPauseState();
    this.render();
  }

  _syncModalPauseState() {
    const anyModalOpen =
      (this.els.namingModal && !this.els.namingModal.hidden) ||
      (this.els.profileModal && !this.els.profileModal.hidden) ||
      (this.els.accessoriesModal && !this.els.accessoriesModal.hidden) ||
      (this.els.splashModal && !this.els.splashModal.hidden);
    this.game.setModalOpen(Boolean(anyModalOpen));
  }

  _openAccessoriesModal() {
    this._renderAccessoriesGrid();
    if (this.els.accessoriesModal) this.els.accessoriesModal.hidden = false;
    this._syncModalPauseState();
    this._startAccessoriesPreviewLoop();
    this.render();
  }

  _closeAccessoriesModal() {
    this._stopAccessoriesPreviewLoop();
    if (this.els.accessoriesModal) this.els.accessoriesModal.hidden = true;
    this._syncModalPauseState();
    this.render();
  }

  _renderAccessoriesGrid() {
    const hatGrid = this.els.accessoriesGrid;
    const glassesGrid = this.els.glassesGrid;
    const currentHat = isValidAccessoryId(this.state.equippedHat) ? this.state.equippedHat : 'none';
    const currentGlasses = isValidGlassesId(this.state.equippedGlasses) ? this.state.equippedGlasses : 'none';

    if (hatGrid && hatGrid.childElementCount === 0) {
      this._accessoryPreviewCanvases.clear();
      for (const item of ACCESSORIES) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'accessory-card';
        card.dataset.accessory = item.id;
        card.setAttribute('role', 'radio');

        const preview = document.createElement('canvas');
        preview.className = 'accessory-preview';
        preview.width = 136;
        preview.height = 136;
        preview.setAttribute('aria-hidden', 'true');

        const nameEl = document.createElement('span');
        nameEl.className = 'accessory-name';
        nameEl.textContent = item.name;

        const tagEl = document.createElement('span');
        tagEl.className = 'accessory-equipped-tag';
        tagEl.textContent = 'Viselve';

        card.append(preview, nameEl, tagEl);
        card.addEventListener('click', () => {
          this.audio.unlock();
          if (item.id === 'none') {
            this.audio.playTap();
          } else {
            this.audio.playChime();
          }
          this.state.equippedHat = item.id;
          saveState(this.state);
          this._renderAccessoriesGrid();
          this.render();
        });

        hatGrid.append(card);
        this._accessoryPreviewCanvases.set(item.id, preview);
      }
    }

    if (glassesGrid && glassesGrid.childElementCount === 0) {
      this._glassesPreviewCanvases.clear();
      for (const item of GLASSES) {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'accessory-card';
        card.dataset.glasses = item.id;
        card.setAttribute('role', 'radio');

        const preview = document.createElement('canvas');
        preview.className = 'accessory-preview';
        preview.width = 136;
        preview.height = 136;
        preview.setAttribute('aria-hidden', 'true');

        const nameEl = document.createElement('span');
        nameEl.className = 'accessory-name';
        nameEl.textContent = item.name;

        const tagEl = document.createElement('span');
        tagEl.className = 'accessory-equipped-tag';
        tagEl.textContent = 'Viselve';

        card.append(preview, nameEl, tagEl);
        card.addEventListener('click', () => {
          this.audio.unlock();
          if (item.id === 'none') {
            this.audio.playTap();
          } else {
            this.audio.playChime();
          }
          this.state.equippedGlasses = item.id;
          saveState(this.state);
          this._renderAccessoriesGrid();
          this.render();
        });

        glassesGrid.append(card);
        this._glassesPreviewCanvases.set(item.id, preview);
      }
    }

    if (hatGrid) {
      for (const card of hatGrid.querySelectorAll('.accessory-card')) {
        const id = card.dataset.accessory;
        const selected = id === currentHat;
        card.classList.toggle('is-selected', selected);
        card.setAttribute('aria-checked', String(selected));
        const tag = card.querySelector('.accessory-equipped-tag');
        if (tag) tag.hidden = !selected;
        const canvas = this._accessoryPreviewCanvases.get(id);
        if (canvas) {
          drawAccessoryPreview(canvas, id, this._accessoriesAnimTime);
        }
      }
    }

    if (glassesGrid) {
      for (const card of glassesGrid.querySelectorAll('.accessory-card')) {
        const id = card.dataset.glasses;
        const selected = id === currentGlasses;
        card.classList.toggle('is-selected', selected);
        card.setAttribute('aria-checked', String(selected));
        const tag = card.querySelector('.accessory-equipped-tag');
        if (tag) tag.hidden = !selected;
        const canvas = this._glassesPreviewCanvases.get(id);
        if (canvas) {
          drawGlassesPreview(canvas, id);
        }
      }
    }

    if (this.els.accessoriesHatStatus) {
      this.els.accessoriesHatStatus.textContent = getAccessoryById(currentHat).name;
    }
    if (this.els.accessoriesGlassesStatus) {
      this.els.accessoriesGlassesStatus.textContent = getGlassesById(currentGlasses).name;
    }
    if (this.els.btnClearAccessories) {
      this.els.btnClearAccessories.disabled = currentHat === 'none' && currentGlasses === 'none';
    }
    this._renderAccessoriesLivePortrait();
  }

  _renderAccessoriesLivePortrait() {
    if (!this.els.accessoriesLivePortrait) return;
    const tier = getFleeceTier(this.state.fleece);
    const hatId = isValidAccessoryId(this.state.equippedHat) ? this.state.equippedHat : 'none';
    const glassesId = isValidGlassesId(this.state.equippedGlasses) ? this.state.equippedGlasses : 'none';
    this.sprites?.drawAlpacaPortrait(
      this.els.accessoriesLivePortrait,
      tier,
      hatId,
      this._accessoriesAnimTime,
      glassesId
    );
  }

  _startAccessoriesPreviewLoop() {
    this._stopAccessoriesPreviewLoop();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    this._accessoriesLastTime = performance.now();
    const tick = (now) => {
      if (!this.els.accessoriesModal || this.els.accessoriesModal.hidden) {
        this._accessoriesRaf = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this._accessoriesLastTime) / 1000));
      this._accessoriesLastTime = now;
      this._accessoriesAnimTime += dt;

      const propCanvas = this._accessoryPreviewCanvases.get('propeller');
      if (propCanvas) {
        drawAccessoryPreview(propCanvas, 'propeller', this._accessoriesAnimTime);
      }
      if (this.state.equippedHat === 'propeller') {
        this._renderAccessoriesLivePortrait();
      }
      this._accessoriesRaf = requestAnimationFrame(tick);
    };
    this._accessoriesRaf = requestAnimationFrame(tick);
  }

  _stopAccessoriesPreviewLoop() {
    if (this._accessoriesRaf !== null) {
      cancelAnimationFrame(this._accessoriesRaf);
      this._accessoriesRaf = null;
    }
  }

  _syncConnectivity() {
    if (!this.els.offlineBanner) return;
    this.els.offlineBanner.hidden = navigator.onLine !== false;
  }

  _syncInstallButton() {
    if (!this.els.btnInstall) return;
    this.els.btnInstall.hidden = Boolean(this.isInstalled);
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
    const soundOn = !muted;
    if (this.els.btnMute) {
      this.els.btnMute.classList.toggle('is-on', soundOn);
      this.els.btnMute.setAttribute('aria-checked', String(soundOn));
      this.els.btnMute.setAttribute('aria-label', soundOn ? 'Hang kikapcsolása' : 'Hang bekapcsolása');
    }
    if (this.els.iconSoundOn) this.els.iconSoundOn.hidden = muted;
    if (this.els.iconSoundOff) this.els.iconSoundOff.hidden = !muted;

    if (this.els.btnAccessories) {
      const equippedHat = isValidAccessoryId(s.equippedHat) ? s.equippedHat : 'none';
      const equippedGlasses = isValidGlassesId(s.equippedGlasses) ? s.equippedGlasses : 'none';
      const activeNames = [];
      if (equippedHat !== 'none') activeNames.push(getAccessoryById(equippedHat).name);
      if (equippedGlasses !== 'none') activeNames.push(getGlassesById(equippedGlasses).name);
      const activeCount = activeNames.length;
      this.els.btnAccessories.classList.toggle('is-active', activeCount > 0);
      if (this.els.accessoriesBtnLabel) {
        this.els.accessoriesBtnLabel.textContent =
          activeCount > 0 ? `Kiegészítők (${activeCount})` : 'Kiegészítők';
      }
      this.els.btnAccessories.setAttribute(
        'aria-label',
        activeCount > 0
          ? `Kiegészítők testreszabása (${activeNames.join(', ')})`
          : 'Kiegészítők: kalap és napszemüveg testreszabása'
      );
    }
  }
}
