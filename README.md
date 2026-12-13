# Sunset Reel — Golden Hour Fishing

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/yovmiar19/sunset-reel-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/yovmiar19/sunset-reel-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

One golden day at Ember Lake: pick a spot (dock shallows, reed beds, or the
deep channel), charge a cast into the green zone, read the bobber's nibbles,
strike on the **!**, then fight the fish on a tension line — hold to reel,
ease off when it runs.

- 14 original species with spot + time-of-day tables (dawn → noon → dusk → night)
- Catch log with counts, best weights and coins earned; day goal + quests + streaks
- Tackle shop: rods (cast control, reel speed), bait (rarity), line (tension forgiveness)
- Low-poly Three.js lake: dock, boats, reeds, lily pads, jumping fish, birds, lanterns
- All sound synthesised with WebAudio; no network, static files only

## Play

Serve `game/` with any static server and open `index.html`.
Hold **Space** to charge, release to cast, **Space** to hook, hold to reel.
**A/D** or **1–3** choose spot, **L** log, **B** shop, **H** help, **M** mute, **P** pause.

## Entry

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output`
(or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `vendor/makefun-game.ts`.
