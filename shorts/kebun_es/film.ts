// Kebun es · THE FILM: one flying take on the seconds of the voice (words_id.json). The production sheet (production_sheet.md) has what happens on every sentence.
import * as THREE from "three";
import { DAY, NIGHT, mixLook, toon, type Look, type V3 } from "../../kit/toon/look";
import { FPS, put, st, toonFilm, type Shot } from "../../kit/toon/player";
import { halo, splinters } from "../../kit/toon/fx";
import { puff } from "../../kit/toon/world";
import { noise } from "../../kit/noise";
import { headAt } from "../../kit/drawn/build";
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { FALLEN, FENCE, FL, LIMB, WEATHER, drift, heroBough, hose, iceMat, iceRain, jet, limb, orchard, partsOf, thing } from "./things";
import { BLOOM, DROP, FLAME, HOUSE, N, NEAR, OUTLET, OUTLET2, TAP, THERMO, WINDOW, heaven, kebun, tetes } from "./sets";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2], m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2];
export const PAK: DrawnStyle = { hats: [{ t: "brim", crown: [0.32, 0.3, 1], brim: [0.72, 0.13], color: "#f2c13f", band: "#c8452f", bandH: 0.09, y: -0.3, straw: true }], wear: { mustache: { kind: "walrus", color: "#7a4a2e" } }, body: { shape: "bean", base: "#f1e6cf", layers: [{ t: "check", color: "#d8635a" }, { t: "overalls", color: "#3f74b8" }, { t: "scarf", color: "#d8342c" }] } },
  TETANGGA: DrawnStyle = { hats: [{ t: "knit", color: "#7a5aa8", tail: "pom" }], body: { shape: "barrel", base: "#f4efe6", layers: [{ t: "stripes", color: "#8a6ac0" }, { t: "buttons", color: "#f0c040", n: 3 }] } };
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
/** a clear night with a strong moon: blue and bright, never black */
export const MALAM: Look = { ...NIGHT, sun: [0.42, 0.72, 0.55], lit: "#8f9ee0", shade: "#2f3d92", cast: "#5c68b8", fog: "#3a479c", fogD: [12, 95], sky: [[0, "#6f86d8"], [0.12, "#4a5fc0"], [0.4, "#2c3a94"], [1, "#161f62"]], character: { light: "#c9d2ff", shade: "#8f9be0", ink: "#1c1a34" } },
  FAJAR: Look = { ...DAY, sun: [0.5, 0.42, 0.62], lit: "#fff0d6", shade: "#9a86b4", cast: "#b795a8", fog: "#ffd9b0", fogD: [22, 210], sky: [[0, "#ffd590"], [0.05, "#ffc98a"], [0.14, "#ffd9b8"], [0.26, "#bfdcf2"], [0.5, "#79b8ee"], [1, "#3f8fdc"]] };
const MOON: V3 = [8, 172, -380];

const PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, win = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const vec = (v: V3) => new THREE.Vector3(...v), keyed = (l: [number, V3][], t: number): THREE.Vector3 => { let i = 1; while (i < l.length - 1 && l[i][0] < t) i++; return vec(l[i - 1][1]).lerp(vec(l[i][1]), win(t, l[i - 1][0], l[i][0])).normalize(); };

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 30.7, 47.5], END = 63.6;
export const T = { ice: 16.9, iced: 20.1, crack: 21.74, wheel: 26.0, doubt: 26.75, inside: 12.65, lands: [31.35, 35.75, 36.65, 37.45, 38.2, 39.35, 40.3, 41.15], hold: 41.96, cold: 45.0, sun: 48.0, melt: 50.2, rain: 51.5, fresh: 53.2, open: 55.8, night: 56.9, grab: 58.2, lift: 58.4, spray: 58.85, dawn: 59.75, block: 60.2, cube: 61.3 };
const early = (l: ReturnType<typeof st>[]) => l.map((c, i) => (i ? { ...c, f: Math.max(l[i - 1].f - 0.42 * FPS + 4, c.f - 0.42 * FPS) } : c));
const b2 = (t: number) => t - START[1], b3 = (t: number) => t - START[2], len = (i: number) => (START[i + 1] ?? END) - START[i];
/** 0 = night, 1 = morning, on every second of the film */
const morning = (t: number) => (t < 40 ? 0 : t < T.night ? mix(0.12, 1, win(t, 47.6, 49.7)) : t < 58.9 ? 1 - win(t, T.night, 57.9) : win(t, T.dawn, 60.7));

// ---------- what both gardens need on every frame ----------
type Set = { trees: ReturnType<typeof orchard>; sash: THREE.Object3D[]; door: THREE.Group; twig: THREE.Group; bough: ReturnType<typeof heroBough> };
const w1 = noise({ seed: 4, freq: 1 });
/** the cold: a fast small shake of the whole body */
const shiver = (a: number) => (p: Pose3, t: number): Pose3 => ({ ...p, hips: [p.hips[0] + 0.02 * a * w1(t * 13, 2), p.hips[1], p.hips[2]] });
const world = (g: THREE.Group, set: THREE.Group) => {
  const u = set.userData as Set, sky = heaven(MOON), lamp = put(thing("lantern", [0, 0, 0]), [FLAME[0], FLAME[1] - 0.13, FLAME[2]]), glow = halo("#ffb347", 1.3, 0.7), wheel = thing("wheel", [TAP[0] - 0.034, 0.87, TAP[2] - 0.061]), broken = limb(), warm = halo("#ffcf80", 1.5, 0.35); glow.position.set(FLAME[0], FLAME[1], FLAME[2] + 0.12); warm.position.set(WINDOW[0], WINDOW[1], HOUSE[2] + 0.15); g.add(sky, lamp, glow, wheel, broken, warm);
  return (t: number, o: { ice: number; fall?: number; wilt: number; lamp: number; window: number; limb: number }) => {
    WEATHER.uGloss.value = 1; WEATHER.uLine.value = FENCE; WEATHER.uIce.value = o.ice; WEATHER.uWilt.value = o.wilt; u.trees.frost(clamp(o.ice * 1.25 - 0.25), o.fall); u.twig.visible = o.wilt > 0; u.bough.ice(o.fall !== undefined && o.fall > 0 ? 1 : o.ice, o.fall);
    sky.light(1 - morning(t)); lamp.rotation.z = 0.05 * w1(t * 0.7, 9); (glow.material as THREE.ShaderMaterial).uniforms.uA.value = 0.7 * o.lamp * (0.92 + 0.08 * w1(t * 6, 1)); (warm.material as THREE.ShaderMaterial).uniforms.uA.value = 0.35 * o.window; broken.at(o.limb, T.crack, o.ice);
    return { wheel, u, glows: [{ pos: FLAME, color: "#ffae4a", strength: 0.75 * o.lamp, reach: 2.6 }, { pos: [WINDOW[0], 1.3, HOUSE[2] - 0.6] as V3, color: "#ffc070", strength: 0.9 * o.window, reach: 2.4 }] };
  };
};
/** a hose with its nozzle and its water. at(t, hand in m, aim, how strongly it runs 0..1) */
const garden = (g: THREE.Group, from: V3) => {
  const noz = thing("nozzle", [0, 0, 0], 0, 1.15, 3), water = jet(), pipe = hose(from); g.add(noz, water, pipe);
  return { water, at: (t: number, h: V3, dir: THREE.Vector3, k = 1, v = 5.2) => { noz.position.set(...h); noz.quaternion.setFromUnitVectors(vec([0, 0, 1]), dir); pipe.at(h, dir); water.visible = k > 0.02; const a = vec(h).addScaledVector(dir, 0.28), q = v * (0.35 + 0.65 * k); if (water.visible) water.at(t + 3, [a.x, a.y, a.z], [dir.x * q, dir.y * q, dir.z * q]); } };
};
/** white breath from a mouth, every 1.7 s */
const breath = (g: THREE.Group, seed: number) => { const p = puff({ seed, top: "#ffffff", low: "#c9d6f4" }); g.add(p); return (pose: Pose3, s: DrawnStyle, cam: V3, t: number, on: number) => { const u = ((t + seed * 0.7) % 1.7) / 1.1, q = m2(headAt(pose, s, d2(cam)).at(0.1 + 0.5 * u, 0.26 - 0.1 * u, 0.12)), a = u < 1 ? 0.36 * on * Math.sin(PI * u) : 0; p.visible = a > 0.01; p.position.set(...q); p.scale.setScalar(0.08 + 0.2 * u); (p.material as THREE.ShaderMaterial).uniforms.uA.value = a; }; };
/** icicles along the brim of the farmer's hat, k = 0..1 */
const brim = (g: THREE.Group, s = PAK, y = -0.27) => { const m = toon({ color: "#dcf3ff", glow: 0.7, spec: 1, opacity: 0.93 }), l = [-0.56, -0.38, -0.2, 0.24, 0.42, 0.58].map((x, i) => { const o = thing("icicle", [0, 0, 0], 0, 1, 1.5, { ice: m }); o.traverse((q) => (q.renderOrder = 6)); g.add(o); return { o, x, l: 0.075 + 0.035 * ((i * 2) % 3) }; }); return (pose: Pose3, cam: V3, k: number) => { const h = headAt(pose, s, d2(cam)); l.forEach((c) => { c.o.visible = k > 0.01; c.o.position.set(...m2(h.at(c.x, y + 0.1 * c.x * c.x, 0.5))); c.o.scale.set(c.l * 0.8 * k, c.l * k, c.l * 0.8 * k); }); }; };

const STAND = D(-0.35, -0.35), HOLD = { handRAt: d2([-0.47, 0.62, -0.02]), handLAt: d2([-0.3, 0.64, 0.08]) }, HIPS = { handRAt: null, handLAt: null, handR: [0.52, 0.42, 0.05] as V3, handL: [-0.52, 0.42, 0.05] as V3 }, NOSE = D(-1.95, -0.8), ROUND = D(-1.2, -0.95) /* behind the lantern post */, TWIG = d2([-2.2, 1.07, -0.9]);
/** where the neighbour's nozzle lies on the grass */
const LIE: V3 = [3.02, 0.045, -0.72];
const TREE: V3 = [-0.72, 0.95, -0.5], LENS: V3 = [0.62, 0.34, 1.0];

// ---------- 1 · night: the garden freezes ----------
const malam: Shot = {
  len: len(0), set: "kebun", look: (t) => mixLook(MALAM, FAJAR, morning(t)), focus: [0.2, 0.8, -1.6], r: 7, swoop: true, gate: { at: FL, face: [0.05, 0.25, 1], near: 0.1, fly: 0.95 },
  cam: early([st(0, [0.35, 1.05, 1.3], [-0.35, 0.95, -0.35], 52), st(1.15, [0.26, 1.07, 1.12], [-0.33, 0.98, -0.35], 52), st(2.6, [0.1, 1.15, 2.8], [-0.33, 1.0, -1.0], 70), st(4.05, [-2.42, 1.3, -0.25], [-2.34, 1.2, -1.0], 48), st(6.5, [-2.15, 1.0, 0.1], [-2.27, 0.2, -0.75], 54),
    { ...st(7.7, [0.1, 1.45, 2.9], [0.4, 0.95, -2.0], 76), via: true }, st(8.35, [1.2, 1.2, 2.1], [1.95, 0.98, -0.7], 52), st(10.25, [1.95, 1.18, 0.6], [2.15, 1.02, -0.7], 50), st(11.9, [3.4, 1.4, -0.4], [5.0, 1.0, -4.0], 58), st(12.7, [6.66, 1.3, -2.55], [6.64, 1.12, -4.7], 46), st(13.9, [3.6, 1.6, 2.2], [3.3, 1.1, -3.0], 74), st(15.2, [0.25, 1.2, 1.6], [-0.4, 1.0, -0.6], 56), st(16.7, [0.55, 1.5, 2.6], [-1.1, 1.25, -0.9], 64),
    st(17.95, [-2.5, 1.36, -0.1], [-2.5, 1.2, -1.0], 48), st(19.15, [-2.2, 1.34, -0.3], [-2.3, 1.22, -1.0], 46), st(20.3, [0.5, 1.75, 3.5], [-0.75, 1.3, -1.6], 68), st(21.65, [0.4, 1.1, 2.25], [0.2, 1.0, -1.0], 66), st(23.4, [0.4, 1.05, 2.0], [0.12, 0.78, -0.9], 62), st(25.2, [-0.1, 1.15, 1.25], [-0.45, 1.02, -0.35], 54),
    st(26.2, [-0.86, 1.05, 0.7], [-0.98, 0.9, -0.35], 52), st(27.2, [0.3, 1.1, 1.3], [-0.45, 0.95, -0.4], 54), st(28.1, [-2.62, 1.26, 0.72], [-2.03, 1.14, -0.88], 60), st(29.8, [-2.6, 1.26, 0.72], [-2.1, 1.15, -0.88], 60)]), hits: [{ t: T.crack, px: 16 }, { t: T.crack + 0.46, px: 8 }],
  actors: [
    { style: PAK, fix: (p, t) => shiver(t < 25 ? 1 : 0.4)(p, t), script: { seed: 3, keys: [{ t: 0, at: STAND, turn: 0.35, ...HOLD, face: F("dot", "gnash", [0.4, 0], -0.3, 0.06) }, { t: 1.1, lean: [0.03, 0.1], face: F("lid", "gnash", [0.5, 0], -0.2, 0.04) }, { t: 2.0, lean: [0, 0.02], face: F("dot", "gnash", [0.3, 0.2], -0.35, 0.08) }, { t: 5.5, turn: -0.35, face: F("dot", "line", [-0.7, -0.4], -0.2, 0.06) },
      { t: 13.4, turn: -0.2, face: F("lid", "line", [-0.6, -0.2], 0.25, 0.02) }, { t: 14.8, lean: [-0.05, 0.08], face: F("lid", "frown", [-0.7, -0.3], 0.35, 0.02), k: 1.3 }, { t: 17.1, lean: [0, 0], face: F("O", "o", [-0.6, -0.5], -0.2, 0.12) }, { t: 20.3, face: F("O", "smile", [-0.3, -0.6], -0.2, 0.14) }, { t: 21.2, turn: 0.1, face: F("ring", "wavy", [0.2, -0.4], -0.35, 0.12), head: { tilt: 0.08 } }, { t: T.crack + 0.03, hip: 1.05, lean: [0.18, -0.12], face: F("ring", "gnash", [0.7, -0.1], -0.45, 0.16, { sweat: 0.8 }), k: 2 }, { t: 22.5, hip: 1.17, turn: 0.5, lean: [0.04, 0], face: F("O", "wavy", [0.8, 0.5], -0.4, 0.13, { sweat: 0.7 }) },
      { t: 24.5, turn: 0.1, head: { tilt: 0 }, face: F("dot", "wavy", [0.6, 0.6], -0.35, 0.08, { sweat: 0.6 }) }, { t: 25.3, face: F("dot", "wavy", [0.8, 0.3], -0.35, 0.09, { sweat: 0.6 }) }, { t: 25.6, at: D(-0.52, -0.4), handRAt: d2([TAP[0] + 0.02, 0.885, TAP[2] + 0.0]), lean: [-0.12, 0.05] }, { t: T.doubt, at: STAND, handRAt: d2([-0.47, 0.62, -0.02]), lean: [0, 0.06], hip: 1.12, turn: 0.15, face: F("lid", "line", [0.2, 0], 0.4, 0.01), k: 1.6 },
      { t: 27.25, at: ROUND, run: true, stepT: 0.15, hip: 1.17, lean: [0, 0], turn: -0.3, handLAt: null, handL: [-0.6, 0.35, 0.2], handRAt: null, handR: [0.5, 0.35, 0.15] }, { t: 27.75, at: NOSE, run: true, stepT: 0.15, hip: 1.17, lean: [0, 0], turn: 0.1, handRAt: null, handR: [0.5, 0.35, 0.15], handLAt: null, handL: [-0.45, 0.3, 0.3], face: F("dot", "line", [-0.8, 0.1], -0.1, 0.07) }, { t: 28.55, handRAt: TWIG, lean: [0.05, 0.03], face: F("O", "o", [-0.9, 0.25], -0.15, 0.13), head: { tilt: -0.1 } }, { t: 29.3, head: { tilt: 0.1 }, face: F("O", "wavy", [-0.9, 0.2], 0.2, 0.12) }], jumps: [{ t: T.crack + 0.05, h: 0.35 }] } },
    { style: TETANGGA, script: { seed: 5, keys: [{ t: 0, at: D(2.15, -0.7), turn: -0.5, handR: [0.3, 0.75, 0.4], handL: [-0.52, 0.42, 0.05], face: F("dot", "smirk", [-0.8, 0], 0, 0.06) }, { t: 8.3, handRAt: d2([1.78, 0.74, -0.52]), handL: [-0.2, 0.55, 0.38], lean: [-0.05, 0.14], face: F("arc", "laugh", [-0.7, 0], 0, 0.1) }, { t: 8.95, lean: [0.05, -0.16], k: 1.6 }, { t: 9.25, lean: [-0.05, 0.12], k: 1.6 }, { t: 9.55, lean: [0.02, -0.08], k: 1.6 }, { t: 9.8, handRAt: null, handR: [0.2, 0.95, 0.75], face: F("lid", "smirk", [-0.8, 0], 0.15, 0.05), k: 1.4 }, { t: 10.45, lean: [0.03, -0.14], face: F("arc", "laugh", [-0.6, 0], 0, 0.1) },
      { t: 10.95, at: D(5.18, -3.75), run: true, stepT: 0.12, ...HIPS, lean: [0, 0], turn: PI, face: F("arc", "grin", [0, 0], 0, 0.08) }, { t: 11.95, at: D(5.18, -4.78), run: true, stepT: 0.12, turn: PI }, { t: 12.3, at: D(6.6, -4.98), run: true, stepT: 0.12, turn: 0.16, face: F("lid", "o", [0, 0], 0, 0.05) }, { t: T.inside, hip: 0.72, ...HIPS, head: { tilt: -0.75, dy: 0 }, face: F("arc", "o", [0, 0], 0, 0.04), k: 1.4 }, { t: 13.1, head: { tilt: -0.85 }, face: F("arc", "line", [0, 0], 0, 0.04) }, { t: 13.45, head: { tilt: -0.75 }, face: F("arc", "o", [0, 0], 0, 0.05) }] } },
  ],
  build: (g, set) => {
    const all = world(g, set), h = garden(g, OUTLET), puffs = [breath(g, 1), breath(g, 2)], hat = brim(g), petals = drift({ n: 26, at: [-2.2, 0.8, -0.8], box: [2.4, 2.2, 1.6], v: [0.12, -0.34, 0.05], s: 0.034, geo: partsOf("petal")[0].geometry, color: "#ffe3ea", glow: 0.35, seed: 6 }), pm = toon({ color: "#ffe3ea" }), dead = thing("petal", [0, 0, 0], 0, 0.06, 2, { petal: pm }), bits = splinters({ n: 46, v: 2.2, size: 0.06, seed: 5, floor: 0.05 - LIMB[1], colors: ["#e6f8ff", "#bfe6ff", "#ffffff", "#e6bd80"] }); bits.position.set(LIMB[0], LIMB[1] - 0.05, LIMB[2] + 0.2); const chips = splinters({ n: 40, v: 1.5, size: 0.05, seed: 9, floor: 0.02, colors: ["#e6f8ff", "#bfe6ff", "#ffffff"] }); for (const f of [bits, chips]) f.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m?.uniforms?.uGlow) m.uniforms.uGlow.value = 0.6; });  chips.position.set(FALLEN[0] + 0.7, 0.05, FALLEN[2]); g.add(petals, dead, bits, chips); const quilt = thing("quilt", [WINDOW[0] + 0.5, 0.8, HOUSE[2] - 0.75], 0, 0.8); g.add(quilt); g.userData.gate = (set.userData as Set).bough.gate;
    return (t, [pak, tet], cam) => {
      const ice = win(t, T.ice, T.iced) * 0.999, open = win(t, 11.55, 11.85) * (1 - win(t, 12.25, 12.5)), { wheel, u, glows } = all(t, { ice, wilt: 0, lamp: 1, window: 1 - 0.8 * win(t, 12.95, 13.2), limb: t }); u.door.rotation.y = 1.5 * open; u.sash.forEach((s, i) => (s.rotation.y = i ? PI : 0));
      wheel.rotation.y = 0.5 * win(t, 26.15, 26.45) * (1 - win(t, 26.65, 26.85));
      const aim = keyed([[7.6, LENS], [8.3, TREE], [27.1, TREE], [27.35, [0.25, 0.75, -0.7]]], t); h.at(t, m2(pak.handL), aim, 1 - 0.55 * win(t, 26.15, 26.5) * (1 - win(t, 26.75, 27.1)));
      puffs[0](pak, PAK, cam, t, 1); puffs[1](tet, TETANGGA, cam, t, 1 - win(t, 10.9, 11.1)); hat(pak, cam, win(t, 9, 16)); petals.at(t, 1 - ice);
      // one petal freezes and falls into the empty basket
      const d = t - 6.2, y = Math.max(0.12, FL[1] - 0.06 - 0.5 * d * d * 2.2), sway = d > 0 && y > 0.12 ? 0.07 * Math.sin(d * 6) : 0;  dead.position.set(FL[0] + 0.02 + (d > 0 ? 0.06 * Math.min(1, d) : 0) + sway, d > 0 ? y : FL[1] - 0.06, FL[2] + 0.075 + 0.12 * clamp(d)); dead.rotation.set(1.2 + 3 * clamp(d), 0.4, 0.5 + 2 * clamp(d)); (pm.uniforms.uColor.value as THREE.Vector3).set(1, 0.89, 0.92).lerp(vec([0.72, 0.9, 1]), win(t, 5.7, 6.1)); pm.uniforms.uGlow.value = 0.5 * win(t, 5.7, 6.1); bits.at(t - T.crack); chips.at(t - T.crack - 0.44);
      return glows;
    };
  },
};

// ---------- 2 · inside the ice ----------
const TETES: Look = { ...MALAM, fog: "#2c3a90", fogD: [5, 27] };
const tetesan: Shot = {
  len: len(1), set: "tetes", look: () => TETES, focus: [0, 1, 0], r: 3, enter: 0.5, swoop: true, gate: { at: DROP, face: [0, 0.1, 1], near: 0.12, fly: 0.95, from: 0.4 },
  cam: early([st(0, [0.15, 1.5, 2.5], [0.02, 1.2, 0], 56), st(b2(31.6), [-0.3, 1.78, 1.15], [0.02, 1.5, 0.12], 46), st(b2(33.5), [0.35, 1.15, 2.7], [0.3, 0.98, 0], 58), st(b2(36.2), [-0.6, 1.75, 2.3], [0.12, 1.2, 0], 56), st(b2(39.5), [-0.75, 0.28, 1.45], [0.05, 1.32, 0.05], 66), st(b2(42.4), [0.3, 1.2, 2.75], [0.26, 1.0, 0], 56), st(b2(43.9), [0.7, 1.05, 2.3], [0.27, 0.95, 0.05], 56), st(b2(45.7), [-0.2, 1.3, 3.9], [-0.1, 0.92, 0], 57)]),
  actors: [],
  build: (g, set) => {
    const merc = set.userData.merc as THREE.Object3D, warm = halo("#ffb15a", 2.1, 0.5), snow = drift({ n: 240, at: [0, 1, -1.3], box: [9, 7, 7], v: [2.6, -0.7, 0.3], s: 0.024, color: "#f2f8ff", seed: 8 }), hush = drift({ n: 40, at: [0, 1.2, 0], box: [5, 4, 3], v: [0.05, -0.1, 0], s: 0.014, color: "#d8ecff", seed: 9 }); warm.position.set(...BLOOM); g.add(warm, snow, hush);
    const needle = partsOf("icicle")[0].geometry, D_ = T.lands.map((at, i) => { const m = iceMat(0.75, 0.8), o = thing("drop", [0, 0, 0], 0, 0.1, 3, { ice: m }), star = new THREE.Group(), white = toon({ color: "#f4fbff", glow: 0.9 }); for (let k = 0; k < 11; k++) { const n = new THREE.Mesh(needle, white), a = k * 2.4; n.rotation.set(0, 0, 0); n.quaternion.setFromUnitVectors(vec([0, -1, 0]), vec([Math.cos(a), 0.12 + 0.5 * ((k * 3) % 4) / 3, Math.sin(a)]).normalize()); n.userData.l = 0.2 + 0.14 * ((k * 5) % 4) / 3; n.castShadow = false; star.add(n); } g.add(star); const rings = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 10, 72), toon({ color: "#ffbf66", glow: 1, opacity: 0.9 })); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; m.renderOrder = 5; (m.material as THREE.Material).depthWrite = false; g.add(m); return m; }); o.traverse((q) => (q.castShadow = false)); g.add(o); return { at: b2(at), o, m, star, rings, x: 0.16 * Math.sin(i * 2.4), z: 0.1 + 0.1 * Math.cos(i * 2.4) }; });
    g.userData.gate = (() => { let q: THREE.Mesh | undefined; (set.userData.tip as THREE.Object3D).traverse((o) => { if ((o as THREE.Mesh).isMesh && o.userData.paint === "ice") q = o as THREE.Mesh; }); return q!; })();
    const shell = set.userData.shell as THREE.Object3D;
    return (t, _a, cam) => {
      WEATHER.uIce.value = 1; WEATHER.uWilt.value = 0; WEATHER.uGloss.value = 0.22; WEATHER.uLine.value = 1e3;
      let pulse = 0, grown = 0; const i0 = (c: (typeof D_)[number]) => c === D_[0];
      for (const c of D_) {
        const u = t - c.at, top = 1.5 - 0.9 * c.x * c.x, white = win(u, 0.12, 0.45), melt = win(u, i0(c) ? 2.0 : 0.95, i0(c) ? 3.2 : 1.7); c.m.uniforms.uOpacity.value = (0.75 + 0.25 * white) * (1 - melt); (c.m.uniforms.uColor.value as THREE.Vector3).set(mix(0.65, 0.95, white), mix(0.87, 0.99, white), 1); c.star.visible = u > 0.12 && melt < 0.99; c.star.position.set(c.x, top + 0.02, c.z); c.star.children.forEach((n, k) => { const q = n.userData.l * win(u, 0.12 + 0.02 * k, 0.4 + 0.03 * k) * (1 - melt); n.scale.set(0.055 * (q > 0 ? 1 : 0) * (1 - melt), Math.max(1e-4, q), 0.055 * (1 - melt)); }); c.o.visible = u > -0.62 && melt < 0.99;
        c.o.position.set(c.x, u < 0 ? top + 0.09 + 6.2 * u * u + 0.4 * -u : top + 0.03, c.z); const sq = u < 0 ? 0 : 1 - Math.exp(-14 * u) * Math.cos(20 * u); c.o.scale.set(0.1 * (1 + 0.9 * sq) * (1 - melt), 0.1 * (1 - 0.72 * sq) * (1 - melt), 0.1 * (1 + 0.9 * sq) * (1 - melt));
        c.rings.forEach((r, i) => { const v = (u - 0.35 - 0.28 * i) / 1.15; r.visible = v > 0 && v < 1; r.position.set(BLOOM[0], BLOOM[1] + 0.1, BLOOM[2] + 0.3); r.lookAt(...cam); r.scale.setScalar(0.3 + 0.75 * ease(v ** 0.6)); (r.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.85 * (1 - v) ** 1.4 * Math.min(1, v * 8); });
        if (u > 0.3) { pulse += Math.exp(-2.2 * (u - 0.3)) * Math.min(1, (u - 0.3) * 8); grown += ease((u - 0.2) / 0.5); }
      }
      const k = clamp(0.35 + 0.65 * pulse, 0, 1.25); (warm.material as THREE.ShaderMaterial).uniforms.uA.value = 0.2 + 0.5 * k; warm.scale.setScalar(1.7 + 0.5 * k); shell.scale.setScalar(0.47 + 0.004 * grown);
      merc.scale.y = mix(0.33, 0.55, win(t, b2(32.7), b2(34.75))) + 0.006 * w1(t * 5, 3) * win(t, b2(41), b2(42)); const cold = win(t, b2(44.6), b2(45.4)); (set.userData.low as THREE.Object3D).scale.y = mix(0.5, 0.1, win(t, b2(45.1), b2(46.2))); const hang = 0.19 * win(t, b2(43.6), b2(46.0)) + 1e-3, tip = set.userData.tip as THREE.Object3D; tip.scale.setScalar(hang); tip.position.y = DROP[1] + (0.19 - hang) * 1.75; snow.at(t, cold); hush.at(t, 1);
      return [{ pos: [BLOOM[0], BLOOM[1] + 0.1, BLOOM[2] + 0.35], color: "#ffa24a", strength: 0.45 + 0.5 * k, reach: 1.3 }, { pos: [THERMO[0] - 0.2, THERMO[1] + 0.7, THERMO[2] + 0.5], color: "#ffc58a", strength: 0.25, reach: 0.9 }];
    };
  },
};

// ---------- 3 · two mornings and a night ----------
const pagi: Shot = {
  len: len(2), set: "kebun", look: (t) => mixLook(MALAM, FAJAR, morning(t + START[2])), focus: [1.6, 0.8, -2], r: 8, enter: 0.5, swoop: true,
  cam: early([st(0, [0.2, 1.6, 3.3], [-0.6, 1.4, -1.6], 66), st(b3(49.1), [0.1, 1.35, 2.6], [-0.3, 1.45, -1.6], 66), st(b3(50.35), [-2.3, 1.32, 0.35], [-2.25, 1.22, -1.0], 50), st(b3(51.6), [0.0, 1.1, 2.7], [-0.85, 1.3, -1.4], 68), st(b3(52.75), [-2.62, 1.26, 0.7], [-2.08, 1.14, -0.88], 58), st(b3(54.75), [1.0, 1.8, 3.4], [1.5, 1.1, -2.6], 66), st(b3(55.75), [4.4, 1.8, 1.7], [4.95, 1.4, -4.2], 68), st(b3(56.4), [6.45, 1.3, -1.45], [6.95, 1.05, -4.2], 58), st(b3(57.95), [3.7, 1.25, 1.9], [3.5, 0.9, -1.8], 64),
    st(b3(59.1), [3.35, 1.15, 0.95], [2.85, 0.98, -1.0], 56), st(b3(60.2), [2.0, 1.2, 2.9], [2.0, 1.0, -1.0], 64), st(b3(62.0), [N[0] + 0.62, 1.1, N[2] + 2.25], [N[0] + 0.02, 0.9, N[2]], 48), st(b3(END), [N[0] + 0.62, 1.1, N[2] + 2.25], [N[0] + 0.02, 0.9, N[2]], 48)]), hits: [{ t: b3(T.rain) + 0.35, px: 6 }],
  actors: [
    { style: PAK, fix: (p, t) => shiver(0.7 * (1 - win(t, b3(49), b3(50))))(p, t), script: { seed: 13, keys: [{ t: 0, at: STAND, turn: -0.1, ...HOLD, face: F("lid", "wavy", [-0.5, 0], -0.2, 0.03), head: { tilt: 0.1 } }, { t: b3(48.5), face: F("O", "o", [0.6, -0.3], -0.2, 0.12), head: { tilt: 0 } }, { t: b3(49.2), turn: 0.2, face: F("arc", "smile", [0.4, -0.4], 0, 0.1) }, { t: b3(50.0), face: F("O", "o", [-0.6, -0.6], -0.2, 0.14) }, { t: b3(51.4), ...HIPS, handR: [0.6, 1.25, 0.2], handL: [-0.6, 1.25, 0.2], face: F("arc", "grin", [-0.3, -0.5], 0, 0.12), k: 1.4 },
      { t: b3(52.05), at: ROUND, run: true, stepT: 0.14, ...HIPS, turn: -0.3, face: F("arc", "grin", [-0.5, 0], 0, 0.1) }, { t: b3(52.5), at: NOSE, run: true, stepT: 0.14, ...HIPS, turn: 0.1, face: F("dot", "grin", [-0.8, 0], 0, 0.1) }, { t: b3(53.15), handRAt: TWIG, lean: [0.05, 0.03], head: { tilt: 0.1 }, face: F("arc", "grin", [-0.8, 0.2], 0, 0.14) }, { t: b3(53.8), lean: [-0.05, -0.06], face: F("arc", "grin", [-0.5, 0], 0, 0.12) }, { t: b3(54.35), at: ROUND, run: true, stepT: 0.15, handRAt: null, handR: [0.5, 0.35, 0.15], lean: [0, 0], turn: 0.4 }, { t: b3(54.9), at: D(1.28, -0.8), run: true, stepT: 0.14, lean: [0, 0], head: { tilt: 0 }, turn: 0.5, face: F("dot", "line", [0.8, 0], 0, 0.08) }, { t: b3(58.6), ...HIPS, face: F("O", "o", [0.8, 0], -0.1, 0.13) }, { t: b3(60.5), handR: [0.2, 0.85, 0.3], face: F("lid", "smirk", [0.9, 0], 0, 0.1), head: { tilt: 0.1 } }, { t: b3(61.1), face: F("arc", "grin", [0.8, 0], 0, 0.1) }] } },
    { style: TETANGGA, fix: (p, t) => (t > b3(T.block) + 0.2 ? p : shiver(win(t, b3(58.6), b3(59)))(p, t)), script: { seed: 15, idle: 1, keys: [{ t: 0, at: D(6.8, -4.66), turn: 0, ...HIPS, face: F("arc", "line", [0, 0], 0, 0.04) }, { t: b3(T.open) - 0.12, handR: [0.62, 0.95, 0.35], handL: [-0.62, 0.95, 0.35], face: F("arc", "o", [0, 0], 0, 0.08), k: 1.5 }, { t: b3(55.95), handRAt: d2([6.55, 0.8, -4.3]), handLAt: d2([7.05, 0.8, -4.3]), lean: [0, 0.14], face: F("dot", "line", [-0.6, 0], 0, 0.05) }, { t: b3(56.35), head: { tilt: 0.08 }, face: F("ring", "o", [-0.8, 0.1], -0.4, 0.16, { sweat: 0.8 }), k: 1.8 },
      { t: b3(56.95), at: D(5.18, -4.78), run: true, stepT: 0.1, ...HIPS, lean: [0, 0], head: { tilt: 0 }, turn: -PI / 2, face: F("lid", "frown", [0, 0], 0.4, 0.02) }, { t: b3(57.3), at: D(5.18, -3.7), run: true, stepT: 0.1, turn: 0 }, { t: b3(57.4), at: D(N[0], N[2]), run: true, stepT: 0.095, turn: 0.2, face: F("lid", "gnash", [0, 0], 0.4, 0.02) }, { t: b3(T.grab) - 0.12, hip: 0.72, lean: [0.12, 0.3], handLAt: d2(LIE), k: 2 }, { t: b3(58.65), hip: 1.17, lean: [0, 0], turn: 0.35, handLAt: d2([N[0] + 0.05, 0.64, N[2] + 0.43]), handRAt: d2([N[0] - 0.12, 0.62, N[2] + 0.33]) }, { t: b3(58.95), lean: [0.1, -0.1], face: F("lid", "gnash", [0.5, 0], 0.4, 0.02) }, { t: b3(59.35), lean: [-0.12, 0.05], face: F("ring", "gnash", [-0.5, -0.5], -0.3, 0.12), k: 1.6 }, { t: b3(59.75), lean: [0, 0.04], face: F("dot", "gnash", [0.4, 0], -0.3, 0.06) },
      { t: b3(60.9), face: F("dot", "gnash", [-0.8, 0], -0.3, 0.06), calm: true }, { t: b3(61.7), face: F("dot", "gnash", [0.4, 0], -0.3, 0.06), calm: true }] } },
  ],
  build: (g, set) => {
    const all = world(g, set), h = garden(g, OUTLET), h2 = garden(g, OUTLET2), hat = brim(g), puff2 = breath(g, 3), rain = iceRain([...NEAR.filter((q) => q.x < FENCE), { x: -0.7, z: 0.7, h: 3.2, turn: 0 }, { x: -1.6, z: -0.6, h: 2.8, turn: 0 }]), dry = drift({ n: 90, at: [4.4, 1.5, -2.6], box: [5.5, 3, 4], v: [-0.25, -0.5, 0.1], s: 0.045, geo: partsOf("petal")[0].geometry, color: "#a5713f", glow: 0.1, seed: 12 }), sun = new THREE.Mesh(new THREE.CircleGeometry(17, 64), toon({ color: "#fff6cf", glow: 1, fog: 0, opacity: 0.999 })), rays = halo("#ffc266", 190, 0.9), block = thing("block", [N[0], 0, N[2] + 0.02], 0, 1, 3, { ice: iceMat(0.58, 0.55, 0.8) }), capIce = brim(g, TETANGGA, -0.2), beads = Array.from({ length: 7 }, () => { const q = thing("icicle", [0, 0, 0], 0, 1, 1.5, { ice: iceMat(0.85, 0.8) }); g.add(q); return q; }), noz = LIE, shower = drift({ n: 70, at: [N[0], 2.05, N[2] + 0.3], box: [0.42, 1.0, 0.24], v: [0, -3.6, 0], s: 0.02, color: "#bfe6ff", glow: 0.8, seed: 14 }), spat = drift({ n: 90, at: [N[0], 1.25, N[2] + 0.3], box: [1.05, 0.8, 0.3], v: [0, -1.7, 0], s: 0.014, color: "#d8f0ff", glow: 0.9, seed: 15 }); g.add(shower, spat); const chip = (seed: number, p: V3) => { const f = splinters({ n: 34, v: 1.1, size: 0.035, seed, floor: -1.1, colors: ["#ffffff", "#d8f2ff"] }); f.position.set(...p); f.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial | undefined; if (m?.uniforms?.uGlow) m.uniforms.uGlow.value = 0.7; }); g.add(f); return f; }, chips = chip(21, FL), chips2 = chip(22, [FL[0] + 0.4, FL[1] + 0.08, FL[2]]);
    sun.userData.noInk = sun.userData.noAO = rays.userData.noAO = true; sun.castShadow = false; sun.renderOrder = -3; rays.renderOrder = -4; g.add(rain, dry, sun, rays, block, thing("quilt", [WINDOW[0] + 0.5, 0.8, HOUSE[2] - 0.75], 0, 0.8));
    const wet = h2.water.children.map((o) => (o as THREE.Mesh).material as THREE.ShaderMaterial), blue = wet.map((m) => m.uniforms.uColor.value.clone() as THREE.Vector3), froze = b3(T.block) + 0.1;
    return (t, [pak, tet], cam) => {
      const s = t + START[2], fall = s - T.rain, ice = 1 - win(s, T.rain + 0.05, T.rain + 1.05), night = 1 - morning(s), { u, glows } = all(s, { ice, fall: fall > 0 ? fall : undefined, wilt: 1, lamp: clamp(night * 1.3), window: s > T.night ? 0.9 * win(s, T.night, 57.6) * night : 0.15, limb: 25 });
      u.sash.forEach((q, i) => { const o = 1.9 * win(s, T.open - 0.1, T.open + 0.16) + 0.12 * Math.exp(-6 * Math.max(0, s - T.open - 0.16)) * Math.sin(18 * Math.max(0, s - T.open - 0.16)); q.rotation.y = i ? PI + o : -o; }); u.door.rotation.y = 1.5 * win(s, 57.05, 57.3);
      const up = win(s, T.sun, 50.2) , y = mix(-6, 92, up) - 140 * win(s, T.night - 0.2, 57.3) * (1 - win(s, T.dawn, 60.8)); sun.position.set(74, y, -372); rays.position.set(74, y, -371); rays.visible = sun.visible = y > -30; (rays.material as THREE.ShaderMaterial).uniforms.uA.value = 0.85 * morning(s);
      h.at(s, m2(pak.handL), keyed([[49.4, TREE], [50.2, [0.2, -0.2, 1]], [54, [0.1, -0.8, 0.6]]], s), 1 - win(s, 49.3, 49.9)); hat(pak, cam, 1 - win(s, 50.4, 51.6)); rain.at(fall); chips.at(s - 50.26); chips2.at(s - 50.75); { const j = Math.max(Math.exp(-9 * Math.abs(s - 50.3)), Math.exp(-9 * Math.abs(s - 50.8))); u.bough.rotation.z = 0.02 * j * w1(s * 22, 5); } dry.at(s, 1);
      // the neighbour's hose hangs on his tap until he takes it; the water flies everywhere, then stands still as ice
      const got = win(s, T.lift, T.lift + 0.12), raised = win(s, T.lift + 0.1, T.lift + 0.4), hand = m2(tet.handL), at = [0, 1, 2].map((i) => mix(noz[i], hand[i], got)) as V3, wild = win(s, T.spray, T.spray + 0.25) * (1 - win(s, 59.95, 60.15)), up2 = win(s, 59.2, 59.45) * (1 - win(s, 60.0, 60.2)), yaw = mix(Math.atan2(LENS[0], LENS[2]), 1.15 + 0.6 * w1(s * 0.8, 21), wild), pitch = mix(mix(0.28, 0.45 + 0.5 * w1(s * 0.9, 31), wild), 1.42, up2) /* straight up: it all rains on himself */, free = vec([Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)]), aim = vec([-0.8, -0.04, 0.6]).lerp(free, raised).normalize(), z = win(s, T.block, T.block + 0.6);
      h2.at(Math.min(s, froze + START[2]), at, aim, win(s, T.spray - 0.1, T.spray + 0.2)); wet.forEach((m, i) => (m.uniforms.uColor.value as THREE.Vector3).copy(blue[i]).lerp(vec([0.9, 0.98, 1]), z));
      const c = win(s, T.cube, T.cube + 0.75); block.visible = c > 0.004; block.scale.set(0.84 * mix(0.35, 1, c), 0.93 * Math.max(0.004, c), 0.8 * mix(0.35, 1, c)); shower.at(s, win(s, 59.6, 59.75) * (1 - win(s, 60.1, 60.3))); spat.at(s, win(s, 59.68, 59.85) * (1 - win(s, 60.2, 60.7))); capIce(tet, cam, win(s, T.block, 61.2));
      beads.forEach((q, i) => { const k = win(s, T.block + 0.05 * i, T.block + 0.5 + 0.08 * i), u = 0.02 + 0.055 * i, v = 5.2; q.visible = k > 0.01; q.position.set(at[0] + aim.x * (0.28 + v * u), at[1] + aim.y * (0.28 + v * u) - 4.9 * u * u - 0.012, at[2] + aim.z * (0.28 + v * u)); const l = (0.07 + 0.05 * ((i * 2) % 3)) * k; q.scale.set(l * 0.8, l, l * 0.8); }); puff2(tet, TETANGGA, cam, s, win(s, 58, 58.4) * (1 - z));
      return glows;
    };
  },
};

export const SHOTS = [malam, tetesan, pagi] as Shot[], film = toonFilm({ kebun, tetes } as Record<string, () => THREE.Group>, SHOTS, { hdri: false, look: "ink" }), { init, draw, drawShot } = film, FRAMES = film.frames;
