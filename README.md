# Senja di Danau — Sari's Last Cast

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/gevakenzie7/senja-di-danau-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/gevakenzie7/senja-di-danau-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A one-afternoon fishing game about a daughter, a bamboo rod, and a lake
that remembers.

Bu Lastri's warung opens at dusk. Her daughter Sari has three minutes of
light, her grandfather's bamboo rod, and a target: **Rp150.000 worth of
fish** before the sun touches the water. Cast shallow for wader, deep for
lele and patin, match the bait to the species, and mind the tension needle
when something big decides to run. Somewhere in the lake swims the golden
Koi Emas Senja — sell it and the target is met in one fish, or release it
and the lake gives back twenty seconds of light.

## How to play

Open `game/index.html` in any browser. No build, no dependencies, works
offline.

- **Hold SPACE / press-and-hold** to charge the cast, release to throw.
  A fuller charge lands deeper — depth decides which species can bite.
- **Tap** the moment the bobber dips and rings to set the hook. Too early
  scares the fish; too late and the bait is gone.
- **Hold to reel, let go when the fish runs.** Keep the tension needle in
  the green: red snaps the line, slack lets the fish shake free.
- **1 / 2 / 3** switch bait: cacing tanah, pelet apung, daun talas. Each
  species has a favourite.
- Weather moves through the afternoon — rain brings fish up and bites
  come faster; the sun clock is always sinking.

## What's inside

- 7 species with depth bands, favourite baits, fight temperaments, warung
  prices and menu notes (plus one lost shoe, size 42).
- A living lake: fish shadows drift and gather near your bobber, lily
  pads, reeds, sun-glitter, rain, and a warung silhouette lighting up on
  the far shore as dusk falls.
- Original WebAudio sounds — cast, plop, bite ring, reel clicks, and a
  small arpeggio when a fish lands in the basket. No audio files.
- Seeded RNG (`?seed=N`) and deterministic screenshot scenes
  (`?shot=title|bite|fight|caught|koi`) for reproducible judging.
- `window.__selftest(rounds)` simulates full casts in-page for headless
  verification.

## Layout

- `game/` — the playable static game (`index.html`, `style.css`, `src/`)
- `main.ts` — hand-in program: copies the game + screenshots and writes
  the dossier with the kit's library (`vendor/makefun-game.ts`)
- `screenshots/` — real captures from the seeded scenes

Built for the make.fun "Make the best fishing game" bounty.
