# Over Niagara in a barrel: rules and facts

## Facts (Annie Edson Taylor, Horseshoe Falls, 24 October 1901)
Main source: her own booklet, "Over the Falls" (1902), read in full. The rest was checked on search summaries only.
- From the booklet: she designed the barrel herself and made a paper pattern sewn with twine; white Kentucky oak, 4 1/2 ft, ten iron hoops, 160 lb; an anvil at the bottom, and the water was forced in at its seat; cushions; the lid was screwed down, air was pumped in through a tube, then a cork; two men rowed her out and cut her loose; under water "all was still. Not a sound"; she came up behind the falling water, was whirled "like a dasher in a churn", then shot out "like an arrow" to the rocks on the Canadian shore; the lid was opened with a wrench; "The woman is alive!".
- From search summaries: the anvil of 200 lb (90 kg); her warning that nobody should try it again; the manager who ran off with the barrel; she died without money in 1921.
- Her age: the booklet says born in 1855 (46), the genealogy says 63 on that day (it was her birthday). The film says "in her forties, she claimed; but sixty-three".
- Height: 158 to 177 ft depending on the source. The film says "almost fifty metres".
- Weak source: the cat that went first. The film says "konon" (so they say).
- Our own explanation: the anvil turns the barrel upright like a roly-poly toy; the water slows it down little by little; the air inside lifts it.
- Invented: the faces and clothes, the sums on the blackboard, the toy, the carved barrel on the headstone.

## Notes from the user
1. Voice: take A.
2. The five set stills are approved: the falls, the school, under water, behind the falling water, the rocks.

## Our own rules
3. The barrel is drawn open at the front so that she can be seen inside.
4. No water inside the barrel before it leaks: a round piece of the water surface is left out where the surface crosses the barrel (`dry` in `film.ts`, `DRY` in `water.ts`). It never shows beside the barrel. The gap shrinks to nothing as the barrel leaves the water. Check: draw the film with `U.uHoles.value = 1` (or `REMOTION_HOLES=1`) and count the magenta pixels (0). Look at EVERY frame in which the barrel floats: the last hole lasted single frames. `world_holes.py` on the finished video proves nothing, because there a gap is dark ink, not magenta.
5. The cat is never hurt: it is seen falling inside the barrel and then wet and cross.
6. The camera rides with the barrel (`carry`): on the river, in the fall, under water, and at the end. In the fall the ride stops 15 m over the pool, so the camera never goes under with her; under water it is already there.
7. Joins: the chalk barrel, the cat's barrel, her barrel on the jetty, on the river and the barrel carved into the stone lie on the same place of the picture as the next one (`match`); up through the surface and out through the falling water the camera flies (`gate`).
8. The headstone has no name and no words on it.
9. No picture faster than 130 px per frame (riding along not counted), no cut, last picture = first picture, every event on its word. Check: `checks.ts` (command in its first lines). No head under the captions: looked at on pictures.
