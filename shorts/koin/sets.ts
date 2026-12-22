// Koin · THE WORLDS: a warung of today, a market street in London 300 years ago with the mint at its end, the hall of the coin press. Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { paint, rep, rng, signTex } from "../../kit/toon/tex";
import { skyDome } from "../../kit/toon/world";
import { contact, crate, mesh, oakBarrel } from "../../kit/toon/props";
import { hills, land } from "../../kit/toon/terrain";
import { plant, plants } from "../../kit/toon/plants";
import { clouds, flat, frame, room, table } from "../kapal_es/sets";
import { ball } from "./things";

const PI = Math.PI;
const sign = (s: string, w: number, h: number, back: string, ink: string, p: V3) => { const g = new THREE.Group(), t = signTex(s, { w, h, back, ink, border: ink }), f = flat(mesh(new THREE.PlaneGeometry(w, h), toon({ map: t.map, glow: 0.2, relief: 0 }), [0, 0, 0.031])); g.add(mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.06), toon({ color: "#6b4028" }))); inkAll(g, { px: 3 }); g.add(f); g.position.set(...p); return g; };

// ---------- the warung ----------
export const TOP = 0.66, BIG_R = 0.24, BIG: V3 = [0, TOP + BIG_R, 0.12];
export const warung = () => {
  const hole: [number, number, number, number] = [-2.15, -0.95, 1.0, 1.95], g = room(-2.6, 3.4, -1.7, 3.8, 2.7, "cement", "cement", "#8fd0c4", hole); g.add(skyDome(), frame(...hole, -1.68, "#f0b84a"), table(-1.35, 1.3, 0.1, 0.62, TOP, "#c98a4c"));
  g.add(flat(mesh(new THREE.BoxGeometry(2.45, TOP - 0.1, 0.04), toon({ color: "#e8663a", coat: "wood" }), [-0.02, (TOP - 0.1) / 2, 0.3]), true), land({ paint: "earth", color: "#a8d080", height: (x, z) => -0.4 + hills({ seed: 3, flat: 14, rise: 40, h: 8 })(x, z) }), plant("banana", { at: [-3.4, -0.4, -4.4], h: 3.6 }), plant("palm", { at: [-5.4, -0.4, -9], h: 6 }), plant("mango", { at: [-1.2, -0.4, -10], h: 5 })); clouds(g, 4, 70, 18);
  // shelves with jars and tins, strips of little bags from the beam
  const s = new THREE.Group(), C = ["#d8483a", "#3f8f7a", "#f0b84a", "#4a7fc0", "#8f5aa8", "#f2ead8"]; for (const [k, y] of [1.15, 1.55, 1.95].entries()) { s.add(mesh(new THREE.BoxGeometry(3.2, 0.05, 0.32), toon({ color: "#8a5a36", coat: "wood" }), [1.2, y, -1.52])); for (let i = 0; i < 12; i++) { const c = C[(i * 5 + k * 2) % 6], x = -0.25 + i * 0.265, h = 0.17 + 0.06 * ((i + k) % 3); s.add((i + k) % 3 ? mesh(new THREE.CylinderGeometry(0.09, 0.09, h, 22), toon({ color: c, spec: 0.4 }), [x, y + 0.025 + h / 2, -1.5]) : mesh(new THREE.BoxGeometry(0.18, h, 0.14), toon({ color: c }), [x, y + 0.025 + h / 2, -1.5]), mesh(new THREE.CylinderGeometry(0.093, 0.093, 0.05, 22), toon({ color: (i + k) % 3 ? "#fff4dc" : c }), [x, y + 0.03 + h * 0.5, -1.5])); } } inkAll(s, { px: 2.4 }); g.add(s);
  const bags = new THREE.Group(); for (const [i, x] of [-0.75, -0.5, 2.3, 2.6, 2.85].entries()) for (let j = 0; j < 5; j++) { const b = mesh(new THREE.BoxGeometry(0.17, 0.16, 0.035), toon({ color: C[(i * 2 + j) % 5], spec: 0.4 }), [x, 2.45 - j * 0.18, -1.0]); b.rotation.z = 0.05 * Math.sin(i * 3 + j); bags.add(b); } inkAll(bags, { px: 2.2 }); g.add(bags);
  for (const [x, z] of [[2.9, -1.2], [2.95, -0.55]]) { const c = crate({ w: 0.6, h: 0.45, d: 0.5 }); c.position.set(x, 0, z); g.add(c); } g.add(sign("WARUNG", 1.3, 0.34, "#fff1d0", "#c8402f", [1.0, 2.35, -1.55]), contact(0, 0.1, 1.0, 0.006, 0.2));
  return g;
};

// ---------- the market ----------
export const TT = 0.62, A = 0, B = 2.9, C_ = 6.0, D_ = 8.3, E_ = 11.1, F_ = 15, DOOR: V3 = [F_ + 0.22, 0.82, -2.15], BLOCK: V3 = [C_ - 0.42, 0.42, 0.0], POT: V3 = [C_ + 0.62, 0, -0.1];
/** a house of plaster and dark beams under a tiled roof, its front at z */
const house = (x: number, z: number, w: number, h: number, wall: string, seed: number, back = false) => {
  const g = new THREE.Group(), d = 3.2, beam = toon({ color: "#5a3a2c", coat: "wood" }), t = paint("roof_tiles"), body = mesh(new THREE.BoxGeometry(w, h, d), toon({ color: wall, coat: "wall" }), [0, h / 2, -d / 2]), bar = (a: number, b: number, bx: number, by: number, r = 0) => { const m = mesh(new THREE.BoxGeometry(a, b, 0.08), beam, [bx, by, 0.02]); m.rotation.z = r; g.add(m); }; g.add(body);
  for (let y = 0.1; y < h; y += h / 2.02) bar(w, 0.14, 0, y); bar(w, 0.14, 0, h - 0.07); const n = Math.max(2, Math.round(w / 1.1)); for (let i = 0; i <= n; i++) bar(0.13, h, -w / 2 + 0.065 + (i * (w - 0.13)) / n, h / 2);
  for (let i = 0; i < n; i++) { const cx = -w / 2 + ((i + 0.5) * w) / n; if ((i + seed) % 3 === 0) bar(0.11, (h / 2) * 1.05, cx, h * 0.75, 0.7); else { g.add(mesh(new THREE.BoxGeometry(0.62, 0.72, 0.1), beam, [cx, h * 0.75, 0.03]), mesh(new THREE.BoxGeometry(0.48, 0.58, 0.1), toon({ color: "#ffd98a", glow: 0.25 }), [cx, h * 0.75, 0.045])); g.add(mesh(new THREE.BoxGeometry(0.04, 0.58, 0.02), beam, [cx, h * 0.75, 0.1]), mesh(new THREE.BoxGeometry(0.48, 0.04, 0.02), beam, [cx, h * 0.75, 0.1])); } if ((i + seed) % 3 === 1) g.add(mesh(new THREE.BoxGeometry(0.66, 1.4, 0.1), toon({ color: ["#7a4a2c", "#3f6f6a", "#8a3a2c"][seed % 3], coat: "wood" }), [cx, 0.7, 0.03])); }
  const roof = new THREE.Shape(); roof.moveTo(-w / 2 - 0.25, 0); roof.lineTo(w / 2 + 0.25, 0); roof.lineTo(0, w * 0.52); roof.closePath(); g.add(mesh(new THREE.ExtrudeGeometry(roof, { depth: 0.12, bevelEnabled: false }), toon({ color: wall }), [0, h, -0.1])); for (const s of [-1, 1]) { const L = Math.hypot(w / 2 + 0.25, w * 0.52) + 0.1, m = mesh(new THREE.BoxGeometry(L, 0.12, d + 0.4), toon({ map: t.map, repeat: rep(t, L, d), color: seed % 2 ? "#e09a80" : "#c8b0a8" }), [(s * (w / 2 + 0.25)) / 2, h + w * 0.26, -d / 2 + 0.15]); m.rotation.z = -s * Math.atan2(w * 0.52, w / 2 + 0.25); g.add(m); }
  inkAll(g, { px: 2.8 }); g.position.set(x, 0, z); if (back) g.rotation.y = PI; return g;
};
/** a stall: a table under a striped cloth on two poles */
const stall = (x: number, w: number, c: string) => { const g = new THREE.Group(), pole = toon({ color: "#8a5a36", coat: "wood" }); g.add(table(x - w / 2, x + w / 2, 0, 0.5, TT, "#a86a3c")); const q = new THREE.Group(); for (const s of [-1, 1]) q.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.1, 12), pole, [x + s * (w / 2 + 0.06), 1.05, -0.85])); const n = 8; for (let i = 0; i < n; i++) { const m = mesh(new THREE.BoxGeometry(w / n + 0.02, 0.03, 1.2), toon({ color: i % 2 ? "#fff1d8" : c }), [x - w / 2 + ((i + 0.5) * w) / n, 2.03, -0.45]); m.rotation.x = 0.22; q.add(m, mesh(new THREE.CylinderGeometry(w / n / 2, w / n / 2, 0.03, 20, 1, false, -PI / 2, PI).rotateX(PI / 2), toon({ color: i % 2 ? "#fff1d8" : c }), [x - w / 2 + ((i + 0.5) * w) / n, 1.9, 0.14])); } inkAll(q, { px: 2.6 }); g.add(q); return g; };
export const pasar = () => {
  const g = new THREE.Group().add(skyDome()), f = paint("flagstone"); clouds(g, 9, 120, 34, [5, 0, 0]); g.add(flat(mesh(new THREE.PlaneGeometry(70, 30).rotateX(-PI / 2), toon({ map: f.map, repeat: rep(f, 70, 30), color: "#e4d8cc" }), [6, 0, 0])));
  const W = ["#f6e6c8", "#f2cfa8", "#e8dcd0", "#f4d8b8", "#dfe0d0"], r = rng(5); let x = -13, i = 0; while (x < 12) { const w = 2.7 + 0.9 * r(); g.add(house(x + w / 2, -2.6 - 0.3 * r(), w, 3.0 + 0.7 * r(), W[i % 5], i)); x += w + 0.06; i++; } for (x = 18.6; x < 30; ) { const w = 2.9 + 0.8 * r(); g.add(house(x + w / 2, -2.4, w, 3.2, W[i % 5], i)); x += w + 0.06; i++; } for (x = -12; x < 30; ) { const w = 3 + r(); g.add(house(x + w / 2, 7.5, w, 3.4, W[i % 5], i, true)); x += w + 0.06; i++; }
  g.add(plants(["oak_far"], 24, 3, (j, q) => ({ p: [-14 + j * 2, 0, -11 - 4 * q()], h: 7 + 3 * q(), k: q() })));
  g.add(stall(A, 1.5, "#d8483a"), stall(B, 1.5, "#3f7fb8"), stall(B + 1.75, 1.35, "#e0a02c"), stall(D_, 1.7, "#3f9a6a"));
  // bread, cabbages, apples, barrels
  for (let j = 0; j < 5; j++) { const m = ball(0.085, "#d8924a"); m.scale.set(1.5, 0.75, 0.9); m.position.set(A - 0.6 + (j % 3) * 0.16, TT + 0.06 + 0.1 * +(j > 2), 0.1 - 0.12 * (j % 2)); g.add(m); } for (let j = 0; j < 7; j++) { const m = ball(0.1, j % 2 ? "#8fc45a" : "#6fae4a", j + 1); m.position.set(B + 1.3 + (j % 4) * 0.2, TT + 0.09 + 0.14 * +(j > 3), 0.12 - 0.1 * +(j > 3)); g.add(m); }
  for (const [bx, bz] of [[1.45, -0.75], [7.35, -1.1], [9.6, -0.9], [12.6, -1.1], [13.1, -0.75]]) { const b = oakBarrel({ h: 0.62 }); b.position.set(bx, 0, bz); g.add(b); } for (const [cx, cz, s] of [[4.35 + 1.4, -1.35, 0.5], [9.75, -1.45, 0.6], [-1.4, -0.9, 0.55]]) { const c = crate({ w: s, h: s * 0.8, d: s }); c.position.set(cx, 0, cz); g.add(c); }
  const block = mesh(new THREE.CylinderGeometry(0.32, 0.34, BLOCK[1], 32), toon({ color: "#a86a3c", coat: "wood" }), [BLOCK[0], BLOCK[1] / 2, BLOCK[2]]); inkAll(block, { px: 3 }); g.add(block, contact(BLOCK[0], BLOCK[2], 0.4), contact(POT[0], POT[2], 0.5));
  // the mint: a front of stone with a deep doorway
  const m = new THREE.Group(), st = paint("block"), stone = (w: number, h: number, d: number, p: V3) => m.add(mesh(new THREE.BoxGeometry(w, h, d), toon({ map: st.map, repeat: rep(st, w, h), color: "#dcd6dc" }), p)), z = -1.55 - 1.0; stone(2.35, 4.2, 2, [F_ - 1.875, 2.1, z]); stone(2.35, 4.2, 2, [F_ + 1.875, 2.1, z]); stone(1.4, 2.35, 2, [F_, 3.025, z]); m.add(mesh(new THREE.BoxGeometry(6.5, 0.22, 2.3), toon({ color: "#b8aeb8" }), [F_, 4.3, z])); const gable = new THREE.Shape(); gable.moveTo(-3.2, 0); gable.lineTo(3.2, 0); gable.lineTo(0, 1.4); m.add(mesh(new THREE.ExtrudeGeometry(gable, { depth: 0.5, bevelEnabled: false }), toon({ color: "#dcd6dc" }), [F_, 4.4, -2.1])); for (const s of [-1, 1]) m.add(mesh(new THREE.BoxGeometry(0.2, 1.95, 0.16), toon({ color: "#b8aeb8" }), [F_ + s * 0.8, 0.975, -1.52])); m.add(mesh(new THREE.BoxGeometry(1.95, 0.2, 0.2), toon({ color: "#b8aeb8" }), [F_, 1.93, -1.5])); inkAll(m, { px: 3.2 }); g.add(m, sign("PERCETAKAN UANG", 2.3, 0.4, "#2f3a5c", "#f0c85a", [F_, 2.4, -1.5]));
  g.add(plant("oak", { at: [F_ - 2.9, 0, -0.9], h: 3.7, turn: 1 }));
  return g;
};

// ---------- the mint ----------
export const PRESS: V3 = [1.0, 0, -0.62], ROW: V3 = [2.35, TOP, 0.05];
export const cetak = () => {
  const g = room(-2.8, 4.8, -2.3, 3.9, 3.2, "brick", "flagstone"); g.add(table(1.72, 3.55, 0.05, 0.62, TOP, "#a86a3c")); for (const [x, z] of [[-2.2, -1.7], [-1.6, -1.85], [4.2, -1.6]]) { const b = oakBarrel({ h: 0.7 }); b.position.set(x, 0, z); g.add(b, contact(x, z, 0.32)); } g.add(sign("KOIN BARU", 1.2, 0.3, "#fff1d0", "#5a3a2c", [2.75, 2.1, -2.24]), contact(PRESS[0], PRESS[2], 0.8)); return g;
};
