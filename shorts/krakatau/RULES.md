# The sound of Krakatau: rules and facts

## Facts (Krakatau, 1883)
Read in the sources themselves: R. A. van Sandick, *In het Rijk van Vulcaan* (Project Gutenberg 18016; he was aboard the steamer Gouverneur-Generaal Loudon), and Edmond Cotteau, *Krakatau en de Straat Soenda*, 1884 (Gutenberg 15038).
- At Makassar and on Timor people thought of a sea battle or a ship in distress; the warships stationed there were sent out to look (van Sandick).
- In Aceh commanders were convinced that a fort nearby was under attack (van Sandick).
- Sunday 27 May 1883: 86 passengers of the Loudon visit the smoking island. Most of it lay under pumice and ash, stripped of its trees; they stood on the steep rim of the crater Perboewatan, about 100 m high, and took photographs. People then thought it a harmless little mountain (van Sandick).
- 27 August 1883, about ten in the morning: the great explosion. Two thirds of the island sank into the sea; of Rakata (832 m) one half still stands as a cliff (Cotteau). The wave: up to 36 m (van Sandick).
- Shop windows broke in Batavia (Cotteau).
- The wave of air ran round the earth at least three times. In Paris the barometer moved by 2 mm at two in the afternoon, about ten hours later (van Sandick).

Search summaries only, no source read in full: the chief of police on Rodrigues heard "distant guns", about 4,800 km away; more than 36,000 dead; Anak Krakatau has grown in the hole since about 1927 to 1930.

Our own sums: Krakatau to Rodrigues 4,782 km, and at the speed of sound 4.4 hours ("empat jam"). "Sepuluh lantai" is 36 m at 3.6 m a floor.

Invented: the words "Gunung kecil, aman!" (the opinion behind them is in van Sandick), all faces and clothes, the boy at the pond, the clerk's room, the shop and its board. The island, its craters and the strait are much smaller than in the world, so that one picture can hold them; Rakata in the film is 165 m high.

## Notes from the user
1. Voice: take A.
2. "Kapal menggunakan threejs wordgen": every ship and boat of this story comes from threejs-worldgen (`gunboat`, `mail_ship`, `perahu`, `sloop` in `tools/vehicles/build.mjs`), none from Sculta. Check: `checks.ts`.

## Our own rules
3. The sentences about the wave and the dead are quiet: no joke, no person in danger, no body. An empty coast, the wave, then a grey sea with pumice and an empty boat. Nobody is in the picture from the blast (29.5 s) to the boy at the pond. Check: `checks.ts`.
4. The commander, the officer, the policeman and the clerk have no name in the film and are nobody's portrait.
5. The place of the loud thing is shown once before it is heard far away: rings on a pond, then the same rings on the globe, both from the same kind of wave.
6. No world is cut off: every place closes on all sides. Looked at from 25 points in 8 directions each (200 views): no hole.
7. Joins: into the muzzle of the ship's gun to the fort, through the captain's spyglass to the island, up through a cloud to the globe, down the crater to the picnic, into the drink that trembles to the morning of the blast, through the ash to the grey sea, through its still water to the pond, into the ring of the stone to the globe, through a cloud to the shop, through its clock to the island four hours later, through clouds to the globe and to Paris, through the peak on the paper to today, through the smoke of the young mountain to the harbour. Each opening shows the next place, alive, before the camera is through.
8. The last picture is the first. No picture faster than 130 px per frame, no cut, every event on its word, no head under the captions for more than a quarter of a second. Check: `checks.ts` (command in its first lines).
9. A thing that a hand holds is placed from the hands of the same frame, never from an earlier one: the film is rendered in parts and in any order. Checked on 32 frames drawn forwards and backwards: the same pictures.
10. The far guns are one and the same sound at the harbour, at the fort, on the island and in the last picture, and always come from one side: `far` in `sound.ts`. The days after the wave have only wind and water, very low. Every effect sits on a moment of `T`.
11. An opening in a cloud or a clock draws nothing of its own: the next place melts in over what is behind it. With a colour of its own it flashed white for a moment. The puffs of the cloud are there before the opening is.
