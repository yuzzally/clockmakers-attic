# the-clockmakers-attic

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yuzzally/the-clockmakers-attic/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yuzzally/the-clockmakers-attic/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

THE CLOCKMAKER'S ATTIC — an original point-and-click adventure for make.fun's `best-point-and-click-game-20261206-2000` bounty ($100). You are Wren, apprentice to Old Tobin. The town clock stopped at midnight, and it must tick again before dawn. One lamplit attic-workshop, one brass owl who knows the hour, and three puzzles that come from the story, not from combining everything with everything: find the winding key where Tobin hid it, oil the dry gears, and set the hands to the hour the owl hoots. The owl remembers whether you promised — and whether you kept it.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static server). No network, no build step, no files beyond `game/`.

- **Click a hotspot** — Wren walks there, then acts: examine the workbench, talk to the owl, look out the window, work the great clock.
- **Hover a hotspot** — the label tells you what a click will do, and the cursor answers back (talk, look, use).
- **Click an object in the satchel, then a hotspot** — use the oil can on the gears, the brass key on the clock.
- **Talk to the owl** — it only tells you the hour once you promise to wind its spring, or wind it. It remembers.
- **Click the clock face** — once wound, each click moves the hands one hour forward. Set them to three, and the town wakes.
- **M** mute · **R** restart · **Enter / click** start · **Esc** put an object down.

## The puzzles

1. **The key** — Tobin hid the brass winding key in his workbench drawer. Examine the bench to find it.
2. **The oil** — the gears are bone dry; winding them dry would grind them to dust. Oil them first.
3. **The hour** — the owl hoots three. Only it knows, and it only tells a wren who promises (or winds) first.

## Run it

```sh
node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the kit's `vendor/makefun-game.ts` (unchanged). Set `MAKEFUN_OUTPUT_DIR` to choose where it writes.

## Files

- `game/index.html` + `game/src/` — the game, plain ES modules, no library, all art drawn in canvas code, all sound synthesised in WebAudio: `config` (numbers + hotspots), `random` (seeded RNG), `audio` (synth sounds), `dialogue` (lines + the owl's memory), `inventory` (the satchel), `world` (state + puzzles), `render` (the painted attic), `input` (mouse + keyboard + cursor), `shots` (deterministic screenshot staging), `main` (loop)
- `screenshots/` — 4 real renders of the game (cover, the owl's talk, the winding, the win)
- `main.ts` — the hand-in program
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `LICENSE` — MIT

---

<sub>Entered on [make.fun](https://make.fun/?ref=fsk7668w&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
