# Cangkir (Johann Friedrich Böttger and the first porcelain of Europe, about 1701 to 1710): rules of this story

## Facts
- 1701, Berlin: before witnesses the apprentice "turned" fifteen silver coins into one gold coin ([Yle](https://yle.fi/a/7-684745)). The king of Prussia wanted him; August the Strong of Saxony kept him.
- 1703: he escaped and was caught again ([ADB](https://de.wikisource.org/wiki/ADB:B%C3%B6ttger,_Johann_Friedrich), [Lernhelfer](https://www.lernhelfer.de/schuelerlexikon/chemie/artikel/johann-boettger)).
- He worked in the vaults of the Jungfernbastei in Dresden, first red stoneware, then on 15 January 1708 white and translucent pieces after a firing of twelve hours
  ([American Scientist](https://www.americanscientist.org/node/948), [Collectors Weekly](https://collectorsweekly.com/china-and-dinnerware/meissen)). White clay (kaolin) keeps the shape; the ground stone
  (alabaster) melts to glass between its grains.
- 1717: 600 cavalrymen for 151 pieces of porcelain ([Google Arts & Culture](https://artsandculture.google.com/asset/dragoon-vase-set-of-five/PwFqAhyvvs7ygA)).
- 1710: the factory in the castle of Meissen ([Met Museum](https://www.metmuseum.org/essays/german-and-austrian-porcelain-in-the-eighteenth-century)).
- Invented: the words of the king and of the guard, the cup before the candle, the looks of everybody (no portrait was used), the plan of the rooms. Disputed: how much of it was the work of Tschirnhaus.

## Rules
1. The town is an old royal town from threejs-worldgen (`royaltown` in `tools/city/build.mjs`): cobbled streets, timbered houses wall to wall, a market square, the king's castle on its hill. No asphalt,
   nothing modern. Trees from ProcThreeTree, every other thing from Sculta. Material Maker only on ground, walls, stone and wood. [checks.ts]
2. The king's room is a rich royal room, not a throne room: silk and gold on the walls, a painted ceiling, crystal chandeliers, two marble fireplaces with great mirrors, velvet, a great carpet, china everywhere, and a
   gilt settee. Two guards with halberds stand left and right of it in every picture. [checks.ts]
3. Fire has the shape of fire: licking tongues in layers from red to a pale heart, torn at the top (`fire` and `candles` in `kit/toon/fx.ts`). Never cones or balls. [checks.ts]
4. Light and shadow agree. The key light of every place comes from the upper left, as the crescent on the heads is painted, and from a source one can see: the lantern, the tall windows, the sun, the moon, the candle.
   Shadows, sunbeams and patches of sun on the floor all follow it. Before the open kiln the fire is the light: the shadows fall towards the lens. [checks.ts]
5. Every place has the light of a real one: an HDRI of Poly Haven (a ballroom, the cellar of castle Zavelstein, a hearth, a clear sky, a night) gives the soft light from every side and is mirrored in gold, glazed china and
   glass; it turns until its brightest light stands where the light of the picture comes from. The sky one sees stays painted. [checks.ts]
6. Nobody looks like a person of an earlier short, the king neither. [checks.ts]
7. Whoever sits really sits. [checks.ts]
8. One flying take, swoop camera, no hard cut. No hole in the world. Nobody pops in or out on screen. The head bounces on every blink. The camera never moves the picture faster than 130 px per frame, keeps 0.42 m from
   every head, never hides a head behind the captions, and goes through the bars in the middle between two of them. The last picture is the first. [checks.ts; `npm run holes`]
9. The narration is never sped up or trimmed. No sentence on screen, only signs of the world. What a word names is seen on that word, within 0.1 s. [checks.ts]
10. No thing appears in a hand or changes its shape between two frames: it is picked up from its place, comes from behind a back, or is the same pot before and after it fails. [checks.ts]
11. Everything that glows gives light: the lanterns (with a flame in the glass), the candles, the chandeliers, the hearths, the kiln, the glowing cup, the sparks. It shows in gold and china and tints the faces near it. The shadows follow it: in the cell
    and the cellar they fall away from the lantern, before the kiln from the fire, at the table from the candle. [checks.ts; `npm run test:hdri`]
