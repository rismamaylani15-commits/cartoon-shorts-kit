// Siram lava · THE FILM. For now: the stills of the sets (production_sheet.md has what happens on every sentence).
import * as THREE from "three";
import { DAY, NIGHT, mixLook, type Look, type V3 } from "../../kit/toon/look";
import { FPS, st, toonFilm, type Shot } from "../../kit/toon/player";
import { puff } from "../../kit/toon/world";
import { loadCity } from "../../kit/toon/city";
import { loadVehicles } from "../../kit/toon/models";
import type { DrawnStyle } from "../../kit/drawn/build";
import type { Face } from "../../kit/character/skeleton";
import { hose, jet } from "../kebun_es/things";
import { STATE, dipper, thing } from "./things";
import { PIPE, TUB, WATER, dalam, mandi, pulau } from "./sets";
export { CAPTIONS } from "./words";

export { FPS };
export const WIDTH = 1080, HEIGHT = 1920;
const PI = Math.PI, D = (x: number, z: number): [number, number] => [x * 2, z * 2], d2 = (v: V3): V3 => [v[0] * 2, v[1] * 2, v[2] * 2], vec = (v: V3) => new THREE.Vector3(...v);
/** the man with the hose: yellow hard hat, orange oilskin, blue overalls */
export const TUKANG: DrawnStyle = { hats: [{ t: "brim", crown: [0.36, 0.34, 1], brim: [0.52, 0.06], color: "#ffc928", band: "#e08a18", bandH: 0.05, y: -0.27 }], wear: { mustache: { kind: "walrus", color: "#3a2a26" } }, body: { shape: "bean", base: "#f07a24", layers: [{ t: "overalls", color: "#2f5f9e" }, { t: "band", color: "#fff0b0", s0: 0.5, s1: 0.58 }] } },
  /** his friend: green knit cap, striped jersey */ TEMAN: DrawnStyle = { hats: [{ t: "knit", color: "#2f9a6a", tail: "pom" }], body: { shape: "barrel", base: "#f4efe6", layers: [{ t: "stripes", color: "#d8473a" }, { t: "suspenders", color: "#4a3a66" }] } },
  /** the same friend in his bath */ BASAH: DrawnStyle = { hats: [{ t: "knit", color: "#2f9a6a", tail: "pom" }], body: { shape: "barrel", base: "#f3c39c", layers: [] } };
const F = (eyes: Face["eyes"], mouth: Face["mouth"], look: [number, number] = [0, 0], ang = 0, height = 0.03, more: Partial<Face> = {}): Face => ({ eyes, mouth, look, brows: { ang, height }, ...more });
/** the night of the eruption: blue, with a red sky over the volcano */
export const MERAH: Look = { ...NIGHT, sun: [-0.42, 0.62, 0.66], lit: "#a79ad8", shade: "#3a2f7c", cast: "#6a5aa8", fog: "#6a3a78", fogD: [26, 330], sky: [[0, "#e8643c"], [0.07, "#b8446a"], [0.2, "#6a3a94"], [0.42, "#342c86"], [1, "#171a56"]], sea: { far: "#b0587a", mid: "#33367e", near: "#141b52", stroke: "#e08a8a", dark: "#1c2060" }, cloud: { top: "#a07ab0", low: "#5a3a80" }, character: { light: "#efdcf0", shade: "#9a86cc", ink: "#1c1530" } },
  SIANG: Look = { ...DAY, sun: [-0.5, 0.7, 0.5], fogD: [60, 520] },
  SALJU: Look = { ...DAY, sun: [0.45, 0.55, 0.6], lit: "#fff4e6", shade: "#8d92bc", cast: "#a3a8cc", fog: "#dbe6f6", fogD: [30, 260], sky: [[0, "#fff0dc"], [0.08, "#e4ecf6"], [0.25, "#b4d2f0"], [1, "#6fa8e0"]] };
/** indoors on the same day: lamp-warm, no grey shade */
export const HANGAT: Look = { ...SALJU, shade: "#c79c8a", cast: "#ecd2ba" };
export const START = [0, 1, 2, 3, 4, 5], END = 6;
/** white steam where water meets lava */
const vapour = (n: number, seed: number) => { const g = new THREE.Group(), l = Array.from({ length: n }, (_, i) => { const m = puff({ seed: 1 + ((i + seed) % 4), top: "#ffffff", low: "#c9b4d4" }); g.add(m); return m; }); return Object.assign(g, { at: (t: number, p: V3, R: number, a = 0.9) => l.forEach((m, i) => { const u = (i / n + t * 0.35) % 1; m.position.set(p[0] + R * (0.9 * Math.sin(i * 2.4) * (0.3 + u)), p[1] + R * 2.1 * u, p[2] + 0.3 * R * Math.cos(i * 2.4)); m.scale.setScalar(R * (0.5 + 1.3 * u)); (m.material as THREE.ShaderMaterial).uniforms.uA.value = a * Math.min(1, u * 8) * (1 - u) ** 0.8; }) }); };
const NOZ: V3 = [-0.62, 0.78, -0.02];
type Cam = [V3, V3, number];
const isle = ([a, b, fov]: Cam, look: Look, k: { pal?: number; hot: number; erupt: number; snow?: number; spray?: boolean }): Shot => { const pal = k.pal ?? 0.95; return {
  len: 1, set: "pulau", look: () => look, focus: [0, 0.6, -2], r: 9, cut: true, cam: [st(0, a, b, fov), st(1, a, b, fov)],
  actors: k.snow ? [] : [
    { style: TUKANG, script: { seed: 3, keys: [{ t: 0, at: D(-0.2, 0.05), turn: -0.45, lean: [0.05, -0.08], handLAt: d2([NOZ[0] + 0.16, NOZ[1], NOZ[2] + 0.06]), handRAt: d2([NOZ[0] + 0.02, NOZ[1] + 0.05, NOZ[2] - 0.02]), face: k.spray ? F("lid", "gnash", [-0.5, 0.1], 0.35, 0.02) : F("arc", "smile", [0.3, 0], 0, 0.08) }] } },
    { style: TEMAN, script: { seed: 5, keys: [{ t: 0, at: D(pal, -0.2), turn: -0.35, handR: [0.8, 1.0, 0.3], face: F("arc", "laugh", [-0.6, 0], 0, 0.1) }] } },
  ],
  build: (g, set) => {
    const noz = thing("nozzle", [0, 0, 0], 0, 0.9, 3), pipe = hose([PIPE[0] - 4.05, 0.39, PIPE[2]]), S = 2.1, water = jet(1100), mist = vapour(16, 1), cup = dipper(); water.scale.setScalar(S); g.add(noz, pipe, water, mist, cup);
    return (t, [me, pal_]) => {
      const w = set.userData as Record<string, THREE.Object3D>; w.green.visible = !k.snow; w.heat.visible = !!k.snow; cup.visible = pipe.visible = noz.visible = !k.snow;
      STATE.uHot.value = k.hot; STATE.uSnow.value = k.snow ?? 0; const u = set.userData as { volc: { at: (t: number, k: number) => void }; sky: { light: (k: number) => void } }; u.volc.at(t + 20, k.erupt); u.sky.light(look === MERAH ? 1 : 0);
      const dir = vec([-0.62, 0.52, -1]).normalize(); noz.position.set(...NOZ); noz.quaternion.setFromUnitVectors(vec([0, 0, 1]), dir); pipe.at(NOZ, dir); water.visible = mist.visible = !!k.spray; STATE.uCool.value.set(-3.2, 1.0, -4.9, k.spray ? 1.5 : 0.01);
      const a = vec(NOZ).addScaledVector(dir, 0.4), v = 8.4; water.at(t + 3, [a.x / S, a.y / S, a.z / S], [(dir.x * v) / S, (dir.y * v) / S, (dir.z * v) / S], 0.86, 0.02); mist.at(t + 3, [-3.3, 1.2, -4.2], 0.8);
      const h = pal_?.handR ?? [0, 0, 0]; cup.position.set(h[0] / 2, h[1] / 2, h[2] / 2 + 0.02); cup.rotation.set(0.15, PI - 0.5, 0.7); void me;
      return k.hot > 0.5 ? [{ pos: [-2.2, 1.6, -3.4], color: "#ff6a24", strength: 0.75, reach: 5.2 }, { pos: [6, 1, -11], color: "#ff6a24", strength: 0.7, reach: 9 }] : [];
    };
  },
}; };
const cut: Shot = {
  len: 1, set: "dalam", look: () => MERAH, focus: [0, 1, -1], r: 7, cut: true, cam: [st(0, [-0.15, 2.0, 6.7], [-0.45, 1.85, 0], 61), st(1, [-0.15, 2.0, 6.7], [-0.45, 1.85, 0], 61)],
  actors: [{ style: TUKANG, script: { seed: 3, keys: [{ t: 0, at: D(1.32, -0.6), turn: -0.9, handLAt: d2([0.98, 0.74, -0.42]), handRAt: d2([1.1, 0.78, -0.5]), face: F("lid", "gnash", [-0.8, 0], 0.35, 0.02) }] } }],
  build: (g, set) => { const noz = thing("nozzle", [1.05, 0.76, -0.46], 0, 0.9, 3), S = 1.7, water = jet(800), mist = vapour(14, 2), dir = vec([-1, 0.5, 0]).normalize(); noz.quaternion.setFromUnitVectors(vec([0, 0, 1]), dir); water.scale.setScalar(S); g.add(noz, water, mist);
    return (t) => { STATE.uHot.value = 1; STATE.uSnow.value = 0; STATE.uFlow.value = t * 0.3; STATE.uCool.value.set(0, -99, 0, 1); (set.userData.volc as { at: (t: number, k: number) => void }).at(t + 20, 1); (set.userData.plates as THREE.Mesh[]).forEach((p, i) => (p.visible = i < 2)); const a: V3 = [1.05 + dir.x * 0.4, 0.76 + dir.y * 0.4, -0.46]; water.at(t + 3, [a[0] / S, a[1] / S, a[2] / S], [(dir.x * 6.2) / S, (dir.y * 6.2) / S, 0], 0.27); mist.at(t + 3, [0.42, 1.2, -0.3], 0.5); return [{ pos: [-2, 1.2, 1.6], color: "#ff7a2a", strength: 0.7, reach: 4.5 }]; }; },
};
const bath: Shot = {
  len: 1, set: "mandi", look: () => HANGAT, focus: [0, 0.8, -0.4], r: 4, cut: true, cam: [st(0, [0.15, 1.35, 2.75], [-0.12, 1.02, -0.6], 57), st(1, [0.15, 1.35, 2.75], [-0.12, 1.02, -0.6], 57)],
  actors: [{ style: BASAH, fix: (p) => ({ ...p, footL: { ...p.footL, p: [p.footL.p[0], 0.62, p.footL.p[2]] }, footR: { ...p.footR, p: [p.footR.p[0], 0.62, p.footR.p[2]] } }), script: { seed: 5, keys: [{ t: 0, at: D(TUB[0] - 0.18, TUB[2]), hip: 0.62, turn: 0.15, handR: [0.5, 1.3, 0.75], handL: [-0.6, 0.5, 0.5], face: F("arc", "grin", [0.2, 0], 0, 0.1) }] } }],
  build: (g) => { const cup = dipper(), mist = vapour(10, 3); g.add(cup, mist); return (t, [p]) => { STATE.uHot.value = 0.12; STATE.uSnow.value = 0.8; STATE.uCool.value.set(0, -99, 0, 1); const h = p.handR; cup.position.set(h[0] / 2, h[1] / 2, h[2] / 2 + 0.02); cup.rotation.set(0.25, -1.75, 0.5); mist.at(t + 3, [TUB[0] + 0.25, 0.6, TUB[2] - 0.1], 0.42, 0.55); return [{ pos: [0.2, 1.9, 0.8], color: "#ffd9a0", strength: 0.3, reach: 3 }]; }; },
};
const NIGHT_: Parameters<typeof isle>[2] = { hot: 1, erupt: 1, spray: true };
export const SHOTS = [isle([[0.75, 1.2, 2.7], [-0.75, 1.5, -2.4], 56], MERAH, { ...NIGHT_, pal: 1.7 }), isle([[-1.2, 3.9, 8.2], [3.2, 0.6, -9], 60], MERAH, NIGHT_), cut, isle([[-0.9, 2.9, 6.6], [4.6, 0.7, -10], 60], SIANG, { hot: 0, erupt: 0.04 }), isle([[-1.9, 1.3, 6.6], [-5.0, 1.75, -1.5], 62], SALJU, { hot: 0.1, erupt: 0, snow: 1 }), bath] as Shot[];
const film = toonFilm({ pulau, dalam, mandi } as Record<string, () => THREE.Group>, SHOTS);
export const { draw, drawShot } = film, FRAMES = film.frames;
export const init: typeof film.init = async (gl, url) => { await film.init(gl, url); await Promise.all([loadCity(url, "village"), loadVehicles(url, ["car"])]); };
void WATER; void mixLook;
