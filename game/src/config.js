// Neon Harvest tuning: one place holds every number the world and renderer share,
// so a wave or a score change is a single edit here, never a hunt through the game.
// Field is the logical play area in pixels; the canvas is sized to it.
export const FIELD = { width: 1280, height: 800 };
export const STEP = 1 / 60;
export const LIVES = 3;
export const BEST_KEY = 'neon-harvest-best';

// The skiff the player steers along the bottom of the field.
export const SKIFF = {
  width: 132,
  height: 26,
  y: FIELD.height - 64,
  speed: 560,
  shieldSeconds: 1.4,
};

// Falling things. A seed is food; a golden seed is rare, fast and worth more;
// a meteor costs a life. Speeds are pixels per second at wave 1.
export const SEED = { radius: 13, value: 10, fallMin: 130, fallMax: 210 };
export const GOLDEN = { radius: 15, value: 50, fallMin: 260, fallMax: 330, chance: 0.07 };
export const METEOR = { radius: 20, fallMin: 170, fallMax: 260 };

// Every CATCHES_PER_WAVE seeds caught, the wave rises: faster falls, tighter spawns.
export const CATCHES_PER_WAVE = 15;
export const WAVE_SPEED_GAIN = 0.14;
export const WAVE_SPAWN_GAIN = 0.9;
export const SPAWN = { firstDelay: 0.55, interval: 0.85, minInterval: 0.34, meteorStartWave: 2 };

// Combo: each catch in a row without dropping a seed adds to the streak; every
// COMBO_STEP catches in a row raises the multiplier by one, up to COMBO_MAX.
export const COMBO_STEP = 5;
export const COMBO_MAX = 5;

// Colours of the neon night field.
export const COLORS = {
  skyTop: '#0b0430',
  skyBottom: '#170332',
  ground: '#1d0b3d',
  seed: '#7dffd4',
  seedCore: '#eafff6',
  golden: '#ffd94a',
  goldenCore: '#fff7cc',
  meteor: '#ff5a6e',
  meteorRock: '#3a2b3f',
  skiff: '#59e3ff',
  skiffTrim: '#b8f6ff',
  text: '#f2f6ff',
  dim: '#9aa7d8',
  danger: '#ff5a6e',
};
