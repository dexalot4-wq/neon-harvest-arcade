// The world: the score, the combo, the lives, the wave, and what each falling
// thing does when it reaches the skiff or the ground. It knows nothing about pixels
// beyond the field and the skiff's box; the renderer draws what it reports.
import {
  CATCHES_PER_WAVE, COLORS, COMBO_MAX, COMBO_STEP, FIELD, GOLDEN, LIVES, SEED, SKIFF,
} from './config.js';
import {
  KIND_GOLDEN, KIND_METEOR, KIND_SEED, burst, createPlayer, createSpawner,
  moveFalling, moveParticles, skiffNet,
} from './entities.js';

export const EVENT_NONE = 0;
export const EVENT_CAUGHT = 1;
export const EVENT_GOLDEN = 2;
export const EVENT_HIT = 4;
export const EVENT_WAVE = 8;
export const EVENT_OVER = 16;

export function createWorld(random) {
  const spawner = createSpawner(random);
  const state = {
    score: 0,
    best: 0,
    lives: LIVES,
    wave: 1,
    streak: 0,
    multiplier: 1,
    catches: 0,
    time: 0,
    shield: 0,
    flash: 0,
    player: createPlayer(),
    items: [],
    particles: [],
    stars: [],
    message: '',
    messageAge: 0,
  };

  // The background starfield: fixed dots with their own twinkle phase.
  for (let index = 0; index < 110; index += 1) {
    state.stars.push({
      x: random.range(0, FIELD.width),
      y: random.range(0, FIELD.height * 0.72),
      size: random.range(0.8, 2.4),
      phase: random.range(0, Math.PI * 2),
    });
  }

  function showMessage(text) {
    state.message = text;
    state.messageAge = 0;
  }

  function raiseWave() {
    state.wave += 1;
    showMessage(`WAVE ${state.wave} — FASTER FALLS`);
  }

  function reset() {
    state.score = 0;
    state.lives = LIVES;
    state.wave = 1;
    state.streak = 0;
    state.multiplier = 1;
    state.catches = 0;
    state.time = 0;
    state.shield = 0;
    state.flash = 0;
    state.player = createPlayer();
    state.items = [];
    state.particles = [];
    state.message = '';
    state.messageAge = 0;
    spawner.reset();
  }

  function catchSeed(item) {
    const golden = item.kind === KIND_GOLDEN;
    const base = golden ? GOLDEN.value : SEED.value;
    state.streak += 1;
    state.multiplier = Math.min(COMBO_MAX, 1 + Math.floor(state.streak / COMBO_STEP));
    const gained = base * state.multiplier;
    state.score += gained;
    state.catches += 1;
    burst(state.particles, item.x, item.y, golden ? COLORS.golden : COLORS.seed, golden ? 22 : 12);
    if (state.catches % CATCHES_PER_WAVE === 0) raiseWave();
    return golden ? EVENT_GOLDEN : EVENT_CAUGHT;
  }

  function hitMeteor(item) {
    state.lives -= 1;
    state.streak = 0;
    state.multiplier = 1;
    state.shield = SKIFF.shieldSeconds;
    state.flash = 0.35;
    burst(state.particles, item.x, item.y, COLORS.meteor, 26);
    if (state.lives <= 0) return EVENT_HIT | EVENT_OVER;
    return EVENT_HIT;
  }

  /**
   * One fixed step. `direction` is -1, 0 or 1; `attract` keeps the sky falling on
   * the title screen without spawning a game. Returns the events of this step.
   */
  function step(stepSeconds, direction, attract) {
    state.time += stepSeconds;
    state.messageAge += stepSeconds;
    if (state.flash > 0) state.flash -= stepSeconds;
    if (state.shield > 0) state.shield -= stepSeconds;
    moveParticles(state.particles, stepSeconds);

    const player = state.player;
    player.x = Math.min(
      FIELD.width - player.width,
      Math.max(0, player.x + direction * SKIFF.speed * stepSeconds),
    );

    if (attract) {
      // Title screen: seeds drift down and vanish, so the screen is alive.
      if (state.items.length < 7 && random.next() < stepSeconds * 2) {
        const seed = {
          kind: KIND_SEED, active: true,
          x: random.range(SEED.radius + 8, FIELD.width - SEED.radius - 8),
          y: -SEED.radius * 2, radius: SEED.radius,
          speed: random.range(SEED.fallMin, SEED.fallMax),
          wobble: random.range(0, Math.PI * 2), wobbleSpeed: random.range(1, 2.5),
        };
        state.items.push(seed);
      }
      moveFalling(state.items, stepSeconds, state.time);
      state.items = state.items.filter((item) => item.active);
      return EVENT_NONE;
    }

    const spawned = spawner.tick(stepSeconds, state.wave);
    if (spawned !== null) state.items.push(spawned);
    moveFalling(state.items, stepSeconds, state.time);

    let events = EVENT_NONE;
    const net = skiffNet(player);
    for (const item of state.items) {
      if (!item.active) continue;
      const overlapsNet = item.x + item.radius > net.x
        && item.x - item.radius < net.x + net.width
        && item.y + item.radius > net.y
        && item.y - item.radius < net.y + net.height;
      if (overlapsNet) {
        item.active = false;
        if (item.kind === KIND_METEOR) {
          if (state.shield <= 0) events |= hitMeteor(item);
        } else {
          events |= catchSeed(item);
        }
        continue;
      }
      // A seed that reaches the ground is dropped: the streak, and the combo, break.
      if (item.y - item.radius > FIELD.height) {
        item.active = false;
        if (item.kind === KIND_SEED || item.kind === KIND_GOLDEN) {
          if (state.streak >= COMBO_STEP) showMessage('DROPPED — COMBO LOST');
          state.streak = 0;
          state.multiplier = 1;
        }
      }
    }
    if (events & EVENT_OVER) return events | EVENT_OVER;
    state.items = state.items.filter((item) => item.active);
    return events;
  }

  return { state, reset, step };
}
