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
| Whip pan | 1-5 per video, 3-17 f, sharp, inside the place; to change place see §4 | fast yaw |
| Reaction hold | 1-4 per video, 12-31 f of still camera while the character changes every ≤ 8 f | two equal keys |
| Follow the object | 1-3 per video, object in the central third | aim at the object |

**The gliding camera, the DEFAULT of a new short in the toon look (the user)** (`glide: true` on every shot, `kit/toon/glide.ts`; the user's reference "Why his wall failed so hard"): the lens is 82 degrees (it opens to 85 while the camera pushes in on whoever speaks) and comes nearer by itself, the camera never rests (half of the time over 9 px a frame) and swells to 30 to 100 px about 35 times a minute, and what runs past is streaked. A station with `whip` is the whip of §4. Give wide shots a station nearer than usual (3 to 5 m), or the people get small. A flight begins at the station before it at the earliest halfway and runs until the next leg begins: put a station 0.7 to 0.9 s after a far landing, or the camera still flies when the word comes. When someone rides along with the camera (a basket, a kite), give the shot `along: (s) => …` and put the thing on `CAST_LAYER`: it stays sharp while the world streaks past (`shorts/layangan/`). `python tools/camera_ref/glide.py <video.mp4> <seconds of the whips>` must say PASS (`flow.py` is for the older flight).
**The older flight, only for the shorts finished with it (no `glide` on the shot; the user's first reference, "He Sawed the Bottom Off His Own Boat", 64 s; px per frame at 1920 tall):** 25 flights a minute. A flight takes about
15 frames however far it goes: from 1900 px on it flies (fastest frame 250 to 417 px), up to 1400 px it walks (45 to 75 px, twice as long). It speeds up over 10 frames and slows down over 14, always
the same curve (`FLY` in `kit/camera/moves.ts`), and its fastest frame comes 4 before the new phrase. Every picture of a flight is sharp. Between two flights the camera never stands still: about 4 px, straight
in or out by about 6 % a second, no swaying, no roll. Mean 29. `swoop` does all of it by itself in the player: put a station on the word, every 1.5 to 2.8 s, on a face or a thing that is large in the picture;
`via` = a bend that is passed without slowing down. A film that asks `pathAt` for its camera itself wraps the frame in `swoop(stations, f)`. `swoop: false` on a shot = the older dash and drift: 24 frames,
`travel` for a longer flight; only the shorts made for it keep it. `takeStats` gives `moves`, `move`, `rest`, `mean`, `fast` and `top`; `tools/camera_ref/flow.py` measures a finished video and says PASS when it moves like the reference.
**ONE WORLD is the default for a new short** (the user): in the first reference the camera really flies from the beach to the ship and back, over 180 degrees of the same world, and never changes place. Copy `shorts/batu_petir/`:
- `sets.ts` builds one world; every spot has an origin (`PETIR`, `BUKIT`, …), 12 to 25 m from the next, and the lens always looks at −Z, so a flight is a slide over the village. `PANGGUNG` (where people act) and `TERBANG` (the ways of the camera) stay free of trees; `city(name, { raze })` takes away houses in the way.
- `film.ts` has ONE shot. Its parts keep their own metres (`O[i]`) and their own people and things from second to second (`ADA[i]`). People of another day at the same spot are exchanged while the lens is somewhere else: put a line of the story elsewhere in between (the empty seat at school). `lewat()` = a `via` point round a post or over heads.
- `checks.ts` proves it: nobody comes or goes in the picture, 0.42 m from every head, at most 1.15 x 417 px a frame.
- `lapang(d, station)` (`deep: d` on the landing station) = how far away what fills the picture during the flight is: 7 m by itself, 15 to 25 over an open field (or it looks slow), 9 to 11 past trees and walls.
- What the sentence names stays large in the picture until the flight starts; no flight over bare lawn for longer than it takes.
- Leave a flight 0.9 s: the last station before it at least 0.7 s earlier, the next one at least 0.7 s later. A long flight (20 m) takes about 24 frames.
**Not a flight but the whip of §4** (the user): into a room, out of a room, into the night or the evening and out of it. A flight there goes through walls, or the sky changes colour in the picture. In one world: `whip: 1 | -1` on the station it lands on, no `via` before it, the light changes on that frame (`KIBAS` in `shorts/batu_petir/film.ts`). Also between two sets that cannot be one world.

Rhythm: median shot 2.5-3.4 s (minimum 0.5 s); 10-18 transitions per minute; 17-30 framing changes per minute; first transition at 0.8-3.1 s.

## 3. Hook (0-3 s)
- f0 = lead character facing camera + object + verb, already moving; never an empty set.
- The hook's action is visible within ≤ 1.3 s, told in several images.
- **Another scale before f40** (the 2nd shot is usually an object macro or a huge view); 2-4 different views in the first 2.7 s.
- A close-up face with a clear emotion in the first second.
- On the start of the 2nd sentence, a pull-back that reveals the world.
- A sound hit on f0.

## 4. Transitions: ONE FLYING TAKE is the default
The whole video is one take. In the toon look the camera flies through one world (§2), and into a room, out of it and into the night it whips to the side and the next place is there. **No hole, ring, window or other opening ever shows the next place** (the user), and there is no hard cut.

| Part of the whip | Number |
|---|---|
| Off | the last 0.5 s before the change: the camera turns on the spot, slowly at first (cubic) |
| Change | at the fastest frame, 126 px, inside the smear: 5 frames on each side are blurred sideways, so two places are never seen through each other |
| Out | the first 0.5 s after it, the same way round, slowing down |
| Sound | one whoosh per whip, 0.4 s before the change; none under a fast flight inside one scene (the user) |

Rules: the whip starts on the last word of the clause, never while somebody speaks between quotation marks, the people of the next place are already moving, and a new time of day comes with the whip or by `mixLook` while the camera rests.
Code: nothing to write (`whip: 1 | -1` chooses the side). `gate`, `flyInto` and `flyOut` are the older flight through an opening: only for the shorts finished with it and for the PBR look.

**The one who speaks** (on by itself for every actor with `words`; `talks` on a shot sets it by hand): the camera pushes in from 0.3 s before the first word, the head fills 27 % of the height at 40 % from the top, and it goes back 0.15 s after the last word. No hand, tool or hat of another may cover the face meanwhile.

**Calm between, shaken only by jolts**: no swaying and hardly any roll (under 1 degree in 9 of 10 pictures). A shake belongs to something one can see being hit, falling or breaking, starts on its frame, lasts 0.2 to 0.5 s and has a thump and a rattle (`jolts`, `rattle` in `kit/toon/quake.ts`).

**Riding along** (toon look): when the hero is carried off (a barrel on a river, a fall, a train), give the shot `carry: (t) => [x, y, z]`: how far the thing has gone at that second. It is added to every station, so the stations stay simple views of the thing. Let the ride slow down before the thing hits something, or the camera goes in with it. The speed limit counts only what the camera does besides the ride (`shorts/tong_niagara`, `checks.ts`).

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
