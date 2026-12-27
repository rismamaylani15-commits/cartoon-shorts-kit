// Gelas api · THE FILM: one flying take on the seconds of the voice (words_id.json). The production sheet (production_sheet.md) has what happens on every sentence.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { FPS, st, toonFilm, type Actor, type Shot } from "../../kit/toon/player";
import { model } from "../../kit/toon/models";
import { flash, sparks } from "../../kit/toon/fx";
import { noise } from "../../kit/noise";
import type { Key } from "../../kit/drawn/perform";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { blaze, clamp, dust, ease, fume, lerp, mix, win } from "../babi_kastil/things";
import { quiet, spill } from "../merpati_bom/things";
import { plate } from "../pulpen/sets";
import { CLIFF, CUP, FRIEND, BOWL, HERO, RIM, TERMO, TOP, brink, dalam, kemah, type Camp, type Inside } from "./sets";
import { around, char, gelembung, panas, pancur, tetes, thing, uap } from "./things";
import { DALAM, MALAM, PENDAKI, TEMAN } from "./cast";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], frac = (v: number) => v - Math.floor(v);
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.05, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
const w1 = noise({ seed: 4, freq: 1 }), bump = (t: number, a: number, d = 0.4) => (t < a || t > a + d ? 0 : Math.sin((PI * (t - a)) / d));

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 23.6, 46.7], END = 61.2;
export const T = {
  roll: 3.35, edge: 4.62, clang: [5.12, 5.42, 5.75], cold: 6.0, laugh: 9.5, sweep: 12.4, lick: 14.3, char: 15.85, blup: 18.5, broom: 19.55,
  heat: 30.45, snatch: 31.75, kuli: 37.15, hundred: 39.3, steam: 41.75, sulk: 44.9,
  lift: 48.72, give: 50.5, pour: 51.35, poured: 52.4, back: 53.75, empty: 55.2, wus: 55.86, map: 57.45, fold: 59.45, set: 60.35,
};
const len = (i: number) => (START[i + 1] ?? END) - START[i];
const early = (l: ReturnType<typeof st>[]) => l.map((c, i) => (i ? { ...c, f: Math.max(l[i - 1].f - 0.42 * FPS + 4, c.f - 0.42 * FPS) } : c));
const at = (i: number, t: number, p: V3, q: V3, fov = 60) => st(t - START[i], p, q, fov);
/** a bend of a long flight */ const by = (...a: Parameters<typeof at>) => ({ ...at(...a), via: true });
/** a script on the clock of the film, for a place that begins later */
const on = (i: number, keys: Key[]): Key[] => keys.map((k) => ({ ...k, t: k.t - START[i] }));

// ---------- people ----------
const REST = { handLAt: null, handRAt: null, handR: [0.45, 0.2, 0.12] as V3, handL: [-0.45, 0.2, 0.12] as V3 }, BELLY = { handR: [0.2, 0.45, 0.5] as V3, handL: [-0.2, 0.45, 0.5] as V3 }, WARM = { handLAt: null, handRAt: null, handR: [0.24, 0.62, 0.5] as V3, handL: [-0.3, 0.62, 0.52] as V3 }, HUG = { handLAt: null, handRAt: null, handR: [-0.12, 0.62, 0.45] as V3, handL: [0.12, 0.52, 0.48] as V3 };
const shake = (p: Pose3, t: number, k: number, f = 15): Pose3 => { if (k < 0.01) return p; const a = 0.05 * k * Math.abs(Math.sin(t * f)), q = (v: V3): V3 => [v[0], v[1] + a, v[2]]; return { ...p, hips: q(p.hips), handL: q(p.handL), handR: q(p.handR), head: { ...p.head, tilt: (p.head?.tilt ?? 0) + 0.05 * k * Math.sin(t * f * 0.5) } }; };
/** a shiver from side to side */
const cold = (p: Pose3, t: number, k: number): Pose3 => { if (k < 0.01) return p; const a = 0.022 * k * Math.sin(t * 52), q = (v: V3): V3 => [v[0] + a, v[1], v[2]]; return { ...p, hips: q(p.hips), handL: q(p.handL), handR: q(p.handR) }; };
const hold = (m: THREE.Object3D, h: V3, tilt = 0, yaw = 0, z = 0.05) => { m.position.set(h[0] / 2, h[1] / 2, h[2] / 2 + z); m.rotation.set(0, yaw, tilt); };
const gateMesh = (g: THREE.Group, geo: THREE.BufferGeometry, p: V3, color: string) => { const m = quiet(new THREE.Mesh(geo, toon({ color, glow: 1, fog: 0, side: THREE.DoubleSide }))); m.position.set(...p); g.add(m); g.userData.gate = m; return m; };

// ---------- the cup ----------
/** the camera at the foot of the cup: the first frame of the film and its last */
const LICK: [V3, V3] = [[0.06, 0.42, 1.16], [-0.14, 0.7, -0.05]];
const SCORCH = "#fbf5eb";
/** the paper cup with its water and its scorched brim. level 0..1, burnt 0..1 */
const cawan = () => {
  const g = new THREE.Group(), body = thing("cangkir", [0, 0, 0], 0, 1, 3), brown = toon({ color: SCORCH }), rim = thing("gosong", [0, 0.2585, 0], 0, 1, 1.4, { scorch: brown }), water = thing("air", [0, 0.2, 0], 0, 1, 1.4, { water_blue: toon({ color: "#8ed6f7", spec: 0.8, glow: 0.62 }) }), base = thing("alas", [0, 0.018, 0], 0, 1, 1.2, { paper: toon({ color: "#f3e2dc", glow: 0.45 }) }); for (const o of [water, base]) o.traverse(quiet); g.add(body, rim, water, base);
  return Object.assign(g, { water, set: (level: number, burnt: number) => { const y = 0.018 + 0.2 * level, r = 0.081 + (0.027 * (y - 0.016)) / 0.24; water.position.y = y; water.scale.set(r, 1, r); water.visible = level > 0.01; rim.visible = burnt > 0.01; rim.scale.set(1, 0.25 + 0.75 * ease(burnt), 1); char(brown, SCORCH, burnt * 1.4); } });
};
const fireLamp = (t: number, k: number) => ({ pos: [0, 0.5, 0.25] as V3, color: "#ff9440", strength: (0.72 + 0.06 * w1(t * 3, 0)) * k, reach: 3.6 });

// ---------- 0 · the camp ----------
/** the pot: it lies on its side, rolls to the brink, falls */
const POT0: V3 = [-1.42, 0.232, 0.12], LIPX = brink(0.35) + 0.12;
/** where the pot strikes the rocks on its way down */
const STEPS: V3[] = [[LIPX, 0.232, 0.35], ...CLIFF];
export const pot = (t: number): { p: V3; a: number } => {
  const k = clamp((t - T.roll) / (T.edge - T.roll)), e = k ** 1.25, x = mix(POT0[0], LIPX, e), z = mix(POT0[2], 0.35, e); if (k < 1) return { p: [x, POT0[1], z], a: (POT0[0] - x) / 0.232 };
  const u = t - T.edge, a = (POT0[0] - LIPX) / 0.232 + 8 * u, S = [T.edge, ...T.clang], i = S.filter((s) => s <= t).length - 1; if (i < T.clang.length) { const q = (t - S[i]) / (S[i + 1] - S[i]), A = STEPS[i], B = STEPS[i + 1], b = lerp(A, B, q); return { p: [b[0], b[1] + (i ? 1.5 : 0.75) * q * (1 - q), b[2]], a }; }
  const w = t - S[i], c = STEPS[i]; return { p: [c[0] - 1.6 * w, c[1] + 0.8 * w - 4.9 * w * w, c[2]], a };
};
const malam: Shot = {
  len: len(0), set: "kemah", look: () => MALAM, focus: [0, 0.8, -0.3], r: 4.5, enter: 0, swoop: true, gate: { at: [0, CUP[1] + 0.235, 0], face: [0, 0.93, 0.37], near: 0.14, fly: 1.4, from: 0.4 }, hits: [{ t: T.clang[0], px: 7 }, { t: T.blup, px: 8 }],
  cam: early([
    at(0, 0, ...LICK, 56), at(0, 1.5, [0.12, 1.25, 3.2], [0.02, 0.92, -0.3], 60), at(0, 3.9, [-0.55, 1.15, 2.35], [-1.7, 0.72, -0.4], 60), at(0, 4.95, [-6.7, 1.0, 3.3], [-2.95, -0.6, 0.35], 64), at(0, 6.15, [-0.35, 1.02, 1.75], [-0.52, 0.93, -0.35], 55), at(0, 8.3, [0.1, 0.92, 1.0], [0, 0.58, 0], 52),
    at(0, 10.0, [0.62, 1.05, 1.95], [0.55, 0.88, -0.35], 58), at(0, 12.75, [0.22, 1.22, 3.1], [0.04, 0.88, -0.3], 59), at(0, 14.4, [0.16, 0.42, 1.05], [0, 0.5, 0], 54), at(0, 15.95, [0.12, 0.98, 0.82], [0, 0.68, 0], 54), at(0, 18.35, [-0.1, 1.14, 1.35], [0.03, 0.8, -0.1], 56), at(0, 20.0, [0.12, 1.16, 3.05], [0.02, 0.88, -0.3], 59), at(0, 21.8, [-0.12, 1.2, 1.6], [-0.27, 0.93, -0.3], 55),
  ]),
  actors: [
    { style: PENDAKI, fix: (p, t) => cold(p, t, win(t, T.cold, T.cold + 0.2) * (1 - win(t, 7.6, 7.9))), script: { seed: 3, keys: [
      { t: 0, at: D(HERO[0], HERO[2]), turn: 0.2, ...WARM, lean: [0.06, 0.1], face: F("dot", "grin", [0.6, 0.4], 0, 0.1) }, { t: 1.3, handL: [-0.72, 0.75, 0.45], face: F("arc", "grin", [0, 0], 0, 0.11) }, { t: 2.5, face: F("lid", "smirk", [0.3, 0], 0, 0.09) },
      { t: T.roll - 0.25, turn: -0.5, ...REST, lean: [0, 0], face: F("O", "o", [-0.9, 0.3], -0.2, 0.14), k: 1.6 }, { t: T.roll + 0.3, at: D(-1.7, -0.2), run: true, stepT: 0.17, turn: -1.1, handR: [0.86, 0.9, 0.5], handL: [-0.5, 0.7, 0.4], lean: [-0.12, 0.1], face: F("ring", "gnash", [-0.9, 0.3], -0.3, 0.14), k: 1.5 }, { t: T.edge + 0.1, turn: -1.1, handR: [0.95, 1.05, 0.4], handL: [-0.62, 1.1, 0.2], face: F("ring", "o", [-0.9, 0.8], -0.3, 0.15), k: 1.5 }, { t: 5.35, ...REST, lean: [0, 0.05], face: F("lid", "frown", [-0.4, 0.6], -0.2, 0.06) },
      { t: 5.55, at: D(HERO[0], HERO[2]), stepT: 0.16, turn: 0, face: F("lid", "frown", [0.2, 0.3], -0.2, 0.06) }, { t: T.cold + 0.05, ...HUG, face: F("line", "gnash", [0, 0], -0.2, 0.09) }, { t: 7.3, ...HUG, lean: [0.06, 0.1], face: F("lid", "wavy", [0.8, 0.6], -0.2, 0.09) }, { t: 8.15, ...WARM, turn: 0.2, face: F("dot", "line", [0.7, 0.6], -0.1, 0.08) },
      { t: 9.6, lean: [0, 0], face: F("lid", "line", [0.9, 0], 0.1, 0.03) }, { t: 11.4, handR: [0.3, 0.5, 0.45], handL: [-0.3, 0.5, 0.45], face: F("lid", "smirk", [0, 0], 0, 0.07) }, { t: 13.2, handL: [-0.55, 0.95, 0.45], face: F("lid", "smirk", [0.6, 0.3], 0, 0.09) }, { t: T.lick, ...WARM, lean: [0.06, 0.12], face: F("dot", "line", [0.6, 0.5], 0, 0.08) }, { t: T.char, handR: [0.3, 1.0, 0.45], handL: [-0.32, 1.0, 0.45], face: F("O", "wavy", [0.6, 0.5], -0.2, 0.13), k: 1.5 },
      { t: 17.75, lean: [0.1, 0.2], ...REST, face: F("O", "o", [0.6, 0.5], -0.1, 0.13) }, { t: T.blup + 0.05, lean: [-0.05, -0.12], handR: [0.6, 1.15, 0.3], handL: [-0.6, 1.15, 0.3], face: F("shine", "o", [0.5, 0.4], -0.1, 0.15), k: 1.9 }, { t: 19.1, lean: [0, 0], handR: [0.7, 1.55, 0.2], handL: [-0.7, 1.55, 0.2], face: F("arc", "teeth", [0, 0], 0, 0.12), k: 1.5 }, { t: 20.15, ...REST, handL: [-0.78, 0.8, 0.45], face: F("lid", "grin", [0.6, 0.2], 0, 0.1) }, { t: 21.55, ...HUG, face: F("lid", "smirk", [0, 0], 0, 0.1), k: 1.4 }, { t: 22.15, handL: [-0.72, 0.85, 0.45], face: F("lid", "smirk", [0.7, 0.5], 0, 0.11), k: 1.5 },
    ] } },
    { style: TEMAN, fix: (p, t) => shake(cold(p, t, win(t, T.cold, T.cold + 0.2) * (1 - win(t, 7.6, 7.9))), t, win(t, T.laugh, T.laugh + 0.2) * (1 - win(t, 12.0, 12.3))), script: { seed: 8, keys: [
      { t: 0, at: D(FRIEND[0], FRIEND[2]), turn: -0.2, ...REST, face: F("lid", "line", [-0.6, 0.3], 0.1, 0.05) }, { t: 1.6, handR: [0.12, 0.85, 0.5], face: F("dot", "o", [-0.6, 0.4], -0.1, 0.11) }, { t: T.roll, ...REST, turn: -0.4, face: F("O", "o", [-0.9, 0], -0.1, 0.13) }, { t: T.clang[0], handR: [0.32, 1.25, 0.3], handL: [-0.32, 1.25, 0.3], face: F("line", "gnash", [0, 0], -0.2, 0.08), k: 1.8 }, { t: T.cold, ...HUG, turn: -0.1, face: F("line", "wavy", [0, 0], -0.2, 0.09) }, { t: 7.7, ...REST, face: F("dot", "smile", [-0.7, 0.5], 0, 0.08) },
      { t: 8.6, handR: [0.5, 0.5, 0.45], handL: [-0.55, 0.85, 0.4], face: F("dot", "smirk", [-0.7, 0.4], 0, 0.09) }, { t: T.laugh, lean: [0, -0.15], head: { tilt: 0.07 }, face: F("arc", "teeth", [0, 0], 0, 0.12), k: 1.6 }, { t: 11.3, lean: [-0.05, 0.05], handR: [0.6, 0.6, 0.5], head: { tilt: -0.04 }, face: F("arc", "teeth", [-0.5, 0], 0, 0.12) }, { t: T.sweep, lean: [0, 0.08], head: { tilt: 0 }, handR: [0.34, 0.42, 0.6], handL: [-0.42, 0.95, 0.5], face: F("lid", "grin", [-0.3, 0], 0, 0.11), k: 1.4 },
      { t: T.lick, lean: [0, 0], handR: [0.45, 0.42, 0.5], handL: [-0.5, 0.95, 0.42], face: F("lid", "smirk", [-0.7, 0.4], 0, 0.1) }, { t: T.char + 0.3, face: F("arc", "grin", [0, 0], 0, 0.11) }, { t: 17.7, lean: [-0.08, 0.14], face: F("dot", "o", [-0.7, 0.5], -0.1, 0.12) }, { t: T.blup + 0.08, lean: [0.06, -0.14], face: F("ring", "o", [-0.5, 0.4], -0.3, 0.16), k: 1.9 }, { t: T.broom, handR: [0.55, 0.35, 0.2], handL: [-0.55, 0.35, 0.2], lean: [0, 0.05], face: F("ring", "o", [-0.6, 0.4], -0.3, 0.17), k: 1.4 }, { t: 21.5, handR: [0.62, 0.95, 0.4], handL: [-0.62, 0.95, 0.4], face: F("ring", "wavy", [0, 0], -0.3, 0.15), k: 1.5 },
    ] } },
  ],
  build: (g, set) => {
    const u = set.userData as unknown as Camp, cup = cawan(), pan = thing("panci", POT0, 0, 1, 3, { steel_pot: toon({ color: "#dfe6f4", shade: "#8f9cc8", spec: 0.7, glow: 0.12 }) }), broom = thing("sapu", [0, 0, 0], 0, 1, 3), tray = thing("pengki", [0, 0, 0], 0, 0.72, 3, { bag_blue: toon({ color: "#5fa8f0" }) }), steam = fume([0, RIM - 0.02, 0], [0.08, 0.7, 0], 0.095, 12, { top: "#ffffff", low: "#cfd6f0", rate: 0.55 }), drops = spill(26, { from: [0, RIM - 0.03, 0], spread: 0.03, v: [0.35, 2.3], size: 0.016, color: "#a9e2fb", floor: null, drop: true }), bub = gelembung(16, [-0.07, 0.07], [0, 0.02], [-0.06, 0.06], 0.017, 6), puffs = [0, 1].map((i) => fume([0, 0, 0], [0.16, 0.1, 0.25], 0.07, 4, { top: "#ffffff", low: "#c9d0f0", rate: 0.9, seed: 7 + i })), spark = sparks({ n: 18, v: 1.1, dir: [0, 1, 0], seed: 3, life: 1.1, loop: true }), clink = T.clang.map((_, i) => dust([CLIFF[i][0], CLIFF[i][1] - 0.15, CLIFF[i][2] + 0.1], 0.45, 8, { life: 0.7, seed: 3 + i })), shed = dust([0.85, 0.1, 0.65], 0.3, 8, { life: 0.8, seed: 8 });
    spark.position.set(0, 0.3, 0); spark.scale.setScalar(0.42); pan.rotation.order = "ZXY"; g.add(cup, pan, broom, tray, steam, drops, bub, ...puffs, spark, ...clink, shed); gateMesh(g, new THREE.CircleGeometry(0.1, 40).rotateX(-PI / 2), [0, CUP[1] + 0.232, 0], "#8ed6f7");
    return (t, p) => {
      const [h, f] = p, boil = win(t, T.blup - 0.05, T.blup + 0.25);
      cup.position.set(...CUP); cup.set(0.95 + 0.02 * boil * Math.sin(t * 21), (t - T.char) / 1.4); if (boil) cup.rotation.z = 0.012 * boil * Math.sin(t * 34);
      const q = pot(t); pan.position.set(...q.p); pan.rotation.set(PI / 2, 0, q.a); pan.visible = q.p[1] > -13; T.clang.forEach((c, i) => clink[i].at(t - c));
      const lick = win(t, T.lick, T.lick + 0.6); u.fire.at(t, 0.82 + 0.3 * lick - 0.1 * win(t, 17.4, 18.2)); around(u.fire); spark.at(t);
      // broom and dustpan, ready for the ash; they fall when the water boils
      const e = Math.max(0, t - T.broom - 0.1), sw = win(t, T.sweep, T.sweep + 0.2) * (1 - win(t, 13.9, 14.2)); if (e <= 0) { hold(broom, f.handL, 0.12 + 0.35 * sw * Math.sin(t * 11)); hold(tray, f.handR, 0, 0, 0.08); tray.rotation.x = 0.25; fell.b = m2(f.handL); fell.p = m2(f.handR); } else { const yb = Math.max(BROOM[1], fell.b[1] - 4.9 * e * e), yp = Math.max(TRAY[1], fell.p[1] - 4.9 * e * e), k = clamp((fell.b[1] - yb) / Math.max(0.1, fell.b[1] - 0.05)); broom.position.set(mix(fell.b[0], BROOM[0], k), yb, mix(fell.b[2] + 0.05, BROOM[2], k)); broom.rotation.set(-1.45 * k, 0, 0.12 + 0.5 * k); const kt = clamp(e / 0.33); tray.position.set(mix(fell.p[0], TRAY[0], kt), yp, mix(fell.p[2] + 0.08, TRAY[2], kt)); tray.rotation.set(0.25 * (1 - kt), -0.4 * kt, 0); } shed.at(t - T.broom - 0.45);
      // it boils: a bubble bursts, steam
      bub.position.set(0, CUP[1] + 0.205, 0); bub.at(t, 0.25 * win(t, 17.3, 18) + 0.75 * boil, 2.2); drops.at(t - T.blup); steam.at(t, 0.35 * win(t, 16.8, 17.6) + 0.65 * boil, t - 16.8);
      [h, f].forEach((o, i) => { puffs[i].position.set(o.hips[0] / 2 + (i ? -0.05 : 0.05), o.hips[1] / 2 + 0.36, o.hips[2] / 2 + 0.27); puffs[i].at(t, 0.8 * win(t, T.cold, T.cold + 0.3) * (1 - win(t, 7.9, 8.3)), t - T.cold); });
      return [fireLamp(t, 1 + 0.15 * lick), { pos: [2.65, 0.6, -2.6], color: "#ffb45a", strength: 0.5, reach: 1.5 }, { pos: [-0.6, 2.6, -4.2], color: "#86a8ff", strength: 0.5, reach: 5.5 }];
    };
  },
};
/** where the broom and the dustpan leave his hands (the pose at that moment, kept while he still holds them) */
const TRAY: V3 = [0.6, 0.045, 0.62], BROOM: V3 = [1.12, 0.05, 0.78];
const fell: { b: V3; p: V3 } = { b: [0.9, 0.9, 0], p: [0.35, 0.6, 0] };

// ---------- 1 · inside the cup ----------
const LOOP = [0, 1].map((i) => { const a = i ? 4.6 : -2.3, b = i ? 1.85 : 0.15; return new THREE.CatmullRomCurve3(([[a, 0.95, -1.7], [(a + b) / 2, 0.75, -1.1], [b, 1.0, -0.7], [b, 3.4, -0.75], [b, 6.2, -0.75], [b, 8.35, -0.8], [(a + b) / 2, 8.65, -1.2], [a, 8.2, -1.8], [a, 5.6, -1.9], [a, 3, -1.9]] as V3[]).map((v) => new THREE.Vector3(...v)), true, "centripetal"); });
export const CREW = 6, ROUND = 5.4, GRAB = 0.135, SURF = 0.5;
/** where drop j of loop i is at t (s of the film) */
const lap = (i: number, j: number, t: number) => (t - START[1]) / ROUND + j / CREW + i * 0.5 / CREW + 0.03;
/** the first time after the steam begins that it comes to the top */
export const bursts = [0, 1].flatMap((i) => Array.from({ length: CREW }, (_, j) => { const k = lap(i, j, T.steam); return T.steam + (Math.ceil(k - SURF) + SURF - k) * ROUND; }));
const KULI: V3 = [-2.05, 0.6, 1.35], HOLE: V3 = [-2.7, 11.4, 1.6];
const isi: Shot = {
  len: len(1), set: "dalam", look: () => DALAM, focus: [0.8, 4.5, -1], r: 11, enter: 0.6, swoop: true, gate: { at: HOLE, face: [0, 0, 1], near: 0.7, fly: 1.2, from: 0.35 }, hits: [{ t: T.heat + 0.2 - START[1], px: 8 }],
  cam: early([
    at(1, 23.6, [1.0, 10.2, 7.4], [1.0, 7.6, -1], 62), at(1, 25.1, [-2.9, 3.9, 6.4], [-3.5, 3.4, -2.5], 60), at(1, 27.1, [0.9, 1.0, 4.4], [0.9, -0.05, -0.6], 60), at(1, 30.0, [1.0, 1.0, 7.4], [1.0, 0.75, -0.6], 60), at(1, 33.0, [1.0, 5.4, 6.2], [1.0, 5.7, -0.8], 60), at(1, 34.25, [2.9, 3.5, 5.6], [3.1, 3.0, -1.8], 61), at(1, 36.1, [-1.95, 1.05, 5.2], [-2.15, 1.05, 1.0], 56),
    at(1, 39.0, [-3.4, 3.1, 3.4], [-3.75, 2.75, -2.5], 58), at(1, 41.6, [1.0, 9.9, 6.6], [1.0, 9.1, -0.8], 60), at(1, 43.4, [0.9, 13.2, 8.6], [0.9, 13.6, -1], 60), at(1, 44.8, [0.4, 5.2, 17.0], [0.3, 5.0, -1], 64),
  ]),
  actors: [],
  build: (g, set) => {
    const u = set.userData as unknown as Inside, crew = [0, 1].flatMap((i) => Array.from({ length: CREW }, (_, j) => { const d = tetes(["kerja", "senang", "kaget"]), h = panas(); d.scale.setScalar(0.6); g.add(d, h); return { d, h, i, j }; })), kuli = tetes(["capek", "kaget", "kerja"], true), hot = panas(), fizz = [gelembung(44, [-2.6, 5.4], [0.2, TOP - 0.1], [-3.4, -1.9], 0.1, 3), gelembung(20, [-0.6, 2.8], [0.1, TOP - 0.1], [-0.4, 0.3], 0.13, 5)], cloudy = Array.from({ length: 9 }, (_, i) => { const c = uap(i); g.add(c); return c; }), mist = fume([1, TOP + 0.1, -1], [0, 5, 0], 1.5, 18, { top: "#ffffff", low: "#cfe0f2", rate: 0.22, seed: 9 }), hop = [0, 1].map((i) => spill(14, { from: [i ? 1.85 : 0.15, 0.05, -0.6], spread: 0.2, v: [1.2, 3], size: 0.07, color: "#ffb03a", glow: 0.8, floor: null })), sweat = spill(8, { from: [KULI[0] + 0.5, KULI[1] + 1.0, KULI[2] + 0.4], spread: 0.1, v: [0.8, 1.6], size: 0.06, color: "#d8f3ff", floor: 0.03 }), P = new THREE.Vector3();
    kuli.scale.setScalar(0.62); g.add(kuli, hot, ...fizz, mist, ...hop, sweat); const s = new THREE.Shape(); for (let i = 0; i <= 90; i++) { const a = (i / 90) * 2 * PI, r = 1.15 + 0.28 * Math.abs(Math.sin(a * 3.5 + 0.4)); s[i ? "lineTo" : "moveTo"](Math.cos(a) * r * 1.15, Math.sin(a) * r); } gateMesh(g, new THREE.ShapeGeometry(s), HOLE, "#eef6ff"); const G = g.userData.gate as THREE.Mesh, fluff = Array.from({ length: 9 }, (_, i) => { const c = uap(i + 3); c.children[c.children.length - 1].visible = false; const a = (i / 9) * 2 * PI; c.position.set(HOLE[0] + Math.cos(a) * 1.5, HOLE[1] + Math.sin(a) * 1.3, HOLE[2] - 0.12); c.scale.setScalar(0.95); g.add(c); return c; }), lid = uap(5); lid.children[lid.children.length - 1].visible = false; lid.position.set(HOLE[0], HOLE[1], HOLE[2] + 0.12); g.add(lid);
    return (b) => {
      const t = b + START[1]; fizz[0].at(t, 0.5 + 0.5 * win(t, 38, 40), 0.22); fizz[1].at(t, 0.4 + 0.6 * win(t, 38, 40), 0.3); u.bed.at(t * 0.5, 1); mist.at(t, 0.85);
      // the thermometer: up to a hundred, and not one degree more
      const deg = mix(1.05, 1.98, win(t, 24.2, 31) * 0.55 + 0.45 * win(t, 33, 39)), push = win(t, T.hundred, T.hundred + 0.3) * (1 - win(t, 42, 43)); u.column.scale.set(1 + 0.06 * push * Math.sin(t * 40), deg - 0.02 * push * Math.abs(Math.sin(t * 13)), 1); u.mark.scale.setScalar(1.05 * (1 + 0.22 * bump(t, 25.75, 0.5) + 0.1 * bump(t, 26.3, 0.4)));
      // the flames lick the paper, and give up
      const sulk = win(t, T.sulk, T.sulk + 0.35); u.flames.forEach((f, i) => { const k = f.userData.k as number, a = Math.abs(Math.sin(t * 3.1 + i * 1.3)); f.scale.set(k * (1 + 0.07 * w1(t * 3, i)), k * (0.96 + 0.13 * a) * (1 - 0.26 * sulk), k); f.rotation.z = 0.08 * w1(t * 1.5, i * 4) + 0.05 * sulk; f.position.y = -0.42 - 2.6 * k * 1.06 - 0.12 * sulk; f.face.set(sulk > 0.5 ? "cemberut" : t > 28 ? "kerja" : "nakal"); });
      crew.forEach(({ d, h, i, j }, n) => {
        const k = frac(lap(i, j, t)), late = t >= bursts[n], since = t - bursts[n], c = LOOP[i]; c.getPointAt(k, P); const up = win(k, GRAB - 0.03, GRAB) * (1 - win(k, SURF, SURF + 0.04)), pop = late ? 1 - clamp(since / 0.18) : 1;
        d.visible = pop > 0; d.position.set(P.x, P.y + 0.05 * Math.sin(t * 6 + n), P.z); d.scale.set(0.6 * pop * (1 + 0.05 * Math.sin(t * 9 + n)), 0.6 * pop * (1 - 0.05 * Math.sin(t * 9 + n)), 0.6 * pop); d.rotation.z = 0.12 * Math.sin(t * 4 + n) + (k > 0.62 && k < 0.95 ? 0.18 * (i ? -1 : 1) : 0); d.pose(up, t + n); d.face.set(k < GRAB - 0.05 ? "senang" : k < GRAB + 0.03 ? "kaget" : k < SURF ? "kerja" : "senang");
        // its ball: out of the flames, through the paper, into its hands; at the top it flies off
        const a = (k - (GRAB - 0.075)) / 0.075, top = (k - SURF) / 0.3, from: V3 = [i ? 1.85 : 0.15, -0.75, -0.35], to: V3 = [P.x, P.y + 1.42, P.z + 0.42]; h.visible = !late && a > 0 && top < 1 && t - (k - GRAB + 0.075) * ROUND >= START[1] - 3;
        if (!h.visible) return; const q = a < 1 ? lerp(from, [to[0], to[1], to[2]], ease(a)) : top > 0 ? [to[0] + 0.8 * top, to[1] + 10.5 * top, to[2] + 0.4 * top] as V3 : to; h.position.set(q[0], q[1] + (a < 1 ? 0.8 * Math.sin(PI * clamp(a)) : 0), q[2]); h.rotation.z = 0.2 * Math.sin(t * 8 + n); h.scale.setScalar(a < 1 ? 0.5 + 0.45 * a : 0.95);
      });
      hop.forEach((m, i) => { let near = 99; for (let j = 0; j < CREW; j++) { const k = frac(lap(i, j, t) - (GRAB - 0.05)); near = Math.min(near, k * ROUND); } m.at(near < 0.8 ? near + 0.001 : -1); });
      // drops turn into steam at the top, and the heat flies away with them
      const order = bursts.map((b0, n) => ({ b0, n })).sort((x, y) => x.b0 - y.b0).slice(0, cloudy.length); cloudy.forEach((c, m) => { const { b0, n } = order[m], a = t - b0, i = n < CREW ? 0 : 1; c.visible = a > 0; if (a <= 0) return; LOOP[i].getPointAt(SURF, P); const e = ease(a / 0.35); c.position.set(P.x + (m % 3 - 1) * 0.5 * Math.min(1, a) + 0.45 * w1(a * 0.8, m * 5), P.y + 0.5 + 2.5 * a + 0.25 * a * a, P.z + 0.5); c.scale.setScalar(0.25 + 0.72 * e); c.fade(Math.min(1, a * 8)); const h = crew[n].h; h.visible = true; h.position.set(c.position.x, c.position.y + 0.95 * e, c.position.z - 0.1); h.scale.setScalar(0.85); h.rotation.z = 0.15 * Math.sin(t * 6 + m); });
      // the porter who never rests
      const got = t - T.kuli, go = ease((t - 38.15) / 1.1); kuli.position.set(KULI[0] + 0.5 * go, KULI[1] - 0.05 * bump(t, T.kuli, 0.35) + 7.6 * go, KULI[2] - 1.4 * go); kuli.visible = go < 1; kuli.scale.set(0.62 * (1 + 0.035 * Math.sin(t * (got < 0 ? 5 : 12))), 0.62 * (1 - 0.045 * Math.sin(t * (got < 0 ? 5 : 12))), 0.62); kuli.pose(win(t, T.kuli - 0.12, T.kuli), t); kuli.face.set(got < -0.15 ? "capek" : got < 0.55 ? "kaget" : "kerja"); sweat.at(got < 0 ? frac((t - 36.0) / 0.7) * 0.7 * (t > 36 ? 1 : -1) : -1);
      const o = clamp((got + 0.62) / 0.62); hot.visible = o > 0 && go < 1; const K = kuli.position; hot.position.set(K.x + 0.5 * (1 - o), mix(-0.8, K.y + 1.48, ease(o)) + 0.9 * Math.sin(PI * o), K.z + 0.45); hot.scale.setScalar(0.6 + 0.35 * o); hot.rotation.z = 0.2 * Math.sin(t * 8);
      const w = win(t, 45.05, 45.6); lid.visible = w > 0 && t < 46.1; lid.fade(w * (1 - win(t, 45.8, 46.05))); lid.scale.setScalar(1.55 * w + 0.01); G.visible = w > 0.5; G.scale.setScalar(Math.max(0.01, w)); fluff.forEach((c, i) => { c.visible = w > 0; const a = (i / 9) * 2 * PI + 0.1 * Math.sin(t + i); c.position.set(HOLE[0] + Math.cos(a) * 1.5 * w, HOLE[1] + Math.sin(a) * 1.3 * w - 1.5 * (1 - w), HOLE[2] - 0.12); c.scale.setScalar(0.95 * w + 0.01); c.fade(w); });
      return [{ pos: [0.5, -0.6, 1.4], color: "#ff8a32", strength: 0.45 + 0.05 * w1(t * 3, 0), reach: 3.2 }];
    };
  },
};

// ---------- 2 · the camp again: the cup runs dry ----------
const grip = (h: V3, side = 0): V3 => [h[0] / 2 + side, h[1] / 2 - 0.13, h[2] / 2 + 0.05];
const HOLD: V3 = d2([-0.1, CUP[1] + 0.14, 0.02]), PUT: V3 = d2([0.1, CUP[1] + 0.14, 0.02]);
const habis: Shot = {
  len: len(2), set: "kemah", look: () => MALAM, focus: [0, 0.8, -0.3], r: 4.5, enter: 0.3, swoop: true, hits: [{ t: T.wus - START[2], px: 22 }],
  cam: early([
    at(2, 46.7, [0.05, 1.2, 1.5], [-0.05, 0.78, -0.1], 56), at(2, 48.0, [0.06, 1.16, 0.62], [0, 0.6, 0], 52), at(2, 49.6, [0.08, 1.2, 2.95], [0.02, 0.88, -0.3], 59), at(2, 51.4, [0.95, 1.12, 2.15], [0.86, 0.68, -0.1], 58), at(2, 53.3, [0.12, 1.14, 2.9], [0.04, 0.84, -0.3], 58), at(2, 55.1, [0.05, 1.28, 0.55], [0, 0.55, 0], 52), at(2, 56.05, [0.06, 1.18, 3.05], [0.02, 0.94, -0.3], 60), at(2, 57.85, [-0.12, 1.1, 2.65], [-0.1, 0.9, -0.3], 58), at(2, 59.75, [0.04, 1.02, 2.35], [-0.06, 0.84, -0.2], 57), at(2, END - 0.25, ...LICK, 56),
  ]),
  actors: [
    { style: PENDAKI, script: { seed: 3, keys: on(2, [
      { t: 46.7, at: D(HERO[0], HERO[2]), turn: 0.2, ...WARM, lean: [0.08, 0.14], face: F("dot", "line", [0.7, 0.6], 0, 0.08) }, { t: 47.6, handL: [-0.55, 0.95, 0.45], face: F("lid", "line", [0, 0], 0.1, 0.06) }, { t: 48.35, handL: [-0.5, 0.6, 0.5], handLAt: HOLD, face: F("O", "o", [0.6, 0.5], -0.1, 0.12), k: 1.7 }, { t: T.lift + 0.05, handLAt: null, handL: [-0.62, 0.98, 0.5], lean: [0, 0], face: F("lid", "smirk", [0.2, 0], 0, 0.1), k: 1.5 },
      { t: 49.9, handL: [-0.86, 0.9, 0.45], turn: 0.3, face: F("dot", "smile", [0.9, 0], 0, 0.09) }, { t: T.give + 0.3, ...REST, turn: 0.15, face: F("lid", "smile", [0.8, 0.2], 0, 0.08) }, { t: 52.6, face: F("dot", "line", [0.8, 0.4], -0.1, 0.1) }, { t: 53.6, lean: [0.08, 0.05], handL: [-0.8, 1.05, 0.45], handR: [0.5, 1.0, 0.35], face: F("ring", "o", [0.7, 0.5], -0.3, 0.15), k: 1.7 }, { t: 54.9, face: F("ring", "wavy", [0.6, 0.6], -0.3, 0.14) },
      { t: T.wus, lean: [-0.08, -0.2], handR: [0.6, 1.3, 0.25], handL: [-0.45, 1.3, 0.35], face: F("ring", "o", [0, 0], -0.3, 0.17), k: 2 }, { t: 56.75, lean: [0, 0.05], ...REST, face: F("lid", "frown", [0.5, 0.7], -0.2, 0.07) }, { t: T.map - 0.35, turn: 0, handR: [0.3, 0.45, 0.3], handL: [-0.3, 0.45, 0.3], face: F("dot", "line", [0, 0.5], 0, 0.08) }, { t: T.map, handR: [0.6, 0.42, 0.55], handL: [-0.6, 0.42, 0.55], face: F("dot", "o", [0, 0.7], -0.1, 0.12), k: 1.5 }, { t: 58.55, turn: 0.2, face: F("lid", "line", [0.9, 0], 0, 0.09) },
      { t: T.fold - 0.15, turn: 0.1, handR: [0.24, 0.7, 0.55], handL: [-0.24, 0.7, 0.55], face: F("lid", "grin", [0, 0.4], 0, 0.11), k: 1.5 }, { t: 59.95, handR: [0.3, 0.5, 0.4], handL: [-0.4, 0.7, 0.5], handLAt: HOLD, lean: [0.08, 0.1], face: F("arc", "grin", [0, 0], 0, 0.11), k: 1.4 }, { t: T.set + 0.15, handLAt: null, ...WARM, lean: [0.06, 0.1], face: F("dot", "grin", [0.6, 0.4], 0, 0.1) },
    ]) } },
    { style: TEMAN, fix: (p, b) => { const t = b + START[2]; return shake(p, t, 0.6 * win(t, 53.9, 54.1) * (1 - win(t, 55, 55.3)), 11); }, script: { seed: 8, keys: on(2, [
      { t: 46.7, at: D(FRIEND[0], FRIEND[2]), turn: -0.2, ...REST, face: F("dot", "o", [-0.7, 0.5], -0.1, 0.11) }, { t: T.lift, face: F("O", "smile", [-0.7, 0], -0.1, 0.12) }, { t: 49.7, handR: [0.84, 0.95, 0.5], handL: [-0.4, 0.8, 0.4], face: F("shine", "grin", [-0.8, 0], -0.1, 0.13), k: 1.5 }, { t: T.give + 0.15, turn: 0.1, handR: [0.3, 0.42, 0.62], handL: [-0.45, 0.2, 0.12], face: F("lid", "grin", [0, 0], 0, 0.11) }, { t: T.pour - 0.25, handR: [-0.66, 0.78, 0.66], handL: [-0.5, 0.15, 0.05], lean: [0.04, 0.1], face: F("dot", "smile", [0.7, 0.7], 0, 0.09) },
      { t: T.poured + 0.1, handR: [0.35, 0.42, 0.62], handL: [-0.45, 0.2, 0.12], lean: [0, 0], turn: -0.15, face: F("arc", "grin", [0, 0], 0, 0.11) }, { t: 53.15, handRAt: PUT, lean: [-0.06, 0.08], face: F("lid", "smirk", [-0.7, 0.5], 0, 0.09), k: 1.2 }, { t: T.back + 0.1, handRAt: null, ...BELLY, lean: [0, -0.06], face: F("lid", "grin", [-0.4, 0], 0, 0.12), k: 1.4 }, { t: 55.1, lean: [-0.04, 0.12], face: F("dot", "smirk", [-0.7, 0.6], 0, 0.1) },
      { t: T.wus, lean: [0.08, -0.22], handR: [0.55, 1.35, 0.25], handL: [-0.55, 1.35, 0.25], face: F("ring", "o", [0, 0], -0.3, 0.17), k: 2 }, { t: 56.8, ...REST, lean: [0, 0.04], face: F("ring", "line", [-0.6, 0.7], -0.3, 0.13) }, { t: 57.6, turn: -0.35, lean: [-0.08, 0.05], face: F("dot", "line", [-0.9, 0.3], -0.1, 0.1) }, { t: 58.7, face: F("lid", "line", [-0.9, -0.1], 0, 0.09) }, { t: T.fold, handR: [0.3, 1.0, 0.4], handL: [-0.3, 1.0, 0.4], face: F("ring", "o", [-0.8, 0.3], -0.3, 0.16), k: 1.7 }, { t: 60.4, ...REST, turn: -0.2, face: F("lid", "line", [-0.6, 0.3], 0.1, 0.05) },
    ]) } },
  ],
  build: (g, set) => {
    const u = set.userData as unknown as Camp, cup = cawan(), stream = pancur(), steam = fume([0, RIM - 0.02, 0], [0.08, 0.7, 0], 0.095, 12, { top: "#ffffff", low: "#cfd6f0", rate: 0.55 }), soup = fume([BOWL[0], BOWL[1] + 0.16, BOWL[2]], [0.05, 0.55, 0], 0.14, 9, { top: "#ffffff", low: "#cfd6f0", rate: 0.5, seed: 6 }), big = blaze(0.42, 0.34, 1.0, 70, 9), boom = flash({ R: 0.85, color: "#ffa030" }), ash = spill(34, { from: [0, RIM, 0], spread: 0.08, v: [0.8, 2.6], size: 0.02, color: "#3a2a2c", floor: 0.02, glow: 0 }), smoke = dust([0, 0.72, 0.05], 0.33, 13, { color: "#8f88a0", low: "#4d4660", up: 2.7, life: 1.5, seed: 4 }), hat = fume([0, 0, 0], [0.04, 0.4, 0], 0.07, 7, { top: "#b9b2c6", low: "#6d6680", rate: 0.6, seed: 3 }), mapCup = thing("peta", [0, 0, 0], 0, 1, 3), spark = sparks({ n: 18, v: 1.1, dir: [0, 1, 0], seed: 3, life: 1.1, loop: true }), broom = thing("sapu", [0.98, 0.05, 0.14], 0, 1, 3), tray = thing("pengki", TRAY, -0.4, 0.72, 3, { bag_blue: toon({ color: "#5fa8f0" }) }),
      sheet = plate("gelas_peta", 0.62, 0.44, (x, W, h) => { x.fillStyle = "#f5deA3".toLowerCase(); x.fillRect(0, 0, W, h); x.fillStyle = "#9cc77a"; for (const [a, b, r] of [[0.2, 0.72, 0.13], [0.33, 0.84, 0.1], [0.78, 0.4, 0.12], [0.9, 0.54, 0.09]]) { x.beginPath(); x.arc(a * W, b * h, r * h, 0, 7); x.fill(); } x.strokeStyle = "#5aa8e0"; x.lineWidth = h * 0.05; x.beginPath(); x.moveTo(0, h * 0.42); x.bezierCurveTo(W * 0.3, h * 0.3, W * 0.45, h * 0.75, W, h * 0.72); x.stroke(); x.strokeStyle = "#d8352a"; x.lineWidth = h * 0.028; x.setLineDash([h * 0.07, h * 0.05]); x.beginPath(); x.moveTo(W * 0.14, h * 0.88); x.bezierCurveTo(W * 0.35, h * 0.5, W * 0.6, h * 0.95, W * 0.84, h * 0.5); x.stroke(); x.setLineDash([]); x.lineWidth = h * 0.04; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(W * 0.84 - h * 0.06, h * (0.5 - 0.06 * s)); x.lineTo(W * 0.84 + h * 0.06, h * (0.5 + 0.06 * s)); x.stroke(); } x.fillStyle = "#5a2f1e"; x.textAlign = "center"; x.font = `900 ${h * 0.2}px LibreFranklin, Montserrat, sans-serif`; x.fillText("JALAN PULANG", W / 2, h * 0.24, W * 0.88); }, 0.25);
    // the map in two halves: the right one folds over the left one
    const map = new THREE.Group(), fold = new THREE.Group(), back = toon({ color: "#ead196", relief: 0 }), leaf = (s: number) => { const q = new THREE.PlaneGeometry(0.31, 0.44).translate(s * 0.155, 0, 0), v = q.attributes.uv; for (let i = 0; i < v.count; i++) v.setX(i, v.getX(i) / 2 + (s > 0 ? 0.5 : 0)); const f = new THREE.Group(), a = new THREE.Mesh(q, sheet.material), r = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.44).rotateY(PI).translate(s * 0.155, 0, -0.002), back); a.userData.noInk = r.userData.noInk = true; f.add(a, r); return f; };
    map.add(leaf(-1), fold.add(leaf(1)));
    broom.position.set(...BROOM); broom.rotation.set(-1.45, 0, 0.62); big.position.set(0, CUP[1] - 0.05, 0); boom.position.set(0, RIM - 0.05, 0.15); spark.position.set(0, 0.3, 0); spark.scale.setScalar(0.42); g.add(cup, stream, steam, soup, big, boom, ash, smoke, hat, mapCup, spark, broom, tray, map);
    return (b, p) => {
      const t = b + START[2], [h, f] = p, level = 0.95 * (1 - 0.6 * win(t, 46.9, 48.7)) * (1 - win(t, T.pour + 0.1, T.poured)), gone = t - T.wus; spark.at(t);
      // the cup goes from hand to hand
      const hers = grip(h.handL, 0.06), his = grip(f.handR, 0); let c: V3 = CUP; if (t > T.lift) c = lerp(CUP, hers, ease((t - T.lift) / 0.14)); if (t > T.give) c = lerp(hers, his, ease((t - T.give) / 0.2)); if (t > 53.5) c = lerp(his, CUP, ease((t - 53.5) / 0.25));
      const tip = win(t, T.pour - 0.15, T.pour + 0.12) * (1 - win(t, T.poured + 0.05, T.poured + 0.3)); cup.position.set(...c); cup.rotation.set(0.5 * tip, 0, -1.55 * tip); cup.set(level, 1); cup.visible = gone < 0.22; if (gone > 0) { const s = 1 - 0.5 * clamp(gone / 0.22); cup.scale.set(s, s, s); } else cup.scale.setScalar(1); cup.water.visible = cup.water.visible && tip < 0.2;
      const mouth = new THREE.Vector3(0.115, 0.262, 0).applyEuler(cup.rotation).add(cup.position); stream.at(t, [mouth.x, mouth.y, mouth.z], [BOWL[0], BOWL[1] + 0.13, BOWL[2]], win(t, T.pour + 0.08, T.pour + 0.2) * (1 - win(t, T.poured - 0.05, T.poured + 0.1)));
      steam.position.set(c[0] - CUP[0], c[1] - CUP[1], c[2] - CUP[2]); steam.at(t, 0.95 * (1 - win(t, T.pour, T.poured))); soup.at(t, win(t, T.pour + 0.2, T.poured), t - T.pour);
      // whoosh
      u.fire.at(t, 0.92 + 0.12 * win(t, 54, 55) - 0.12 * win(t, 57, 58)); if (t < T.wus || t > 60) around(u.fire); big.at(t * 1.3, win(t, T.wus - 0.08, T.wus + 0.05) * (1 - win(t, T.wus + 0.35, T.wus + 0.75))); boom.at(gone); ash.at(gone - 0.06); smoke.at(gone - 0.16); hat.position.set(f.hips[0] / 2, f.hips[1] / 2 + 0.76, f.hips[2] / 2 + 0.05); hat.at(t, 0.9 * win(t, T.wus + 0.15, T.wus + 0.4) * (1 - win(t, 59, 60)), gone);
      // the map, the last paper they have
      const hr = m2(h.handR), hl = m2(h.handL), open = win(t, T.map - 0.02, T.map + 0.28), half = win(t, T.fold - 0.05, T.fold + 0.2), shut = clamp((t - T.fold - 0.2) / 0.28), mid: V3 = [(hr[0] + hl[0]) / 2, (hr[1] + hl[1]) / 2, Math.max(hr[2], hl[2]) + 0.05]; map.visible = open > 0 && shut < 0.55; map.position.set(mid[0] + 0.12 * half, mid[1] + 0.03, mid[2] - 0.06 + 0.05 * half); map.scale.set(Math.max(0.04, open), 1, 1); map.rotation.set(-0.12, (PI / 2) * clamp(shut / 0.55), 0.02 * Math.sin(t * 5)); fold.rotation.y = -PI * 0.985 * half;
      const m0: V3 = [mid[0], mid[1] - 0.12, mid[2]], down = ease((t - 60.0) / (T.set - 60.0)); mapCup.visible = shut >= 0.55; mapCup.scale.setScalar(mix(0.8, 1, clamp((shut - 0.55) / 0.45))); mapCup.rotation.y = -(PI / 2) * (1 - clamp((shut - 0.55) / 0.45)); mapCup.position.set(...lerp(m0, CUP, down)); mapCup.position.y += 0.12 * Math.sin(PI * down);
      return [fireLamp(t, 1 + 0.9 * bump(t, T.wus - 0.05, 0.8)), { pos: [2.65, 0.6, -2.6], color: "#ffb45a", strength: 0.5, reach: 1.5 }, { pos: [-0.6, 2.6, -4.2], color: "#86a8ff", strength: 0.5, reach: 5.5 }];
    };
  },
};

export const SHOTS = [malam, isi, habis] as Shot[];
const film = toonFilm({ kemah, dalam } as Record<string, () => THREE.Group>, SHOTS, { hdri: false, look: "ink" });
export const { init, draw, drawShot } = film, FRAMES = film.frames;
void model; void TERMO; export type { Actor };
