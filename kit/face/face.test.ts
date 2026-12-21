// kit/face self-check:  npm run test:face   (node, no browser)
import { RIG_KEYS, NEUTRAL_RIG, rangeOf, type FaceRig } from "./rig";
import { FACE_PRESETS, expressionRig, type FacePreset } from "./presets";
import { blinkAt, blinkStarts, saccade } from "./eyes";
import { lipSyncAt } from "./lipsync";
import { faceRigAt } from "./acting";
import { muscles, displace, minCellRatio } from "./deform";
import { clampRig } from "./rig";
import { retargetBlendshapes, headFromMatrix, retargetTrack } from "./mediapipe";

let fails = 0;
const ok = (c: boolean, m: string) => { console.log(`${c ? "PASS" : "FAIL"}  ${m}`); if (!c) fails++; };
const inRange = (r: FaceRig) => RIG_KEYS.every((k) => { const [a, b] = rangeOf(k); return r[k] >= a - 1e-9 && r[k] <= b + 1e-9; });
const maxStep = (a: FaceRig, b: FaceRig, skip: RegExp) => Math.max(...RIG_KEYS.filter((k) => !skip.test(k)).map((k) => Math.abs(a[k] - b[k])));

ok(Object.keys(FACE_PRESETS).length >= 12, `${Object.keys(FACE_PRESETS).length} expressions (the 12 asked + smug, proud)`);
ok((Object.keys(FACE_PRESETS) as FacePreset[]).every((p) => inRange(expressionRig(100, [{ f: 0, expr: p }]))), "every expression stays in range");
const beats = (Object.keys(FACE_PRESETS) as FacePreset[]).map((expr, i) => ({ f: i * 20, expr }));
let worst = 0; for (let f = 1; f < 260; f++) worst = Math.max(worst, maxStep(expressionRig(f - 1, beats), expressionRig(f, beats), /^$/));
ok(worst < 0.3, `expressions blend smoothly (largest change in one frame ${worst.toFixed(3)} < 0.3)`);
ok(JSON.stringify(faceRigAt(77, { seed: 3, expr: beats })) === JSON.stringify(faceRigAt(77, { seed: 3, expr: beats })), "deterministic: same frame, same face");

const st = blinkStarts({ seed: 7 }, 3000), gaps = st.slice(1).map((s, i) => s - st[i]).filter((g) => g > 12);
ok(st.length > 15 && Math.min(...gaps) >= 50 && Math.max(...gaps) <= 160, `natural blink rhythm (${st.length} blinks in 100 s, gaps ${Math.min(...gaps).toFixed(0)}-${Math.max(...gaps).toFixed(0)} f)`);
let lop = 0; for (let f = 0; f < 3000; f++) { const b = blinkAt(f, { seed: 7 }); if (Math.abs(b.L - b.R) > 0.3) lop++; }
ok(lop > 0, `asymmetric blinks occur (${lop} frames with one lid clearly lower)`);
const sx = new Set<string>(); for (let f = 0; f < 300; f++) sx.add(saccade(f, 1).map((v) => v.toFixed(3)).join());
ok(sx.size > 20, `eyes never freeze (${sx.size} different gaze offsets in 10 s)`);

const words = [{ t: "map", f0: 10, f1: 20 }, { t: "ahoy!", f0: 22, f1: 34 }];
ok((lipSyncAt(10, words).d.press ?? 0) > 0.6, "m of 'map' closes the lips");
ok(Math.max(...[12, 13, 14, 15].map((f) => lipSyncAt(f, words).d.jaw ?? 0)) > 0.5, "the a of 'map' opens the jaw");
ok(Object.keys(lipSyncAt(60, words).d).length === 0 && (lipSyncAt(19, [words[0]]).d.jaw ?? 0) < 0.05 && !lipSyncAt(60, words).talking, "word-final p closes the lips; silent outside the words");
let lw = 0; for (let f = 6; f < 40; f++) lw = Math.max(lw, Math.abs((lipSyncAt(f, words).d.jaw ?? 0) - (lipSyncAt(f - 1, words).d.jaw ?? 0)));
ok(lw < 0.45, `jaw moves without pops (largest step ${lw.toFixed(2)})`);

const turn = (f: number) => (f < 30 ? 0 : f < 45 ? ((f - 30) / 15) * 0.8 : 0.8);
const near = [28, 29, 30, 31, 32, 33, 34, 35, 36].map((f) => faceRigAt(f, { seed: 9, headYaw: turn }).eyeL_upper);
ok(Math.max(...near) > 0.9, "a fast head turn starts with a blink");
ok(faceRigAt(32, { seed: 9, headYaw: turn }).gazeX < faceRigAt(10, { seed: 9, headYaw: turn }).gazeX - 0.2, "the eyes lead the head into the turn");
ok(faceRigAt(51, { seed: 9, events: [{ f: 50, kind: "land" }] }).eyeL_lower > 0.3, "landing squints");

const r = retargetBlendshapes({ eyeBlinkLeft: 1, jawOpen: 0.5, mouthSmileLeft: 0.6, browInnerUp: 0.4 });
ok(r.eyeL_upper === 1 && r.eyeR_upper === 0 && r.jaw > 0.5 && r.smileL > 0.6 && r.browL_inner > 0 && inRange(r), "MediaPipe: the performer's left eye blinks the character's left eye, values clamped");
ok(retargetBlendshapes({ eyeBlinkLeft: 1 }, { mirror: true }).eyeR_upper === 1, "MediaPipe: mirrored take swaps the sides");
ok(inRange(retargetBlendshapes(Object.fromEntries(["jawOpen", "eyeWideLeft", "mouthPucker", "browDownLeft", "noseSneerLeft", "tongueOut"].map((k) => [k, 5])))), "MediaPipe: wild input stays in range");
// measured on the MediaPipe sample portrait (a broad smile): it must read as happy, not angry
const smileTake = { mouthSmileLeft: 0.94, mouthSmileRight: 0.92, mouthUpperUpLeft: 0.79, mouthUpperUpRight: 0.77, browDownLeft: 0.77, browDownRight: 0.74, eyeSquintLeft: 0.73, eyeSquintRight: 0.64, eyeBlinkLeft: 0.22, eyeBlinkRight: 0.23 };
const rs = retargetBlendshapes(smileTake);
ok(rs.smileL > 0.9 && rs.browL_inner > -0.3 && rs.browL_raise > -0.3 && rs.cheekL > 0.4, `MediaPipe: a real broad smile reads as a smile (inner brow ${rs.browL_inner.toFixed(2)}, cheek ${rs.cheekL.toFixed(2)})`);
ok(retargetBlendshapes({ browDownLeft: 0.8 }).browL_inner < -0.9, "MediaPipe: a frown without a smile still lowers the brows");
ok(retargetBlendshapes({ browDownLeft: 0.3 }, { neutral: { browDownLeft: 0.3 } }).browL_inner === 0, "MediaPipe: the performer's neutral face is subtracted");
const yaw = 0.4, m = [Math.cos(yaw), 0, -Math.sin(yaw), 0, 0, 1, 0, 0, Math.sin(yaw), 0, Math.cos(yaw), 0, 0, 0, 0, 1];
ok(Math.abs(headFromMatrix(m).yaw - yaw) < 1e-6, "MediaPipe: head yaw from the transform matrix");
const tr = retargetTrack({ fps: 30, frames: [{ t: 0, blendshapes: { jawOpen: 0 }, matrix: null }, { t: 1, blendshapes: null, matrix: null }, { t: 2, blendshapes: { jawOpen: 0.6 }, matrix: null }] }, 30, 3);
ok(tr.length === 3 && tr[1].jaw >= 0 && tr[0] !== NEUTRAL_RIG, "MediaPipe: a lost face holds the last pose");

const FACE = { eyes: "lid" as const, mouth: "lens" as const, eyeScale: 1.35, mouthScale: 1.5, mouthY: 0.14, eyesY: -0.03, brows: null };
const zero = muscles(FACE, NEUTRAL_RIG, 0, 0, 1);
ok([[-0.3, 0.2], [0.1, -0.2], [0, 0.3]].every((p) => Math.hypot(...displace(zero, p as [number, number])) < 1e-9), "mesh: a neutral rig leaves the grid untouched");
const extremes = [...(Object.keys(FACE_PRESETS) as FacePreset[]).map((p) => expressionRig(100, [{ f: 0, expr: p }])),
  clampRig(Object.fromEntries(RIG_KEYS.map((k) => [k, rangeOf(k)[1]])) as FaceRig), clampRig(Object.fromEntries(RIG_KEYS.map((k) => [k, rangeOf(k)[0]])) as FaceRig)];
let presetArea = Infinity, extremeArea = Infinity, worstMove = 0;
const NP = Object.keys(FACE_PRESETS).length;
extremes.forEach((r, i) => { for (const [dx, comp] of [[0, 1], [0.2, 0.7], [-0.3, 0.5]]) {
  const a = minCellRatio(FACE, r, dx, 0, comp); if (i < NP) presetArea = Math.min(presetArea, a); else extremeArea = Math.min(extremeArea, a);
  const ms = muscles(FACE, r, dx, 0, comp); for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) worstMove = Math.max(worstMove, Math.hypot(...displace(ms, [x * 0.05, y * 0.05])));
} });
ok(presetArea > 0.7, `mesh: no visible pinch on any expression, smallest cell keeps ${(presetArea * 100).toFixed(0)} % of its area (front and turned heads)`);
ok(extremeArea > 0.5, `mesh: never folds, even with every control at its limit at once (${(extremeArea * 100).toFixed(0)} %)`);
ok(worstMove < 0.08, `mesh: largest push ${worstMove.toFixed(3)} D (< 0.08, the features never leave their place)`);

console.log(`RESULT: ${fails ? "FAIL" : "PASS"} (${fails} failed)`); process.exit(fails ? 1 : 0);
