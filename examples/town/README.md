# Town: the default living world

12 seconds, two places in **one flying take**, no voice. A farmer waves among his animals while a tractor drives off; the camera flies through the front door of the house and lands in the main street of a town,
where he meets a bus, cars, a dog and a cat.

| File        | What is in it                                                                                                          |
| ----------- | ---------------------------------------------------------------------------------------------------------------------- |
| `film.ts`   | `place` (a town as a set), `traffic` (a vehicle on the main street), `beast` (an animal that walks or stands), two shots |
| `index.tsx` | the compositions `Town` and `TownNoCaptions`                                                                           |

Houses, roads and vehicles come from threejs-worldgen (`npm run city`, `npm run vehicles`), animals with real fur from procedural-animals (`npm run animals:real`).

Render (without a graphics card write `--gl=swangle`):
`npx remotion render examples/town/index.tsx Town out/town.mp4 --gl=angle --concurrency=2 --timeout=120000`

How everything works: `references/toon_look.md`.
