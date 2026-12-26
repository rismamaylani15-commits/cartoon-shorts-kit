# Kursi taman dan 42 balon: rules and facts

Every line that can be measured gets a check in `checks.ts`.

## Facts (Larry Walters, 2 July 1982, San Pedro to Long Beach, California)
- True: a lawn chair under 42 helium balloons; it was tied to a car and came loose before the start was planned; sandwiches, a camera, a pellet gun and jugs of water as ballast; about 16,000 ft (4.9 km); airline pilots reported him; he shot balloons to come down and dropped the gun; the lines caught a power line and part of Long Beach lost its light; he was not hurt; he was arrested; his answer was close to "A man can't just sit around".
- Invented: the neighbour and his joke, the words of the pilot, the time of day of the landing (sunset, so the light can go out), the colours of the balloons (the real ones were pale weather balloons), the moustache, the reporter and the photographer in the street, the patrol car.
- Simplified: helium is shown as thin yellow men and the air as heavy blue men. The lift comes from the weight of the air the balloon pushes away. In thinner air a soft balloon swells and pushes away the same weight of air, so the pull stays about the same, until the skin is tight.

## Rules of this short
1. One take, no cut. The places are left through the red balloon, the dial of the gauge and the hole in the clouds. [checks.ts]
2. The picture never moves faster than 130 px per frame. [checks.ts]
3. The camera never flies through a balloon. [checks.ts]
4. What the voice names is seen on its word: sandwich, camera, pistol, the rope, the hands, the shots, the blackout, the handcuffs. [checks.ts]
5. The chair stays where it is and the world moves (`ground.position.y`); everything on the chair goes through `rideM`, the sitter through `aboard`, so he is never one frame late in his seat.
6. The balloons are colourful and there are 42 of them until the first shot (approved by the user with the stills).
7. The last picture is the red of the first one: the film loops.
