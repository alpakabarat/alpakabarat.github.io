import { GAME_CONFIG } from './config.js';
import {
  applyElapsedDecay,
  getFleeceTier,
  isGrumpy,
  isSleepTime,
  saveState
} from './storage.js';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function lerpNum(a, b, t) {
  return a + (b - a) * t;
}

function lerpColor(hexA, hexB, t, alpha = 1) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const r = Math.round(lerpNum(a[0], b[0], t));
  const g = Math.round(lerpNum(a[1], b[1], t));
  const bl = Math.round(lerpNum(a[2], b[2], t));
  if (alpha < 0.999) {
    return `rgba(${r}, ${g}, ${bl}, ${clamp(alpha, 0, 1).toFixed(3)})`;
  }
  return `rgb(${r}, ${g}, ${bl})`;
}

const DAY_KEYFRAMES = [
  {
    t: 0.0,
    skyTop: '#6EA5D8', skyMid: '#F5C4AC', skyBot: '#FFE0B0',
    cloudHex: '#FFEAD7', cloudAlpha: 0.88, starAlpha: 0.06,
    hillBack: '#9AC98E', hillFront: '#83B877',
    fenceFill: '#D6B494', fenceStroke: '#83644F',
    grassTop: '#83C474', grassMid: '#70B264', grassBot: '#5D9C53', tuft: '#55944A',
    horizonLine: 0.24, nightFactor: 0.12,
    glowHex: '#FFBA84', glowAlpha: 0.42, glowSide: 0.14
  },
  {
    t: 0.09,
    skyTop: '#BDE3F8', skyMid: '#ECF4E0', skyBot: '#FDF2D4',
    cloudHex: '#FFFDF8', cloudAlpha: 0.9, starAlpha: 0.0,
    hillBack: '#B7E2A5', hillFront: '#9ED68B',
    fenceFill: '#DFC3A5', fenceStroke: '#8A6B55',
    grassTop: '#8AD07C', grassMid: '#76BE69', grassBot: '#5FA756', tuft: '#589C4E',
    horizonLine: 0.22, nightFactor: 0.0,
    glowHex: '#FFE8B0', glowAlpha: 0.08, glowSide: 0.2
  },
  {
    t: 0.5,
    skyTop: '#CBEAF9', skyMid: '#F5F6DF', skyBot: '#FDF2D6',
    cloudHex: '#FFFDF8', cloudAlpha: 0.9, starAlpha: 0.0,
    hillBack: '#B7E2A5', hillFront: '#9ED68B',
    fenceFill: '#DFC3A5', fenceStroke: '#8A6B55',
    grassTop: '#8AD07C', grassMid: '#76BE69', grassBot: '#5FA756', tuft: '#589C4E',
    horizonLine: 0.22, nightFactor: 0.0,
    glowHex: '#FFF0C2', glowAlpha: 0.0, glowSide: 0.5
  },
  {
    t: 0.78,
    skyTop: '#A4CEE9', skyMid: '#F8DFB8', skyBot: '#FDDBA2',
    cloudHex: '#FFEED4', cloudAlpha: 0.9, starAlpha: 0.0,
    hillBack: '#ABD492', hillFront: '#93C67A',
    fenceFill: '#DDB78F', fenceStroke: '#836049',
    grassTop: '#85C56F', grassMid: '#71B25E', grassBot: '#5B9A4D', tuft: '#539045',
    horizonLine: 0.24, nightFactor: 0.0,
    glowHex: '#FFD08A', glowAlpha: 0.22, glowSide: 0.78
  },
  {
    t: 0.9,
    skyTop: '#596BA6', skyMid: '#DE9292', skyBot: '#F7C18A',
    cloudHex: '#FFD5BE', cloudAlpha: 0.82, starAlpha: 0.16,
    hillBack: '#7A9A75', hillFront: '#658862',
    fenceFill: '#BB9378', fenceStroke: '#6D5040',
    grassTop: '#6AA260', grassMid: '#599052', grassBot: '#487C45', tuft: '#477E43',
    horizonLine: 0.28, nightFactor: 0.28,
    glowHex: '#FF9A6C', glowAlpha: 0.45, glowSide: 0.86
  },
  {
    t: 0.97,
    skyTop: '#2B3768', skyMid: '#685582', skyBot: '#B87678',
    cloudHex: '#B895AA', cloudAlpha: 0.5, starAlpha: 0.68,
    hillBack: '#425C57', hillFront: '#36504B',
    fenceFill: '#786155', fenceStroke: '#51413A',
    grassTop: '#45705A', grassMid: '#385E4D', grassBot: '#2B4D40', tuft: '#477558',
    horizonLine: 0.35, nightFactor: 0.74,
    glowHex: '#E57A74', glowAlpha: 0.24, glowSide: 0.9
  },
  {
    t: 1.0,
    skyTop: '#1A2345', skyMid: '#293660', skyBot: '#444976',
    cloudHex: '#8C9AC7', cloudAlpha: 0.3, starAlpha: 0.9,
    hillBack: '#2F4D4C', hillFront: '#274341',
    fenceFill: '#5D4D46', fenceStroke: '#463935',
    grassTop: '#365D4C', grassMid: '#2B4E42', grassBot: '#203B33', tuft: '#487660',
    horizonLine: 0.4, nightFactor: 0.94,
    glowHex: '#C46C7C', glowAlpha: 0.08, glowSide: 0.9
  }
];

const NIGHT_KEYFRAMES = [
  {
    t: 0.0,
    skyTop: '#1A2345', skyMid: '#293660', skyBot: '#444976',
    cloudHex: '#8C9AC7', cloudAlpha: 0.3, starAlpha: 0.9,
    hillBack: '#2F4D4C', hillFront: '#274341',
    fenceFill: '#5D4D46', fenceStroke: '#463935',
    grassTop: '#365D4C', grassMid: '#2B4E42', grassBot: '#203B33', tuft: '#487660',
    horizonLine: 0.4, nightFactor: 0.94,
    glowHex: '#C46C7C', glowAlpha: 0.08, glowSide: 0.9
  },
  {
    t: 0.1,
    skyTop: '#141C38', skyMid: '#222E54', skyBot: '#33426E',
    cloudHex: '#8294C4', cloudAlpha: 0.23, starAlpha: 1.0,
    hillBack: '#2C4948', hillFront: '#24403E',
    fenceFill: '#5A4A43', fenceStroke: '#453834',
    grassTop: '#345A4A', grassMid: '#294B40', grassBot: '#1F3A32', tuft: '#47745E',
    horizonLine: 0.4, nightFactor: 1.0,
    glowHex: '#506090', glowAlpha: 0.0, glowSide: 0.5
  },
  {
    t: 0.5,
    skyTop: '#111832', skyMid: '#1D284C', skyBot: '#2D3C66',
    cloudHex: '#7B8DBC', cloudAlpha: 0.2, starAlpha: 1.0,
    hillBack: '#294545', hillFront: '#213C3B',
    fenceFill: '#564740', fenceStroke: '#423632',
    grassTop: '#315546', grassMid: '#26473C', grassBot: '#1C362E', tuft: '#446F5A',
    horizonLine: 0.4, nightFactor: 1.0,
    glowHex: '#506090', glowAlpha: 0.0, glowSide: 0.5
  },
  {
    t: 0.85,
    skyTop: '#172040', skyMid: '#27345C', skyBot: '#3E4C78',
    cloudHex: '#8897C4', cloudAlpha: 0.26, starAlpha: 0.94,
    hillBack: '#2F4D4C', hillFront: '#274341',
    fenceFill: '#5D4D46', fenceStroke: '#463935',
    grassTop: '#365D4C', grassMid: '#2B4E42', grassBot: '#203B33', tuft: '#487660',
    horizonLine: 0.38, nightFactor: 0.95,
    glowHex: '#7A5B7B', glowAlpha: 0.05, glowSide: 0.14
  },
  {
    t: 0.95,
    skyTop: '#2E3A67', skyMid: '#6E618D', skyBot: '#CF8A8C',
    cloudHex: '#DDB6C5', cloudAlpha: 0.64, starAlpha: 0.42,
    hillBack: '#55706B', hillFront: '#476359',
    fenceFill: '#907768', fenceStroke: '#604B3E',
    grassTop: '#578668', grassMid: '#48755C', grassBot: '#3A624E', tuft: '#4F825C',
    horizonLine: 0.3, nightFactor: 0.55,
    glowHex: '#EE9E86', glowAlpha: 0.3, glowSide: 0.14
  },
  {
    t: 1.0,
    skyTop: '#6EA5D8', skyMid: '#F5C4AC', skyBot: '#FFE0B0',
    cloudHex: '#FFEAD7', cloudAlpha: 0.88, starAlpha: 0.06,
    hillBack: '#9AC98E', hillFront: '#83B877',
    fenceFill: '#D6B494', fenceStroke: '#83644F',
    grassTop: '#83C474', grassMid: '#70B264', grassBot: '#5D9C53', tuft: '#55944A',
    horizonLine: 0.24, nightFactor: 0.12,
    glowHex: '#FFBA84', glowAlpha: 0.42, glowSide: 0.14
  }
];

function sampleAtmosphere(keyframes, progress) {
  const t = clamp(progress, 0, 1);
  let a = keyframes[0];
  let b = keyframes[keyframes.length - 1];
  for (let i = 0; i < keyframes.length - 1; i++) {
    if (t >= keyframes[i].t && t <= keyframes[i + 1].t) {
      a = keyframes[i];
      b = keyframes[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, b.t - a.t);
  const k = clamp((t - a.t) / span, 0, 1);
  return {
    skyTop: lerpColor(a.skyTop, b.skyTop, k),
    skyMid: lerpColor(a.skyMid, b.skyMid, k),
    skyBot: lerpColor(a.skyBot, b.skyBot, k),
    cloudColor: lerpColor(a.cloudHex, b.cloudHex, k, lerpNum(a.cloudAlpha, b.cloudAlpha, k)),
    starAlpha: lerpNum(a.starAlpha, b.starAlpha, k),
    hillBack: lerpColor(a.hillBack, b.hillBack, k),
    hillFront: lerpColor(a.hillFront, b.hillFront, k),
    fenceFill: lerpColor(a.fenceFill, b.fenceFill, k),
    fenceStroke: lerpColor(a.fenceStroke, b.fenceStroke, k),
    grassTop: lerpColor(a.grassTop, b.grassTop, k),
    grassMid: lerpColor(a.grassMid, b.grassMid, k),
    grassBot: lerpColor(a.grassBot, b.grassBot, k),
    tuft: lerpColor(a.tuft, b.tuft, k),
    horizonLineAlpha: lerpNum(a.horizonLine, b.horizonLine, k),
    nightFactor: lerpNum(a.nightFactor, b.nightFactor, k),
    glowColor: lerpColor(a.glowHex, b.glowHex, k, lerpNum(a.glowAlpha, b.glowAlpha, k)),
    glowZero: lerpColor(a.glowHex, b.glowHex, k, 0),
    glowAlpha: lerpNum(a.glowAlpha, b.glowAlpha, k),
    glowSide: lerpNum(a.glowSide, b.glowSide, k)
  };
}

export class PastureGame {
  constructor({ canvas, sprites, audio, state, onStateChange }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.sprites = sprites;
    this.audio = audio;
    this.state = state;
    this.onStateChange = onStateChange;

    this.width = 390;
    this.height = 844;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    this.cameraX = 0;
    this.alpaca = {
      worldX: 0,
      targetX: 0,
      facing: 1, // 1 = right, -1 = left
      mode: 'idle', // idle | walk | jump | look | pet | feed | water | play | cat_walk | cat_watch | sleep
      animName: 'idle_profile',
      animTime: 0,
      modeTimer: 0,
      earOverride: null,
      lastHeadPos: { headX: 0, headY: 0 },
      scale: 1
    };

    this.prop = null; // { type: 'hay'|'water'|'ball', worldX, yOffset, vx, vy, timer, consumed }
    this.catEvent = null; // { phase, worldX, animName, animTime, timer }

    this.particles = [];
    this.thought = {
      text: '',
      timer: 0,
      duration: 4.0,
      nextCooldown: randRange(8, 15)
    };

    this.clouds = Array.from({ length: 6 }, (_, i) => ({
      x: i * 240 + randRange(-40, 40),
      y: randRange(0.11, 0.28),
      scale: randRange(0.75, 1.25),
      speed: randRange(5, 11)
    }));

    this.stars = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 137.5) % 1000,
      y: randRange(0.05, 0.52),
      r: randRange(1, 2.2),
      phase: randRange(0, Math.PI * 2)
    }));

    this.decayAccumulator = 0;
    this.lastPetStatTime = 0;
    this.lastFrameTime = performance.now();
    this.sleepZTimer = 0;
    this.wanderingCooldown = randRange(5, 10);
    this.introState = null;
    this.modalOpen = false;
    this.isSleeping = Boolean(this.state.name && this.state.introCompleted && isSleepTime());

    this._bindEvents();
    this.resize();
    if (this.isSleeping) {
      this._enterSleepMode(true);
    }
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.resize());

    let pointerDownPos = null;
    let rubbedAlpaca = false;

    const getCanvasPoint = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlock();
      pointerDownPos = getCanvasPoint(e);
      rubbedAlpaca = false;

      if (this.alpaca.mode === 'intro' && !this.modalOpen) {
        this.audio.playTap();
        this._advanceIntro();
        return;
      }

      if (this._isInteractionLocked()) return;

      if (this._hitTestAlpaca(pointerDownPos.x, pointerDownPos.y)) {
        this._triggerPet(true);
        rubbedAlpaca = true;
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!pointerDownPos || rubbedAlpaca) return;
      if (this._isInteractionLocked()) return;
      const pt = getCanvasPoint(e);
      if (this._hitTestAlpaca(pt.x, pt.y) && Math.hypot(pt.x - pointerDownPos.x, pt.y - pointerDownPos.y) > 8) {
        this._triggerPet(true);
        rubbedAlpaca = true;
      }
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (!pointerDownPos) return;
      const pt = getCanvasPoint(e);
      const wasRub = rubbedAlpaca;
      pointerDownPos = null;
      rubbedAlpaca = false;

      if (wasRub || this._isInteractionLocked()) return;
      if (this._hitTestAlpaca(pt.x, pt.y)) return;

      // Ground walk tap (below horizon)
      const groundY = this._getGroundY();
      if (pt.y >= groundY - 45) {
        const tappedWorldX = this.cameraX + (pt.x - this.width / 2);
        this.alpaca.targetX = tappedWorldX;
        this.alpaca.mode = 'walk';
        this.alpaca.animName = 'walk';
        this.alpaca.animTime = 0;
        this.alpaca.earOverride = null;
        this.prop = null;
        this.thought.timer = 0;
        this.audio.playTap();
      }
    });
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(320, rect.width || window.innerWidth);
    this.height = Math.max(480, rect.height || window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.alpaca.scale = clamp(Math.min(this.width / 320, this.height / 660), 0.92, 1.38);
  }

  _getHorizonY() {
    return this.height * 0.61;
  }

  _getGroundY() {
    return this.height * 0.71;
  }

  _worldToScreenX(worldX) {
    return this.width / 2 + (worldX - this.cameraX);
  }

  _hitTestAlpaca(sx, sy) {
    const ax = this._worldToScreenX(this.alpaca.worldX);
    const ay = this._getGroundY();
    const s = this.alpaca.scale;
    const halfW = 54 * s;
    const topY = ay - 122 * s;
    return sx >= ax - halfW && sx <= ax + halfW && sy >= topY && sy <= ay + 16 * s;
  }

  setModalOpen(open) {
    this.modalOpen = Boolean(open);
  }

  _isOnboardingActive() {
    return !this.state.name || !this.state.introCompleted || this.alpaca.mode === 'intro';
  }

  _isInteractionLocked() {
    return (
      this.modalOpen ||
      this.isSleeping ||
      this.catEvent !== null ||
      this.alpaca.mode === 'intro' ||
      this.alpaca.mode === 'lie_down' ||
      this.alpaca.mode === 'stand_up'
    );
  }

  isBusy() {
    return (
      this.modalOpen ||
      this.isSleeping ||
      this.catEvent !== null ||
      this.alpaca.mode === 'intro' ||
      this.alpaca.mode === 'lie_down' ||
      this.alpaca.mode === 'stand_up'
    );
  }

  resetSimulation(nextState) {
    this.state = nextState;
    this.cameraX = 0;
    this.alpaca.worldX = 0;
    this.alpaca.targetX = 0;
    this.alpaca.facing = 1;
    this.prop = null;
    this.catEvent = null;
    this.introState = null;
    this.particles = [];
    this.thought.text = '';
    this.thought.timer = 0;
    this.thought.nextCooldown = randRange(8, 15);
    this.wanderingCooldown = randRange(5, 10);
    this.decayAccumulator = 0;
    this.lastPetStatTime = 0;
    this.sleepZTimer = 0;
    this.isSleeping = Boolean(nextState.name && nextState.introCompleted && isSleepTime());

    if (this.isSleeping) {
      this._enterSleepMode(true);
    } else {
      this.alpaca.mode = 'idle';
      this.alpaca.animName = 'idle_profile';
      this.alpaca.animTime = 0;
      this.alpaca.modeTimer = 0;
      this.alpaca.earOverride = null;
    }
    this.onStateChange();
  }

  _getIntroBubbleDuration(text) {
    return Math.max(4.4, Math.min(7.2, 2.5 + text.length * 0.055));
  }

  startIntro(rawName = this.state.name) {
    const name = (rawName || this.state.name || 'Alpaka').trim() || 'Alpaka';
    const messages = [
      `Szia, ${name} vagyok, szenior bébi alpaka! Leszel a barátom?`,
      'Látogass meg időről időre, hogy megetess, megitass!',
      'Nagyon szeretek játszani is, és mindig megörülök a cicáknak. Jobb kedvem lesz ezektől!',
      'A bundám mindig nő, ezért időnként meg kell nyírni!',
      'Esténként aludni szoktam, de reggeltől ismét mehet a játék!'
    ];

    this.isSleeping = false;
    this.prop = null;
    this.catEvent = null;
    this.alpaca.targetX = this.alpaca.worldX;
    this.alpaca.mode = 'intro';
    this.alpaca.animName = 'look_at_player';
    this.alpaca.animTime = 0;
    this.alpaca.earOverride = 'alert';

    const dur = this._getIntroBubbleDuration(messages[0]);
    this.introState = {
      messages,
      index: 0,
      timer: dur
    };
    this._showThought(messages[0], dur + 0.5);
    this.onStateChange();
  }

  _advanceIntro() {
    if (!this.introState) return;
    this.introState.index += 1;
    if (this.introState.index >= this.introState.messages.length) {
      this._finishIntro();
      return;
    }
    const msg = this.introState.messages[this.introState.index];
    const dur = this._getIntroBubbleDuration(msg);
    this.introState.timer = dur;
    this._showThought(msg, dur + 0.5);
  }

  _finishIntro() {
    this.introState = null;
    this.thought.timer = 0;
    this.state.introCompleted = true;
    this.state.lastUpdatedTimestamp = Date.now();
    saveState(this.state);

    if (isSleepTime()) {
      this.isSleeping = true;
      this._enterSleepMode(false);
    } else {
      this.isSleeping = false;
      this.alpaca.mode = 'idle';
      this.alpaca.animName = 'idle_profile';
      this.alpaca.animTime = 0;
      this.alpaca.earOverride = null;
      this.thought.nextCooldown = randRange(8, 14);
    }
    this.onStateChange();
  }

  _enterSleepMode(immediate = false) {
    this.prop = null;
    this.catEvent = null;
    this.introState = null;
    this.alpaca.targetX = this.alpaca.worldX;
    this.alpaca.earOverride = null;
    this.thought.timer = 0;

    if (immediate) {
      this.alpaca.mode = 'sleep';
      this.alpaca.animName = 'sleep';
      this.alpaca.animTime = 0;
      this.alpaca.modeTimer = 0;
      return;
    }

    const tier = getFleeceTier(this.state.fleece);
    this.alpaca.mode = 'lie_down';
    this.alpaca.animName = 'lie_down';
    this.alpaca.animTime = 0;
    this.alpaca.modeTimer = this.sprites.getAnimDuration(tier, 'lie_down');
  }

  _wakeFromSleep() {
    const tier = getFleeceTier(this.state.fleece);
    this.alpaca.mode = 'stand_up';
    this.alpaca.animName = 'stand_up';
    this.alpaca.animTime = 0;
    this.alpaca.modeTimer = this.sprites.getAnimDuration(tier, 'stand_up');
    this.alpaca.earOverride = 'alert';
    this.thought.timer = 0;
  }

  _triggerPet(playSound) {
    this.alpaca.mode = 'pet';
    this.alpaca.animName = 'pet_happy';
    this.alpaca.animTime = 0;
    this.alpaca.modeTimer = 2.2;
    this.alpaca.earOverride = 'alert';
    this.prop = null;
    this.thought.timer = 0;

    const now = performance.now();
    if (now - this.lastPetStatTime > 1200) {
      this.state.happiness = clamp(this.state.happiness + GAME_CONFIG.gains.petHappiness, 0, 100);
      this.state.lastUpdatedTimestamp = Date.now();
      saveState(this.state);
      this.lastPetStatTime = now;
      this.onStateChange();
    }

    this._spawnHearts(4);
    if (playSound) {
      this.audio.playHum();
    }
  }

  performAction(action) {
    this.audio.unlock();
    if (this._isInteractionLocked()) return false;
    this.thought.timer = 0;

    const dir = this.alpaca.facing || 1;
    const offset = 104 * this.alpaca.scale;
    const reachGap = 76 * this.alpaca.scale;

    if (action === 'feed') {
      this.audio.playTap();
      const targetX = this.alpaca.worldX + dir * offset;
      this.prop = { type: 'hay', worldX: targetX, timer: 0, consumed: false };
      this.alpaca.targetX = targetX - dir * reachGap;
      this.alpaca.mode = 'feed';
      this.alpaca.animName = 'walk';
      this.alpaca.animTime = 0;
      this.alpaca.earOverride = 'alert';
      return true;
    }

    if (action === 'water') {
      this.audio.playTap();
      const targetX = this.alpaca.worldX + dir * offset;
      this.prop = { type: 'water', worldX: targetX, timer: 0, consumed: false };
      this.alpaca.targetX = targetX - dir * reachGap;
      this.alpaca.mode = 'water';
      this.alpaca.animName = 'walk';
      this.alpaca.animTime = 0;
      this.alpaca.earOverride = 'alert';
      return true;
    }

    if (action === 'play') {
      this.audio.playBall();
      const tier = getFleeceTier(this.state.fleece);
      const builtInBall = this.sprites.hasBuiltInBall(tier);
      const targetX = this.alpaca.worldX + dir * (120 * this.alpaca.scale);
      this.prop = {
        type: 'ball',
        hidden: builtInBall,
        worldX: this.alpaca.worldX + dir * 24,
        yOffset: 65,
        vx: dir * 135,
        vy: -140,
        bounces: 0,
        targetX,
        timer: 0
      };
      this.alpaca.targetX = targetX;
      this.alpaca.mode = 'play';
      this.alpaca.animName = 'play_ball';
      this.alpaca.animTime = 0;
      this.alpaca.earOverride = 'alert';
      return true;
    }

    if (action === 'cat') {
      this.audio.playTap();
      this.prop = null;
      const s = this.alpaca.scale;
      const dir = Math.random() < 0.5 ? 1 : -1;
      const offscreenEdge = this.cameraX + dir * (this.width / 2 + 130 * s);
      const walkSpan = this.alpaca.worldX + dir * Math.max(360 * s, this.width * 0.65);
      const catWorldX = dir > 0
        ? Math.max(offscreenEdge, walkSpan)
        : Math.min(offscreenEdge, walkSpan);
      this.catEvent = {
        phase: 'scroll_walk',
        dir,
        startWorldX: this.alpaca.worldX,
        catWorldX,
        animName: 'cat_lying',
        animTime: 0,
        timer: 0
      };
      this.alpaca.facing = dir;
      this.alpaca.targetX = catWorldX - dir * (120 * s);
      this.alpaca.mode = 'cat_walk';
      this.alpaca.animName = 'walk';
      this.alpaca.animTime = 0;
      this.alpaca.earOverride = 'alert';
      this.onStateChange();
      return true;
    }

    if (action === 'shear') {
      if (this.state.fleece < GAME_CONFIG.thresholds.shearMin) return false;
      this.audio.playShear();
      this._spawnWoolPuffs(16);
      this.state.fleece = 0;
      this.state.happiness = clamp(this.state.happiness + GAME_CONFIG.gains.shearHappiness, 0, 100);
      this.state.lastUpdatedTimestamp = Date.now();
      saveState(this.state);

      this.alpaca.mode = 'jump';
      this.alpaca.animName = 'jump';
      this.alpaca.animTime = 0;
      this.alpaca.modeTimer = 0.55;
      this.alpaca.earOverride = 'alert';
      this._showThought('Milyen szellős és friss!', 3.6);
      this.onStateChange();
      return true;
    }

    return false;
  }

  _spawnHearts(count = 4) {
    const base = this.alpaca.lastHeadPos;
    const sx = base.headX || this._worldToScreenX(this.alpaca.worldX);
    const sy = base.headY || this._getGroundY() - 95 * this.alpaca.scale;

    for (let i = 0; i < count; i++) {
      this.particles.push({
        kind: 'heart',
        x: sx + randRange(-20, 20),
        y: sy + randRange(-10, 6),
        vx: randRange(-14, 14),
        vy: randRange(-42, -26),
        life: 0,
        maxLife: randRange(1.1, 1.7),
        size: randRange(9, 14)
      });
    }
  }

  _spawnWoolPuffs(count = 14) {
    const sx = this._worldToScreenX(this.alpaca.worldX);
    const sy = this._getGroundY() - 52 * this.alpaca.scale;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        kind: 'wool',
        x: sx + randRange(-34, 34),
        y: sy + randRange(-26, 12),
        vx: randRange(-55, 55),
        vy: randRange(-65, -15),
        life: 0,
        maxLife: randRange(1.0, 1.7),
        size: randRange(8, 16)
      });
    }
  }

  _spawnSplashes(kind, worldX) {
    const sx = this._worldToScreenX(worldX);
    const sy = this._getGroundY() - 8;
    for (let i = 0; i < 4; i++) {
      this.particles.push({
        kind,
        x: sx + randRange(-10, 10),
        y: sy,
        vx: randRange(-24, 24),
        vy: randRange(-44, -22),
        life: 0,
        maxLife: randRange(0.55, 0.85),
        size: randRange(3, 5)
      });
    }
  }

  _spawnSleepZ() {
    const base = this.alpaca.lastHeadPos;
    const sx = (base.headX || this._worldToScreenX(this.alpaca.worldX)) + 16;
    const sy = (base.headY || this._getGroundY() - 48) - 8;
    this.particles.push({
      kind: 'z',
      x: sx,
      y: sy,
      vx: randRange(6, 14),
      vy: -24,
      life: 0,
      maxLife: 1.9,
      size: randRange(12, 17)
    });
  }

  _showThought(text, duration = 4.2) {
    this.thought.text = text;
    this.thought.duration = duration;
    this.thought.timer = duration;
  }

  _pickNextThought() {
    const reminders = [];
    const t = GAME_CONFIG.thresholds.reminderStat;
    if (this.state.hunger < t) {
      reminders.push('Korog a pocakom...', 'Ennék egy kis szénát!');
    }
    if (this.state.thirst < t) {
      reminders.push('Nagyon szomjas vagyok...', 'Friss vizet kérek!');
    }
    if (this.state.happiness < t) {
      reminders.push('Kicsit magányos vagyok...', 'Játszunk, vagy keressünk cicát?');
    }
    if (this.state.fleece >= GAME_CONFIG.thresholds.shearHighlight) {
      reminders.push('Olyan bolyhos és meleg! Ideje nyírni?');
    }

    if (reminders.length > 0 && Math.random() < 0.72) {
      return reminders[Math.floor(Math.random() * reminders.length)];
    }

    // "Hol vagyok?" is the signature frequent idle thought
    if (Math.random() < 0.48) {
      return 'Hol vagyok?';
    }
    const cozyPool = [
      '*szimat-szimat*',
      'Kellemes szellő...',
      'Az a felhő olyan, mint a fű',
      'Mmm... lóhere'
    ];
    return cozyPool[Math.floor(Math.random() * cozyPool.length)];
  }

  start() {
    this.lastFrameTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTime) / 1000));
      this.lastFrameTime = now;
      this.update(dt);
      this.render(now / 1000);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  update(dt) {
    // 1. Check strict sleep schedule (22:00 - 08:00), paused during onboarding
    const nowDate = new Date();
    const shouldSleep = !this._isOnboardingActive() && isSleepTime(nowDate);
    if (shouldSleep !== this.isSleeping) {
      this.isSleeping = shouldSleep;
      if (shouldSleep) {
        this._enterSleepMode(false);
      } else {
        this._wakeFromSleep();
      }
      this.onStateChange();
    }

    // 2. Real-time decay tick every 2 seconds
    this.decayAccumulator += dt;
    if (this.decayAccumulator >= 2) {
      this.decayAccumulator = 0;
      applyElapsedDecay(this.state, Date.now());
      saveState(this.state);
      this.onStateChange();
    }

    // 3. Sleep mode & lie_down transition behavior
    if (this.isSleeping) {
      this.alpaca.animTime += dt;
      if (this.alpaca.mode === 'lie_down') {
        this.alpaca.animName = 'lie_down';
        this.alpaca.modeTimer -= dt;
        if (this.alpaca.modeTimer <= 0) {
          this.alpaca.mode = 'sleep';
          this.alpaca.animName = 'sleep';
          this.alpaca.animTime = 0;
          this.sleepZTimer = 0.7;
        }
      } else {
        this.alpaca.animName = 'sleep';
        this.sleepZTimer -= dt;
        if (this.sleepZTimer <= 0) {
          this.sleepZTimer = 1.45;
          this._spawnSleepZ();
        }
      }
      this._updateAmbient(dt);
      return;
    }

    // 4. Cat mini-event choreography
    if (this.catEvent) {
      this._updateCatEvent(dt);
      this._updateAmbient(dt);
      return;
    }

    // 5. Intro sequence (stands upright looking at player with guided bubbles)
    if (this.alpaca.mode === 'intro') {
      const tier = getFleeceTier(this.state.fleece);
      const lookFps = this.sprites.sheets.alpaca[tier]?.look_at_player?.fps || 7;
      const peakHoldTime = 3.5 / lookFps;
      this.alpaca.animName = 'look_at_player';
      this.alpaca.animTime = Math.min(peakHoldTime, this.alpaca.animTime + dt);

      if (!this.modalOpen && this.introState) {
        this.introState.timer -= dt;
        this.thought.timer = Math.max(0.2, this.introState.timer);
        if (this.introState.timer <= 0) {
          this._advanceIntro();
        }
      }
      this._updateAmbient(dt);
      return;
    }

    // 6. Normal awake state machine
    const grumpy = isGrumpy(this.state);
    const walkSpeed = (grumpy ? 64 : 112) * this.alpaca.scale;
    this.alpaca.animTime += dt;

    if (this.alpaca.mode === 'stand_up') {
      this.alpaca.modeTimer -= dt;
      if (this.alpaca.modeTimer <= 0) {
        this.alpaca.mode = 'idle';
        this.alpaca.animName = 'idle_profile';
        this.alpaca.animTime = 0;
        this.alpaca.earOverride = null;
        this._showThought('Jó reggelt!', 3.6);
        this.onStateChange();
      }
    } else if (this.alpaca.mode === 'look') {
      this.alpaca.modeTimer -= dt;
      if (this.alpaca.modeTimer <= 0) {
        this.alpaca.mode = 'idle';
        this.alpaca.animName = 'idle_profile';
        this.alpaca.animTime = 0;
        this.alpaca.earOverride = null;
      }
    } else if (this.alpaca.mode === 'pet') {
      this.alpaca.modeTimer -= dt;
      if (this.alpaca.modeTimer <= 0) {
        this.alpaca.mode = 'idle';
        this.alpaca.animName = 'idle_profile';
        this.alpaca.animTime = 0;
        this.alpaca.earOverride = null;
      }
    } else if (this.alpaca.mode === 'jump') {
      this.alpaca.modeTimer -= dt;
      if (this.alpaca.modeTimer <= 0) {
        this.alpaca.mode = 'idle';
        this.alpaca.animName = 'idle_profile';
        this.alpaca.animTime = 0;
        this.alpaca.earOverride = null;
      }
    } else if (this.alpaca.mode === 'walk') {
      const arrived = this._moveAlpacaToward(this.alpaca.targetX, walkSpeed, dt);
      if (arrived) {
        if (!grumpy && Math.random() < 0.35) {
          this.alpaca.mode = 'jump';
          this.alpaca.animName = 'jump';
          this.alpaca.animTime = 0;
          this.alpaca.modeTimer = 0.55;
        } else {
          this.alpaca.mode = 'idle';
          this.alpaca.animName = 'idle_profile';
          this.alpaca.animTime = 0;
        }
      }
    } else if (this.alpaca.mode === 'feed' || this.alpaca.mode === 'water') {
      if (this.alpaca.animName === 'walk') {
        const arrived = this._moveAlpacaToward(this.alpaca.targetX, walkSpeed, dt);
        if (arrived) {
          this.alpaca.facing = this.prop.worldX >= this.alpaca.worldX ? 1 : -1;
          this.alpaca.animName = 'lower_head';
          this.alpaca.animTime = 0;
          const tier = getFleeceTier(this.state.fleece);
          this.prop.timer = this.sprites.getAnimDuration(tier, 'lower_head');
          if (this.alpaca.mode === 'feed') this.audio.playFeed();
          else this.audio.playWater();
        }
      } else {
        this.prop.timer -= dt;
        if (Math.random() < dt * 4) {
          this._spawnSplashes(this.alpaca.mode === 'feed' ? 'crumb' : 'droplet', this.prop.worldX);
        }
        if (this.prop.timer <= 0) {
          if (this.alpaca.mode === 'feed') {
            this.state.hunger = clamp(this.state.hunger + GAME_CONFIG.gains.feedHunger, 0, 100);
          } else {
            this.state.thirst = clamp(this.state.thirst + GAME_CONFIG.gains.waterThirst, 0, 100);
          }
          this.state.lastUpdatedTimestamp = Date.now();
          saveState(this.state);
          this.onStateChange();

          this.prop = null;
          this.alpaca.mode = 'jump';
          this.alpaca.animName = 'jump';
          this.alpaca.animTime = 0;
          this.alpaca.modeTimer = 0.5;
          this._spawnHearts(2);
          this.audio.playChime();
        }
      }
    } else if (this.alpaca.mode === 'play') {
      this._updateBallPlay(dt, walkSpeed);
    } else {
      // Idle gentle autonomous wander occasionally (paused while modal open)
      if (!this.modalOpen) {
        this.wanderingCooldown -= dt;
        if (this.wanderingCooldown <= 0) {
          this.wanderingCooldown = randRange(7, 14);
          this.alpaca.targetX = this.alpaca.worldX + randRange(-95, 95);
          this.alpaca.mode = 'walk';
          this.alpaca.animName = 'walk';
          this.alpaca.animTime = 0;
        }
      }
    }

    // Smooth camera follow so alpaca stays comfortably framed
    const camDiff = this.alpaca.worldX - this.cameraX;
    const edgeMargin = this.width * 0.22;
    if (Math.abs(camDiff) > edgeMargin) {
      const targetCam = this.alpaca.worldX - Math.sign(camDiff) * edgeMargin;
      this.cameraX += (targetCam - this.cameraX) * Math.min(1, dt * 3.8);
    }

    // Comic thought bubble scheduler
    if (this.thought.timer > 0) {
      this.thought.timer -= dt;
    } else if (this.alpaca.mode === 'idle' && !this.modalOpen && !this._isOnboardingActive()) {
      this.thought.nextCooldown -= dt;
      if (this.thought.nextCooldown <= 0) {
        const tier = getFleeceTier(this.state.fleece);
        const lookDuration = this.sprites.getAnimDuration(tier, 'look_at_player');
        this.alpaca.mode = 'look';
        this.alpaca.animName = 'look_at_player';
        this.alpaca.animTime = 0;
        this.alpaca.modeTimer = lookDuration;
        this.alpaca.earOverride = isGrumpy(this.state) ? 'pinned' : 'alert';
        this._showThought(this._pickNextThought(), lookDuration);
        this.thought.nextCooldown = randRange(14, 24);
      }
    }

    this._updateAmbient(dt);
  }

  _moveAlpacaToward(targetX, speed, dt) {
    const dx = targetX - this.alpaca.worldX;
    if (Math.abs(dx) <= speed * dt) {
      this.alpaca.worldX = targetX;
      return true;
    }
    this.alpaca.facing = dx >= 0 ? 1 : -1;
    this.alpaca.worldX += Math.sign(dx) * speed * dt;
    return false;
  }

  _updateBallPlay(dt, walkSpeed) {
    if (!this.prop) {
      this.alpaca.mode = 'idle';
      this.alpaca.animName = 'idle_profile';
      return;
    }
    const b = this.prop;
    b.timer += dt;

    // Ball bounce physics
    b.vy += 440 * dt;
    b.worldX += b.vx * dt;
    b.yOffset -= b.vy * dt;
    if (b.yOffset <= 0) {
      b.yOffset = 0;
      b.vy = -Math.abs(b.vy) * 0.62;
      b.vx *= 0.82;
      if (Math.abs(b.vy) > 45) this.audio.playBall();
    }

    const dx = b.worldX - this.alpaca.worldX;
    if (Math.abs(dx) > 36 * this.alpaca.scale) {
      this.alpaca.facing = dx >= 0 ? 1 : -1;
      this.alpaca.worldX += Math.sign(dx) * walkSpeed * 1.25 * dt;
      this.alpaca.animName = 'play_ball';
    } else if (b.bounces < 2) {
      b.bounces += 1;
      b.vy = -175;
      b.vx = this.alpaca.facing * 95;
      this.audio.playBall();
      this.alpaca.animName = 'jump';
      this.alpaca.animTime = 0;
    }

    if (b.timer >= 3.2) {
      this.prop = null;
      this.state.happiness = clamp(this.state.happiness + GAME_CONFIG.gains.playHappiness, 0, 100);
      this.state.lastUpdatedTimestamp = Date.now();
      saveState(this.state);
      this.onStateChange();

      this.alpaca.mode = 'jump';
      this.alpaca.animName = 'jump';
      this.alpaca.animTime = 0;
      this.alpaca.modeTimer = 0.55;
      this.alpaca.earOverride = null;
      this._spawnHearts(4);
      this.audio.playChime();
    }
  }

  _updateCatEvent(dt) {
    const ev = this.catEvent;
    ev.animTime += dt;
    const animRate = ev.phase === 'curious_watch' ? 0.65 : 1;
    this.alpaca.animTime += dt * animRate;

    if (ev.phase === 'scroll_walk') {
      const arrived = this._moveAlpacaToward(this.alpaca.targetX, 132 * this.alpaca.scale, dt);
      // Let the alpaca walk forward a bit first, then scroll the pasture to bring the cat into view
      if ((this.alpaca.worldX - ev.startWorldX) * ev.dir > 36 * this.alpaca.scale) {
        const desiredCam = this.alpaca.worldX + ev.dir * (30 * this.alpaca.scale);
        const targetCam = ev.dir > 0
          ? Math.max(this.cameraX, desiredCam)
          : Math.min(this.cameraX, desiredCam);
        this.cameraX += (targetCam - this.cameraX) * Math.min(1, dt * 4.2);
      }
      if (arrived) {
        ev.phase = 'curious_watch';
        const tier = getFleeceTier(this.state.fleece);
        ev.timer = this.sprites.getAnimDuration(tier, 'lower_head') / 0.65;
        this.alpaca.facing = ev.dir;
        this.alpaca.animName = 'lower_head';
        this.alpaca.animTime = 0;
        this.alpaca.earOverride = 'alert';
        this._spawnHearts(4);
        this.audio.playChime();
        this._showThought('Ó, egy cica!', 3.4);
      }
    } else if (ev.phase === 'curious_watch') {
      const targetCam = this.alpaca.worldX + ev.dir * (60 * this.alpaca.scale);
      this.cameraX += (targetCam - this.cameraX) * Math.min(1, dt * 4);
      ev.timer -= dt;
      if (Math.random() < dt * 1.1) {
        this._spawnHearts(1);
      }
      if (ev.timer <= 0) {
        ev.phase = 'cat_leave';
        ev.animName = 'cat_walk';
        ev.animTime = 0;
        this.alpaca.animName = 'idle_profile';
        this.alpaca.animTime = 0;
      }
    } else if (ev.phase === 'cat_leave') {
      ev.catWorldX += ev.dir * Math.max(130 * this.alpaca.scale, this.width * 0.22) * dt;
      const catScreenX = this._worldToScreenX(ev.catWorldX);
      const exited = ev.dir > 0 ? catScreenX > this.width + 90 : catScreenX < -90;
      if (exited) {
        this.catEvent = null;
        this.state.happiness = clamp(this.state.happiness + GAME_CONFIG.gains.catHappiness, 0, 100);
        this.state.lastUpdatedTimestamp = Date.now();
        saveState(this.state);
        this.onStateChange();

        this.alpaca.mode = 'jump';
        this.alpaca.animName = 'jump';
        this.alpaca.animTime = 0;
        this.alpaca.modeTimer = 0.55;
        this.alpaca.earOverride = null;
      }
    }
  }

  _updateAmbient(dt) {
    for (const c of this.clouds) {
      c.x += c.speed * dt;
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'wool' || p.kind === 'crumb' || p.kind === 'droplet') {
        p.vy += 120 * dt;
      }
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(timeSec) {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    const nowDate = new Date();
    const horizonY = this._getHorizonY();
    const groundY = this._getGroundY();

    this._drawPasture(ctx, nowDate, horizonY, timeSec);
    this._drawPropsAndCat(ctx, groundY);

    // Determine ear state from mood/override
    const grumpy = isGrumpy(this.state);
    const earState =
      this.alpaca.earOverride ||
      (grumpy ? 'pinned' : this.state.happiness >= 70 ? 'alert' : 'neutral');

    const tier = getFleeceTier(this.state.fleece);
    const alpacaScreenX = this._worldToScreenX(this.alpaca.worldX);

    const headPos = this.sprites.drawAlpaca(ctx, {
      tier,
      animName: this.alpaca.animName,
      animTime: this.alpaca.animTime,
      earState,
      hatId: this.state.equippedHat || 'none',
      glassesId: this.state.equippedGlasses || 'none',
      x: alpacaScreenX,
      y: groundY,
      scale: this.alpaca.scale,
      flipX: this.alpaca.facing < 0,
      grumpy
    });
    this.alpaca.lastHeadPos = headPos;

    this._drawParticles(ctx);

    if (!this.isSleeping && this.thought.timer > 0 && this.thought.text) {
      this._drawThoughtBubble(ctx, headPos.headX, headPos.headY, this.thought.text);
    }

    ctx.restore();
  }

  _getMoonCanvas() {
    if (this._moonCanvas) return this._moonCanvas;
    const c = document.createElement('canvas');
    c.width = 88;
    c.height = 88;
    const mctx = c.getContext('2d');
    mctx.fillStyle = '#FFF3C4';
    mctx.beginPath();
    mctx.arc(44, 44, 22, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = 'destination-out';
    mctx.beginPath();
    mctx.arc(52, 39, 19, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = 'source-over';
    this._moonCanvas = c;
    return c;
  }

  _getSkyState(nowDate) {
    const hourFloat =
      nowDate.getHours() +
      nowDate.getMinutes() / 60 +
      nowDate.getSeconds() / 3600;

    const wakeHour = GAME_CONFIG.sleepEndHour;
    const sleepHour = GAME_CONFIG.sleepStartHour;
    const dayLen = ((sleepHour - wakeHour + 24) % 24) || 14;
    const nightLen = (24 - dayLen) || 10;
    const sleeping = isSleepTime(nowDate);

    if (sleeping) {
      const hoursSinceSleep = (hourFloat - sleepHour + 24) % 24;
      const nightProgress = clamp(hoursSinceSleep / nightLen, 0, 1);
      return {
        isNight: true,
        progress: nightProgress,
        ...sampleAtmosphere(NIGHT_KEYFRAMES, nightProgress)
      };
    }

    const hoursSinceWake = (hourFloat - wakeHour + 24) % 24;
    const dayProgress = clamp(hoursSinceWake / dayLen, 0, 1);
    return {
      isNight: false,
      progress: dayProgress,
      ...sampleAtmosphere(DAY_KEYFRAMES, dayProgress)
    };
  }

  _drawPasture(ctx, nowDate, groundY, timeSec) {
    const w = this.width;
    const h = this.height;
    const skyState = this._getSkyState(nowDate);

    // 1. Time-of-day sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, skyState.skyTop);
    sky.addColorStop(0.6, skyState.skyMid);
    sky.addColorStop(1, skyState.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, groundY + 4);

    // Soft dawn / golden-hour / sunset horizon glow
    if (skyState.glowAlpha > 0.01) {
      const gx = w * skyState.glowSide;
      const gy = groundY - 8;
      const r = Math.max(w * 0.55, 220);
      const glow = ctx.createRadialGradient(gx, gy, 8, gx, gy, r);
      glow.addColorStop(0, skyState.glowColor);
      glow.addColorStop(1, skyState.glowZero);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, groundY + 4);
    }

    // 2. Stars (night + twilight fade) and Sun / Moon arc
    if (skyState.starAlpha > 0.01) {
      for (const s of this.stars) {
        const sx = ((s.x - this.cameraX * 0.04) % w + w) % w;
        const sy = s.y * groundY;
        const twinkle = (0.45 + 0.55 * Math.sin(timeSec * 2 + s.phase)) * skyState.starAlpha;
        ctx.fillStyle = `rgba(255, 248, 220, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (skyState.isNight) {
      // Crescent moon rises at sleep start (22:00) and sets at sleep end (08:00)
      const p = skyState.progress;
      const arc = Math.sin(p * Math.PI);
      const mx = w * (0.12 + 0.76 * p);
      const peakY = Math.max(76, h * 0.16);
      const my = groundY - 6 - arc * Math.max(40, groundY - 6 - peakY);
      const moonAlpha = clamp(arc * 4.2, 0.25, 1);

      ctx.save();
      ctx.globalAlpha = moonAlpha;
      ctx.fillStyle = 'rgba(255, 245, 200, 0.16)';
      ctx.beginPath();
      ctx.arc(mx, my, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(this._getMoonCanvas(), mx - 44, my - 44);
      ctx.restore();
    } else {
      // Sun rises when sleep ends (08:00) and sets when sleep begins (22:00)
      const p = skyState.progress;
      const arc = Math.sin(p * Math.PI);
      const sunX = w * (0.1 + 0.8 * p);
      const peakY = Math.max(72, h * 0.15);
      const sunY = groundY - 6 - arc * Math.max(40, groundY - 6 - peakY);
      const sunWarmT = clamp(arc / 0.35, 0, 1);
      const sunColor = lerpColor('#FFA972', '#FFE494', sunWarmT);
      const haloColor = lerpColor('#FFAD78', '#FFE8A0', sunWarmT, 0.36);

      ctx.save();
      ctx.globalAlpha = clamp(arc * 4.5, 0.3, 1);
      ctx.fillStyle = haloColor;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = sunColor;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 27, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Drifting pastel clouds (parallax 0.12)
    for (const c of this.clouds) {
      const span = w + 260;
      const cx = (((c.x - this.cameraX * 0.12) % span) + span) % span - 130;
      const cy = c.y * groundY;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(c.scale, c.scale);
      ctx.fillStyle = skyState.cloudColor;
      ctx.beginPath();
      ctx.arc(-22, 4, 16, 0, Math.PI * 2);
      ctx.arc(0, -4, 22, 0, Math.PI * 2);
      ctx.arc(24, 4, 16, 0, Math.PI * 2);
      ctx.arc(0, 8, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Distant rolling hills (parallax 0.25 & 0.45)
    this._drawHillBand(
      ctx,
      groundY - 46,
      h,
      this.cameraX * 0.25,
      26,
      0.0055,
      skyState.hillBack
    );
    this._drawHillBand(
      ctx,
      groundY - 22,
      h,
      this.cameraX * 0.45,
      16,
      0.0075,
      skyState.hillFront
    );

    // 5. Wooden pasture fence (parallax 0.65)
    const fenceStep = 92;
    const fenceStart = Math.floor((this.cameraX * 0.65 - w) / fenceStep) * fenceStep;
    const fenceEnd = this.cameraX * 0.65 + w + fenceStep;
    ctx.strokeStyle = skyState.fenceStroke;
    ctx.fillStyle = skyState.fenceFill;
    ctx.lineWidth = 2;

    // Horizontal rails
    ctx.fillRect(0, groundY - 34, w, 6);
    ctx.strokeRect(-4, groundY - 34, w + 8, 6);
    ctx.fillRect(0, groundY - 19, w, 6);
    ctx.strokeRect(-4, groundY - 19, w + 8, 6);

    for (let fx = fenceStart; fx <= fenceEnd; fx += fenceStep) {
      const sx = w / 2 + (fx - this.cameraX * 0.65);
      if (sx < -20 || sx > w + 20) continue;
      ctx.beginPath();
      ctx.roundRect(sx - 5, groundY - 44, 10, 44, 3);
      ctx.fill();
      ctx.stroke();
    }

    // 6. Main meadow foreground grass
    const grass = ctx.createLinearGradient(0, groundY - 6, 0, h);
    grass.addColorStop(0, skyState.grassTop);
    grass.addColorStop(0.5, skyState.grassMid);
    grass.addColorStop(1, skyState.grassBot);
    ctx.fillStyle = grass;
    ctx.fillRect(0, groundY - 4, w, h - groundY + 4);

    // Subtle meadow horizon line
    ctx.strokeStyle = lerpColor('#5C493E', '#14231E', skyState.nightFactor, skyState.horizonLineAlpha);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, groundY - 4);
    ctx.lineTo(w, groundY - 4);
    ctx.stroke();

    // 7. Wildflowers & grass tufts (parallax 1.0)
    const tuftStep = 76;
    const startWorld = Math.floor((this.cameraX - w / 2 - 80) / tuftStep) * tuftStep;
    const endWorld = this.cameraX + w / 2 + 80;
    const flowerDay = ['#FFF8D2', '#FFD4DF', '#D6ECFF'];
    const flowerNight = ['#C2C6E8', '#E2C4D4', '#B9CBE8'];
    const flowerCenter = lerpColor('#F3BE4B', '#E8CA7A', skyState.nightFactor);

    for (let wx = startWorld; wx <= endWorld; wx += tuftStep) {
      const sx = this._worldToScreenX(wx);
      const seed = Math.abs(Math.sin(wx * 0.173));
      const sy = groundY + 18 + seed * (h - groundY - 115);
      if (sy > h - 85) continue;

      // Grass blades
      ctx.strokeStyle = skyState.tuft;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx - 4, sy);
      ctx.lineTo(sx - 7, sy - 7);
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 1, sy - 9);
      ctx.moveTo(sx + 4, sy);
      ctx.lineTo(sx + 7, sy - 6);
      ctx.stroke();

      // Tiny pastel wildflower on ~half of tufts
      if (seed > 0.42) {
        const idx = Math.floor(seed * 10) % flowerDay.length;
        ctx.fillStyle = lerpColor(flowerDay[idx], flowerNight[idx], skyState.nightFactor);
        ctx.beginPath();
        ctx.arc(sx + 10, sy - 3, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = flowerCenter;
        ctx.beginPath();
        ctx.arc(sx + 10, sy - 3, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawHillBand(ctx, baseY, h, offset, amp, freq, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= this.width + 24; x += 24) {
      const y = baseY + Math.sin((x + offset) * freq) * amp + Math.cos((x + offset) * freq * 0.5) * (amp * 0.5);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(this.width, h);
    ctx.closePath();
    ctx.fill();
  }

  _drawPropsAndCat(ctx, groundY) {
    // Active care prop
    if (this.prop) {
      const sx = this._worldToScreenX(this.prop.worldX);
      if (this.prop.type === 'hay') {
        ctx.save();
        ctx.translate(sx, groundY + 4);
        ctx.fillStyle = 'rgba(74, 59, 50, 0.16)';
        ctx.beginPath();
        ctx.ellipse(0, 2, 22, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Hay & clover bundle
        ctx.fillStyle = '#F2C96B';
        ctx.strokeStyle = '#5C493E';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(-6, -7, 13, 8, -0.2, 0, Math.PI * 2);
        ctx.ellipse(7, -6, 12, 8, 0.2, 0, Math.PI * 2);
        ctx.ellipse(0, -11, 13, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Green clover sprigs
        ctx.fillStyle = '#68B85D';
        ctx.beginPath();
        ctx.arc(-8, -14, 4.5, 0, Math.PI * 2);
        ctx.arc(-2, -16, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (this.prop.type === 'water') {
        ctx.save();
        ctx.translate(sx, groundY + 4);
        ctx.fillStyle = 'rgba(74, 59, 50, 0.16)';
        ctx.beginPath();
        ctx.ellipse(0, 2, 24, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Cozy wooden bowl
        ctx.fillStyle = '#B8845B';
        ctx.strokeStyle = '#5C493E';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-21, -12);
        ctx.lineTo(21, -12);
        ctx.quadraticCurveTo(18, 2, 0, 2);
        ctx.quadraticCurveTo(-18, 2, -21, -12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Water surface
        ctx.fillStyle = '#7ED2EE';
        ctx.beginPath();
        ctx.ellipse(0, -12, 19, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else if (this.prop.type === 'ball' && !this.prop.hidden) {
        const by = groundY - 12 - (this.prop.yOffset || 0);
        ctx.save();
        ctx.fillStyle = 'rgba(74, 59, 50, 0.16)';
        ctx.beginPath();
        ctx.ellipse(sx, groundY + 4, 13, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.translate(sx, by);
        ctx.fillStyle = '#FF9AA2';
        ctx.strokeStyle = '#5C493E';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Pastel stripe
        ctx.fillStyle = '#FFE599';
        ctx.beginPath();
        ctx.arc(0, 0, 14, -0.5, 0.8);
        ctx.arc(0, 0, 14, 2.5, 3.6);
        ctx.fill();
        ctx.restore();
      }
    }

    // Companion cat during Find a Cat event
    if (this.catEvent) {
      const catScreenX = this._worldToScreenX(this.catEvent.catWorldX);
      this.sprites.drawCat(ctx, {
        animName: this.catEvent.animName,
        animTime: this.catEvent.animTime,
        x: catScreenX,
        y: groundY + 4,
        scale: this.alpaca.scale * 0.92,
        flipX: this.catEvent.dir < 0
      });
    }
  }

  _drawParticles(ctx) {
    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      const alpha = 1 - Math.pow(t, 1.8);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);

      if (p.kind === 'heart') {
        ctx.translate(p.x, p.y);
        const s = p.size / 14;
        ctx.scale(s, s);
        ctx.fillStyle = '#F27D93';
        ctx.strokeStyle = '#5C493E';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 5);
        ctx.bezierCurveTo(-8, -2, -10, -10, -4, -12);
        ctx.bezierCurveTo(-1, -13, 0, -9, 0, -8);
        ctx.bezierCurveTo(0, -9, 1, -13, 4, -12);
        ctx.bezierCurveTo(10, -10, 8, -2, 0, 5);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'wool') {
        ctx.fillStyle = '#FFFDF8';
        ctx.strokeStyle = '#5C493E';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.arc(p.x + p.size * 0.35, p.y - 2, p.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.kind === 'z') {
        ctx.fillStyle = '#FFF5D6';
        ctx.strokeStyle = '#2B365D';
        ctx.lineWidth = 2.5;
        ctx.font = `800 ${Math.round(p.size)}px ui-rounded, system-ui, sans-serif`;
        ctx.strokeText('Z', p.x, p.y);
        ctx.fillText('Z', p.x, p.y);
      } else if (p.kind === 'crumb') {
        ctx.fillStyle = '#75BD67';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'droplet') {
        ctx.fillStyle = '#7ED2EE';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawThoughtBubble(ctx, headX, headY, text) {
    ctx.save();
    ctx.font = '700 13.5px ui-rounded, Nunito, system-ui, sans-serif';
    const maxBubbleW = Math.min(this.width - 28, 316);
    const padX = 16;
    const padY = 11;
    const lineHeight = 18;
    const maxTextW = Math.max(80, maxBubbleW - padX * 2);

    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxTextW) {
        current = candidate;
      } else {
        if (current) lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
    if (lines.length === 0) lines.push('');

    let longestW = 0;
    for (const line of lines) {
      longestW = Math.max(longestW, ctx.measureText(line).width);
    }

    const bubbleW = Math.max(92, Math.min(maxBubbleW, longestW + padX * 2));
    const bubbleH = Math.max(38, lines.length * lineHeight + padY * 2);

    const minX = bubbleW / 2 + 14;
    const maxX = this.width - bubbleW / 2 - 14;
    const bx = clamp(headX + 12, minX, maxX);

    const desiredBotY = headY - 26;
    const minTopY = 148;
    const topY = Math.max(minTopY, desiredBotY - bubbleH);
    const by = topY + bubbleH / 2;
    const bubbleBottom = by + bubbleH / 2;

    // Trailing thought circles
    const dot1X = headX + (bx - headX) * 0.35;
    const dot1Y = Math.max(bubbleBottom + 10, headY - 10);
    const dot2X = headX + (bx - headX) * 0.65;
    const dot2Y = (dot1Y + bubbleBottom) * 0.5;

    ctx.fillStyle = '#FFFDF8';
    ctx.strokeStyle = '#5C493E';
    ctx.lineWidth = 2;

    if (headY - bubbleBottom > 14) {
      for (const [dx, dy, r] of [[dot1X, dot1Y, 4], [dot2X, dot2Y, 6]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Comic cloud body
    ctx.beginPath();
    ctx.roundRect(bx - bubbleW / 2, by - bubbleH / 2, bubbleW, bubbleH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4A3B32';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const firstLineY = by - ((lines.length - 1) * lineHeight) / 2 + 1;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], bx, firstLineY + i * lineHeight);
    }
    ctx.restore();
  }
}
