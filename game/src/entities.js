// The things that fall: star-seeds to catch, golden comet-seeds worth more, and
// meteors to dodge — plus the spark bursts a catch or a hit throws off. One file
// owns their shapes, their spawning and their motion; the world owns the score.
import {
  FIELD, GOLDEN, METEOR, SEED, SKIFF, SPAWN, WAVE_SPAWN_GAIN, WAVE_SPEED_GAIN,
} from './config.js';

export const KIND_SEED = 'seed';
export const KIND_GOLDEN = 'golden';
export const KIND_METEOR = 'meteor';

/** A fresh falling thing of `kind` at a random x, just above the top edge. */
function spawnFalling(random, kind, wave) {
  const speedGain = 1 + (wave - 1) * WAVE_SPEED_GAIN;
  if (kind === KIND_GOLDEN) {
    return {
      kind, active: true,
      x: random.range(GOLDEN.radius + 8, FIELD.width - GOLDEN.radius - 8),
      y: -GOLDEN.radius * 2, radius: GOLDEN.radius,
      speed: random.range(GOLDEN.fallMin, GOLDEN.fallMax) * speedGain,
      wobble: random.range(0, Math.PI * 2), wobbleSpeed: random.range(1.5, 3),
    };
  }
  if (kind === KIND_METEOR) {
    return {
      kind, active: true,
      x: random.range(METEOR.radius + 8, FIELD.width - METEOR.radius - 8),
      y: -METEOR.radius * 2, radius: METEOR.radius,
      speed: random.range(METEOR.fallMin, METEOR.fallMax) * speedGain,
      wobble: random.range(0, Math.PI * 2), wobbleSpeed: random.range(0.5, 1.5),
      spin: random.range(-2, 2),
    };
  }
  return {
    kind, active: true,
    x: random.range(SEED.radius + 8, FIELD.width - SEED.radius - 8),
    y: -SEED.radius * 2, radius: SEED.radius,
    speed: random.range(SEED.fallMin, SEED.fallMax) * speedGain,
    wobble: random.range(0, Math.PI * 2), wobbleSpeed: random.range(1, 2.5),
  };
}

/** The spawner: a countdown that deals the next falling thing when it runs out. */
export function createSpawner(random) {
  let timer = SPAWN.firstDelay;
  return {
    reset() {
      timer = SPAWN.firstDelay;
    },
    // Returns the newly spawned thing, or null when nothing spawns this step.
    tick(step, wave) {
      timer -= step;
      if (timer > 0) return null;
      const interval = Math.max(
        SPAWN.minInterval,
        SPAWN.interval * Math.pow(WAVE_SPAWN_GAIN, wave - 1),
      );
      timer = interval * random.range(0.7, 1.3);
      const meteorChance = wave >= SPAWN.meteorStartWave
        ? Math.min(0.38, 0.16 + (wave - 2) * 0.05)
        : 0.1;
      const roll = random.next();
      if (roll < meteorChance) return spawnFalling(random, KIND_METEOR, wave);
      if (random.pickChance(GOLDEN.chance)) return spawnFalling(random, KIND_GOLDEN, wave);
      return spawnFalling(random, KIND_SEED, wave);
    },
  };
}

/** Move every active falling thing one step down, swaying side to side. */
export function moveFalling(items, step, time) {
  for (const item of items) {
    if (!item.active) continue;
    item.y += item.speed * step;
    item.x += Math.sin(time * item.wobbleSpeed + item.wobble) * 22 * step;
    if (item.spin !== undefined) item.spin += item.spin * step * 0.2;
    if (item.y - item.radius > FIELD.height) item.active = false;
  }
}

/** A short-lived spark burst at (x, y) in `color`, for catches and hits. */
export function burst(particles, x, y, color, count) {
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 90 + Math.random() * 190;
    particles.push({
      x, y, color,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 60,
      life: 0.55 + Math.random() * 0.25,
      age: 0,
      size: 2 + Math.random() * 3,
    });
  }
}

/** Advance every spark one step; dead ones are dropped. */
export function moveParticles(particles, step) {
  for (let index = particles.length - 1; index >= 0; index -= 1) {
    const particle = particles[index];
    particle.age += step;
    if (particle.age >= particle.life) {
      particles.splice(index, 1);
      continue;
    }
    particle.x += particle.vx * step;
    particle.y += particle.vy * step;
    particle.vy += 320 * step;
  }
}

/** The skiff's net: the catch zone across its top edge. */
export function skiffNet(player) {
  return {
    x: player.x - 6,
    y: player.y - 6,
    width: player.width + 12,
    height: 18,
  };
}

/** The skiff itself, centred at the start of a game. */
export function createPlayer() {
  return {
    x: (FIELD.width - SKIFF.width) / 2,
    y: SKIFF.y,
    width: SKIFF.width,
    height: SKIFF.height,
  };
}
