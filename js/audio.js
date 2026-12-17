import { AUDIO_CONFIG } from './config.js';

export class SoundManager {
  constructor(initialMuted = false) {
    this.muted = Boolean(initialMuted);
    this.ctx = null;
    this.humAudio = null;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    if (this.muted && this.humAudio) {
      try {
        this.humAudio.pause();
      } catch (_) {}
    }
  }

  isMuted() {
    return this.muted;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock() {
    this._ensureContext();
  }

  _playTone(freq, duration, type = 'sine', volume = 0.2, delay = 0, endFreq = null) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const scaledVol = Math.max(0.001, volume * AUDIO_CONFIG.sfxVolume);

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(scaledVol, now + Math.min(0.02, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _playFilteredNoise(duration, filterFreq, q = 2, volume = 0.2, delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    const scaledVol = Math.max(0.001, volume * AUDIO_CONFIG.sfxVolume);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(scaledVol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  playTap() {
    this._playTone(460, 0.08, 'sine', 0.24, 0, 580);
  }

  playFeed() {
    // Soft hay crunching bursts
    this._playFilteredNoise(0.09, 1300, 1.8, 0.35, 0);
    this._playFilteredNoise(0.08, 1650, 2.0, 0.3, 0.14);
    this._playFilteredNoise(0.1, 1150, 1.6, 0.32, 0.29);
  }

  playWater() {
    // Gentle lapping / droplet chimes
    this._playTone(390, 0.09, 'sine', 0.22, 0, 620);
    this._playTone(480, 0.09, 'sine', 0.2, 0.12, 740);
    this._playTone(540, 0.11, 'sine', 0.18, 0.25, 820);
  }

  playBall() {
    // Bouncy boing
    this._playTone(230, 0.18, 'triangle', 0.32, 0, 520);
    this._playTone(330, 0.12, 'sine', 0.18, 0.06, 460);
  }

  playShear() {
    // Two gentle scissor snips + fluffy wool whoosh
    this._playFilteredNoise(0.05, 3600, 3.5, 0.28, 0);
    this._playTone(980, 0.04, 'triangle', 0.14, 0, 720);
    this._playFilteredNoise(0.05, 3900, 3.5, 0.28, 0.11);
    this._playTone(1040, 0.04, 'triangle', 0.14, 0.11, 760);
    this._playFilteredNoise(0.18, 650, 0.9, 0.2, 0.2);
  }

  playChime() {
    // Soft purr / heart chime
    this._playTone(523.25, 0.22, 'sine', 0.2, 0);
    this._playTone(659.25, 0.24, 'sine', 0.18, 0.08);
    this._playTone(783.99, 0.3, 'sine', 0.15, 0.16);
  }

  playSynthHumFallback() {
    // Warm, soft alpaca-like melodic hum fallback
    this._playTone(215, 0.32, 'triangle', 0.22, 0, 248);
    this._playTone(248, 0.28, 'sine', 0.16, 0.24, 224);
  }

  playHum() {
    if (this.muted) return;
    const list = AUDIO_CONFIG.alpacaHums;
    if (!Array.isArray(list) || list.length === 0) {
      this.playSynthHumFallback();
      return;
    }

    const src = list[Math.floor(Math.random() * list.length)];
    try {
      const audio = new Audio(src);
      audio.volume = AUDIO_CONFIG.humVolume;
      this.humAudio = audio;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          this.playSynthHumFallback();
        });
      }
      audio.addEventListener(
        'error',
        () => {
          this.playSynthHumFallback();
        },
        { once: true }
      );
    } catch (_) {
      this.playSynthHumFallback();
    }
  }
}
