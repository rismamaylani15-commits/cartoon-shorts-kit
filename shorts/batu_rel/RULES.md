# Batu rel: rules of this short
1. One flying take: one shot, no cut (`film.ts`, `SHOTS` has one entry).
2. 9:16, 1080x1920, 30 fps, the user's own voice untouched.
3. The storyboard of the user, in this order: stones and train, snap, mud, round stones, cut face, sun, thermometer and 36 cm, snake, held track, machine, salute, bolt.
4. Every time comes from the words of the voice (`words_id.json`; `T` and `CLOCK` in `layout.ts`).
5. The world is closed: `python checkers/world_holes.py <video>` must say PASS.
6. The gravel is small (stones of 9 to 16 cm, a person is 1.35 m) and looks like real rock: `granite` and `ballast` from Material Maker.
7. Train, earth, roof, sleepers, platform and rails wear Material Maker paints (`tools/materials/graphs.py`). The grass is the threejs-worldgen grass of `kit/toon/grass.ts` (`turf` ground, tufts, small flowers in groups), thick on both sides of the line, never on the track or the sinking slab.
8. Nobody pops in or out: `checks.ts` must say PASS. The tuft of grass sprouts out of the earth.
9. Every face has a soft gradient shade on the right side and under the chin (`paintHead` in `kit/drawn/build.ts`, `shadeMap` for the sun and the grass).
10. The camera is the take of the pirate reference: one clear move for each phrase that lands on the word, then a rest of about a second (`checks.ts`: 20 to 30 moves per minute, a move at least 0.6 s and a rest at least 0.7 s in the median, mean 11 to 26 px per frame, top 130). It is one take and never inside a train.
11. On every blink the head bounces a little, up and wide, and settles (`kit/drawn/perform.ts`, `npm run test:perform`).
