# Moonpetal Vault

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/helloESA/moonpetal-vault/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/helloESA/moonpetal-vault/reward.svg)

A roguelike deckbuilder in a moonlit glasshouse, built for the
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)
bounty on make.fun.

Climb 16 floors of branching rooms as the Gardener. Draft a card after
every fight, read enemy intents before they strike, spend Gold at the
Mole Merchant, rest, upgrade, and face the Vault Keeper at the top.
Death ends the run.

## What's inside

- **48 cards** across starter/common/uncommon/rare, every one upgradeable
- **16 relics** with passive effects and **6 potions** on your belt
- A **16-floor branching map**: fights, elites, shops, rest sites,
  events, treasure, and a boss
- **10 pest types, 3 elites, 1 boss** — all telegraphing their intents
- Statuses: Poison, Vulnerable, Weak, Strength, Plated Armor, Block
- Draft rewards after every fight, a priced shop, card removal,
  rest-site healing or upgrades, and 6 glasshouse events
- Hand-drawn-in-code art, particles, damage numbers, screen shake,
  and synthesized WebAudio sounds (M to mute)

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
node serve.ts        # then open http://localhost:8080
```

Mouse: click a card to play it, click a foe to target it.
Keys: `1`-`9` play cards, `E` ends the turn, `M` toggles sound.

## Layout

- `game/` — the playable game, plain static files, no network requests
- `game/src/` — source split by job: card/foe/relic data, combat engine,
  rooms, map generation, art, rendering, audio, input
- `screenshots/` — real renders of the game (cover first)
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`

MIT licensed. All names, art, and sounds are original.
