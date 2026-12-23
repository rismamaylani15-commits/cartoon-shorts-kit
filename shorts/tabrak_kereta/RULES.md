# The train crash as a show: rules and facts

## Facts (the Crash at Crush, near Waco, Texas, 15 September 1896)
Checked on search summaries only: the pages themselves are outside this network.
- True: William Crush, passenger agent of the Missouri, Kansas and Texas railroad ("the Katy"), staged a head-on crash; watching was free and the railroad sold round trip tickets (2 dollars); a town for one day, named Crush, with a tent borrowed from a circus; two old engines of about 35 tons, No. 999 (green) and No. 1001 (red), each with wagons; the engines met nose to nose first, then backed away; the crews opened the throttle and jumped; the mechanics had said that the boilers would hold; both boilers burst; iron flew hundreds of metres; the photographer Jarvis Deane lost an eye to a bolt; staged crashes went on until the 1930s.
- Sources differ: 2 or 3 dead; 30,000 or 40,000 people. The film says "at least two" and "more than thirty thousand".
- Weak sources: that he was dismissed the same evening and hired again days later; "about 1,600 times" for water turning into steam (a handbook value at 100 °C and normal pressure).
- Invented: the words of the mechanics, the faces and clothes, the signs.

## Notes from the user
1. Voice: take A.

## Our own rules
2. The dead and the injured are never drawn, and there is no joke about them. The bolt hits the lens of a camera on its tripod while the photographer is under the cloth; two hats on the grass stand for the dead.
3. The engines and the wagons are threejs-worldgen's; `american()` in `tools/vehicles/build.mjs` hangs the cowcatcher, the funnel stack, the lamp and the bell on worldgen's European engine. Check: `npm run test:vehicles`.
4. Spectators farther than about 8 m are cards of `kit/toon/crowd.ts`; nearer ones are actors.
5. The crowd does not pop in: everybody walks to their place from the edge of the field, each at their own moment, and runs back when iron falls. No plate or wheel lands on a person.
6. Boxing gloves grow out of the two engines for "like boxers"; the engines really touch on "shake hands".
7. The engine that comes for the crash has an open, empty cab: the driver has jumped out and it is seen.
8. Water into steam is shown with one mug: a ball of steam about twelve times as wide as the water (12 x 12 x 12 = about 1,700 times the volume).
9. No picture faster than 130 px per frame, no cut, last picture = first picture, every event on its word. Check: `checks.ts` (command in its first lines).
