// Koin · THE FILM: one flying take: the ridges of a coin in a warung turn into a trap; through the trap to a market of 300 years ago, along the thief, the pot, the crooked coins and the
// shrinking coin to the door of the mint; past Newton to the press; through a new coin back to the market, where the cut glows red; and through that coin to the warung again. Every second comes from the voice.
import * as THREE from "three";
import { DAY, ROOM, toon, type Look, type V3 } from "../../kit/toon/look";
import { puff } from "../../kit/toon/world";
import { contact, mesh } from "../../kit/toon/props";
import { loadCity } from "../../kit/toon/city";
import { model } from "../../kit/toon/models";
import { inkAll } from "../../kit/toon/ink";
import { FPS, put, st, toonFilm, type Shot } from "../../kit/toon/player";
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Key } from "../../kit/drawn/perform";
import type { Face } from "../../kit/character/skeleton";
import { BRASS, SILVER, apple, cane, coin, glint, heap, ingot, pot, press, shadeOf, shears, sliver, trap, wound } from "./things";
import { A, B, BIG, BIG_R, BLOCK, C_, DOOR, D_, E_, F_, POT, PRESS, ROW, TOP, TT, cetak, pasar, warung } from "./sets";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2], PI = Math.PI, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)],
  pop = (t: number, a: number) => (t < a ? 0 : 1 - Math.exp(-9 * (t - a)) * Math.cos(16 * (t - a))), m2 = (v: V3): V3 => [v[0] / 2, v[1] / 2, v[2] / 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** a thing passes from place to place, in a bow: each reached on its second */
const along = (l: [number, V3][], t: number, up = 0): V3 => { let i = 1; while (i < l.length - 1 && l[i][0] < t) i++; const k = clamp((t - l[i - 1][0]) / (l[i][0] - l[i - 1][0])), p = mix3(l[i - 1][1], l[i][1], ease(k)); p[1] += up * Math.sin(PI * k); return p; };

/** where each place begins (s of the film), and the moments in it */
export const START = [0, 6.55, 40.0, 47.7, 53.6], END = 64.6;
export const T = { smooth: 2.2, ridge: 3.35, fall: 4.4, jaws: 4.75, snap: 5.5, give: 8.3, got: 9.2, silver: 9.6, clip: [13.05, 13.55, 14.05], spend: 14.95, spent: 15.9, one: 17.3, many: 19.1, melt: 21.0, bar: 21.75, look: 23.5, shrug: 25.1, small: 28.0, tiny: 29.2, doubt: 29.5, door: 34.0, newton: 37.05, apple: 38.35, bonk: 38.72,
  no: 40.4, stamps: [43.3, 43.95, 44.6], roll: 45.0, edge: 45.75, front: 46.8, cut: 49.15, gone: 50.2, all: 52.0, drop: 52.2, tap: 54.1, try: 55.7, toss: 56.6, rim: 57.6, feel: 59.2, smile: 60.6, ask: 61.7 };
/** the camera needs about half a second more to come to rest than its station says */
const early = (l: ReturnType<typeof st>[]) => l.map((c, i) => (i ? { ...c, f: Math.max(l[i - 1].f - 0.42 * FPS + 4, c.f - 0.42 * FPS) } : c));
const in_ = (i: number) => (t: number) => t - START[i], b2 = in_(1), b3 = in_(2), b4 = in_(3), b5 = in_(4), len = (i: number) => (START[i + 1] ?? END) - START[i];

// ---------- the people ----------
type Hat = DrawnStyle["hats"][number];
const brim = (color: string, band: string): Hat => ({ t: "brim", crown: [0.33, 0.3, 0.9], brim: [0.6, 0.06], color, band, bandH: 0.06 }), hair = (style: "bob" | "crop" | "side" | "bald" | "tuft", color: string): Hat => ({ t: "hair", style, color });
const IBU: DrawnStyle = { hats: [hair("bob", "#3a2430")], body: { shape: "bean", base: "#ffd45a", layers: [{ t: "overalls", color: "#d8483a" }] } },
  THIEF: DrawnStyle = { hats: [{ t: "knit", color: "#2f3348" }], wear: { glasses: "mask" }, body: { shape: "bean", base: "#f4efe6", layers: [{ t: "stripes", color: "#2f3348" }] } },
  CHEAT: DrawnStyle = { hats: [brim("#3f3548", "#c8452f")], wear: { glasses: "mask", mustache: { kind: "thin", color: "#3a2430" } }, body: { shape: "bean", base: "#f4efe6", layers: [{ t: "stripes", color: "#2f3348" }, { t: "open", color: "#6b4a7a" }] } },
  SELLER: DrawnStyle = { hats: [hair("bald", "#8a5a36")], wear: { beard: "#8a4a2a" }, body: { shape: "barrel", base: "#e8a04a", layers: [{ t: "overalls", color: "#f4ead8" }] } },
  BUYER: DrawnStyle = { hats: [brim("#5a7a4a", "#f0d08a")], body: { shape: "bean", base: "#4f8f6a", layers: [{ t: "collar", color: "#f4efe6" }, { t: "belt", color: "#4a3026", buckle: "#f0c040" }] } },
  FRUIT: DrawnStyle = { hats: [{ t: "bandana", color: "#c8452f", dots: "#fff1d8" }], body: { shape: "bean", base: "#6fa8d0", layers: [{ t: "overalls", color: "#f4ead8" }] } },
  LENS: DrawnStyle = { hats: [hair("side", "#b8b0b4")], wear: { glasses: "monocle", mustache: { kind: "walrus", color: "#b8b0b4" } }, body: { shape: "barrel", base: "#8a4a5a", layers: [{ t: "buttons", color: "#f0c040", n: 3 }, { t: "chain" }] } },
  LADY: DrawnStyle = { hats: [hair("bob", "#b8622c")], body: { shape: "bean", base: "#b8508a", layers: [{ t: "collar", color: "#f4efe6" }] } },
  NEWTON: DrawnStyle = { hats: [hair("bob", "#8a6a50")], body: { shape: "bean", base: "#f4efe6", layers: [{ t: "open", color: "#7a2f38" }, { t: "scarf", color: "#ffffff" }] } },
  BLIND: DrawnStyle = { hats: [hair("crop", "#2f2830")], wear: { glasses: "shades" }, body: { shape: "bean", base: "#4a8fc8", layers: [{ t: "collar", color: "#dff0ff" }, { t: "buttons", color: "#ffffff", n: 3 }] } };
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more }),
  REST = { handR: [0.42, 0.05, 0.1] as V3, handL: [-0.42, 0.05, 0.1] as V3 }, HIPS = { handR: [0.52, 0.42, 0.05] as V3, handL: [-0.52, 0.42, 0.05] as V3, elbowR: [1, 0, -0.2] as V3, elbowL: [-1, 0, -0.2] as V3 }, HUG = { handR: [-0.2, 0.62, 0.36] as V3, handL: [0.2, 0.55, 0.38] as V3, elbowR: [1, -0.2, 0.2] as V3, elbowL: [-1, -0.2, 0.2] as V3 },
  OPEN = { handR: [0.62, 0.85, 0.25] as V3, handL: [-0.62, 0.85, 0.25] as V3 }, UP = { handR: [0.55, 1.55, 0.15] as V3, handL: [-0.55, 1.55, 0.15] as V3 };
const STREET: Look = { ...DAY, sun: [0.42, 0.75, 0.6], fogD: [50, 260] }, SHOP: Look = { ...ROOM, sun: [0.35, 0.7, 0.62], fogD: [14, 160] }, HALL: Look = { ...ROOM, sun: [-0.42, 0.7, 0.58], fogD: [14, 70] };
const plain = (m: THREE.Mesh) => { m.userData.noInk = m.userData.noAO = true; m.castShadow = false; return m; };
const air = (p: THREE.Mesh, at: V3, s: number, a: number) => { p.visible = a > 0.01; p.position.set(...at); p.scale.setScalar(s); (p.material as THREE.ShaderMaterial).uniforms.uA.value = a; };
const smokes = (n: number) => Array.from({ length: n }, (_, i) => puff({ seed: i + 1, top: "#ffffff", low: "#e0d4d0" }));
const portal = (geo: THREE.BufferGeometry, color = "#ffe9b0") => plain(mesh(geo, toon({ color, glow: 0.8, relief: 0 })));

// ---------- 1 and 5 · the warung ----------
const SM: V3 = [0.62, TOP + 0.2, 0.12], TURN = -0.62, IBU_X = 0.3, BL_X = 1.8, TH_X = -0.78,
  /** a point of the big coin's rim: angle a from the right side up */ rim = (a: number, c = BIG, r = BIG_R): V3 => [c[0] + Math.cos(a) * r * Math.cos(TURN) + 0.03 * Math.sin(TURN), c[1] + Math.sin(a) * r, c[2] - Math.cos(a) * r * Math.sin(TURN) + 0.05];
const HOME = st(0, [0.24, 1.06, 1.32], [0.04, 0.9, 0.1], 52), GATE1: V3 = [BIG[0], TOP + 0.13, BIG[2] + 0.02];
const shop = (g: THREE.Group) => { const big = coin(BIG_R, { reeds: true, color: BRASS }), sm = put(coin(0.2, { color: SILVER }), SM, TURN); g.add(big, sm, contact(BIG[0], BIG[2], 0.2, TOP + 0.004, 0.3), contact(SM[0], SM[2], 0.17, TOP + 0.004, 0.3), contact(IBU_X, -0.52, 0.3), contact(BL_X, -0.05, 0.3), contact(TH_X, -0.5, 0.3)); return { big, sm }; };
const raba: Shot = {
  len: len(0), set: "warung", look: () => SHOP, focus: [0.2, 0.6, 0], r: 4, gate: { at: GATE1, face: [0, 0, 1], near: 0.12, fly: 0.95 }, swoop: true,
  cam: early([HOME, st(1.1, [0.36, 1.02, 0.98], [0.12, 0.92, 0.12], 50), st(2.35, [0.84, 1.02, 1.18], [0.6, 0.88, 0.1], 50), st(3.5, [0.34, 0.98, 0.9], [0.12, 0.9, 0.12], 48), st(4.85, [-0.3, 1.2, 2.1], [-0.3, 0.86, 0], 57), st(6.1, [-0.05, 1.05, 1.45], [-0.04, 0.82, 0.1], 54)]), hits: [{ t: T.snap, px: 16 }],
  actors: [
    { style: IBU, script: { seed: 4, keys: [{ t: 0, at: D(IBU_X, -0.52), turn: 0, handRAt: d2(rim(1.35)), handLAt: d2(add(SM, [0.02, 0.21, 0])), face: F("dot", "smile", [-0.5, 0.5], 0, 0.06) }, { t: 0.15, handRAt: d2(rim(0.8)), k: 0.8 }, { t: 0.7, handRAt: d2(rim(0.2)), k: 0.8 }, { t: 1.4, handRAt: d2(rim(0.8)) }, { t: T.smooth - 0.2, handLAt: d2(rim(1.0, SM, 0.2)), face: F("arc", "smile", [0.5, 0.4], 0, 0.08) }, { t: T.ridge - 0.2, handRAt: d2(rim(0.3)), face: F("O", "o", [-0.6, 0.5], 0, 0.11) }, { t: 3.7, handRAt: d2(rim(0.9)) }, { t: T.fall - 0.1, handRAt: null, handLAt: null, ...HIPS, face: F("lid", "smirk", [-0.7, 0.3], 0.1, 0.05) }, { t: T.snap + 0.05, face: F("arc", "laugh", [-0.6, 0.2], 0, 0.1), lean: [0, -0.1], k: 1.5 }] } },
    { style: THIEF, script: { seed: 9, keys: [{ t: 0, at: D(TH_X, -0.5), turn: 0.4, ...HUG, face: F("dot", "smirk", [0.8, 0.3], 0.1, 0.04) }, { t: 4.7, handLAt: d2([BIG[0] - 0.42, TOP + 0.32, 0.02]), lean: [-0.12, 0.12], face: F("arc", "grin", [0.8, 0.5], 0.2, 0.06) }, { t: T.snap - 0.04, handLAt: null, ...UP, lean: [0.12, -0.2], k: 2, face: F("ring", "gnash", [0.6, 0.5], -0.4, 0.14, { sweat: 0.8 }) }], jumps: [{ t: T.snap, h: 0.35 }] } },
    { style: BLIND, script: { seed: 12, keys: [{ t: 0, at: D(BL_X, -0.05), turn: -0.3, ...REST, face: F("dot", "smile") }] } },
  ],
  build: (g) => {
    const { big } = shop(g), jaws = trap(), star = glint(0.13), star2 = glint(0.13), sh = new THREE.Shape().absarc(0, 0, 0.29, 0, PI, false), hole = portal(new THREE.ShapeGeometry(sh as THREE.Shape, 40)), stick = cane(); jaws.position.set(BIG[0], TOP + 0.02, BIG[2]); hole.position.set(BIG[0], TOP + 0.02, BIG[2]); star.position.set(SM[0] + 0.07, SM[1] + 0.12, SM[2] + 0.09); star2.position.set(BIG[0] + 0.12, BIG[1] + 0.2, BIG[2] + 0.12); g.add(jaws, hole, star, star2, stick); g.userData.gate = hole;
    return (t, [, , blind]) => {
      const f = ease((t - T.fall) / 0.28), q = t > T.fall + 0.28 ? 0.05 * Math.exp(-9 * (t - T.fall - 0.28)) * Math.abs(Math.sin(22 * (t - T.fall))) : 0; big.position.set(BIG[0], mix(BIG[1], TOP + 0.036 + q, f), BIG[2]); big.rotation.set(-(PI / 2) * f, TURN * (1 - f), 0);
      const o = pop(t, T.jaws); jaws.visible = o > 0.01; jaws.scale.setScalar(Math.max(0.001, o)); jaws.shut(ease((t - T.snap) / 0.09)); hole.visible = t > T.snap + 0.08; star.at(t - T.smooth); star2.at(t - T.ridge - 0.25); const h = m2(blind.handL); stick.position.set(h[0], 0, h[2] + 0.02);
    };
  },
};
const lagi: Shot = {
  len: len(4), set: "warung", look: () => SHOP, focus: [0.5, 0.6, 0], r: 4, enter: 0.4, swoop: true,
  cam: early([st(0, [0.2, 1.02, 1.25], [0.03, 0.9, 0.1], 52), st(b5(55.6), [-0.4, 1.08, 1.85], [-0.42, 0.86, -0.1], 56), st(b5(57.7), [0.34, 0.98, 0.95], [0.12, 0.9, 0.12], 48), st(b5(59.15), [1.62, 1.08, 1.75], [1.62, 0.92, 0], 54), st(b5(60.7), [1.6, 1.06, 1.6], [1.6, 0.92, 0], 54), st(b5(61.95), [0.26, 1.07, 1.4], [0.04, 0.9, 0.1], 52), st(b5(64.6), HOME.pos, HOME.target, 52)]),
  actors: [
    { style: IBU, script: { seed: 4, keys: [{ t: 0, at: D(IBU_X, -0.52), turn: 0, ...HIPS, face: F("dot", "smile", [-0.5, 0.4], 0, 0.06) }, { t: b5(T.tap - 0.2), handRAt: d2(add(rim(1.2), [0, 0.08, 0])), k: 1.4 }, { t: b5(T.tap + 0.1), handRAt: d2(rim(1.2)), k: 1.8 }, { t: b5(55.2), handRAt: null, ...HIPS, turn: -0.4, face: F("lid", "smirk", [-0.8, 0], 0.1, 0.04) }, { t: b5(T.rim - 0.2), turn: 0, handRAt: d2(rim(0.2)), face: F("dot", "smile", [-0.5, 0.5], 0, 0.06) }, { t: b5(58.0), handRAt: d2(rim(1.0)), k: 0.8 }, { t: b5(59.0), handRAt: null, ...REST, turn: 0.5, face: F("arc", "smile", [0.8, 0], 0, 0.08) }, { t: b5(T.ask - 0.1), turn: 0, handRAt: d2(rim(1.35)), handLAt: d2(add(SM, [0.02, 0.21, 0])), face: F("O", "smile", [0, 0], 0, 0.11) }, { t: b5(62.8), face: F("arc", "grin", [0, 0], 0, 0.09), head: { tilt: 0.12 } }, { t: b5(64.0), face: F("dot", "smile", [-0.3, 0.3], 0, 0.06), head: { tilt: 0 } }] } },
    { style: THIEF, script: { seed: 9, keys: [{ t: 0, at: D(TH_X, -0.5), turn: 0.2, handRAt: d2([TH_X - 0.05, 0.86, -0.12]), handLAt: d2([TH_X + 0.32, 0.86, -0.1]), face: F("lid", "grin", [0.5, 0.6], 0.2, 0.04) }, { t: b5(T.try + 0.35), face: F("dot", "line", [0.5, 0.7], 0, 0.05), head: { tilt: 0.12 } }, { t: b5(T.toss), handRAt: null, handLAt: null, handR: [0.62, 0.7, 0.2], handL: [-0.62, 0.7, 0.2], hip: 1.1, face: F("lid", "frown", [0, 0], -0.3, 0.03), k: 1.4 }, { t: b5(58.5), ...HUG, face: F("lid", "line", [0.6, 0], -0.2, 0.02) }] } },
    { style: BLIND, script: { seed: 12, keys: [{ t: 0, at: D(BL_X, -0.05), turn: -0.3, ...REST, face: F("dot", "line") }, { t: b5(58.6), turn: -0.15, handRAt: d2([BL_X - 0.17, 0.84, 0.26]), face: F("dot", "line", [0, 0], 0, 0.05) }, { t: b5(59.5), handRAt: d2([BL_X - 0.13, 0.9, 0.26]), k: 1.2 }, { t: b5(59.9), handRAt: d2([BL_X - 0.17, 0.84, 0.26]), k: 1.2 }, { t: b5(60.3), handRAt: d2([BL_X - 0.13, 0.9, 0.26]), k: 1.2 }, { t: b5(T.smile), face: F("arc", "grin", [0, 0], 0, 0.1), head: { tilt: -0.1 }, k: 1.3 }] } },
  ],
  build: (g) => {
    const { big } = shop(g), sci = shears(0.3), mine = coin(0.1, { reeds: true, color: BRASS }), bit = sliver(), star = glint(0.13), own = coin(0.12, { reeds: true, color: BRASS }), stick = cane(), wave = [0, 1, 2].map(() => plain(mesh(new THREE.TorusGeometry(0.17, 0.007, 8, 40, 1.1), toon({ color: "#fff6d8", glow: 1 })))); g.add(sci, mine, bit, star, own, stick, ...wave); star.position.set(BIG[0] + 0.12, BIG[1] + 0.2, BIG[2] + 0.12);
    return (t, [, th, bl]) => {
      const T0 = t + START[4], k = T0 - T.tap - 0.15; big.position.set(...BIG); big.rotation.set(0, TURN + (k > 0 ? 0.16 * Math.exp(-3 * k) * Math.sin(20 * k) : 0), 0); star.at(T0 - T.rim - 0.4);
      const a = m2(th.handR), b = m2(th.handL), u = T0 - T.toss - 0.1, cut = T0 > T.try + 0.2; sci.open(T0 < T.try - 0.5 ? 0.7 : 0.7 * (1 - ease((T0 - T.try) / 0.12)) + 0.5 * ease((T0 - T.try - 0.5) / 0.3)); sci.position.set(a[0], a[1], a[2] + 0.06); sci.rotation.set(0, 0, 0); if (u > 0) { sci.position.set(TH_X - 0.05 - 0.9 * u, 0.86 + 1.9 * u - 3.2 * u * u, -0.06 + 0.5 * u); sci.rotation.z = 11 * u; } sci.visible = u < 1.1;
      mine.position.set(b[0], b[1] + 0.02, b[2] + 0.05); mine.rotation.y = -0.4; const w = T0 - T.try - 0.2; bit.visible = cut && w < 0.9; bit.position.set(b[0] - 0.1, b[1] + 0.05 + 0.3 * w - 1.3 * w * w, b[2] + 0.1); bit.rotation.set(w * 5, w * 4, 0);
      const h = m2(bl.handR), c: V3 = [BL_X - 0.26, 0.86, 0.24]; own.position.set(...c); own.rotation.set(0, -TURN * 0.6, 0.0); void h; const l = m2(bl.handL); stick.position.set(l[0], 0, l[2] + 0.02); own.visible = true; if (T0 < 58.6) own.position.set(BL_X - 0.38, TOP - 0.55 + 0.68, 0.24);
      wave.forEach((m, i) => { const q = ((T0 - T.feel) * 1.4 + i / 3) % 1; m.visible = T0 > T.feel && T0 < 61.4; m.position.set(c[0], c[1], c[2] + 0.03); m.scale.setScalar(0.9 + 0.8 * q); m.rotation.z = PI / 2 + 0.5; (m.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 1 - q; });
    };
  },
};

// ---------- 2 · the market: the thief, the pot, the crooked coins, the door ----------
const CUT_AT: V3 = [B + 0.02, 0.36, -0.12], NX = F_ - 0.32, HANDS: [number, V3][] = [[T.give, [A - 0.3, 0.84, 0.06]], [T.got, [A + 0.2, 0.86, 0.02]], [T.silver, [A + 0.16, 1.0, 0.12]]];
const jalan: Shot = {
  len: len(1), set: "pasar", look: () => STREET, focus: [6, 0, 0], r: 13, enter: 0.4, gate: { at: DOOR, face: [0, 0, 1], near: 0.4, fly: 1.05 }, swoop: true,
  cam: early([st(0, [A - 0.2, 1.3, 2.9], [A - 0.05, 0.95, -0.3], 60), st(b2(8.0), [A - 0.1, 1.1, 2.1], [A - 0.05, 0.88, -0.1], 56), st(b2(9.7), [A + 0.12, 1.05, 1.5], [A + 0.12, 0.95, 0], 52), st(b2(10.85), [B, 1.0, 2.3], [B, 0.82, -0.2], 56), st(b2(13.0), [B, 0.62, 1.75], [B, 0.56, -0.2], 56), st(b2(14.3), [B + 0.04, 0.6, 1.6], [B + 0.04, 0.55, -0.2], 56), st(b2(15.7), [B + 0.75, 1.05, 2.0], [B + 0.75, 0.85, -0.2], 56),
    st(b2(17.35), [C_ - 0.08, 1.08, 1.55], [C_ - 0.08, 0.95, -0.2], 54), st(b2(19.5), [BLOCK[0] + 0.1, 0.95, 1.6], [BLOCK[0] + 0.12, 0.68, 0], 54), st(b2(21.4), [C_ + 0.3, 1.05, 2.0], [C_ + 0.28, 0.75, -0.1], 56), st(b2(22.6), [C_ + 0.05, 1.12, 1.8], [C_ + 0.05, 0.98, -0.2], 54), st(b2(23.75), [D_, 1.1, 1.9], [D_, 0.9, -0.2], 54), st(b2(26.1), [D_ - 0.05, 1.05, 1.45], [D_ - 0.05, 0.78, 0], 54),
    st(b2(27.45), [E_, 1.1, 1.75], [E_, 0.85, -0.1], 54), st(b2(30.2), [E_, 1.15, 2.3], [E_, 0.9, -0.3], 58), st(b2(32.4), [F_ + 0.1, 1.2, 3.1], [F_, 1.35, -1.5], 62), st(b2(35.0), [F_ + 0.05, 1.1, 2.0], [F_, 1.12, -1.6], 60), st(b2(37.2), [F_ + 0.12, 1.08, 1.1], [F_ - 0.12, 1.02, -1.2], 56), st(b2(38.35), [F_ + 0.1, 1.2, 2.0], [F_ - 0.12, 1.42, -1.3], 58), st(b2(39.2), [F_ + 0.2, 1.15, 1.7], [F_ + 0.02, 1.2, -1.2], 58)]), hits: [{ t: b2(T.bonk), px: 9 }],
  actors: [
    { style: BUYER, script: { seed: 21, keys: [{ t: 0, at: D(A - 0.52, -0.42), turn: 0.45, handLAt: d2([A - 0.32, 0.84, 0.06]), face: F("dot", "smile", [0.6, 0.2], 0, 0.06) }, { t: b2(T.give), handLAt: d2([A + 0.0, 0.88, 0.05]), lean: [-0.08, 0.05] }, { t: b2(T.got), handLAt: null, ...HIPS, lean: [0, 0], face: F("arc", "smile", [0.6, 0], 0, 0.08) }] } },
    { style: SELLER, script: { seed: 22, keys: [{ t: 0, at: D(A + 0.42, -0.5), turn: -0.3, ...REST, face: F("dot", "smile", [-0.6, 0.2], 0, 0.06) }, { t: b2(T.give), handRAt: d2([A + 0.2, 0.86, 0.0]) }, { t: b2(T.got + 0.1), handRAt: d2([A + 0.2, 0.97, 0.06]), face: F("O", "grin", [-0.5, 0.2], 0, 0.12) }] } },
    { style: CHEAT, script: { seed: 23, keys: [{ t: 0, at: D(B, -0.52), turn: 0, handRAt: d2([B - 0.24, 0.36, -0.14]), handLAt: d2([B + 0.13, 0.36, -0.14]), face: F("dot", "line", [0, 0], 0, 0.05) }, { t: b2(10.7), head: { turn: 0.6, dx: 0.08 }, face: F("lid", "line", [0.9, 0], 0.1, 0.03), k: 1.4 }, { t: b2(11.6), head: { turn: -0.6, dx: -0.08 }, face: F("lid", "line", [-0.9, 0], 0.1, 0.03), k: 1.4 }, { t: b2(12.5), head: { turn: 0, dx: 0 }, face: F("lid", "smirk", [0, 0.7], 0.25, 0.03) }, ...T.clip.map((c, i): Key => ({ t: b2(c), face: F(i % 2 ? "arc" : "lid", "grin", [0, 0.7], 0.25, 0.05), hip: i % 2 ? 1.14 : 1.17, k: 1.6 })),
      { t: b2(T.spend - 0.1), handRAt: null, handR: [0.42, 0.05, 0.1], handLAt: d2([B + 0.4, 0.84, 0.05]), turn: 0.4, face: F("arc", "smile", [0.8, 0], 0, 0.09) }, { t: b2(T.spent + 0.1), handLAt: null, ...HIPS, face: F("lid", "smirk", [0.5, 0], 0, 0.05) }, { t: b2(16.35), at: D(B + 1.0, -1.05), ...REST, run: true, turn: 0, face: F("arc", "grin", [0.5, 0], 0, 0.08) }, { t: b2(16.95), at: D(C_ - 0.05, -0.62), run: true }, { t: b2(T.one + 0.4), handRAt: d2([BLOCK[0] + 0.12, 0.98, -0.12]), face: F("O", "smile", [-0.6, 0.2], 0, 0.1) }, { t: b2(T.many - 0.1), handRAt: d2([BLOCK[0] + 0.1, 0.94, -0.16]), handLAt: null, face: F("arc", "grin", [-0.6, 0.5], 0, 0.1) }, { t: b2(T.melt), handRAt: null, handR: [0.55, 0.7, 0.3], handL: [-0.55, 0.8, 0.3], turn: 0.4, face: F("O", "o", [0.6, 0.5], 0, 0.12) }, { t: b2(T.bar + 0.15), handL: [-0.66, 1.1, 0.3], handR: [0.5, 0.42, 0.05], turn: 0, face: F("arc", "laugh", [0.3, -0.4], 0, 0.1), k: 1.5 }] } },
    { style: FRUIT, script: { seed: 24, keys: [{ t: 0, at: D(B + 1.6, -0.52), turn: -0.2, ...REST, face: F("dot", "smile", [-0.4, 0], 0, 0.06) }, { t: b2(T.spend + 0.2), handRAt: d2([B + 1.15, 0.86, 0.05]) }, { t: b2(T.spent + 0.1), handRAt: d2([B + 1.25, 0.9, 0.0]), face: F("arc", "smile", [-0.4, 0.3], 0, 0.08) }] } },
    { style: LENS, script: { seed: 25, keys: [{ t: 0, at: D(D_, -0.5), turn: 0, handRAt: d2([D_ - 0.26, 0.98, -0.02]), handL: [-0.42, 0.05, 0.1], face: F("lid", "line", [-0.5, 0], 0.1, 0.05) }, { t: b2(24.2), head: { tilt: 0.14, dx: -0.05 }, face: F("O", "o", [-0.5, 0], 0, 0.11) }, { t: b2(T.shrug), handRAt: null, ...OPEN, hip: 1.12, head: { tilt: -0.12 }, face: F("arc", "line", [0, 0], -0.1, 0.12), k: 1.3 }, { t: b2(26.6), ...HIPS, hip: 1.17, head: { tilt: 0 }, face: F("lid", "smile", [0, 0], 0, 0.05) }] } },
    { style: BUYER, script: { seed: 26, keys: [{ t: 0, at: D(E_ - 0.62, -0.42), turn: 0.35, ...REST, face: F("dot", "line", [0.6, 0.3]) }, { t: b2(T.doubt), ...HUG, turn: 0.1, face: F("lid", "frown", [0.9, 0], 0.3, 0.02), head: { turn: 0.3 } }, { t: b2(30.6), at: D(E_ - 0.78, -0.42) }] } },
    { style: LADY, script: { seed: 27, keys: [{ t: 0, at: D(E_, -0.45), turn: 0, handL: [-0.2, 0.68, 0.5], handR: [0.3, 0.45, 0.3], face: F("dot", "smile", [0, 0.6], 0, 0.06) }, { t: b2(T.small + 0.5), face: F("O", "o", [0, 0.7], -0.2, 0.12) }, { t: b2(T.tiny), face: F("ring", "wavy", [0, 0.7], -0.4, 0.13, { sweat: 0.5 }) }, { t: b2(T.doubt + 0.2), face: F("lid", "frown", [-0.9, 0], 0.3, 0.02) }, { t: b2(30.5), face: F("lid", "frown", [0.9, 0], 0.3, 0.02) }] } },
    { style: SELLER, script: { seed: 28, keys: [{ t: 0, at: D(E_ + 0.62, -0.42), turn: -0.35, ...REST, face: F("dot", "line", [-0.6, 0.3]) }, { t: b2(T.doubt + 0.1), ...HUG, turn: -0.1, face: F("lid", "frown", [-0.9, 0], 0.3, 0.02), head: { turn: -0.3 } }, { t: b2(30.6), at: D(E_ + 0.78, -0.42) }] } },
    { style: NEWTON, script: { seed: 29, keys: [{ t: 0, at: D(NX + 0.22, -1.88), turn: 0, ...REST, face: F("lid", "line", [0, 0], 0.1, 0.04) }, { t: b2(35.3), at: D(NX + 0.1, -1.2), ...REST }, { t: b2(T.newton + 0.1), ...HIPS, face: F("lid", "smirk", [0, 0], 0.1, 0.06), k: 1.3 }, { t: b2(T.bonk), hip: 0.98, head: { dy: -0.04 }, handR: [0.42, 0.4, 0.2], handL: [-0.42, 0.4, 0.2], face: F("chevron", "gnash", [0, 0], -0.2, 0.05), k: 2.2 }, { t: b2(T.bonk + 0.35), hip: 1.17, face: F("lid", "frown", [0, -0.6], 0.3, 0.02) }] } },
  ],
  build: (g) => {
    const c1 = coin(0.11, { old: true, crooked: 0.7 }), full = coin(0.13, { old: true, crooked: 0.3 }), cut = coin(0.13, { old: true, crooked: 0.3, clip: true }), sci = shears(0.32), bits = T.clip.map(() => sliver()), rest = [0, 1, 2, 3, 4].map((i) => put(sliver(1.8), [B - 0.05 + 0.07 * i - 0.12, 0.015, 0.02 + 0.05 * (i % 2)])), one = sliver(), pile = heap(110, 0.27, [POT[0] - BLOCK[0], 0.36, POT[2] - BLOCK[2]]), kettle = put(pot(), POT), bar = ingot(), star = glint(0.2), star2 = glint(0.2), puffs = smokes(5);
    rest.forEach((m, i) => (m.rotation.set(PI / 2, 0, i * 1.7))); pile.position.set(BLOCK[0], BLOCK[1], BLOCK[2]);
    const odd = [0, 1, 2, 3, 4].map((i) => { const m = coin(0.115, { old: true, crooked: 1.1 + i * 1.7 }); m.position.set(D_ - 0.56 + i * 0.27, TT + 0.112, 0.12); m.rotation.set(-0.12, 0.25 - 0.12 * i, 0.3 * i); return m; }), lens = coin(0.11, { old: true, crooked: 2.1 }), dwindle = coin(0.2, { old: true, crooked: 0.9 });
    const glow = portal(new THREE.PlaneGeometry(1.4, 1.85), "#ffd98a"), leaf = [-1, 1].map((s) => { const q = model("koin_leaf", { px: 3, line: 1.8 }); q.scale.x = s; q.position.set(F_ + s * 0.7, 0, -1.56); g.add(q); return { q, s }; }), shade = shadeOf(), fruit = apple(), hang = [[-2.4, 2.0], [-2.0, 2.45], [-3.1, 2.2]].map(([x, y]) => put(apple(), [F_ + x, y, -0.55]));
    glow.position.set(F_, 0.925, DOOR[2]); g.userData.gate = glow;
    g.add(c1, full, cut, sci, ...bits, ...rest, one, pile, kettle, bar, star, star2, ...puffs, ...odd, lens, dwindle, glow, shade, fruit, ...hang); for (const [x, z] of [[A - 0.52, -0.42], [A + 0.42, -0.5], [B, -0.52], [B + 1.6, -0.52], [D_, -0.5], [E_, -0.45], [NX, -1.2]]) g.add(contact(x, z, 0.3));
    return (t, [, , ch, , , , lady, , nw]) => {
      const T0 = t + START[1]; c1.position.set(...along(HANDS, T0, 0.05)); c1.position.z += 0.05; c1.rotation.y = T0 > T.got ? -0.5 + 0.5 * Math.sin((T0 - T.got) * 2.4) : -0.3; star.position.set(HANDS[2][1][0] + 0.07, 1.08, 0.25); star.at(T0 - T.silver);
      // the coin under the table loses its rim, bit by bit, and is spent all the same
      const n = T.clip.filter((c) => T0 > c + 0.08).length, h = m2(ch.handR), l = m2(ch.handL), paid = T0 > T.spend + 0.15, at = paid ? along([[T.spend + 0.15, [B + 0.4, 0.84, 0.07]], [T.spent, [B + 1.18, 0.9, 0.06]]], T0, 0.2) : ([l[0] - 0.06, l[1], l[2] + 0.05] as V3); for (const m of [full, cut]) { m.position.set(...at); m.rotation.set(0, paid ? 7 * (T0 - T.spend - 0.15) * +(T0 < T.spent) : 0, paid ? 0 : PI - 0.35); } full.visible = n === 0; cut.visible = n > 0 && T0 < 17.2;
      const c = T.clip.map((a) => Math.exp(-(((T0 - a - 0.05) / 0.09) ** 2))).reduce((a, b) => a + b, 0); sci.visible = T0 < T.spend; sci.open(clamp(0.95 - c)); sci.position.set(h[0] - 0.02, h[1] + 0.02, h[2] + 0.08); bits.forEach((m, i) => { const u = T0 - T.clip[i] - 0.06; m.visible = u > 0; m.position.set(CUT_AT[0] - 0.07 + 0.1 * (i - 1) * Math.min(u, 0.3) * 3, Math.max(0.02, CUT_AT[1] + 0.02 + 0.5 * u - 3.5 * u * u), 0.02 + 0.06 * i); m.rotation.set(Math.min(u, 0.4) * 9, i, Math.min(u, 0.4) * 5); });
      // one bow of silver, then a hundred; into the pot; a bar
      const s = m2(ch.handR); one.visible = T0 > 16.9 && T0 < T.many; one.scale.setScalar(1.9); one.position.set(s[0] - 0.02, s[1] + 0.1, s[2] + 0.05); one.rotation.z = 0.5 * Math.sin(T0 * 3); star2.position.set(BLOCK[0] + 0.14, 1.12, 0); star2.at(T0 - 18.15); pile.at(ease((T0 - T.many) / 1.2), ease((T0 - T.melt) / 0.8)); kettle.at(T0, ease((T0 - T.melt - 0.2) / 0.7));
      puffs.forEach((q, i) => { const w = ((T0 * 0.7 + i * 0.2) % 1 + 1) % 1; air(q, [POT[0] + 0.1 * Math.sin(i * 2), 0.85 + 0.7 * w, POT[2] + 0.1], 0.2 + 0.4 * w, T0 > 16 && T0 < 27 ? 0.6 * (1 - w) * Math.min(1, w * 5) : 0); });
      const r = ease((T0 - T.bar + 0.1) / 0.45), q = m2(ch.handL); bar.visible = T0 > T.bar - 0.1; bar.position.set(...mix3([POT[0], 0.72, POT[2] + 0.1], [q[0], q[1] + 0.09, q[2] + 0.05], r)); bar.position.y += 0.35 * Math.sin(PI * r); bar.rotation.set(0.3, 6.28 * r + 0.3 * Math.sin(T0 * 3) * r, 0);
      if (T0 > T.bar + 0.4) { star.position.set(q[0] + 0.12, q[1] + 0.17, q[2] + 0.2); star.at((T0 - T.bar - 0.5) % 0.9); }
      lens.position.set(...along([[T.shrug, [D_ - 0.26, 0.99, 0.05]], [T.shrug + 0.4, [D_ - 0.4, TT + 0.03, -0.1]]], T0)); lens.rotation.set(-1.5 * ease((T0 - T.shrug) / 0.4), 0.5 * Math.sin(T0 * 1.6) * (1 - ease((T0 - T.shrug) / 0.4)), 0); odd.forEach((m, i) => (m.rotation.z = 0.3 * i + 0.25 * Math.sin((T0 - 26.8) * 7 - i) * ease((T0 - 26.6) / 0.3) * (1 - ease((T0 - 27.6) / 0.4))));
      const w = m2(lady.handL), k = 1 - 0.72 * (ease((T0 - T.small) / 0.3) * 0.34 + ease((T0 - 28.5) / 0.3) * 0.33 + ease((T0 - 29.0) / 0.3) * 0.33); dwindle.scale.setScalar(k); dwindle.position.set(w[0], w[1] + 0.2 * k + 0.03, w[2] + 0.04); dwindle.rotation.y = 0.4 * Math.sin(T0 * 1.5);
      // the door opens on a dark shape; the light comes; an apple falls
      const o = ease((T0 - T.door) / 0.9); leaf.forEach(({ q: d, s: e }) => (d.rotation.y = e * 1.75 * o)); shade.position.set(nw.hips[0] / 2, 0.78, nw.hips[2] / 2 + 0.25); shade.scale.setScalar(1.12); shade.dark(1 - ease((T0 - T.newton + 0.15) / 0.35));
      const u = T0 - T.apple, hit = T.bonk - T.apple, head: V3 = [nw.hips[0] / 2, 1.38, nw.hips[2] / 2 + 0.05]; fruit.visible = u > -9; const go = ease((u + 1.1) / 1.1); if (u < 0) { fruit.position.set(mix(F_ - 1.05, head[0], go), 2.72, -1.5); fruit.rotation.z = -7 * go; } else if (u < hit) fruit.position.set(head[0], mix(2.72, head[1], (u / hit) ** 2), mix(-1.5, head[2], Math.sqrt(u / hit))); else { const v = u - hit; fruit.position.set(head[0] - 0.75 * v, Math.max(0.08, head[1] + 1.7 * v - 4.9 * v * v), head[2] + 0.45 * v); fruit.rotation.z = 9 * v; }
      return [{ pos: [POT[0], 0.35, POT[2] + 0.3], color: "#ff9a3a", strength: 0.7, reach: 1.2 }];
    };
  },
};

// ---------- 3 · the coin press ----------
const mesin: Shot = {
  len: len(2), set: "cetak", look: () => HALL, focus: [1, 0.5, 0], r: 6, enter: 0.4, gate: { at: [ROW[0], TOP + 0.21, ROW[2] + 0.04], face: [0, 0, 1], near: 0.09, fly: 0.95 }, swoop: true,
  cam: early([st(0, [-0.35, 1.15, 2.0], [-0.4, 0.95, -0.3], 56), st(b3(41.2), [-0.45, 1.1, 1.75], [-0.45, 0.95, -0.3], 54), st(b3(43.2), [1.0, 1.25, 2.6], [0.95, 1.08, -0.6], 62), st(b3(45.2), [ROW[0] - 0.05, 1.08, 1.5], [ROW[0], 0.88, 0], 54), st(b3(46.0), [ROW[0] + 0.24, 1.06, 1.3], [ROW[0] + 0.16, 0.92, 0.05], 52), st(b3(47.0), [ROW[0], 0.96, 1.1], [ROW[0], 0.87, 0.05], 52)]), hits: T.stamps.map((t) => ({ t: b3(t), px: 7 })),
  actors: [
    { style: NEWTON, script: { seed: 29, keys: [{ t: 0, at: D(-1.25, -0.4), turn: 0, ...HIPS, face: F("lid", "line", [0.8, 0], 0.1, 0.04) }, { t: 0.05, at: D(-0.45, -0.4), run: true, turn: 0, ...HIPS, face: F("lid", "line", [0, 0], 0.1, 0.04) }, { t: b3(T.no), handR: [0.55, 0.95, 0.35], head: { turn: 0.4 }, face: F("lid", "frown", [0, 0], 0, 0.06), k: 1.3 }, { t: b3(40.75), handR: [0.25, 0.95, 0.4], head: { turn: -0.4 }, k: 1.5 }, { t: b3(41.05), handR: [0.55, 0.95, 0.35], head: { turn: 0.4 }, k: 1.5 }, { t: b3(41.35), handR: [0.25, 0.95, 0.4], head: { turn: -0.4 }, k: 1.5 }, { t: b3(41.8), handR: [0.42, 0.05, 0.1], handL: [-0.55, 1.0, 0.3], head: { turn: 0 }, turn: 0.4, face: F("dot", "smile", [0.8, 0], 0, 0.08) }, { t: b3(42.4), at: D(ROW[0] + 0.44, -0.55), run: true, ...REST }, { t: b3(45.0), turn: -0.2, handRAt: d2([ROW[0] + 0.3, TOP + 0.34, 0.05]), face: F("O", "smile", [-0.6, 0.6], 0, 0.1) }, { t: b3(46.3), handRAt: null, handR: [0.45, 1.0, 0.35], face: F("arc", "grin", [0, 0], 0, 0.09) }] } },
  ],
  build: (g) => {
    const m = put(press(), PRESS), big = coin(0.2, { reeds: true, old: true }), chain = Array.from({ length: 6 }, () => coin(0.12, { reeds: true, old: true })), disc = portal(new THREE.CircleGeometry(0.187, 48), "#e8eef6"), star = glint(0.13), star2 = glint(0.13), ramp = model("koin_chute", { px: 2.6 }); ramp.position.set(1.62, 0.665, -0.3); ramp.rotation.set(0, -0.55, 0.05); g.add(m, big, ...chain, disc, star, star2, ramp, contact(ROW[0], ROW[2], 0.17, TOP + 0.004, 0.3)); g.userData.gate = disc; star.position.set(ROW[0] - 0.1, TOP + 0.36, 0.15); star2.position.set(ROW[0] + 0.12, TOP + 0.3, 0.2);
    return (t) => {
      const T0 = t + START[2], beat = [40.4, 41.05, 41.7, 42.35, ...T.stamps]; m.at(T0, clamp(beat.reduce((a, b) => a + (T0 < b ? Math.exp(-(((T0 - b) / 0.09) ** 2)) : Math.exp(-(T0 - b) * 9)), 0)));
      // every stroke sends a coin down the chute to the table; there they stand in a row
      chain.forEach((c, i) => { const a = beat[i] + 0.12, p = along([[a, [PRESS[0] + 0.05, 0.76, PRESS[2] + 0.2]], [a + 0.35, [1.8, 0.82, -0.18]], [a + 1.0, [3.38 - i * 0.12, TOP + 0.12, -0.13]]], T0); c.visible = T0 > a; c.position.set(...p); c.rotation.set(0, -0.35, -(p[0] - PRESS[0]) / 0.12); });
      const a = T.stamps[2] + 0.12, p = along([[a, [PRESS[0] + 0.05, 0.82, PRESS[2] + 0.2]], [a + 0.25, [1.8, 0.9, -0.1]], [T.roll + 0.2, [ROW[0], TOP + 0.2, ROW[2]]]], T0); big.visible = T0 > a; big.position.set(...p); big.rotation.set(0, -0.95 * ease((T0 - T.edge) / 0.35) * (1 - ease((T0 - T.front + 0.35) / 0.35)), -(p[0] - ROW[0]) / 0.2); star.at(T0 - 45.35); star2.at(T0 - T.edge - 0.35);
      disc.visible = T0 > T.front + 0.02; disc.position.set(ROW[0], TOP + 0.2, ROW[2] + 0.034);
    };
  },
};

// ---------- 4 · the market again: a new coin tells on the thief ----------
const HOLD: V3 = [B + 0.02, 0.9, 0.0], CR = 0.17, STAND: V3 = [B, TT + CR, 0.12], CROWD: [DrawnStyle, number, number][] = [[SELLER, B - 0.92, -0.55], [FRUIT, B + 1.0, -0.55], [LADY, B - 0.5, -1.25], [LENS, B + 0.55, -1.3], [BUYER, B - 1.35, -1.15], [LADY, B + 1.45, -1.2]];
const ketahuan: Shot = {
  len: len(3), set: "pasar", look: () => STREET, focus: [B, 0.5, 0], r: 6, enter: 0.4, gate: { at: [STAND[0] - 0.02, STAND[1], STAND[2] + 0.03], face: [0, 0, 1], near: 0.06, fly: 0.95 }, swoop: true,
  cam: early([st(0, [B, 1.08, 1.6], [B, 0.92, -0.1], 54), st(b4(49.1), [B, 1.04, 1.4], [B, 0.92, -0.1], 52), st(b4(50.5), [B + 0.04, 1.0, 0.95], [B + 0.03, 0.92, 0], 50), st(b4(52.1), [B, 1.25, 2.75], [B, 0.92, -0.4], 62), st(b4(53.0), [B, 1.15, 2.0], [B, 0.9, -0.2], 60)]),
  actors: [
    { style: CHEAT, script: { seed: 23, keys: [{ t: 0, at: D(B, -0.52), turn: 0, handRAt: d2([B - 0.3, 0.88, -0.02]), handLAt: d2([B + 0.2, 0.84, -0.04]), face: F("lid", "smirk", [0, 0.5], 0.25, 0.03) }, { t: b4(T.cut), face: F("arc", "grin", [0, 0.5], 0.25, 0.05), hip: 1.13, k: 1.7 }, { t: b4(T.gone), hip: 1.17, face: F("O", "o", [0.3, 0.6], -0.2, 0.12) }, { t: b4(51.2), face: F("ring", "wavy", [0.3, 0.6], -0.4, 0.13, { sweat: 0.6 }) }, { t: b4(T.drop - 0.05), handRAt: null, handLAt: null, handR: [0.55, 1.3, 0.2], handL: [-0.55, 1.3, 0.2], k: 1.8, lean: [0, -0.1], face: F("ring", "gnash", [0, 0], -0.5, 0.15, { sweat: 1 }) }] } },
    ...CROWD.map(([style, x, z], i) => ({ style, script: { seed: 40 + i, keys: [{ t: 0, at: D(x, z), turn: x < B ? -0.7 : 0.7, ...REST, face: F("dot", "smile", [x < B ? -0.8 : 0.8, 0], 0, 0.05) }, { t: b4(T.all) + 0.05 * (i % 3), turn: x < B ? 0.6 : -0.6, ...(x < B ? { handL: [-0.72, 0.95, 0.3] as V3 } : { handR: [0.72, 0.95, 0.3] as V3 }), face: F(i % 2 ? "O" : "chevron", i % 2 ? "o" : "gnash", [x < B ? 0.9 : -0.9, 0], 0.3, 0.05), k: 1.8 }] } })),
  ],
  build: (g) => {
    const full = coin(CR, { reeds: true, old: true }), cut = coin(CR, { reeds: true, old: true, clip: true }), red = wound(CR), sci = shears(0.34), bit = sliver(), star = glint(0.13), disc = portal(new THREE.CircleGeometry(CR * 0.64, 40), "#e8eef6"), marks = [0, 1, 2].map((i) => plain(mesh(new THREE.CapsuleGeometry(0.007, 0.035, 6, 10), toon({ color: "#ff3a24", glow: 1 })))); cut.add(red); g.add(full, cut, sci, bit, star, disc, ...marks); g.userData.gate = disc; for (const [, x, z] of CROWD) g.add(contact(x, z, 0.3)); g.add(contact(B, -0.52, 0.3));
    return (t, [ch]) => {
      const T0 = t + START[3], l = m2(ch.handL), h = m2(ch.handR), c = T0 > T.cut + 0.06, f = clamp((T0 - T.drop) / 0.2), p = mix3(T0 < T.drop ? [l[0] - 0.17, l[1] + 0.07, l[2] + 0.06] : HOLD, STAND, f * f); if (T0 > T.drop + 0.2) p[1] += 0.05 * Math.abs(Math.sin((T0 - T.drop - 0.2) * 15)) * Math.exp(-9 * (T0 - T.drop - 0.2)); full.visible = !c; cut.visible = c; const y = T0 < T.gone ? -0.35 * ease((T0 - 47.9) / 0.6) * (1 - ease((T0 - 48.7) / 0.4)) : -0.6 * ease((T0 - T.gone) / 0.4) * (1 - ease((T0 - 51.6) / 0.4)); for (const m of [full, cut]) { m.position.set(...p); m.rotation.set(0, y, 0); }
      const s = T0 - T.gone, glow = ease(s / 0.25) * (0.8 + 0.2 * Math.sin(s * 9)); red.visible = s > 0; red.scale.set(1 + 0.6 * glow, 1, 1 + 0.12 * glow); star.position.set(p[0] - 0.1, p[1] + 0.12, p[2] + 0.12); star.at(T0 - 48.15); marks.forEach((m, i) => { const a = 0.35 + (i - 1) * 0.5; m.visible = s > 0.15 && T0 < T.drop; m.position.set(p[0] + Math.cos(a) * (0.215 + 0.012 * Math.sin(s * 11)), p[1] + Math.sin(a) * 0.215, p[2] + 0.06); m.rotation.z = a - PI / 2; });
      sci.position.set(h[0] - 0.02, h[1] + 0.02, h[2] + 0.1); const d = T0 - T.drop; if (d > 0) { sci.position.set(B - 0.35 - 0.5 * d, Math.max(TT + 0.04, 1.0 + 1.2 * d - 4.9 * d * d), 0.1); sci.rotation.z = -6 * Math.min(d, 0.6); } sci.open(T0 < T.cut - 0.1 ? 0.8 : 0.8 * (1 - ease((T0 - T.cut + 0.06) / 0.1)) + 0.6 * ease((T0 - T.cut - 0.4) / 0.3));
      const u = T0 - T.cut - 0.06; bit.visible = u > 0 && u < 1.5; bit.position.set(p[0] + 0.14 + 0.25 * Math.min(u, 0.5), Math.max(TT + 0.02, 0.95 + 0.9 * u - 4 * u * u), 0.12); bit.rotation.set(Math.min(u, 0.5) * 8, 0, Math.min(u, 0.5) * 6); disc.visible = T0 > T.drop + 0.35; disc.position.set(STAND[0] - 0.02, STAND[1], STAND[2] + 0.03);
    };
  },
};

export const SHOTS = [raba, jalan, mesin, ketahuan, lagi] as Shot[], film = toonFilm({ warung, pasar, cetak } as Record<string, () => THREE.Group>, SHOTS, { hdri: false, look: "ink" }), { draw, drawShot } = film, FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => { await film.init(gl, url); await loadCity(url, "old_town"); };
