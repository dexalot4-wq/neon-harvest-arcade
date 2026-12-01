// The screenshot scenes behind ?shot=start|play|rush|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a simple
// autopilot (head for the lowest seed, keep clear of meteors), so the frame is what
// a short game really looks like and the same seed always gives the same frame.
import { FIELD, STEP } from './config.js';
import { KIND_METEOR } from './entities.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 24;
const RUSH_SECONDS = 75;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;
const DIRECTIONS = [0, -1, 1];
const MARGIN = 14;
/**
 * How far ahead, in seconds, the autopilot checks each way it could move: the play
 * and rush pilots look well ahead and keep all their lives; the end pilot looks
 * only a moment ahead, so it is caught out once the falls speed up, as a hurried
 * player is.
 */
const HORIZON_PLAY = 0.8;
const HORIZON_END = 0.25;

/** Seconds until moving in `direction` (-1, 0, 1) runs the skiff into a meteor. */
function timeToHit(state, direction, horizon) {
  const player = state.player;
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    const x = Math.min(
      FIELD.width - player.width,
      Math.max(0, player.x + direction * 560 * t),
    );
    for (const item of state.items) {
      if (!item.active || item.kind !== KIND_METEOR) continue;
      const y = item.y + item.speed * t;
      if (y + item.radius > player.y - 6 && y - item.radius < player.y + player.height
        && item.x < x + player.width + MARGIN && item.x + item.radius > x - MARGIN) return t;
    }
  }
  return Infinity;
}

/** Of the safe ways to move, the one toward the lowest seed; else the safest way. */
function autopilot(state, horizon) {
  const player = state.player;
  let seed = null;
  for (const item of state.items) {
    if (item.active && item.kind !== KIND_METEOR && (seed === null || item.y > seed.y)) seed = item;
  }
  const target = seed === null ? FIELD.width / 2 : seed.x;
  const centre = player.x + player.width / 2;
  const wanted = target > centre + 10 ? 1 : target < centre - 10 ? -1 : 0;
  let best = wanted;
  let bestTime = timeToHit(state, wanted, horizon);
  for (const direction of DIRECTIONS) {
    if (bestTime === Infinity) break;
    const time = timeToHit(state, direction, horizon);
    if (time > bestTime) {
      bestTime = time;
      best = direction;
    }
  }
  return best;
}

/**
 * Set `world` to the named scene (start, play, rush or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'rush' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, 0, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'rush' ? RUSH_SECONDS : PLAY_SECONDS;
  const horizon = name === 'end' ? HORIZON_END : HORIZON_PLAY;
  for (let index = 0; index < limit / STEP; index += 1) {
    if (world.step(STEP, autopilot(world.state, horizon), false) & EVENT_OVER) break;
  }
  const over = world.state.lives === 0;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
