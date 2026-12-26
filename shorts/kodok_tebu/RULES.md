# The toads in the sugar cane: rules and facts

## Facts (cane toads, Queensland, 1935)
Only the Wikipedia articles on the cane toad, the cane toad in Australia, the greyback cane beetle, Walter Froggatt and Reginald Mungomery were read in full. The rest (Shine and others 2020) was checked on search summaries.
- June 1935: Reginald Mungomery of the Bureau of Sugar Experiment Stations brought 102 toads from Hawaii in two cases with moist wood shavings; one died. They came to the Meringa farm near Gordonvale, in a pen built for them. On 19 August 1935 2,400 young ones were let go. By March 1937 it was 62,000. The film says "a hundred" and "tens of thousands".
- Nobody had tested whether they eat the beetle.
- Walter Froggatt, 77 then, was the only one who objected in public, and lost supporters over it. He wrote that the toad could become "as great a pest as the rabbit or cactus". The old man's line in the film is a paraphrase, not a quotation.
- Letting them go was forbidden in December 1935; the ban was lifted in 1936 after the growers pressed for it.
- The beetle: greyback cane beetle, pale grey with dark speckles. The adults eat leaves, the white grubs eat the roots under the ground, where no toad comes.
- Shine and others 2020: the toads did eat many beetles, but also the ants that hunt beetles; the goannas that eat beetles died of the toads' poison; rats eat cane, and gained. The harvest did not rise. This is the researchers' explanation, not a certainty.
- The poison is in the glands behind the eyes. The toads move 40 to 60 km west a year. "Two hundred million" is a rough estimate.
- Invented: the faces and clothes, the hiring table, the signs, the hats of the toads.

## Notes from the user
1. Voice: take A.
2. The six set stills are approved: the hiring table, under the ground, the Hawaiian beach, the yard, the path in the cane, the red west.

## Our own rules
3. The scientist and the old man have no name in the film and look like nobody in particular.
4. Toads, beetles and ants are drawn bigger than life so that a phone shows them; under the ground everything is 12 times as big.
5. The library has no toad and no lizard: the toad is the frog of procedural-animals with other proportions and skin (`tools/animals/toad.mjs`), the goanna and the grub are built in `goanna.ts` and `sets.ts`.
6. The goanna's death is shown without blood.
7. Joins: the camera flies into a burrow to get under the ground and out through a hole in the earth above it; into the crate to get to Hawaii, and out of the closed crate into the yard; through the hole a beetle has eaten in a leaf into the west; into the old photograph and back to the first picture. Each opening shows the next place, alive, before the camera is through.
8. A crowd of toads is one `swarm`: at most about 1,700 in the picture, most of them far away and small. None appears or vanishes in the picture: they come over the edge of a crate, out of the water, or from the end of the path.
9. A thing in a hand stays within the reach of the arm (at most 0.7 to the side when the hand is up): `hold` puts the thing where the hand was asked to be, so beyond that it floats beside the fist. Looked at on enlarged pictures.
10. The toads blink with their lower lid, in the brown of their skin.
11. No picture faster than 130 px per frame, no cut, last picture = first picture, every event on its word. Check: `checks.ts` (command in its first lines). No head under the captions: looked at on pictures.
12. The effects under the crowds (flood, rats, march) are 3 to 4 dB lower than single effects: the voice stays at least 5 dB over them in nine half seconds out of ten.
13. Nobody and nothing pops in or out: every part of a place (`part(g, from, to, ...)` in `film.ts`) begins before it can be seen and ends after it has left the picture. Check: pictures of the frames on both sides of every boundary.
14. `world_holes.py` on the finished video reports 11 frames of 2 to 3 pixels at 60 s: that is the pink and violet evening sky between leaves, not a hole. Drawn again at full size with holes in magenta: 0 pixels. The gate that counts is `npm run holes`: 0 of 342 frames.
