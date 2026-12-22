# Cannonballs: the toon look example

18 seconds, four places in **one flying take**, no voice: a broadside through the rail (deck, day), a ball takes the mug (hold), round shot goes into the furnace (beach
battery), the captain fires the gun (deck, dusk). The camera never cuts: it flies through the hole of the first ball, through the hole of the second one and into the fire. Copy this folder to `shorts/<name>/` for a new toon short.

| File        | What is in it                                                                                              |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| `film.ts`   | the shots: length, light, camera stations, actors with key poses, effects on their second, sound, captions |
| `sets.ts`   | the places: `bay`, `pirateDeck`, `hold`, `battery`, each closed on every side                              |
| `index.tsx` | the compositions `Cannonballs` and `CannonballsNoCaptions`                                                 |

Commands (from the kit folder, after `npm install` and `npm run fetch-assets`; without a graphics card write `--gl=swangle` for `--gl=angle`):

- `npm run still:toon`: one frame to `out/toon.png`
- `npm run render:toon`: the film at 1080x1920 to `out/cannonballs.mp4`
- `npm run render:toon-clean`: 540x960 without captions, then `python checkers/world_holes.py out/toon_clean.mp4` (must say PASS) and
  `python checkers/flaw_scan.py out/toon_clean.mp4 out/flaws --meta examples/cannonballs/flaw_meta.json`

- `node audio/film_sound.mjs examples/cannonballs out/<silent>.mp4 out/cannonballs.mp4`: makes the sound and puts it under the film

`flaw_meta.json` lists the changes of place, the hits and the flights. Splinters, sparks and drops still give small events after a hit: look at the sheets.

How everything works: `references/toon_look.md`.
