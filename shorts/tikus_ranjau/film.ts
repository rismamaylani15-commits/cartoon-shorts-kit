// Tikus ranjau · THE FILM: one flying take: a rat in a harness walks into a mine field; down its burrow to the sleeping mines, up again to the rope between two trainers,
// into the hole it scratched, along the smell under the ground, and through an old tin to the clean field. Every second comes from the voice (words_id.json).
import * as THREE from "three";
import { DAY, toon, type Look, type V3 } from "../../kit/toon/look";
import { puff } from "../../kit/toon/world";
import { contact, mesh } from "../../kit/toon/props";
import { rock } from "../../kit/toon/terrain";
import { loadReal } from "../../kit/toon/real_animals";
import { FPS, put, st, toonFilm, type Shot } from "../../kit/toon/player";
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Face } from "../../kit/character/skeleton";
import { banana, boot, detector, mine, rat, record, rope, scent, type MineFace } from "./things";
import { HOLE1, LANE, MAN, MINES, MINE_X, MINE_Y, NAP, RONIN, SCRAP, SMELLY, TIN5, TOP, bags, irisan, ladang, lanjut } from "./sets";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2], PI = Math.PI,
  clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), mix = (a: number, b: number, k: number) => a + (b - a) * k,
  pop = (t: number, a: number) => (t < a ? 0 : 1 - Math.exp(-9 * (t - a)) * Math.cos(16 * (t - a))),
  m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2];

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 5.5, 10.95, 28.85, 42.35], END = 64.6; export const T = { duck: 2.6, wake: 7.4, boot: 8.5, stop: 9.45, laugh: 11.15, joke: 12.5, mute: 14.3, run: 15.75, turn: 19.35, halt: 20.75, hush: 22.7, dig: 24.75, dug: 26.1, dive: 26.35, peek: 27.6,
    stamp: 30.55, light: 32.0, doze: 33.1, smell: 34.1, go: 36.2, there: 39.0, beep: 39.9, tired: 43.5, nap: 46.3, treat: 50.3, bite: 51.6, count: 53.6, total: 54.95, awe: 55.8, step: 59.35, tip: 60.6 };
const len = (i: number) => (START[i + 1] ?? END) - START[i], in_ = (i: number) => (t: number) => t - START[i], b2 = in_(1), b3 = in_(2), b4 = in_(3), b5 = in_(4);

// ---------- the people ----------
const HERO: DrawnStyle = { hats: [{ t: "brim", crown: [0.32, 0.27, 0.9], brim: [0.6, 0.08], color: "#e8c98a", band: "#8a4a2a", bandH: 0.07, sideburn: "#3a2430" }], body: { shape: "bean", base: "#2f8f9a", layers: [{ t: "open", color: "#f0b84a" }, { t: "pocket", side: 1 }] } },
  MATE: DrawnStyle = { hats: [{ t: "hair", style: "bob", color: "#3a2430" }], body: { shape: "bean", base: "#f7f1e4", layers: [{ t: "open", color: "#f0b84a" }, { t: "pocket", side: 1 }] } },
  CHIEF: DrawnStyle = { hats: [{ t: "cop", color: "#4d6138", hair: "#5a3324" }], wear: { mustache: { kind: "walrus", color: "#5a3324" } }, body: { shape: "barrel", base: "#6d7f4c", layers: [{ t: "belt", color: "#4a2c22", buckle: "#f0c040", s: 0.3 }, { t: "buttons", color: "#f0c040", n: 3 }, { t: "badge", side: 1 }] } },
  SOLDIER = (hair: string, wear?: DrawnStyle["wear"]): DrawnStyle => ({ hats: [{ t: "kepi", color: "#5d7044" }], wear, body: { shape: "bean", base: "#7d8f58", layers: [{ t: "belt", color: hair, buckle: "#f0c040", s: 0.3 }, { t: "pocket", side: 1 }] } });
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more }),
  REST = { handR: [0.42, 0.05, 0.1] as V3, handL: [-0.42, 0.05, 0.1] as V3 }, HIPS = { handR: [0.52, 0.42, 0.05] as V3, handL: [-0.52, 0.42, 0.05] as V3, elbowR: [1, 0, -0.2] as V3, elbowL: [-1, 0, -0.2] as V3 },
  EARS = { handR: [0.47, 1.18, 0.1] as V3, handL: [-0.47, 1.18, 0.1] as V3, elbowR: [1, 0.2, 0] as V3, elbowL: [-1, 0.2, 0] as V3 }, TIP = { handR: [0.24, 0.72, 0.42] as V3, handL: [-0.24, 0.72, 0.42] as V3 };
const SUNNY: Look = { ...DAY, sun: [0.42, 0.72, 0.6], fog: "#cfe3d8", fogD: [40, 460] };

const dirt = (n: number) => Array.from({ length: n }, (_, i) => rock([0, -9, 0], [0.035 + 0.02 * (i % 3), 0.03, 0.03], i + 1, { color: "#8a5c3e" }));
/** clods fly up from `at`, `every` s one, between two times */
const throwDirt = (l: THREE.Object3D[], at: V3, t: number, a: number, b: number, back: number) => l.forEach((m, i) => {
  const life = 0.55, per = 0.6, born = a + ((i / l.length) * per) + Math.floor(Math.max(0, t - a - (i / l.length) * per) / per) * per, u = t - born; m.visible = u >= 0 && u < life && born < b;
  m.position.set(at[0] + back * u * (0.7 + 0.5 * Math.sin(i * 7)), at[1] + 1.5 * u * (0.8 + 0.3 * Math.sin(i * 5)) - 3.6 * u * u, at[2] + u * 0.7 * Math.sin(i * 3.1)); m.rotation.set(u * 9, i, u * 7);
});
/** a dark opening in the ground (flat) or in the wall */
const dark = (r: number, p: V3, flat: boolean) => { const m = mesh(new THREE.CircleGeometry(r, 40), toon({ color: "#24150f", relief: 0 }), p); if (flat) m.rotation.x = -PI / 2; m.userData.noInk = m.userData.noAO = true; m.castShadow = false; return m; };

// ---------- 1 · the rat walks in ----------
const HIDERS: { x: number; z: number; hair: string; wear?: DrawnStyle["wear"] }[] = [{ x: -4.55, z: -1.5, hair: "#3a2430", wear: { stubble: true } }, { x: -3.85, z: -1.42, hair: "#5a3324", wear: { glasses: "round" } }, { x: -3.15, z: -1.5, hair: "#8a4a2a" }];
const hiders = (keys: (i: number) => Shot["actors"][number]["script"]["keys"]) => HIDERS.map((h, i) => ({ style: SOLDIER(h.hair, h.wear), script: { seed: 11 + i, keys: keys(i) } }));
const masuk: Shot = {
  len: len(0), set: "ladang", look: () => SUNNY, focus: [-1.5, 0.4, -0.5], r: 9, gate: { at: HOLE1, face: [0, 1, 0.25], near: 0.13, fly: 1.7 }, swoop: true,
  cam: [st(0, [0.05, 0.42, 1.25], [-0.72, 0.42, -0.25], 50), st(0.8, [0.0, 0.6, 1.7], [-0.35, 0.36, -0.3], 56), st(2.6, [-3.25, 1.0, 2.35], [-3.88, 0.6, -1.3], 50), st(3.9, [-3.45, 1.0, 1.9], [-3.6, 0.38, -0.5], 58)],
  actors: hiders((i) => [{ t: 0, at: D(HIDERS[i].x, HIDERS[i].z), turn: 0.3, hip: 1.0, ...REST, face: F("O", "wavy", [0.7, 0], -0.3, 0.08) }, { t: T.duck + i * 0.13, hip: 0.62, lean: [0, 0.12], ...EARS, k: 1.5, face: F("ring", "gnash", [0.4, 0], -0.4, 0.1, { sweat: 0.4 }) }, { t: 3.7 + i * 0.1, hip: 0.5, face: F("chevron", "gnash", [0, 0], -0.3, 0.05) }]),
  build: (g) => {
    const r = rat({ shells: 14 }), hole = dark(0.2, HOLE1, true); g.add(r, hole); g.userData.gate = hole;
    return (t) => { const v = r.speed("walk"), d = v * 1.25 * FPS * t, x = -0.95 + d, k = ease((x + 0.15) / 0.9); r.position.set(x, 0, -0.12 - 0.35 * k * Math.min(1, x + 0.2)); r.rotation.y = 0.45 * k; r.at("walk", d / v, { pupil: 0.8, look: [0.15 * Math.sin(t * 3), 0.05] }); };
  },
};

/** the places cut through the ground are built from its foot up; the film stands them so that the grass is at y = 0, where people walk */
const sunk = (s: Shot): Shot => {
  const low = (v: V3): V3 => [v[0], v[1] - TOP, v[2]], build = s.build;
  return { ...s, focus: low(s.focus as V3), gate: { ...s.gate!, at: low(s.gate!.at) }, cam: s.cam.map((c) => ({ ...c, pos: low(c.pos), target: low(c.target) })), build: (g, set) => { g.position.y = set.position.y = -TOP; const run = build(g, set); return (t, p, c) => { const l = run(t, p, c); return l && l.map((q) => ({ ...q, pos: low(q.pos) })); }; } };
};

// ---------- 2 · under the grass ----------
const DEN: V3 = [1.5, 0.98, 0.12];
const den = (g: THREE.Object3D) => { const m = dark(0.16, DEN, false); g.add(m); for (let i = 0; i < 13; i++) { const a = (i / 13) * 2 * PI; g.add(rock([DEN[0] + Math.cos(a) * 0.185, DEN[1] + Math.sin(a) * 0.185, 0.1], [0.055, 0.045, 0.05], i + 2, { color: "#a8764a" })); } return m; };
const sleepers = (g: THREE.Object3D, xs: number[]) => xs.map((x) => { const m = put(mine(), [x, MINE_Y, 0.12]); g.add(m); return m; });
const tanah = sunk({
  len: len(1), set: "irisan", look: () => SUNNY, focus: [0, 1.3, 0], r: 5, enter: 0.35, gate: { at: DEN, near: 0.13, fly: 1.15 }, swoop: true,
  cam: [st(0, [-2.4, 1.25, 1.7], [-1.8, 1.36, 0], 52), st(1.3, [-0.9, 1.25, 1.55], [-0.45, 1.36, 0], 52), st(3.1, [0.35, 1.45, 1.95], [0.85, 1.62, 0], 56), st(4.2, [1.05, 1.4, 1.45], [0.98, 1.46, 0], 54)],
  hits: [{ t: b2(T.stop), px: 8 }], actors: [],
  build: (g) => {
    const m = sleepers(g, MINES), b = boot(0.5); g.add(b); g.userData.gate = den(g);
    return (t) => {
      const T0 = t + START[1], over = ease((T0 - T.boot) / 0.55), down = ease((T0 - T.stop + 0.3) / 0.3), tremble = T0 > T.stop ? 0.008 * Math.sin(T0 * 45) : 0;
      m.forEach((q, i) => { q.face(i === 2 && T0 > T.boot + 0.3 ? "awake" : i === 1 && T0 > T.wake && T0 < T.wake + 0.9 ? "peek" : "sleep"); q.position.y = MINE_Y + 0.006 * Math.sin(T0 * 2.4 + i * 1.7); q.rotation.z = 0.03 * Math.sin(T0 * 1.3 + i); });
      b.position.set(0.78 + 0.02 * Math.sin(T0 * 7) * down, TOP + 2.7 - 2.1 * over - 0.38 * down + tremble, 0.05); b.rotation.z = 0.22 * (1 - down);
    };
  },
});

// ---------- 3 · the rope ----------
const A: V3 = [-1.95, 0, LANE], B: V3 = [3.55, 0, LANE], CHIEF_AT = [-0.55, 0.12] as const, FROM = -1.4, HOLE3: V3 = [-0.1, 0.014, 1.05], TO = 3.0, PIT: V3 = [MINE_X - 0.26, 0.014, LANE + 0.06];
export const trackX = (T0: number) => (T0 < T.turn ? mix(FROM, TO, ease2((T0 - T.run) / (T.turn - T.run))) : mix(TO, MINE_X, ease2((T0 - T.turn - 0.25) / (T.halt - T.turn - 0.25))));
const ease2 = (v: number) => { const u = clamp(v); return u < 0.12 ? (u * u) / 0.2112 : u > 0.88 ? 1 - (1 - u) ** 2 / 0.2112 : (u - 0.06) / 0.88; };
const tali: Shot = {
  len: len(2), set: "ladang", look: () => SUNNY, focus: [-0.6, 0.4, -0.6], r: 9, enter: 0.35, gate: { at: HOLE3, face: [0, 1, 0.5], near: 0.12, fly: 1.7 }, swoop: true,
  cam: [st(0, [-0.1, 0.95, 2.0], [-0.52, 0.86, 0.1], 50), st(b3(12.15), [-0.75, 1.0, 1.85], [-0.6, 0.86, 0.1], 48), st(b3(14.1), [-2.1, 0.85, 0.85], [-1.9, 0.72, -1.0], 52), st(b3(15.6), [0.6, 0.6, 1.05], [-0.15, 0.27, -1.0], 58), st(b3(17.6), [2.5, 0.85, 1.4], [2.85, 0.42, -1.0], 58), st(b3(19.9), [1.55, 0.52, 0.65], [1.28, 0.24, -1.0], 50),
    st(b3(22.15), [-0.1, 1.05, 2.0], [-0.5, 0.82, 0.1], 48), st(b3(24.2), [1.0, 0.5, 0.85], [1.27, 0.22, -0.98], 56), st(b3(26.1), [-0.35, 0.95, 2.15], [-0.5, 0.52, 0.1], 50)],
  actors: [
    { style: CHIEF, script: { seed: 8, keys: [{ t: 0, at: D(...CHIEF_AT), turn: 0.25, ...HIPS, face: F("arc", "laugh", [0, 0], 0, 0.09), lean: [0, -0.15] }, { t: 0.45, lean: [0, 0.14], hip: 1.08, k: 1.5, face: F("chevron", "laugh") }, { t: 0.8, lean: [0, -0.18], hip: 1.17, k: 1.5 }, { t: 1.15, lean: [0, 0.1], hip: 1.1, k: 1.5, face: F("arc", "laugh") }, { t: b3(T.joke), hip: 1.17, lean: [0.05, 0.05], turn: 0.55, handR: [0.75, 0.95, 0.25], face: F("lid", "grin", [0.8, 0], 0.15, 0.09) }, { t: b3(12.95), handR: [0.9, 0.85, 0.2], face: F("lid", "o", [0.8, 0], 0.15, 0.09) }, { t: b3(13.4), handR: [0.7, 0.98, 0.2], face: F("lid", "grin", [0.6, 0], 0.15, 0.09) }, { t: b3(13.95), ...HIPS, face: F("arc", "laugh"), lean: [0, -0.12] },
      { t: b3(17), turn: 0.6, lean: [0, 0], face: F("lid", "smirk", [0.8, 0]) }, { t: b3(T.hush) - 0.3, turn: 0.35, ...TIP, hip: 1.1, face: F("ring", "line", [0.7, 0], -0.4, 0.14, { sweat: 0.7 }) }, { t: b3(23.7), handR: [0.18, 1.0, 0.42], handL: [-0.18, 1.0, 0.42], hip: 1.05, face: F("ring", "wavy", [0.7, 0], -0.4, 0.14, { sweat: 1 }) },
      { t: b3(T.dive), hip: 0.5, lean: [0, 0.1], ...EARS, k: 1.7, face: F("chevron", "gnash", [0, 0], -0.4, 0.06, { sweat: 0.6 }) }, { t: b3(T.peek) - 0.45, hip: 0.68, lean: [0, 0], k: 0.7, face: F("O", "wavy", [0.7, 0], -0.3, 0.12) }] } },
    { style: HERO, script: { seed: 3, keys: [{ t: 0, at: D(A[0], A[2]), turn: 0.45, hip: 0.8, handR: [0.3, 0.45, 0.4], handL: [-0.05, 0.4, 0.42], face: F("dot", "line", [0.6, 0.5]) }, { t: b3(13.8), face: F("lid", "line", [-0.8, 0], 0, 0.02), turn: 0.1 }, { t: b3(T.mute) + 0.3, face: F("lid", "line", [0, 0], 0, 0.0) }, { t: b3(15.1), face: F("lid", "smirk", [0.6, 0.3], -0.1, 0.02), turn: 0.6 }, { t: b3(16.2), face: F("dot", "smile", [0.8, 0.1], 0, 0.05) }, { t: b3(T.dig), face: F("arc", "smile", [0, 0], 0, 0.06) }] } },
    { style: MATE, script: { seed: 6, keys: [{ t: 0, at: D(B[0], B[2]), turn: -0.45, hip: 0.8, handL: [-0.3, 0.45, 0.4], handR: [0.05, 0.4, 0.42], face: F("dot", "smile", [-0.8, 0.2], 0, 0.05) }, { t: b3(18.6), face: F("arc", "grin", [0, 0], 0, 0.08) }, { t: b3(T.halt), face: F("O", "o", [-0.8, 0.2], -0.1, 0.1) }] } },
  ],
  build: (g) => {
    const r = rat({ shells: 14 }), line = rope(), lead = rope("#d8301f", 0.008), clods = dirt(14), pit = dark(0.13, PIT, true), dust = [0, 1, 2].map((i) => puff({ seed: i + 2, top: "#f0d8b0", low: "#b98a5a" }));
    pit.scale.set(1, 0.75, 1); g.add(bags(-1.08, 0.5, 3), r, line, lead, ...clods, pit, ...dust, contact(CHIEF_AT[0], CHIEF_AT[1], 0.36)); const way3 = dark(0.17, HOLE3, true); g.add(way3); for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; g.add(rock([HOLE3[0] + Math.cos(a) * 0.2, 0.012, HOLE3[2] + Math.sin(a) * 0.2], [0.06, 0.04, 0.05], i + 1, { color: "#a8764a" })); } g.userData.gate = way3;
    return (t, poses) => {
      const T0 = t + START[2], x = trackX(T0), v = r.speed("run"), way = T0 < T.turn ? x - FROM : TO - FROM + (TO - x), spin = PI * ease((T0 - T.turn + 0.02) / 0.32), z = LANE + 0.1, still = T0 < T.run || T0 > T.halt, dig = ease((T0 - T.dig) / 0.2) * (1 - ease((T0 - T.dug) / 0.25)), proud = T0 > 26.6;
      r.position.set(x, 0, z); r.rotation.y = -spin; r.rotation.z = 0;
      const eyes = { pupil: 0.8, look: [0.12 * Math.sin(T0 * 2.3), 0.05] as [number, number] };
      if (!still) r.at("run", way / v, eyes); else if (dig > 0) r.at("walk", T0 * FPS * 2.6, { ...eyes, from: ["idle", t * FPS, 1 - dig] }); else if (proud) r.at("rear", t * FPS, { ...eyes, from: ["idle", t * FPS, 1 - ease((T0 - 26.6) / 0.5)] }); else r.at("idle", t * FPS, { ...eyes, from: ["run", way / v, T0 > T.halt ? 1 - ease((T0 - T.halt) / 0.25) : 0] });
      r.rotation.z = 0.16 * dig + 0.015 * dig * Math.sin(T0 * 40); // facing -x its nose goes down
      const ha = m2(poses[1].handR), hb = m2(poses[2].handL); line.pull(ha, hb, 0.05); const u = (x - ha[0]) / (hb[0] - ha[0]), at: V3 = [x, mix(ha[1], hb[1], u) - 0.2 * u * (1 - u), mix(ha[2], hb[2], u)]; lead.pull([x - 0.02 * Math.cos(spin), 0.2, z], at, 0.02);
      throwDirt(clods, [PIT[0], 0.03, PIT[2]], T0, T.dig + 0.1, T.dug - 0.1, 1.1); pit.visible = T0 > T.dig + 0.2; const k = 0.35 + 0.65 * ease((T0 - T.dig - 0.2) / 1.0); pit.scale.set(k, 0.75 * k, 1);
      dust.forEach((p, i) => { const a = T0 - T.dig - 0.2 - i * 0.4, q = clamp(a / 0.9); p.visible = a > 0 && q < 1; p.position.set(PIT[0] + 0.12 * (i - 1), 0.08 + 0.18 * q, PIT[2] + 0.1); p.scale.setScalar(0.15 + 0.35 * q); (p.material as THREE.ShaderMaterial).uniforms.uA.value = 0.6 * (1 - q); });
    };
  },
};

// ---------- 4 · why ----------
const M4 = [...MINES, SMELLY]; export const ratX = (T0: number) => (T0 < T.smell - 0.3 ? 0.62 + 0.23 * ease((T0 - T.light) / 0.6) : T0 < T.go ? mix(0.85, 3.1, ease2((T0 - T.smell + 0.3) / 1.5)) : mix(3.1, 7.72, ease((T0 - T.go) / (T.there - T.go))));
const sebab = sunk({
  len: len(3), set: "irisan", look: () => SUNNY, focus: [3, 1.4, 0], r: 8, enter: 0.35, gate: { at: TIN5, near: 0.11, fly: 1.3 }, swoop: true,
  cam: [st(0, [-0.1, 1.3, 1.6], [-0.4, 1.45, 0], 52), st(b4(29.85), [-0.75, 1.5, 2.1], [-0.72, 1.62, 0], 56), st(b4(31.8), [0.8, 1.6, 1.6], [0.85, 1.62, 0], 50), st(b4(32.55), [0.95, 1.55, 1.4], [0.9, 1.5, 0], 52), st(b4(33.95), [3.5, 1.7, 1.95], [3.25, 1.64, 0], 56), st(b4(36.6), [4.6, 1.65, 2.2], [4.55, 1.62, 0], 58), st(b4(37.65), [6.6, 1.65, 2.0], [6.6, 1.62, 0], 56), st(b4(38.55), [7.45, 1.7, 2.0], [7.6, 1.64, 0], 56), st(b4(39.85), [5.75, 1.95, 2.8], [5.65, 1.85, 0], 62), st(b4(40.6), [6.2, 1.6, 2.8], [6.2, 1.55, 0], 62)],
  hits: [{ t: b4(T.stamp) + 0.3, px: 14 }],
  actors: [{ style: SOLDIER("#8a4a2a"), script: { seed: 13, keys: [{ t: 0, at: D(5.25, -0.85), turn: 0.35, handR: [0.35, 0.4, 0.42], handL: [-0.05, 0.42, 0.42], face: F("O", "o", [0.6, 0.6], -0.2, 0.1) }, { t: b4(T.beep) + 0.1, face: F("ring", "wavy", [0.5, 0.7], -0.3, 0.12, { sweat: 0.4 }) }, { t: b4(40.35), at: D(6.15, -0.85), stepT: 0.2, face: F("O", "wavy", [0.6, 0.6], -0.3, 0.1) }, { t: b4(41.4), face: F("ring", "gnash", [0, 0], -0.4, 0.14, { sweat: 1 }) }] } }],
  build: (g) => {
    const m = sleepers(g, M4), r = rat({ shells: 14 }), b = boot(0.5), puffs = [0, 1, 2, 3].map((i) => puff({ seed: i + 1, top: "#f0d8b0", low: "#b98a5a" })), s1 = scent(), s2 = scent(), s3 = scent("#ffb02a"), det = detector(), can = put(new THREE.Group(), [TIN5[0], TIN5[1], TIN5[2]]);
    const rim = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.34, 40, 1, true).rotateX(PI / 2), toon({ color: "#d8483a", side: THREE.DoubleSide }), [0, 0, -0.17]), lip = mesh(new THREE.TorusGeometry(0.15, 0.012, 10, 40), toon({ color: "#c9d0da", spec: 0.6 })), hole = dark(0.147, [TIN5[0], TIN5[1], TIN5[2] - 0.012], false);
    can.add(rim, lip); den(g); g.add(r, b, ...puffs, s1, s2, s3, det, can, hole, mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.28, 9), toon({ color: "#8a5c3e", coat: "earth" }), [TIN5[0], 0.13, TIN5[2] - 0.17])); g.userData.gate = hole;
    return (t, [p]) => {
      const T0 = t + START[3], hit = T.stamp + 0.3, land = ease((T0 - T.stamp) / 0.3), off = ease((T0 - T.stamp - 0.75) / 0.5), jolt = T0 > hit ? 0.03 * Math.exp(-6 * (T0 - hit)) * Math.sin(38 * (T0 - hit)) : 0;
      b.position.set(-1.2 + 0.9 * off, TOP + 0.02 + 2.3 * (1 - land) + 2.8 * off, 0.02); b.rotation.z = 0.2 * (1 - land) - 0.3 * off;
      puffs.forEach((q, i) => { const a = T0 - hit, k = clamp(a / 0.8); q.visible = a > 0 && k < 1; q.position.set(-1.1 + (i - 1.5) * 0.25 * (0.6 + k), TOP + 0.05 + 0.15 * k, 0.15); q.scale.setScalar(0.2 + 0.4 * k); (q.material as THREE.ShaderMaterial).uniforms.uA.value = 0.7 * (1 - k); });
      m.forEach((q, i) => { let f: MineFace = "sleep"; if (i < 2 && T0 > hit && T0 < 32) f = "awake"; if (i === 2 && T0 > T.light && T0 < T.doze) f = "peek"; q.face(f); q.position.y = MINE_Y + (i < 2 ? jolt : 0) + 0.005 * Math.sin(T0 * 2.4 + i); q.press(i < 2 ? clamp(jolt * 20) : 0); });
      const x = ratX(T0), walk = T0 < T.smell - 0.3, moving = walk ? T0 > T.light && T0 < T.light + 0.6 : (T0 < T.smell + 1.2) || (T0 > T.go && T0 < T.there), clip = walk ? "walk" : "run", v = r.speed(clip);
      r.position.set(x, TOP, -0.16); r.rotation.y = 0; const ph = (x - 0.62) / v; r.at(moving ? clip : "idle", moving ? ph : t * FPS, { pupil: 0.8, look: [0.1 * Math.sin(T0 * 2.7), T0 > T.doze - 0.5 && T0 < T.smell ? -0.2 : 0] });
      const nose: V3 = [x + 0.29, TOP + 0.12, -0.1]; s1.rise([3.45, MINE_Y + 0.24, 0.16], [nose[0], nose[1], 0.02], ease((T0 - T.smell - 0.2) / 1.0) * (1 - ease((T0 - T.go - 0.1) / 0.5)), T0); s2.rise([3.3, MINE_Y + 0.24, 0.16], [3.2, TOP + 0.42, 0.05], ease((T0 - T.smell - 0.4) / 1.2) * (1 - ease((T0 - T.go - 0.1) / 0.5)), T0 + 2, 0.08, 0.012); s3.rise([SMELLY, MINE_Y + 0.24, 0.16], [x < 7 ? 8.1 : nose[0], nose[1] + (x < 7 ? 0.25 : 0), 0.02], ease((T0 - 37.6) / 1.0), T0);
      // the detector goes over the nail, the tin and the nail again: it beeps for each of them
      const at = m2(p.handR), h: V3 = [at[0], at[1] + TOP, at[2]], beat = 0.5 + 0.5 * Math.sin(T0 * 26), over: V3 = [h[0] + 0.4 + 0.12 * Math.sin(T0 * 3.2), TOP + 0.07, 0.0], lit = SCRAP.some((q) => Math.abs(q.at[0] - over[0]) < 0.28) && T0 > T.beep - 0.3 ? beat : 0; det.aim(h, over, lit);
      return [{ pos: [over[0], TOP + 0.25, 0.4], color: "#ff4a2a", strength: 0.55 * lit, reach: 0.9 }];
    };
  },
});

// ---------- 5 · the clean field ----------
const EAT: V3 = [3.55, 0, -0.45]; export const walkX = (T0: number, a: number) => a + 0.36 * Math.max(0, T0 - T.step) * ease((T0 - T.step) / 0.4 + 0.2);
const bersih: Shot = {
  len: len(4), set: "lanjut", look: () => SUNNY, focus: [4, 0.4, -0.5], r: 10, enter: 0.35, swoop: true,
  cam: [st(0, [-1.3, 1.2, 2.4], [-1.0, 1.05, -1.2], 54), st(b5(43.3), [-0.85, 1.15, 1.9], [-1.0, 1.2, -1.2], 56), st(b5(44.95), [-0.8, 1.15, 1.75], [-1.0, 1.2, -1.2], 56), st(b5(46.35), [1.55, 0.95, 1.9], [1.3, 0.78, -0.8], 56), st(b5(47.45), [1.4, 0.42, 0.8], [1.25, 0.2, -0.55], 48), st(b5(49.15), [3.1, 0.85, 1.75], [3.75, 0.55, -0.55], 54), st(b5(51.0), [3.95, 0.4, 0.75], [3.68, 0.26, -0.45], 48), st(b5(53.0), [5.3, 1.35, 1.9], [RONIN[0], 1.4, RONIN[2]], 54), st(b5(54.45), [5.6, 1.4, 1.7], [RONIN[0], 1.42, RONIN[2]], 52),
    st(b5(55.6), [7.6, 1.0, 1.55], [7.45, 0.86, -0.4], 50), st(b5(58.0), [7.95, 0.95, 2.0], [7.75, 0.55, -0.4], 56), st(b5(60.2), [8.7, 0.75, 2.05], [8.5, 0.5, -0.4], 56), st(b5(62.7), [9.42, 0.55, 2.1], [9.42, 0.5, -0.4], 56)],
  actors: [
    { style: SOLDIER("#4a2c22", { beard: "#8a6a4a" }), script: { seed: 12, keys: [{ t: 0, at: D(MAN[0], MAN[2] - 0.25), turn: 0.15, hip: 0.9, lean: [0, 0.14], handR: [0.3, 0.45, 0.42], handL: [-0.05, 0.45, 0.42], face: F("lid", "wavy", [0.4, 0.7], -0.25, 0.03, { sweat: 0.8 }) }, { t: b5(44.5), hip: 0.98, lean: [0, 0], handL: [0.12, 1.32, 0.42], face: F("lid", "o", [0, 0], -0.3, 0.05, { sweat: 1 }) }, { t: b5(45.4), hip: 0.86, handL: [-0.3, 0.2, 0.3], turn: 0.5, face: F("lid", "wavy", [0.9, 0.1], -0.3, 0.04) }] } },
    { style: HERO, script: { seed: 3, keys: [{ t: 0, at: D(EAT[0] + 0.72, EAT[2] - 0.12), turn: -0.55, hip: 0.75, handR: [0.3, 0.2, 0.3], handL: [-0.3, 0.5, 0.35], face: F("dot", "smile", [-0.7, 0.4], 0, 0.06) }, { t: b5(T.treat), handLAt: d2([EAT[0] + 0.4, 0.33, EAT[2] + 0.04]), face: F("arc", "smile", [-0.4, 0.2], 0, 0.08) }, { t: b5(T.bite + 0.15), handLAt: null, handL: [-0.36, 0.42, 0.3], face: F("arc", "grin", [0, 0], 0, 0.08) }] } },
    { style: CHIEF, script: { seed: 8, keys: [{ t: 0, at: D(7.45, -0.42), turn: 0.1, ...REST, face: F("arc", "laugh", [0, 0], 0, 0.09) }, { t: b5(55.6), face: F("arc", "grin", [-0.5, 0], 0, 0.08) }, { t: b5(56.55), handR: [0.2, 0.9, 0.42], face: F("dot", "line", [-0.5, 0], -0.1, 0.05) }, { t: b5(57.2), face: F("ring", "o", [-0.3, 0], -0.3, 0.13), head: { tilt: 0.06 } }, { t: b5(58.2), turn: 0.6, ...REST, face: F("O", "line", [0.8, 0.3], -0.2, 0.08), head: { tilt: 0 } }, ...Array.from({ length: 9 }, (_, i) => ({ t: b5(T.step) + 0.15 + i * 0.6, at: D(walkX(T.step + 0.6 + i * 0.6, 7.45), -0.42), stepT: 0.3 })), { t: b5(T.step) + 0.1, turn: 0.9, hip: 1.24, ...TIP, lean: [0, 0.1], face: F("O", "wavy", [0.8, 0.5], -0.35, 0.1, { sweat: 0.6 }) }, { t: b5(62.2), face: F("ring", "gnash", [0.3, 0.2], -0.4, 0.13, { sweat: 1 }) }] } },
  ],
  build: (g) => {
    const nap = rat({ shells: 14 }), r = rat({ shells: 14 }), guide = rat({ shells: 14 }), fruit = banana(0.42), sheet = put(record(), RONIN), det = detector();
    nap.position.set(...NAP); nap.rotation.y = -0.35; r.position.set(...EAT); r.rotation.y = -0.45; g.add(nap, r, guide, fruit, sheet, det, contact(NAP[0], NAP[2], 0.3), contact(MAN[0], MAN[2] - 0.25, 0.32));
    return (t, [man, hero]) => {
      const T0 = t + START[4], h = m2(man.handR); det.aim(h, [MAN[0] + 0.42 + 0.1 * Math.sin(T0 * 1.5), 0.05, -0.2], 0.3 + 0.3 * Math.sin(T0 * 9));
      nap.at("sleep", t * FPS, { lid: 1 }); nap.scale.y = nap.scale.x * (1 + 0.025 * Math.sin(T0 * 3));
      const took = ease((T0 - T.bite + 0.35) / 0.3); r.at(T0 > T.treat - 0.6 ? "eat" : "idle", t * FPS, { pupil: 0.9, from: ["idle", t * FPS, 1 - ease((T0 - T.treat + 0.6) / 0.5)] });
      const hand = m2(hero.handL), lap: V3 = [EAT[0] + 0.2 * Math.cos(0.45) + 0.03, 0.2, EAT[2] + 0.2 * Math.sin(0.45) + 0.03]; fruit.position.set(mix(hand[0] - 0.05, lap[0], took), mix(hand[1] + 0.03, lap[1], took), mix(hand[2] + 0.06, lap[2], took)); fruit.rotation.set(0, -0.2, mix(0.3, 0.75, took) + 0.04 * took * Math.sin(T0 * 14));
      const n = T0 < T.count ? 0 : Math.round(109 * ease((T0 - T.count) / (T.total - T.count)) ** 0.8); sheet.count(n, 1 + 0.25 * (T0 > T.total ? 1 - pop(T0, T.total) : 0));
      const x = walkX(T0, 8.05), v = guide.speed("walk"); guide.position.set(x, 0, -0.38); guide.rotation.y = 0; if (T0 > T.step) guide.at("walk", (x - 8.05) / v, { pupil: 0.8, look: [0, 0.05], from: ["idle", t * FPS, 1 - ease((T0 - T.step) / 0.3)] }); else guide.at("idle", t * FPS, { pupil: 0.8 });
    };
  },
};


export const SHOTS = [masuk, tanah, tali, sebab, bersih] as Shot[], film = toonFilm({ ladang, irisan, lanjut } as Record<string, () => THREE.Group>, SHOTS, { hdri: false, look: "ink" }), { draw, drawShot } = film, FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => { await loadReal(url, ["rat_giant"]); await film.init(gl, url); };
