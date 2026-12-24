# The king's fountains: rules and facts

## Facts (Versailles, the reign of Louis XIV)
Checked on search summaries only (chateauversailles.fr, Wikipedia and others); no source was read in full.
- The fountains could not all play at once for long. When the king walked, the keepers opened a fountain as he came near and shut it behind him, passing the signal with whistles. The palace's own site tells it of the Francine family's fountain keepers; another source credits Colbert, 1672.
- About 1,600 jets at the end of the reign, using 6,300 m³ an hour when all of them play.
- The water ran from reservoirs that lie higher than the garden (the film shows one like Montbauron) through pipes under the ground, by its own weight.
- The tallest jet reaches 27 m: nine storeys of 3 m.
- The Machine de Marly on the Seine: 14 wheels of about 12 m, more than 220 pumps, about 3,200 m³ a day, 150 to 165 m up the hill. The neighbours complained of the noise.
- "All the water of a day gone in half an hour" is our own sum: 3,200 m³ a day against 6,300 m³ an hour.
- The canal from the river Eure: more than 80 km planned, dug by soldiers, stopped in 1688 when war came. The first row of arches of its aqueduct at Maintenon still stands.
- Many valves are opened by hand to this day, with a long key.
- Invented: the keepers waiting behind the hedge, the words of the guest, the faces and clothes, the king standing in the canal, the frogs' shapes. The garden and the machine are simplified.

## Notes from the user
1. Voice: take A.
2. The six set stills are approved: the garden with the palace, the hatch behind the hedge, the reservoir on the hill, the pipes under the ground, the machine on the river, the canal.

## Our own rules
3. The king has no name in the film and is drawn like nobody's portrait; the keepers and guests are nobody in particular.
4. A jet is water that has left its nozzle at some moment (`water.ts`): opened, it climbs; shut, it falls back from the foot upwards. Never switch one on or off in the picture. High jets rise and fall faster than in the world, so that one sees it happen inside a word.
5. Water that left with little force falls back beside the nozzle: its rings close before they reach the mouth, or the column wraps the nozzle. Looked at on enlarged pictures at 36.5 s.
6. A cast shadow on clipped leaves is green (`green` in `sets.ts`); the brown one of the look turned the hedge olive in a square patch.
7. Joins: the camera is drawn into the whirl of the reservoir, down the pipe, out of its shaft into the vault, up through the nozzle with the water, through the king's spyglass to the river, through a drop of water back to the garden, through the red line on the map into the canal, through the mouth of the whistle to today. Each opening shows the next place, alive, before the camera is through.
8. The last picture is the first: the station of the first frame stands 0.6 s before the end, because a swoop only settles 17 frames after its station. Check: `checks.ts`.
9. Far views are measured by their real distance (`look` of a station, `far` in `film.ts`): the palace a hundred metres away does not race past when the camera turns a little.
10. No picture faster than 130 px per frame, no cut, every event on its word, no head under the captions for more than a quarter of a second. Check: `checks.ts` (command in its first lines).
11. Nobody and nothing pops in or out: every part of a place (`part(g, from, to, ...)` in `film.ts`) begins before it can be seen and ends after it has left the picture. The people of the first picture are the same in the last.
12. Loud things (the machine, the war, the wheels) stay under the voice: measured, the voice lies at least 5 dB over the effects in nine half seconds out of ten. Every effect sits on a moment of `T`: `sound.ts`.
