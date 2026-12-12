# Deck of the Deep

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/khaw22/deck-of-the-deep/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/khaw22/deck-of-the-deep/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme)

**Your deck is your dive kit. Mind your air.**

Deck of the Deep is an original roguelike deckbuilder about a diver descending
into a flooded abyss. It was built for the make.fun bounty
["Make the best roguelike deckbuilder game"](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme).

## The hook: oxygen

Every card also spends or restores **Oxygen**, and breathing itself drains air
faster the deeper you go. Attack cards are cheap in Stamina but expensive in
air; siphons and deep breaths buy time. Run dry and you suffocate. At any
point on the map you may **surface** — banking your salvage and ending the run
early — or push down to Depth 5 and face the Hollow Whale.

## How a run works

- **Chart a descent** through 5 depths of branching rooms: fights, elites,
  salvage caches, air pockets, and the boss.
- **Fight turn-based battles** against sea creatures that telegraph their
  intent (Attack, Guard, Surge, Drain, Hex) before it lands.
- **Draft 1 of 3 cards** after every fight from a pool of 26 original cards:
  attacks, skills and powers that combine into plans (Barnacled targets take
  half-again damage; Current blunts enemy hits; Pressure stacks your damage).
- **Collect salvage gear** — passive relics like the Brass Regulator (less
  oxygen drain) or the Pearl Compass (draft from 4).
- **Permadeath, seeded runs:** every dive is reproducible from its seed
  (`?seed=abyss-4213`), and the run-end screen scores depth, salvage and hull.

## Controls

- Mouse: click a card, then click its target. Click glowing map rooms.
- Keyboard: `1`–`5` play a card, `1`–`3` pick a target, `E` ends the turn,
  arrows + `Enter` on the map, `Esc` cancels a selection.

## Run it

Open `game/index.html` in a desktop browser (no network, no build step), or
serve the repo statically. To produce the entry dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the kit's `buildDossier` from `vendor/makefun-game.ts`.

## Source layout

| File | Job |
| --- | --- |
| `game/src/config.js` | every balance constant |
| `game/src/random.js` | seeded RNG (mulberry-style) |
| `game/src/cards.js` | the 26-card dive kit and draft pools |
| `game/src/enemies.js` | 9 creatures + the Hollow Whale, with intent patterns |
| `game/src/relics.js` | salvage-gear passives |
| `game/src/combat.js` | the pure turn-based combat engine |
| `game/src/map.js` | branching room-chart generation |
| `game/src/run.js` | one dive: screens, drafts, rests, scoring |
| `game/src/render.js` | DOM rendering of every screen |
| `game/src/audio.js` | WebAudio synth sounds (no audio files) |
| `game/src/input.js` | mouse + keyboard wiring |
| `game/src/shots.js` | deterministic screenshot scenes |
| `game/src/main.js` | boot and event handling |

The combat engine is pure logic with no DOM, so the same code that runs in the
browser also runs headless balance simulations of full seeded dives.

## License

MIT — see `LICENSE`.
