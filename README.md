# The Alchemist's Last Brew

[![competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yudhisutawan/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yudhisutawan/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point and click game that plays offline in a desktop
browser from its own files. Pip, a nervous apprentice alchemist, must brew
the Starlight Draught before dawn — or Master will turn him into a toad.

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and open
http://localhost:8080). Click the glowing hotspots, talk to Pip for hints,
collect items into the inventory strip, and use them on the right hotspot.

The puzzle, solved from the story, not by combining everything with
everything:

1. Read the **Ancient Grimoire** — its riddle ("Starlight sleeps in iron,
   iron opens to brass") hides a **Brass Key** between the pages.
2. Use the key on the **Locked Iron Cabinet** to find the **Starlight Vial**.
3. Pour the vial into the **Bubbling Cauldron** to brew the draught.

Pip remembers what you did: his hints and the dialogue change at every step,
and wrong combinations get their own answers. The game ends with a
"The End" card and a click count; click anywhere to play again.

## What's inside

- `game/index.html` — the page: one canvas, no network requests.
- `game/src/main.js` — boot and the `?shot=` fast-forward used for screenshots.
- `game/src/engine.js` — frame loop, mouse input, hover/cursor, ending card.
- `game/src/scene.js` — the alchemy lab: painted scene, hotspots, puzzle.
- `game/src/paint.js` — the paint kit: rooms, windows, light, one little person.
- `game/src/dialogue.js` — the speech panel with a typewriter reveal.
- `game/src/inventory.js` — the inventory strip with two slots.
- `game/src/audio.js` — tiny procedural blips from the Web Audio API.
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library.
- `screenshots/` — four real renders of the game's own code, taken in a
  headless browser: the cover (both items in hand), the riddle, the open
  cabinet, and the ending.

Everything is drawn in code on a canvas — no image, sound, or font files,
no libraries, no network. Node 22 standard library only for `main.ts`.

## Tournament

Eight complete games were built on this engine and played against each other
on the judge's criteria (see `TOURNAMENT.md`): the Alchemist won, ahead of
Chronos Station Four and the Cartographer's Map Room.
