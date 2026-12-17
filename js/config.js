/**
 * Central Configuration for Assets, Audio, and Simulation Constants.
 *
 * HOW TO SWAP IN CUSTOM ASSETS:
 * 1. Sprite Sheets: Replace any `src` below with a path to your PNG sprite
 *    sheet and update frameWidth, frameHeight, frameCount, fps, loop, anchorY,
 *    and refHeight to match your sheet's horizontal strip layout. If `src` is
 *    null or fails to load, the game falls back to procedural sprite sheets.
 * 2. Alpaca Humming Audio: Place .mp3 recordings at the paths listed in
 *    `AUDIO_CONFIG.alpacaHums` (e.g., './assets/audio/hum1.mp3'). Missing files
 *    fail gracefully and fall back to a gentle synthesized Web Audio chime.
 */

export const ASSETS_CONFIG = {
  // 4 Fleece Tiers: 'sheared' (0-24%), 'medium' (25-49%), 'fluffy' (50-79%), 'ultra_fluffy' (80-100%)
  alpaca: {
    sheared: {
      idle_profile:   { src: './assets/sprites/sheared/idle_profile.png',   frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 4,  loop: true,  anchorY: 0.95, refHeight: 502, builtInEars: true },
      look_at_player: { src: './assets/sprites/sheared/look_at_player.png', frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 7,  loop: false, pingPong: true, holdPeakFrames: 21, anchorY: 0.95, refHeight: 502, builtInEars: true },
      walk:           { src: './assets/sprites/sheared/walk.png',           frameWidth: 2510 / 6, frameHeight: 420, frameCount: 6, fps: 10, loop: true,  anchorY: 0.94, refHeight: 408, builtInEars: true },
      jump:           { src: './assets/sprites/sheared/jump.png',           frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 10, loop: false, anchorY: 0.94, refHeight: 412, builtInEars: true },
      lower_head:     { src: './assets/sprites/sheared/lower_head.png',     frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 5,  loop: false, frameSequence: [0, 1, 2, 3, 4, 3, 4, 3, 2, 1, 0], anchorY: 0.963, refHeight: 484, builtInEars: true },
      play_ball:      { src: './assets/sprites/sheared/play_ball.png',      frameWidth: 2510 / 6, frameHeight: 420, frameCount: 6, fps: 10, loop: true,  anchorY: 0.94, refHeight: 404, builtInEars: true, hasBuiltInBall: true },
      pet_happy:      { src: './assets/sprites/sheared/pet_happy.png',      frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 6,  loop: true,  anchorY: 0.95, refHeight: 500, builtInEars: true },
      lie_down:       { src: './assets/sprites/sheared/lie_down.png',       frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 8,  loop: false, anchorY: 0.945, refHeight: 473, builtInEars: true },
      stand_up:       { src: './assets/sprites/sheared/stand_up.png',       frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 8,  loop: false, anchorY: 0.94,  refHeight: 468, builtInEars: true },
      sleep:          { src: './assets/sprites/sheared/sleep.png',          frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 3,  loop: true,  anchorY: 0.89, refHeight: 500, builtInEars: true }
    },
    medium: {
      idle_profile:   { src: './assets/sprites/medium/idle_profile.png',   frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 4,  loop: true,  anchorY: 0.95, refHeight: 502, builtInEars: true },
      look_at_player: { src: './assets/sprites/medium/look_at_player.png', frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 7,  loop: false, pingPong: true, holdPeakFrames: 21, anchorY: 0.95, refHeight: 502, builtInEars: true },
      walk:           { src: './assets/sprites/medium/walk.png',           frameWidth: 2510 / 6, frameHeight: 420, frameCount: 6, fps: 10, loop: true,  anchorY: 0.94, refHeight: 408, builtInEars: true },
      jump:           { src: './assets/sprites/medium/jump.png',           frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 10, loop: false, anchorY: 0.94, refHeight: 412, builtInEars: true },
      lower_head:     { src: './assets/sprites/medium/lower_head.png',     frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 5,  loop: false, frameSequence: [0, 1, 2, 3, 4, 3, 4, 3, 2, 1, 0], anchorY: 0.963, refHeight: 484, builtInEars: true },
      play_ball:      { src: './assets/sprites/medium/play_ball.png',      frameWidth: 2510 / 6, frameHeight: 420, frameCount: 6, fps: 10, loop: true,  anchorY: 0.94, refHeight: 404, builtInEars: true, hasBuiltInBall: true },
      pet_happy:      { src: './assets/sprites/medium/pet_happy.png',      frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 6,  loop: true,  anchorY: 0.95, refHeight: 500, builtInEars: true },
      lie_down:       { src: './assets/sprites/medium/lie_down.png',       frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 8,  loop: false, anchorY: 0.954, refHeight: 457, builtInEars: true },
      stand_up:       { src: './assets/sprites/medium/stand_up.png',       frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 8,  loop: false, anchorY: 0.95,  refHeight: 457, builtInEars: true },
      sleep:          { src: './assets/sprites/medium/sleep.png',          frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 3,  loop: true,  anchorY: 0.89, refHeight: 500, builtInEars: true }
    },
    fluffy: {
      idle_profile:   { src: './assets/sprites/fluffy/idle_profile.png',   frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 4,  loop: true,  anchorY: 0.96, refHeight: 502, builtInEars: true },
      look_at_player: { src: './assets/sprites/fluffy/look_at_player.png', frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 7,  loop: false, pingPong: true, holdPeakFrames: 21, anchorY: 0.97, refHeight: 502, builtInEars: true },
      walk:           { src: './assets/sprites/fluffy/walk.png',           frameWidth: 2510 / 6, frameHeight: 420, frameCount: 6, fps: 10, loop: true,  anchorY: 0.95, refHeight: 408, builtInEars: true },
      jump:           { src: './assets/sprites/fluffy/jump.png',           frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 10, loop: false, anchorY: 0.95, refHeight: 412, builtInEars: true },
      lower_head:     { src: './assets/sprites/fluffy/lower_head.png',     frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 5,  loop: false, frameSequence: [0, 1, 2, 3, 4, 3, 4, 3, 2, 1, 0], anchorY: 0.974, refHeight: 484, builtInEars: true },
      play_ball:      { src: './assets/sprites/fluffy/play_ball.png',      frameWidth: 2510 / 6, frameHeight: 420, frameCount: 6, fps: 10, loop: true,  anchorY: 0.94, refHeight: 404, builtInEars: true, hasBuiltInBall: true },
      pet_happy:      { src: './assets/sprites/fluffy/pet_happy.png',      frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 6,  loop: true,  anchorY: 0.95, refHeight: 500, builtInEars: true },
      lie_down:       { src: './assets/sprites/fluffy/lie_down.png',       frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 8,  loop: false, anchorY: 0.969, refHeight: 496, builtInEars: true },
      stand_up:       { src: './assets/sprites/fluffy/stand_up.png',       frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 8,  loop: false, anchorY: 0.958, refHeight: 487, builtInEars: true },
      sleep:          { src: './assets/sprites/fluffy/sleep.png',          frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 3,  loop: true,  anchorY: 0.90, refHeight: 500, builtInEars: true }
    },
    ultra_fluffy: {
      idle_profile:   { src: './assets/sprites/ultra-fluffy/idle_profile.png',   frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 4,  loop: true,  anchorY: 0.96,  refHeight: 502, builtInEars: true },
      look_at_player: { src: './assets/sprites/ultra-fluffy/look_at_player.png', frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 7,  loop: false, pingPong: true, holdPeakFrames: 21, anchorY: 0.96, refHeight: 502, builtInEars: true },
      walk:           { src: './assets/sprites/ultra-fluffy/walk.png',           frameWidth: 2510 / 6, frameHeight: 420, frameCount: 6, fps: 10, loop: true,  anchorY: 0.95,  refHeight: 408, builtInEars: true },
      jump:           { src: './assets/sprites/ultra-fluffy/jump.png',           frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 10, loop: false, anchorY: 0.945, refHeight: 412, builtInEars: true },
      lower_head:     { src: './assets/sprites/ultra-fluffy/lower_head.png',     frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 5,  loop: false, frameSequence: [0, 1, 2, 3, 4, 3, 4, 3, 2, 1, 0], anchorY: 0.97, refHeight: 484, builtInEars: true },
      play_ball:      { src: './assets/sprites/ultra-fluffy/play_ball.png',      frameWidth: 2510 / 6, frameHeight: 420, frameCount: 6, fps: 10, loop: true,  anchorY: 0.94,  refHeight: 404, builtInEars: true, hasBuiltInBall: true },
      pet_happy:      { src: './assets/sprites/ultra-fluffy/pet_happy.png',      frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 6,  loop: true,  anchorY: 0.95,  refHeight: 500, builtInEars: true },
      lie_down:       { src: './assets/sprites/ultra-fluffy/lie_down.png',       frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 8,  loop: false, anchorY: 0.952, refHeight: 476, builtInEars: true },
      stand_up:       { src: './assets/sprites/ultra-fluffy/stand_up.png',       frameWidth: 458,      frameHeight: 458, frameCount: 5, fps: 8,  loop: false, anchorY: 0.952, refHeight: 485, builtInEars: true },
      sleep:          { src: './assets/sprites/ultra-fluffy/sleep.png',          frameWidth: 512,      frameHeight: 512, frameCount: 4, fps: 3,  loop: true,  anchorY: 0.89,  refHeight: 500, builtInEars: true }
    }
  },

  // Independent / layered ear sprite states (used when alpaca sheets have builtInEars: false)
  ear_states: {
    alert:   { src: './assets/sprites/ear_alert.png',   frameWidth: 725, frameHeight: 726, frameCount: 2, fps: 4, loop: true },
    neutral: { src: './assets/sprites/ear_neutral.png', frameWidth: 725, frameHeight: 726, frameCount: 2, fps: 3, loop: true },
    pinned:  { src: './assets/sprites/ear_pinned.png',  frameWidth: 725, frameHeight: 726, frameCount: 2, fps: 3, loop: true }
  },

  // Companion cat sprites for the "Find a Cat" mini-event
  cat: {
    cat_lying: { src: './assets/sprites/cat_lying.png', frameWidth: 2366 / 4, frameHeight: 444, frameCount: 4, fps: 4, loop: true, anchorY: 0.87, refHeight: 364 },
    cat_walk:  { src: './assets/sprites/cat_walk.png',  frameWidth: 2898 / 6, frameHeight: 364, frameCount: 6, fps: 9, loop: true, anchorY: 0.93, refHeight: 364 }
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
  idbName: 'alpaca_friend_db',
  idbStore: 'app_state',
  periodicSyncTag: 'alpaca-care-check',
  periodicSyncMinIntervalMs: 3 * 60 * 60 * 1000,
  notificationCooldownMs: 4 * 60 * 60 * 1000,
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
    fleeceMedium: 25,
    fleeceFluffy: 50,
    fleeceUltraFluffy: 80
  }
};
