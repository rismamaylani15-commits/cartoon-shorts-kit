# Cell and field: two more toon worlds

10 seconds, two places in **one flying take**, no voice. A prisoner digs through the floor of the cell with three blows, then night falls, the hole glows and the camera flies down through it. A farmer's big mirror
catches the sun on a hilltop, then the day turns to sunset. Both shots change their light while the camera runs (`mixLook`).

| File        | What is in it                                                                                                                    |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `film.ts`   | the two shots: light, camera stations, actors with key poses, the shovel that both hands follow, dirt, dust and glints, captions |
| `sets.ts`   | the places: `cell` (closed room with bars and a corridor behind them), `field` (hilltop with farmland all round)                 |
| `index.tsx` | the compositions `CellAndField` and `CellAndFieldNoCaptions`                                                                     |

Render (without a graphics card write `--gl=swangle`):
`npx remotion render examples/cell_and_field/index.tsx CellAndField out/cell_and_field.mp4 --gl=angle --concurrency=2 --timeout=120000`

The pieces (block walls, bunk, bars, slit window, floor hole, shovel, farmland, grass, flowers, telegraph line, mirror, tripod, basket) are in `kit/toon/places.ts`.
How everything works: `references/toon_look.md`.
