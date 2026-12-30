// Layangan · THE THINGS that move with the story: the kite with its tail, strings and ropes, the row of knots on the line. Everything solid is Sculta (tools/props/lay_*.sculta). Metres, y up.
import { CAST_LAYER } from "../../kit/toon/glide";
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";

export const PX = { px: 2.4, line: 1.1, angle: 36 }, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const benda = (name: string, k = 1) => { const m = model(name, PX); m.scale.setScalar(k); return m; };
const v = (p: V3) => new THREE.Vector3(...p);
/** a line laid new on every picture: lay(points), or hang(a, b, sag). Thin ones are glowing white, or a string against the snow would be lost */
export const tali = (color = "#fffdf2", r = 0.008, N = 36, glow = 0.35) => {
  const m = new THREE.Mesh(new THREE.BufferGeometry(), toon({ color, glow })); m.frustumCulled = false; m.userData.noAO = true; m.userData.noInk = r < 0.02; m.castShadow = r > 0.02;
  const lay = (L: V3[], tebal = r) => { m.visible = true; m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(v)), N, tebal, r > 0.02 ? 10 : 6); };
  return Object.assign(m, { lay, hang: (a: V3, b: V3, sag: number, tebal = r) => lay(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return [mix(a[0], b[0], u), mix(a[1], b[1], u) - 4 * sag * u * (1 - u), mix(a[2], b[2], u)] as V3; }), tebal) });
};
export type Rupa = "layangan" | "sobek" | "tambal";
/** the kite, its middle on the origin, front to +Z, with a tail of five bows that waves. at(t, wind 0..1) */
export const layang = (rupa: Rupa = "layangan", /** two colours of paper instead of red and cream */ warna: [string, string] = ["#e8352e", "#fff3d8"]) => {
  const g = new THREE.Group(), badan = new THREE.Group(), rupa3 = (["layangan", "sobek", "tambal"] as Rupa[]).map((n) => { const m = model("lay_" + n, { ...PX, mats: { paper_red: toon({ color: warna[0], coat: "cloth", coatK: 0.5, glow: 0.42, side: THREE.DoubleSide }), paper: toon({ color: warna[1], coat: "cloth", coatK: 0.5, glow: 0.42, side: THREE.DoubleSide }) } }); m.visible = n === rupa; badan.add(m); return [n, m] as const; }), ekor = tali("#3f6fb4", 0.009, 30, 0.2), pita = Array.from({ length: 5 }, () => { const m = benda("lay_kupu", 1.05); g.add(m); return m; });
  g.add(badan, ekor); g.traverse((o) => o.layers.enable(CAST_LAYER));
  return Object.assign(g, { rupa: (r: Rupa) => rupa3.forEach(([n, m]) => { m.visible = n === r; }), at: (t: number, angin = 1) => {
    const q = (u: number): V3 => [0.02 + angin * 0.3 * u * Math.sin(3.1 * t - 4.2 * u), -0.55 - 1.45 * u, angin * (-0.28 * u + 0.16 * u * Math.cos(2.3 * t - 3 * u))]; ekor.lay(Array.from({ length: 10 }, (_, i) => q(i / 9)));
    pita.forEach((m, i) => { const u = (i + 1) / 5; m.position.set(...q(u)); m.rotation.set(0, 0.5 * Math.sin(4 * t + i), angin * 0.5 * Math.cos(3.1 * t - 4.2 * u)); });
  } });
};
