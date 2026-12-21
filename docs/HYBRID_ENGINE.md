# Cinematic hybrid engine: audit, architecture and plan

Status of the work started from the "Rigby2D cinematic hybrid animation" brief. This file says what exists, what was added,
and what is still only a plan. Nothing listed under "planned" is implemented.

## 1. Audit (what the kit already has)

| Area | Where | What it does today |
|---|---|---|
| Render | Remotion 4 + `@remotion/three` + `@react-three/fiber` 8, three r169 | one frame = one pure function of the frame number |
| Character | `kit/character/` (`skeleton.ts`, `build.ts`, `paint.ts`, `motion.ts`, `hats.ts`) | flat card character on a 3D skeleton: two-bone IK arms and legs, planted feet, head turn, 2D face layer that slides with the turn |
| Motion | `kit/character/motion.ts` | `stepWalk` (planted feet, hips drop), `blinkAt`, `faceChange`, `talk` (9 mouth shapes from word timing) |
| World | `kit/` (light, sea, ink, painted wood, cloth, rope, materials) + `examples/pirate_ship/` | painted 3D set, HDRI skies (Poly Haven), site light that tints the characters |
| Checks | `checkers/`, `examples/pirate_ship/checks.ts` | camera limits, planted feet, contacts, clearance; PASS/FAIL report |

Name check: the brief says "Rigby2D". In this kit the character engine is `kit/character` (Character3). Rigby2D
(a Spine-style 2D rig runtime) lives in the separate Ricks Clips package (`templates/*/vendor/rigby2d-core`), not here.
This plan extends `kit/character` and does not replace it.

## 2. Tools checked

| Tool | Use | Finding |
|---|---|---|
| Sculta (`sculta-3d@0.4.7`, WASM CLI) | procedural geometry, GLB export | runs here with `npx`; GPL-3.0, used as a separate program (its output files are yours) |
| Material Maker 1.8 | procedural PBR maps | CLI export exists (`--export-material -t <target> -o <dir>`), but it **crashes (Segmentation fault) in this container** on software OpenGL and on software Vulkan (lavapipe). It needs a real GPU: export the maps on a PC, the adapter then loads the PNGs |
| React Spring | elastic motion | not used: it runs on wall-clock time, so Remotion frames would not be repeatable. Springs are integrated per frame instead (see `kit/headball`) |
| Rapier (`@react-three/rapier`) | physics | possible later, only stepped with a fixed step from frame 0 (deterministic); not added yet |
| Theatre.js | keyframe timelines | optional; not added yet |
| Postprocessing | bloom, DOF, grading | not added yet |
| MediaPipe | video motion reference | a Python tracker already exists in the Ricks package (`templates/cinematic_motion/tools/video2motion.py`); not wired to this kit yet |

## 3. Architecture

```mermaid
flowchart LR
  subgraph Assets[offline asset production]
    SC[Sculta .sculta] -->|GLB + sockets JSON| AS[(assets/)]
    MM[Material Maker .ptex] -->|PNG maps| AS
  end
  subgraph Frame[every frame f, pure functions]
    DIR[Motion director: beats, words] --> ACT[acting: pose3 of f]
    ACT --> CH[kit/character build]
    ACT --> HB[kit/headball simulate]
    HB --> CH
    AS --> ENV[environment + material adapter]
    DIR --> CAM[camera]
    ACT --> VFX[event VFX]
  end
  CH --> R3F[R3F scene in Remotion]
  ENV --> R3F
  CAM --> R3F
  VFX --> R3F
  R3F --> MP4[Remotion render]
  ACT --> QC[checkers: feet, contacts, ball, flicker]
```

## 4. Plan and status

| Phase | Item | Status |
|---|---|---|
| 1 | Environment engine (HDRI, PBR, shadows, multiple locations) | partial: the pirate ship set exists; no generic builder yet |
| 2 | Movement: walk with planted feet, turn, look, reach | exists in `kit/character` (walk, turn, IK); run, jump, crouch, sit: planned |
| 3 | Facial controller: blink, brows, eye direction, speech mouths | blink, brows, 9 speech mouths exist; MediaPipe blendshape mapping: planned |
| 4 | **HeadBallController** | **done (vertical slice)**: `kit/headball/` |
| 5 | Object interaction with grip sockets (hammer test scene) | planned next |
| 6 | VFX and postprocessing | planned |
| 7 | Motion director | planned |
| 8 | MediaPipe pipeline | planned |
| 9 | 1080x1920 30 fps render | exists (Remotion) |
| 10 | QC tests | kit checks exist; head-ball tests added |

## 5. Vertical slice: the head ball

`kit/headball/headball.ts` integrates a damped spring per frame (4 sub-steps, semi-implicit Euler) from frame 0, so the
ball at any frame is the same every time. It reads the poses the scene already makes, never random numbers:

| Event | Read from | Effect |
|---|---|---|
| blink | `face.blink` crossing 0.5 | `blinkImpulse` up, a wobble that alternates side per blink |
| head turn | second difference of body + head yaw | sideways lag against the acceleration (`turnLag`), overshoot, return |
| step | a foot reaching the lowest foot height of the run | `walkImpulse` up, alternating sideways push; ×`runBoost` above `runSpeed` |
| syllable | word timing (`syllables()` from `motion.ts`), else a new open mouth shape | `speechImpulse`, stronger for wider mouths; holding a shape adds nothing |
| jump | both feet up / both feet back down | lag down on take-off, `landingImpulse` on landing |
| stop | no events | the spring damps out |

Safety: the ball's bottom never comes closer than `gap` to the head top (soft rebound, event `bump`), and its offset is
clamped (`maxUp`, `maxSide`), so it never detaches. `kit/headball/mesh.ts` draws it in the character's group from
`g.userData.head` (centre, head axis, camera direction, scale), which `buildCharacter` now records.

Example: the deckhand in `examples/pirate_ship` carries a ball (`POSES[].headBall` in `acting.ts`).

Tests: `npm run test:headball` (behaviour per event, collision, determinism, and the real deckhand over all 300 frames).
