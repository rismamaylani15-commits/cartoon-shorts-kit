# Camera, cuts and transitions

Purpose: the measured lens, framing, camera-move and transition numbers of the target style. px/f at 1080 px width; f = frame at 30 fps.

## 1. Lens and framing
- **Rectilinear wide angle, camera close.** Vertical field of view base **87.7°**; fisheye 100-113° (1-3 shots, camera at 0.6-1.0 m, straight lines must not bend); tight 74°. Never below 70° unless chosen on purpose. In three.js the camera `fov` is already vertical: write it as is.
- **Everything sharp:** no depth of field, no motion blur (`look_and_light.md` §3).
- **Base shot:** camera at chest height, 0.6-0.75 × the character's height (≈ 0.9-1.1 m), tilted 0-15° down; ground fills 35-65 % of the frame with a story object in front.
- **Face to camera** at 45 % of the height; no eyes or mouth inside the subtitle band (67-75 % of the height).
- **Three scales per beat:** medium + full ≈ 47 % of the time, close-up 3-12 %, insert or object 25 %. Never 6 s with the same size and angle.
- **Scale jump:** person → object in macro → huge view. The story object measures 2-4 × the character in its shot.
- Low angle of 10-30° on whoever is in charge (camera at 0.3-0.5 × the character); high angle of 15-30° on the small one.
- Per 60 s: 1 point-of-view shot alternated with the face, ≥ 2 object macros, 1 top-down or cross-section (on the "You see" or on the mechanism), 1 shot through something (bars, window, magnifier), ≤ 1 Dutch angle.
- Foreground cut by the frame edge in ≥ 7 of every 10 shots (an object 0.3-1 m from the lens, 5-20 % of the frame). The foreground frames; it never sweeps across a face.

## 2. Movement
| Technique | Number | How |
|---|---|---|
| Continuous drift | still ≤ 8 % of the time (2-8 %); already moving on f0 | approach 8-10 % of the distance per second |
| Push | 25-45 per minute; 16-22 f; +13-25 % scale; in over 3-5 f, out over 5-7 f | move the camera, not the fov |
| Reveal pull-back | 1-3 in the first 6 s; scale ×0.55 to ×0.15 in 14-26 f, 10-20 f ease-out | two keys |
| Zoom hit | 1-6 per video; +14-26 % in 2-5 f, within ±1 f of the contact | anchored to the word |
| Shake | only on a physical impact, 1-3 per video, 3-14 f, one axis; **never for emotions** | impact effect |
| Whip pan | 1-5 per video, 3-17 f, sharp, inside the place; never to change place | fast yaw |
| Reaction hold | 1-4 per video, 12-31 f of still camera while the character changes every ≤ 8 f | two equal keys |
| Follow the object | 1-3 per video, object in the central third | aim at the object |

**Toon look, swoop (measured on the pirate reference, px per frame at 1920 tall):** 22 to 26 moves per minute; a move takes 0.6 to 1.2 s (median 0.8) and 440 to 2000 px, and one in four
is a long flight of 1.2 to 3 s; after a move the camera rests about 1 s (0.6 to 1.9) with a creep of 1 to 4 px. Mean 11 to 26, single peaks up to 144. So: ONE clear move per phrase, a station
every 2 to 2.8 s, a face or a thing large in the picture, and it lands on the word. More and shorter moves (39 per minute of 0.5 s) read as twitching. `swoop` in `kit/camera/moves.ts` does it (on by
itself in the player): the camera leaps off in 8 frames and runs out for 25 or more, never standing still (see `shorts/sapi_bermata`); a long way gets a wider leap by itself; `via` = a bend that is passed without slowing down. A film that asks `pathAt` for its camera itself wraps the frame in `swoop(stations, f)`. `swoop: false` on a shot = the older dash and drift: 24 frames, `travel` for a longer flight; only the shorts made for it keep it. `takeStats` gives `moves`, `move`, `rest`, `mean`, `fast` and `top`.

Rhythm: median shot 2.5-3.4 s (minimum 0.5 s); 10-18 transitions per minute; 17-30 framing changes per minute; first transition at 0.8-3.1 s.

## 3. Hook (0-3 s)
- f0 = lead character facing camera + object + verb, already moving; never an empty set.
- The hook's action is visible within ≤ 1.3 s, told in several images.
- **Another scale before f40** (the 2nd shot is usually an object macro or a huge view); 2-4 different views in the first 2.7 s.
- A close-up face with a clear emotion in the first second.
- On the start of the 2nd sentence, a pull-back that reveals the world.
- A sound hit on f0.

## 4. Transitions: ONE FLYING TAKE is the default
The whole video is one take. In the toon look the camera whips to the side and the next place is there. **No hole, ring, window or other opening ever shows the next place** (the user), and there is no hard cut.

| Part of the whip | Number |
|---|---|
| Off | the last 0.5 s of the shot: the camera turns on the spot, faster and faster (angle grows with the third power of time) |
| Change | at 100 to 144 px per frame; the picture is one smear for 5 frames on each side, the two places melt inside it in 3 |
| Out | the first 0.5 s of the next shot, the same way round, until it stands on its first station |
| Speed | never more than 150 px per frame at 1920 px tall (`npm run test:take`; the fastest whip of the boat reference has 144, 0.7 s long) |
| Sound | one whoosh per whip, 0.4 s before the change |

Rules: the whip starts on the last word of the clause, never while somebody speaks between quotation marks, the people of the next place are already moving, and a new time of day comes with the whip or by `mixLook` while the camera rests.
Code: nothing to write (`whip: 1 | -1` chooses the side). `gate`, `flyInto` and `flyOut` are the older flight through an opening: only for the shorts finished with it and for the PBR look.

**The one who speaks** (on by itself for every actor with `words`; `talks` on a shot sets it by hand): the camera pushes in from 0.3 s before the first word, the head fills 27 % of the height at 40 % from the top, and it goes back 0.15 s after the last word. No hand, tool or hat of another may cover the face meanwhile.

**Calm between, shaken only by jolts**: no swaying and hardly any roll (under 1 degree in 9 of 10 pictures). A shake belongs to something one can see being hit, falling or breaking, starts on its frame, lasts 0.2 to 0.5 s and has a thump and a rattle (`jolts`, `rattle` in `kit/toon/quake.ts`).

**Riding along** (toon look): when the hero is carried off (a barrel on a river, a fall, a train), give the shot `carry: (t) => [x, y, z]`: how far the thing has gone at that second. It is added to every station, so the stations stay simple views of the thing. Let the ride slow down before the thing hits something, or the camera goes in with it. The 150 px limit counts only what the camera does besides the ride (`shorts/tong_niagara`, `checks.ts`).

**Same picture, other place** (`match: true`): the next shot begins on the view this one ends on. Put the last station of the shot in twice, 0.4 s apart: the camera has to stand still while one picture melts into the other.

**The exception: cuts.** The reference videos cut too; use this table only when the user asks for cuts or the story needs a jolt (`cut: true`). Each video picks one family (cuts, cross-fades or trips) and keeps it. Transitions land on the word that opens the clause or names the new image (−2 to +8 f), never pinned to just any word.

| Transition | Number |
|---|---|
| Hard cut | 7-15 per video; 63 % of them INSIDE the same place (reverse shot, insert, axial jump, POV ↔ face); the new shot enters already moving |
| Cross-fade (jump in time or light) | 6 f of blend (5-8); 13-16 f only if the voice says the time jump; 2-3 per video |
| Match cut / shape cross-fade | 6 f; the shapes match (plate → car wheel): same position and size in frame for both objects |
| Trip through a frame (window, door) | scale ×0.21 in 16 f; the camera crosses the frame centred (optional) |
| Screen that turns out to be a monitor | pull-back of 20-27 f (optional) |

PBR look: build each place at its own world offset (e.g. 200 m apart). Toon look: every set has its own scene, the player changes it in the middle of the whip.

## 5. Loop
The last shot ends with the same subject, centre, size and camera speed as f0. Check it with a strip of the last 12 f + the first 6 (one ~800 px sheet) and the mean per-pixel difference between the last frame and f0.

## 6. Camera rules in code
- `fov` between 74 and 113 (base 87.7).
- Camera at chest height: `y = ground + 0.6..0.75 × height`. Eye height only for POV shots.
- The look target is interpolated as a direction when the subject changes and as a point while it holds.
- The camera never inside a mesh nor less than 8 cm above the ground; nothing shiny (garlands, branches) within 2 m of the lens: it makes huge blotches at the edge.

## 7. Check (once, on the plan, before rendering)
Count on the plan: % of still time (≤ 10 %), pushes per minute (25-45), transitions per minute (10-18), scales per beat (3), another scale before f40.
