// Everything the eye sees: the neon night sky, the skiff, the falling things, the
// sparks, and the HUD — score across the top, lives in the top-left corner, the
// wave in the top-right — plus the title, pause and game-over screens. One canvas,
// one draw call per frame, no images: every sprite is drawn from shapes.
import { COLORS, FIELD, LIVES } from './config.js';
import { KIND_GOLDEN, KIND_METEOR } from './entities.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function drawSky(ctx, state) {
  const sky = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  sky.addColorStop(0, COLORS.skyTop);
  sky.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const star of state.stars) {
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(state.time * 1.7 + star.phase));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#cfe4ff';
    ctx.fillRect(star.x, star.y, star.size, star.size);
  }
  ctx.globalAlpha = 1;
  // A pale moon low on the left, and the harvest ground along the bottom.
  ctx.fillStyle = '#e8ecff';
  ctx.globalAlpha = 0.16;
  ctx.beginPath();
  ctx.arc(150, 120, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(0, FIELD.height - 26, FIELD.width, 26);
  ctx.fillStyle = '#59e3ff';
  ctx.globalAlpha = 0.25;
  ctx.fillRect(0, FIELD.height - 28, FIELD.width, 2);
  ctx.globalAlpha = 1;
}

function drawSeed(ctx, item) {
  const golden = item.kind === KIND_GOLDEN;
  const glow = golden ? COLORS.golden : COLORS.seed;
  const core = golden ? COLORS.goldenCore : COLORS.seedCore;
  const halo = ctx.createRadialGradient(item.x, item.y, 1, item.x, item.y, item.radius * 2.6);
  halo.addColorStop(0, glow);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(item.x, item.y, item.radius * 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(item.x, item.y, item.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(item.x - item.radius * 0.25, item.y - item.radius * 0.25, item.radius * 0.45, 0, Math.PI * 2);
  ctx.fill();
  // Four sparkle points around the orb.
  ctx.strokeStyle = core;
  ctx.lineWidth = 2;
  for (let index = 0; index < 4; index += 1) {
    const angle = (index * Math.PI) / 2 + 0.6;
    const inner = item.radius + 3;
    const outer = item.radius + 9;
    ctx.beginPath();
    ctx.moveTo(item.x + Math.cos(angle) * inner, item.y + Math.sin(angle) * inner);
    ctx.lineTo(item.x + Math.cos(angle) * outer, item.y + Math.sin(angle) * outer);
    ctx.stroke();
  }
}

function drawMeteor(ctx, item) {
  const halo = ctx.createRadialGradient(item.x, item.y, 1, item.x, item.y, item.radius * 2.2);
  halo.addColorStop(0, 'rgba(255,90,110,0.55)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(item.x, item.y, item.radius * 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.rotate(item.spin ?? 0);
  ctx.fillStyle = COLORS.meteorRock;
  ctx.beginPath();
  for (let index = 0; index < 8; index += 1) {
    const angle = (index / 8) * Math.PI * 2;
    const radius = item.radius * (0.82 + (index % 3) * 0.09);
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = COLORS.meteor;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = COLORS.meteor;
  ctx.beginPath();
  ctx.arc(-item.radius * 0.3, -item.radius * 0.25, 3.5, 0, Math.PI * 2);
  ctx.arc(item.radius * 0.35, item.radius * 0.3, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSkiff(ctx, state) {
  const player = state.player;
  const blink = state.shield > 0 && Math.floor(state.time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const cx = player.x + player.width / 2;
  const top = player.y;
  // The collector net: an open arc above the hull.
  ctx.strokeStyle = COLORS.skiff;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(player.x - 4, top + 2);
  ctx.quadraticCurveTo(cx, top - 22, player.x + player.width + 4, top + 2);
  ctx.stroke();
  ctx.strokeStyle = COLORS.skiffTrim;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(player.x + 10, top + 2);
  ctx.lineTo(player.x + 16, top - 12);
  ctx.moveTo(cx, top - 16);
  ctx.lineTo(cx, top + 2);
  ctx.moveTo(player.x + player.width - 10, top + 2);
  ctx.lineTo(player.x + player.width - 16, top - 12);
  ctx.stroke();
  // The hull: a sleek wedge with a glowing keel and a lit cabin.
  ctx.fillStyle = COLORS.skiff;
  ctx.beginPath();
  ctx.moveTo(player.x, top + player.height);
  ctx.lineTo(player.x + 14, top + 4);
  ctx.lineTo(player.x + player.width - 14, top + 4);
  ctx.lineTo(player.x + player.width, top + player.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0b2b44';
  roundedRect(ctx, cx - 26, top + 8, 52, 12, 6);
  ctx.fill();
  ctx.fillStyle = COLORS.skiffTrim;
  roundedRect(ctx, cx - 18, top + 10, 36, 8, 4);
  ctx.fill();
  // Engine glow underneath.
  const flame = 8 + Math.sin(state.time * 22) * 3;
  ctx.fillStyle = '#ff9d3c';
  ctx.beginPath();
  ctx.moveTo(cx - 14, top + player.height);
  ctx.lineTo(cx, top + player.height + flame + 8);
  ctx.lineTo(cx + 14, top + player.height);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawParticles(ctx, state) {
  for (const particle of state.particles) {
    const left = 1 - particle.age / particle.life;
    ctx.globalAlpha = Math.max(left, 0);
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x - particle.size / 2, particle.y - particle.size / 2, particle.size, particle.size);
  }
  ctx.globalAlpha = 1;
}

function drawHearts(ctx, x, y, lives) {
  for (let index = 0; index < LIVES; index += 1) {
    const hx = x + index * 34;
    const lit = index < lives;
    ctx.fillStyle = lit ? COLORS.danger : 'rgba(255,90,110,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, y + 8);
    ctx.bezierCurveTo(hx - 11, y - 3, hx - 22, y + 6, hx, y + 20);
    ctx.bezierCurveTo(hx + 22, y + 6, hx + 11, y - 3, hx, y + 8);
    ctx.fill();
  }
}

/** The HUD: score across the top, lives top-left, wave top-right, combo under the score. */
function drawHud(ctx, state, screen) {
  ctx.textBaseline = 'alphabetic';
  // Lives, top-left corner.
  ctx.fillStyle = COLORS.dim;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', 28, 34);
  drawHearts(ctx, 40, 44, state.lives);
  // Score, top centre, big.
  ctx.textAlign = 'center';
  ctx.fillStyle = COLORS.dim;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('SCORE', FIELD.width / 2, 34);
  ctx.fillStyle = COLORS.text;
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillText(String(state.score), FIELD.width / 2, 76);
  // Wave, top-right corner.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.dim;
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('WAVE', FIELD.width - 28, 34);
  ctx.fillStyle = COLORS.text;
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillText(String(state.wave), FIELD.width - 28, 76);
  // Combo, under the score, only while it pays.
  if (state.multiplier > 1 && screen === SCREEN_PLAY) {
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.golden;
    ctx.font = '800 22px system-ui, sans-serif';
    ctx.fillText(`COMBO x${state.multiplier}  ·  STREAK ${state.streak}`, FIELD.width / 2, 108);
  }
  // Best score, small, bottom-left above the ground.
  ctx.textAlign = 'left';
  ctx.fillStyle = COLORS.dim;
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText(`BEST ${Math.max(state.best, state.score)}`, 28, FIELD.height - 40);
  // Wave / drop notices, centre screen, fading.
  if (state.message !== '' && state.messageAge < 2.2 && screen === SCREEN_PLAY) {
    ctx.globalAlpha = Math.max(0, 1 - state.messageAge / 2.2);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.golden;
    ctx.font = '800 30px system-ui, sans-serif';
    ctx.fillText(state.message, FIELD.width / 2, 190);
    ctx.globalAlpha = 1;
  }
}

function overlay(ctx, lines) {
  ctx.fillStyle = 'rgba(5,2,20,0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  let y = 250;
  for (const line of lines) {
    ctx.fillStyle = line.color;
    ctx.font = line.font;
    ctx.fillText(line.text, FIELD.width / 2, y);
    y += line.gap;
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = FIELD.width;
    canvas.height = FIELD.height;
  }
  resize();

  return {
    draw(state, screen, best) {
      state.best = best;
      ctx.clearRect(0, 0, FIELD.width, FIELD.height);
      drawSky(ctx, state);
      for (const item of state.items) {
        if (!item.active) continue;
        if (item.kind === KIND_METEOR) drawMeteor(ctx, item);
        else drawSeed(ctx, item);
      }
      drawParticles(ctx, state);
      if (screen !== SCREEN_TITLE) drawSkiff(ctx, state);
      if (state.flash > 0) {
        ctx.fillStyle = `rgba(255,60,80,${Math.min(state.flash * 1.4, 0.35)})`;
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      }
      drawHud(ctx, state, screen);

      if (screen === SCREEN_TITLE) {
        overlay(ctx, [
          { text: 'NEON HARVEST', color: COLORS.text, font: '800 72px system-ui, sans-serif', gap: 92 },
          { text: 'Catch the falling star-seeds. Dodge the meteors.', color: COLORS.seed, font: '600 26px system-ui, sans-serif', gap: 44 },
          { text: 'Golden comet-seeds are worth 50 — and they fall fast.', color: COLORS.golden, font: '600 22px system-ui, sans-serif', gap: 44 },
          { text: 'Steer with ← → or the mouse · Space or click to start · P pauses', color: COLORS.dim, font: '500 20px system-ui, sans-serif', gap: 40 },
          { text: best > 0 ? `BEST ${best} — press Space to harvest again` : 'Press Space or click to start', color: COLORS.text, font: '700 24px system-ui, sans-serif', gap: 0 },
        ]);
      } else if (screen === SCREEN_PAUSED) {
        overlay(ctx, [
          { text: 'PAUSED', color: COLORS.text, font: '800 64px system-ui, sans-serif', gap: 80 },
          { text: 'Press P or Space to keep harvesting', color: COLORS.dim, font: '600 24px system-ui, sans-serif', gap: 0 },
        ]);
      } else if (screen === SCREEN_OVER) {
        overlay(ctx, [
          { text: 'GAME OVER', color: COLORS.danger, font: '800 72px system-ui, sans-serif', gap: 92 },
          { text: `FINAL SCORE  ${state.score}`, color: COLORS.text, font: '800 46px system-ui, sans-serif', gap: 64 },
          { text: `Wave reached ${state.wave}  ·  ${state.catches} seeds caught  ·  Best ${Math.max(best, state.score)}`, color: COLORS.dim, font: '600 24px system-ui, sans-serif', gap: 56 },
          { text: 'Press Space or click to play again', color: COLORS.text, font: '700 24px system-ui, sans-serif', gap: 0 },
        ]);
      }
    },
  };
}
