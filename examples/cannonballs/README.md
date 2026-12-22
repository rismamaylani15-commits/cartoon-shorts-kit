# Cannonballs: the toon look example

15.3 seconds, four shots, no voice: a broadside through the rail (deck, day), a ball takes the mug (hold), round shot goes into the furnace and the
camera follows it in (beach battery), the captain fires the gun (deck, dusk). Copy this folder to `shorts/<name>/` for a new toon short.

| File | What is in it |
|---|---|
| `film.ts` | the shots: length, light, camera stations, actors with key poses, effects on their second, captions |
| `sets.ts` | the places: `bay`, `pirateDeck`, `hold`, `battery`, each closed on every side |
| `index.tsx` | the compositions `Cannonballs` and `CannonballsNoCaptions` |

Commands (from the kit folder, after `npm install` and `npm run fetch-assets`; without a graphics card write `--gl=swangle` for `--gl=angle`):
- `npm run still:toon`: one frame to `out/toon.png`
- `npm run render:toon`: the film at 1080x1920 to `out/cannonballs.mp4`
- `npm run render:toon-clean`: 540x960 without captions, then `python checkers/world_holes.py out/toon_clean.mp4` (must say PASS) and
  `python checkers/flaw_scan.py out/toon_clean.mp4 out/flaws --meta examples/cannonballs/flaw_meta.json`

`flaw_meta.json` lists the cuts, the hits and the fast flight into the furnace. Splinters, sparks and drops still give small events after a hit: look at the sheets.

How everything works: `references/toon_look.md`.
