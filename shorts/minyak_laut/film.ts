// Minyak laut · THE FILM: one flying take. A captain pours fish oil into a storm: through the oil to the skin of the sea, back up to ten saved men, to a scholar and his tank, and to a sailor
// asleep with the barrel. Every second comes from the voice (words_id.json).
import * as THREE from "three";
import type { V3 } from "../../kit/toon/look";
import { FPS, st, toonFilm, type Shot } from "../../kit/toon/player";
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Face, Pose3 } from "../../kit/character/skeleton";
import { CAST } from "../../kit/drawn/cast";
import { DECK_Z, SEA_Y, STORM, kapal, keg } from "./sets";
import { pour, type Sea } from "./sea";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const D = (x: number, z: number): [number, number] => [x * 2, z * 2], PI = Math.PI;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const START = [0, 26.1], END = 26.1;
const len = (i: number) => (START[i + 1] ?? END) - START[i];
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more }),
  REST = { handR: [0.42, 0.05, 0.1] as V3, handL: [-0.42, 0.05, 0.1] as V3 };

// ---------- the people ----------
const KAPTEN: DrawnStyle = { hats: [{ t: "cop", color: "#22386b", hair: "#d9d4d2" }], wear: { beard: "#f1eeea" }, body: { shape: "barrel", base: "#24427e", layers: [{ t: "open", color: "#f6efe2" }, { t: "buttons", color: "#f0c23c", n: 4 }] } },
  USIL: DrawnStyle = { hats: [{ t: "knit", color: "#e04b1f", tail: "pom" }], body: { shape: "bean", base: "#f3eef2", layers: [{ t: "stripes", color: "#2c74cf" }] } },
  KOKI: DrawnStyle = { hats: [{ t: "bandana", color: "#f4efe6" }], wear: { mustache: { kind: "walrus", color: "#5a3324" } }, body: { shape: "barrel", base: "#e8980f", layers: [] } },
  KELASI: DrawnStyle = CAST.greenSailor;

// ---------- 1 · the storm ----------
const AT: [number, number] = [0.15, -2.3], TURN = 2.3;
/** the keg over the rail: its middle and how far it tips (0 upright, 1.75 pouring) */
const kegAt = (t: number) => ({ p: [AT[0] + 0.12, 1.3 + 0.02 * Math.sin(t * 2.1), -DECK_Z - 0.12] as V3, tip: 1.95 + 0.06 * Math.sin(t * 1.7) });
/** the ten men of the wreck, along her deck (m from her middle, along and across) */
const TEN = Array.from({ length: 10 }, (_, i) => ({ x: -8.4 + 1.85 * i + 0.4 * Math.sin(i * 5), z: 0.55 * Math.sin(i * 2.3) + 0.4 }));
const shirts = ["#e83c20", "#f2a033", "#2c74cf", "#f3eef2", "#1f7f5c", "#e2a01c", "#6f45b6", "#df3f26", "#46c4a4", "#d8a94e"], heads = (i: number): DrawnStyle["hats"] => [[{ t: "bandana", color: "#2c74cf" }], [{ t: "hair", style: "crop", color: "#5a3324" }], [{ t: "knit", color: "#e04b1f", tail: "pom" }], [{ t: "hair", style: "side", color: "#c9762e" }], [{ t: "knit", color: "#2a5cb8", tail: "flop" }]][i % 5] as DrawnStyle["hats"];
const SAVED: DrawnStyle[] = shirts.map((c, i) => ({ hats: heads(i), body: { shape: i % 3 === 1 ? "barrel" : "bean", base: c, layers: i % 2 ? [{ t: "stripes", color: "#fff4e4" }] : [{ t: "belt", color: "#4a2c22", buckle: "#f0c040", s: 0.2 }] } }));
/** moves a whole pose to a point of the world (m) */
const shift = (p: Pose3, to: V3): Pose3 => { const d: V3 = [to[0] * 2 - p.hips[0], to[1] * 2, to[2] * 2 - p.hips[2]], m = (v: V3) => add(v, d); return { ...p, hips: m(p.hips), handR: m(p.handR), handL: m(p.handL), footR: { ...p.footR, p: m(p.footR.p) }, footL: { ...p.footL, p: m(p.footL.p) } }; };
let ship: THREE.Object3D | undefined; // the wreck, where the last build() put her
const onWreck = (i: number) => (p: Pose3): Pose3 => { if (!ship) return p; const v = ship.localToWorld(new THREE.Vector3(TEN[i].x, 2.45 + (Math.abs(TEN[i].x) > 7 ? 0.35 : 0), TEN[i].z)); return shift(p, [v.x, v.y, v.z]); };
const sea1 = (_t: number): Sea => ({ storm: 1, oil: [0.3, -4.2, 1.3] });
const badai: Shot = {
  len: len(0), set: "kapal", look: () => STORM, focus: [-1.5, 0.5, -1.5], r: 11,
  cam: [st(0, [3.3, 1.7, -3.35], [-0.75, 1.05, -2.84], 60), st(1.4, [3.1, 1.95, -3.3], [-0.75, 1.15, -2.9], 60), st(3, [3.9, 2.1, -3.6], [-1.2, 1.15, -3.3], 60)],
  actors: [
    { style: KAPTEN, script: { seed: 2, keys: [{ t: 0, at: D(...AT), turn: TURN, ...REST, elbowR: [0.6, -1, -0.1], elbowL: [-0.6, -1, -0.1], lean: [0, 0.06], face: F("dot", "smirk", [0.2, -0.2], 0.1, 0.03) }] },
      fix: (p, t) => { const k = kegAt(t), a: V3 = [Math.cos(TURN) * 0.17, 0, -Math.sin(TURN) * 0.17]; return { ...p, handR: d2(add(k.p, [-a[0], 0.02, -a[2]])), handL: d2(add(k.p, [a[0], 0.02, a[2]])) }; } },
    { style: USIL, script: { seed: 5, keys: [{ t: 0, at: D(-1.35, -1.75), turn: 1.5, ...REST, face: F("O", "o", [0.5, 0], -0.2, 0.09) }] } },
    { style: KOKI, script: { seed: 9, keys: [{ t: 0, at: D(-2.3, -1.2), turn: 1.4, ...REST, face: F("dot", "line", [0.5, 0], -0.1, 0.06) }] } },
    { style: KELASI, script: { seed: 12, keys: [{ t: 0, at: D(-3.3, -1.75), turn: 1.4, ...REST, face: F("dot", "o", [0.5, 0], -0.2, 0.08) }] } },
    ...SAVED.map((style, i) => ({ style, fix: onWreck(i), script: { seed: 20 + i, keys: [{ t: 0, at: [0, 0] as [number, number], turn: 1.2, handR: [0.6, 1.45, 0.1] as V3, handL: [-0.6, i % 2 ? 1.4 : 0.4, 0.1] as V3, face: F("O", "o", [0, 0], -0.2, 0.1) }] } })),
  ],
  build: (g, set) => {
    const k = keg(), oil = pour(); g.add(k, oil);
    ship = set.userData.wreck;
    return (t) => {
      set.userData.play(t, sea1(t), { rain: 0.6 });
      const q = kegAt(t), dir: V3 = [Math.sin(TURN), 0, Math.cos(TURN)]; k.position.set(...q.p); k.quaternion.setFromAxisAngle(new THREE.Vector3(dir[2], 0, -dir[0]).normalize(), q.tip);
      const s = Math.sin(q.tip), c = Math.cos(q.tip), lip = add(q.p, [dir[0] * 0.2 * s, 0.2 * c - 0.09, dir[2] * 0.2 * s]);
      oil.from(lip, [dir[0] * 0.55, -0.15, dir[2] * 0.55], SEA_Y, t, { r: 0.06 });
    };
  },
};
void PI; void ease; void (0 as unknown as Pose3);
export const SHOTS: Shot[] = [badai];
const film = toonFilm({ kapal } as Record<string, () => THREE.Group>, SHOTS);
export const FRAMES = film.frames, { init, draw, drawShot } = film;
