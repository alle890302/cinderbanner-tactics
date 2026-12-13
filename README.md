[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/alle890302/cinderbanner-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/alle890302/cinderbanner-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

# CINDERBANNER

Turn-based tactics on a burning grid: five banner units against six foes across
a 3-map campaign (Ashen Ford, Ember Hollow, The Cinder Throne). Plain canvas 2D,
no libraries, no assets, no network — static files under `game/`.

**The one rule:** end a turn on ember: burn 2, next hit +3 — risk for power.

## How to play

- Click a banner unit (or press 1–5). Blue tiles are where it can move
  (forest costs 2), red tiles are its attack range from where it stands.
- Click a blue tile to move, then hover a foe in red range to read the damage
  preview — hit %, damage, counter damage, terrain notes, kill marker —
  and click to strike. The Warden can instead click an adjacent ally to
  give it +6 shield. Space waits; E ends the turn and the enemy phase runs.
- Classes: Lancer (counter +2), Archer (range 2–3, 4 from a hill, no counter
  at range 1), Warden (shield ally), Pyre Mage (range 2, cross splash 3),
  Scout (move 6, +15% hit from forest). Foes: Brute, Hexer (range 2), Runner
  (move 5, hunts your weakest).
- Terrain: forest +2 DEF and −10% to be hit, hill +2 damage and +1 Archer
  range, water impassable, ember burns and charges.
- Win a map to march to the next; the ledger reports turns, losses, damage
  dealt/taken and MVP, with instant restart.

## Controls

Mouse: click select / move / attack, hover for damage preview.
Keyboard: 1–5 select unit, arrows move cursor, Enter confirm, Esc cancel,
E end turn, Space wait, R restart, C codex.

## Run locally

```sh
node serve.ts          # serves game/ on http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the hand-in dossier
```

Screenshot scenes for the entry images: `?shot=cover|enemy|codex|victory&seed=1`.
