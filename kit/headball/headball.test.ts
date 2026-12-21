// headball tests: synthetic signals for each behaviour, then the real deckhand from the pirate ship example.
//   npm run test:headball      → prints PASS/FAIL per test and exits 1 on any failure
import { simulateHeadBall, signalsOf, bouncyHead, headBallAt, HEAD_BALL_DEFAULTS as P, type HeadBallSignals, type HeadBallFrame } from "./headball";
import { deckhandPose } from "../../examples/pirate_ship/acting";
import { faceRigAt } from "../face/acting";
import { FRAMES, DECKHAND_WORDS } from "../../examples/pirate_ship/layout";

const rest = (n: number): HeadBallSignals[] => Array.from({ length: n }, () => ({ blink: 0, yaw: 0, footY: [0, 0], mouth: 0, hips: [0, 1.2, 0] }));
const with_ = (n: number, edit: (s: HeadBallSignals, f: number) => void) => rest(n).map((s, f) => { edit(s, f); return s; });
const minUp = -(P.rest - P.radius - P.gap);
const peak = (t: HeadBallFrame[], a: number, b: number) => Math.max(...t.slice(a, b).map((x) => x.up));
const settled = (t: HeadBallFrame[], from: number) => t.slice(from).every((x) => Math.abs(x.up) < 0.002 && Math.abs(x.side) < 0.002 && Math.abs(x.rot) < 0.005);
const safe = (t: HeadBallFrame[]) => t.every((x) => x.up >= minUp - 1e-9 && x.up <= P.maxUp + 1e-9 && Math.abs(x.side) <= P.maxSide + 1e-9);

let fails = 0;
const test = (name: string, ok: boolean, info = "") => { if (!ok) fails++; console.log(`${ok ? "PASS" : "FAIL"} ${name}${info ? "  " + info : ""}`); };

// no events → the ball never moves (no noise, no drift)
test("still: no events, no motion", simulateHeadBall(rest(120)).every((x) => x.up === 0 && x.side === 0 && x.rot === 0 && x.squash === 1));

// blink: a bounce up on the blink frame, a wobble, then it settles
const blink = simulateHeadBall(with_(90, (s, f) => { if (f >= 10 && f < 14) s.blink = 1; }));
test("blink: event on the blink frame only", blink[10].events.includes("blink") && blink.filter((x) => x.events.includes("blink")).length === 1);
test("blink: bounces up within 4 frames", peak(blink, 10, 15) > 0.008, `peak ${peak(blink, 10, 15).toFixed(4)} D`);
test("blink: wobbles", Math.max(...blink.map((x) => Math.abs(x.rot))) > 0.005);
test("blink: squash and stretch", blink.some((x) => x.squash > 1.01));
test("stop: settles (damped) within 2 s", settled(blink, 70));

// head turn: lags against the angular acceleration, overshoots once, returns
const turn = simulateHeadBall(with_(90, (s, f) => { s.yaw = 0.6 * Math.min(1, Math.max(0, (f - 10) / 8)); }));
const sideMin = Math.min(...turn.map((x) => x.side)), sideMax = Math.max(...turn.map((x) => x.side));
test("turn: lags opposite the turn (side < 0 while the head speeds up)", turn[13].side < 0, `side@13 ${turn[13].side.toFixed(4)}`);
test("turn: short overshoot the other way", sideMax > 0.002 && sideMax < Math.abs(sideMin) * 2.5, `min ${sideMin.toFixed(4)} max ${sideMax.toFixed(4)}`);
test("turn: returns to rest", settled(turn, 70));

// walk: one bounce per footfall, alternating sideways; running bounces harder
const steps = (speed: number) => simulateHeadBall(with_(120, (s, f) => { const k = Math.floor(f / 10), q = f % 10; s.footY = k % 2 ? [0, q < 6 ? 0.2 : 0] : [q < 6 ? 0.2 : 0, 0]; s.hips = [f * speed, 1.2, 0]; }));
const walk = steps(0.05), run = steps(0.15), nSteps = walk.filter((x) => x.events.includes("step")).length;
test("walk: one event per footfall", nSteps === 12, `${nSteps} steps`);
test("walk: side-to-side alternates", walk[37].side * walk[47].side < 0, `${walk[37].side.toFixed(4)} / ${walk[47].side.toFixed(4)}`);
test("run: bigger bounce than walk", peak(run, 20, 100) > peak(walk, 20, 100) * 1.4, `${peak(run, 20, 100).toFixed(4)} vs ${peak(walk, 20, 100).toFixed(4)}`);

// speech: one impulse per syllable onset (mouth opening), stronger for wider mouths, nothing while the mouth is held open
const talk = (h: number) => simulateHeadBall(with_(60, (s, f) => { s.mouth = f >= 10 && f < 30 ? h : 0; }));
test("speech: a held-open mouth is one impulse, not a buzz", talk(0.12).filter((x) => x.events.includes("syllable")).length === 1);
test("speech: emphasis bounces harder", peak(talk(0.18), 10, 20) > peak(talk(0.07), 10, 20));

// jump: lag down on take-off, a stronger bounce on landing, never into the head
const jump = simulateHeadBall(with_(90, (s, f) => { if (f >= 20 && f < 32) s.footY = [0.4, 0.4]; }));
test("jump: take-off and landing events", jump[20].events.includes("takeoff") && jump[32].events.includes("land"));
test("jump: landing bounce is the largest", peak(jump, 32, 40) > peak(jump, 0, 32));

// collision: a huge downward hit stays above the head and rebounds
const slam = simulateHeadBall(with_(60, (s, f) => { if (f >= 10 && f < 40) s.footY = [0.4, 0.4]; }), { landingImpulse: 6 });
test("collision: never into the head, never detached", safe(slam) && safe(jump) && safe(run) && safe(turn));
test("collision: soft rebound off the head", slam.some((x) => x.events.includes("bump")));

// determinism: the same input gives the same output bit for bit
test("deterministic", JSON.stringify(simulateHeadBall(with_(90, (s, f) => { s.blink = f % 30 < 3 ? 1 : 0; s.yaw = Math.sin(f / 9); }))) === JSON.stringify(simulateHeadBall(with_(90, (s, f) => { s.blink = f % 30 < 3 ? 1 : 0; s.yaw = Math.sin(f / 9); }))));

// the real deckhand: walks, blinks, turns, talks
const dh = simulateHeadBall(Array.from({ length: FRAMES }, (_, f) => signalsOf(deckhandPose(f), f, DECKHAND_WORDS)));
const count = (e: string) => dh.filter((x) => x.events.includes(e as never)).length;
test("deckhand: steps, blinks and syllables all fire", count("step") >= 4 && count("blink") >= 2 && count("syllable") === 4, `steps ${count("step")}, blinks ${count("blink")}, syllables ${count("syllable")}`);
test("deckhand: ball stays safe on every frame", safe(dh));

// the bouncy head on the real deckhand: only the head changes, and it stays on the body
const bh = bouncyHead(deckhandPose, FRAMES, DECKHAND_WORDS), all = Array.from({ length: FRAMES }, (_, f) => [deckhandPose(f), bh(f)] as const);
test("bouncy head: body untouched (hips, feet, hands, face)", all.every(([a, b]) => JSON.stringify({ ...a, head: 0 }) === JSON.stringify({ ...b, head: 0 })));
const dys = all.map(([a, b]) => (b.head!.dy ?? 0) - (a.head?.dy ?? 0)), sqs = all.map(([, b]) => b.head!.squash ?? 1);
test("bouncy head: stays on the body (-0.04..0.12 D)", dys.every((d) => d >= -0.0401 && d <= 0.1201), `dy ${Math.min(...dys).toFixed(4)}..${Math.max(...dys).toFixed(4)}`);
test("bouncy head: visible bounce and squash", Math.max(...dys) > 0.01 && sqs.some((s) => s > 1.01) && sqs.some((s) => s < 0.99), `max dy ${Math.max(...dys).toFixed(4)}, squash ${Math.min(...sqs).toFixed(3)}..${Math.max(...sqs).toFixed(3)}`);

// fractional frames (60 fps renders): halfway between two frames is halfway between their values
const h0 = headBallAt(deckhandPose, 40, FRAMES, {}, DECKHAND_WORDS), h1 = headBallAt(deckhandPose, 41, FRAMES, {}, DECKHAND_WORDS), hh = headBallAt(deckhandPose, 40.5, FRAMES, {}, DECKHAND_WORDS);
test("60 fps: half frames interpolate", Math.abs(hh.up - (h0.up + h1.up) / 2) < 1e-12 && Math.abs(hh.squash - (h0.squash + h1.squash) / 2) < 1e-12);

// a rigged face (kit/face) drives the bounce too: its lid blinks and its jaw on the syllables
const rigged = (f: number) => { const p = deckhandPose(f); return { ...p, face: { ...p.face, rig: faceRigAt(f, { seed: 4, words: DECKHAND_WORDS, blinkEvery: 60 }) } }; };
const rg = simulateHeadBall(Array.from({ length: FRAMES }, (_, f) => signalsOf(rigged(f), f, DECKHAND_WORDS)));
const rc = (e: string) => rg.filter((x) => x.events.includes(e as never)).length;
test("rigged face: the head bounces on its blinks, syllables and steps", rc("blink") >= 3 && rc("syllable") >= 3 && rc("step") >= 3, `blinks ${rc("blink")}, syllables ${rc("syllable")}, steps ${rc("step")}`);
console.log(`\nRESULT: ${fails ? "FAIL" : "PASS"} (${fails} failed)`);
if (fails) process.exit(1);
