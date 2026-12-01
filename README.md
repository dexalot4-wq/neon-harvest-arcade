# Neon Harvest

[![Make Fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/dexalot4-wq/neon-harvest-arcade/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/dexalot4-wq/neon-harvest-arcade/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

**Neon Harvest** — an original 2D arcade game built for the [Make the best arcade game](https://make.fun/c/best-arcade-game-20261201-2000) bounty on make.fun.

Pilot the Lumen Skiff along the bottom of a neon night sky. Catch the falling
star-seeds in your collector net, dodge the meteors, and chase the rare golden
comet-seeds worth 50 points. Every catch in a row builds your combo multiplier
(up to x5); dropping a seed breaks it. Each wave falls faster and spawns
tighter. Three lives — lose them all and the harvest is over.

## How to play

- **Steer:** ← → or A/D keys, or move the mouse
- **Start / restart:** Space, Enter, or click
- **Pause:** P
- **Score:** star-seed 10 × combo, golden comet-seed 50 × combo
- **Lives:** 3 — a meteor costs one life and breaks the combo

## Play it

Serve `game/` with any static server — no build step, no network requests:

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/index.html` — the page and canvas
- `game/src/config.js` — every tuning number in one place
- `game/src/random.js` — seeded generator (replayable screenshot seeds)
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized WebAudio sound, no audio files
- `game/src/entities.js` — falling seeds, meteors and spark bursts
- `game/src/world.js` — score, combo, lives, waves and collisions
- `game/src/render.js` — sky, skiff, sprites and the HUD
- `game/src/shots.js` — staged screenshot scenes (real gameplay, autopilot)
- `game/src/main.js` — boot and the fixed-step game loop
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library

## License

MIT — see [LICENSE](LICENSE).
