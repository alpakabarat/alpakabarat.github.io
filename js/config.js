/**
 * Central Configuration for Assets, Audio, and Simulation Constants.
 *
 * HOW TO SWAP IN CUSTOM ASSETS:
 * 1. Sprite Sheets: Replace any `src: null` below with a path to your PNG
 *    sprite sheet (e.g., './assets/sprites/alpaca_fluffy_idle.png') and update
 *    frameWidth, frameHeight, frameCount, fps, and loop to match your sheet's
 *    horizontal strip layout. If `src` is null or fails to load, the game
 *    automatically generates crisp procedural storybook cartoon sprite sheets.
 * 2. Alpaca Humming Audio: Place .mp3 recordings at the paths listed in
 *    `AUDIO_CONFIG.alpacaHums` (e.g., './assets/audio/hum1.mp3'). Missing files
 *    fail gracefully and fall back to a gentle synthesized Web Audio chime.
 */

export const ASSETS_CONFIG = {
  // 3 Fleece Tiers: 'sheared' (0-32%), 'medium' (33-79%), 'fluffy' (80-100%)
  alpaca: {
    sheared: {
      idle_profile:   { src: null, frameWidth: 160, frameHeight: 160, frameCount: 4, fps: 4,  loop: true },
      look_at_player: { src: null, frameWidth: 160, frameHeight: 160, frameCount: 4, fps: 8,  loop: false },
      walk:           { src: null, frameWidth: 160, frameHeight: 160, frameCount: 6, fps: 10, loop: true },
      jump:           { src: null, frameWidth: 160, frameHeight: 160, frameCount: 5, fps: 10, loop: false },
      lower_head:     { src: null, frameWidth: 160, frameHeight: 160, frameCount: 5, fps: 8,  loop: true },
      play_ball:      { src: null, frameWidth: 160, frameHeight: 160, frameCount: 6, fps: 11, loop: true },
      pet_happy:      { src: null, frameWidth: 160, frameHeight: 160, frameCount: 4, fps: 6,  loop: true },
      sleep:          { src: null, frameWidth: 160, frameHeight: 160, frameCount: 4, fps: 3,  loop: true }
    },
    medium: {
      idle_profile:   { src: null, frameWidth: 160, frameHeight: 160, frameCount: 4, fps: 4,  loop: true },
      look_at_player: { src: null, frameWidth: 160, frameHeight: 160, frameCount: 4, fps: 8,  loop: false },
      walk:           { src: null, frameWidth: 160, frameHeight: 160, frameCount: 6, fps: 10, loop: true },
      jump:           { src: null, frameWidth: 160, frameHeight: 160, frameCount: 5, fps: 10, loop: false },
      lower_head:     { src: null, frameWidth: 160, frameHeight: 160, frameCount: 5, fps: 8,  loop: true },
      play_ball:      { src: null, frameWidth: 160, frameHeight: 160, frameCount: 6, fps: 11, loop: true },
      pet_happy:      { src: null, frameWidth: 160, frameHeight: 160, frameCount: 4, fps: 6,  loop: true },
      sleep:          { src: null, frameWidth: 160, frameHeight: 160, frameCount: 4, fps: 3,  loop: true }
    },
    fluffy: {
      idle_profile:   { src: null, frameWidth: 160, frameHeight: 160, frameCount: 4, fps: 4,  loop: true },
      look_at_player: { src: null, frameWidth: 160, frameHeight: 160, frameCount: 4, fps: 8,  loop: false },
      walk:           { src: null, frameWidth: 160, frameHeight: 160, frameCount: 6, fps: 10, loop: true },
      jump:           { src: null, frameWidth: 160, frameHeight: 160, frameCount: 5, fps: 10, loop: false },
      lower_head:     { src: null, frameWidth: 160, frameHeight: 160, frameCount: 5, fps: 8,  loop: true },
      play_ball:      { src: null, frameWidth: 160, frameHeight: 160, frameCount: 6, fps: 11, loop: true },
      pet_happy:      { src: null, frameWidth: 160, frameHeight: 160, frameCount: 4, fps: 6,  loop: true },
      sleep:          { src: null, frameWidth: 160, frameHeight: 160, frameCount: 4, fps: 3,  loop: true }
    }
  },

  // Independent / layered ear sprite states (alert, neutral, pinned)
  ear_states: {
    alert:   { src: null, frameWidth: 64, frameHeight: 64, frameCount: 2, fps: 4, loop: true },
    neutral: { src: null, frameWidth: 64, frameHeight: 64, frameCount: 2, fps: 3, loop: true },
    pinned:  { src: null, frameWidth: 64, frameHeight: 64, frameCount: 2, fps: 3, loop: true }
  },

  // Companion cat sprites for the "Find a Cat" mini-event
  cat: {
    cat_lying: { src: null, frameWidth: 96, frameHeight: 72, frameCount: 4, fps: 4, loop: true },
    cat_walk:  { src: null, frameWidth: 96, frameHeight: 72, frameCount: 6, fps: 9, loop: true }
  }
};

export const AUDIO_CONFIG = {
  // Drop custom alpaca humming .mp3 files into ./assets/audio/ to use real recordings
  alpacaHums: [
    './assets/audio/hum1.mp3',
    './assets/audio/hum2.mp3',
    './assets/audio/hum3.mp3'
  ],
  humVolume: 0.7,
  sfxVolume: 0.45
};

export const GAME_CONFIG = {
  storageKey: 'alpaca_friend_state_v1',
  sleepStartHour: 22, // 22:00 local device time
  sleepEndHour: 8,    // 08:00 local device time
  decayRatesPerHour: {
    hunger: 100 / 14,    // ~14 hours from 100 -> 0
    thirst: 100 / 10,    // ~10 hours from 100 -> 0
    happiness: 100 / 16, // ~16 hours from 100 -> 0
    fleece: 100 / 48     // ~48 hours from 0 -> 100
  },
  gains: {
    feedHunger: 30,
    waterThirst: 35,
    playHappiness: 25,
    catHappiness: 35,
    petHappiness: 6,
    shearHappiness: 10
  },
  thresholds: {
    grumpyStat: 25,
    reminderStat: 35,
    shearMin: 50,
    shearHighlight: 80,
    fleeceMedium: 33,
    fleeceFluffy: 80
  }
};
