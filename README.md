# The Clockmaker's Vault

[![make.fun bounty](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![make.fun rank](https://make.fun/badge/best-escape-room-game-20261221-1600/Blueforzl/the-clockmakers-vault/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![make.fun reward](https://make.fun/badge/best-escape-room-game-20261221-1600/Blueforzl/the-clockmakers-vault/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

An escape room in a single frame. You wake locked in the old clockmaker's
vault: a bookshelf, a painting, a long-case clock, a moonlit window, a desk
with a keypad drawer, a three-wheel safe — and a door held by **three locks**
(a brass padlock, a gear lock, an iron lock). Every answer is already in
plain sight; the room's parts answer each other.

## How to play

- **Mouse:** click anything that catches your eye — the rug, the shelf, the
  painting, the clock, the safe, the desk, the door. Close-ups open for the
  dial, the keypad, the clock face and the locks.
- **Inventory:** found items collect along the bottom. Click one to hold it
  (or press `1`–`6`), then use it where it belongs. The note re-reads itself
  when clicked.
- **Keyboard:** `H` asks for the next hint (only when you're stuck — hints
  count against your grade), `M` toggles sound, `Esc` closes a close-up,
  digits and `Enter` work the desk keypad.
- Escape through all three locks for your time, click count, hints and grade.

The clue chain, in spirit: something hidden in plain sight names three
colours; the shelf keeps the safe's secret; the painting remembers a time;
the clock keeps a gear; and the safe's year, read backwards, opens the desk.
No brute force required — each step is deducible from the room itself.

## Run it

Static files, no build step, no network:

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

or open `game/index.html` through any static HTTP server. All art is drawn
in code (canvas + CSS + inline SVG) and every sound is synthesised with
WebAudio — there are no external assets at all.

To hand the entry in, `main.ts` copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` with the kit's `buildDossier`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

```
main.ts                  hand-in program (Node standard library only)
serve.ts                 tiny static server for local play
vendor/makefun-game.ts   the kit's dossier library, unchanged
shots.json               screenshot poses (?shot=cover|dial|keypad|escaped)
screenshots/             four real renders of the game, cover first
game/
  index.html             HUD, room canvas, inventory bar, title/win screens
  style.css              deep-green-and-brass theme, big readable type
  src/config.js          palette, hotspots, items, the shelf's book rows
  src/state.js           game state and its small mutations (no DOM)
  src/puzzles.js         the deduction chain as pure functions + hints
  src/room.js            the whole room drawn in one canvas frame
  src/inspect.js         close-up panels: dial, keypad, clock, locks, note
  src/inventory.js       inventory slots with inline-SVG item icons
  src/input.js           mouse hotspots and keyboard shortcuts
  src/audio.js           WebAudio-synthesised clicks, clunks and chimes
  src/main.js            phases, HUD, messages, hints, screenshot poses
```

MIT licensed — see `LICENSE`.
