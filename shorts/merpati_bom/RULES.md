# Merpati bom · rules (every note is a test where it can be measured: `checks.ts`)
1. One flying take: no hard cut, at most 130 px per frame, every flight ends at its opening, 18 to 32 leaps per minute. (checks)
2. What the voice speaks of is in the picture while it is said. (checks: `see`)
3. Nobody and nothing pops in or out; nobody moves faster than 0.27 m per frame. (checks)
4. The last picture is the first one: the bill hits the glass at the lens on the last frame and on frame 0. (checks)
5. The birds and the fish come from procedural-animals (the pigeon is bred from its crow: `kit/toon/pigeon.mjs`). The ship is built with the mesh builder of threejs-worldgen (`tools/vehicles/warship.mjs`), the grass is worldgen too. Every other thing and the room are modelled in Sculta. Material Maker coats only ground, walls and wood.
6. The bill touches the glass: the feet of a bird stand one strike away from it (`BILL.hit`), and the cross on the glass lies where it hits.
7. No bomb falls on anyone: the first one misses and drops in the sea, the test runs on a stand, the cut bomb only shows how it works.
8. Script, captions and signs are in Indonesian. No sound effect that sounds like a voice. No `Math.random`.
