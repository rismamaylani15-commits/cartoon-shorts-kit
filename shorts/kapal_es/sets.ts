// Kapal es · THE WORLDS: the ship of ice on the Atlantic, the laboratory, the cut through two kinds of ice, the lake in Canada, the cabin at night. Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { roughen } from "../../kit/noise";
import { inkAll } from "../../kit/toon/ink";
import { paint, rep, rng } from "../../kit/toon/tex";
import { cloud, skyDome, toonSea } from "../../kit/toon/world";
import { contact, mesh, wood } from "../../kit/toon/props";
import { hills, land, rock } from "../../kit/toon/terrain";
import { plants } from "../../kit/toon/plants";
import { carrier, iceBlock, iceMat, metres, tube } from "./things";

const PI = Math.PI;
export const flat = <T extends THREE.Object3D>(m: T, shade = false) => { m.userData.noInk = m.userData.noAO = true; m.castShadow = shade; return m; };
export const clouds = (g: THREE.Object3D, n: number, d: number, y: number, at: V3 = [0, 0, 0]) => { for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + 0.3; g.add(cloud([at[0] + Math.sin(a) * d, y + 14 * (i % 3), at[2] - Math.cos(a) * d], 48 + 16 * (i % 2), i + 2)); } };

// ---------- the Atlantic ----------
export const SEA = -2.8, HOLE: V3 = [1.62, 0.026, 0.75], HUNT: V3 = [15, SEA, -5];
/** a mountain of ice with its foot in the sea */
const berg = (at: V3, s: V3, seed: number) => { const geo = roughen(new THREE.IcosahedronGeometry(1, 6), { seed, freq: 1.1, amp: 0.5, octaves: 5, fractal: "ridged" }); geo.scale(...s); geo.computeVertexNormals(); metres(geo, 9); const m = mesh(geo, iceMat(false, "#f2fbff"), at); m.userData.noEdges = true; return m; };
export const laut = () => {
  const g = new THREE.Group().add(skyDome(), toonSea(SEA)), ship = carrier(); g.add(ship); g.userData.ship = ship; clouds(g, 10, 170, 40);
  g.add(berg([-19, SEA - 1, -30], [11, 15, 10], 4), berg([-34, SEA - 1, -8], [8, 8, 7], 7), berg([48, SEA - 1, -52], [12, 11, 9], 9), berg([24, SEA - 1, -78], [16, 13, 12], 12), berg([-30, SEA - 1, 34], [11, 9, 9], 3)); inkAll(g.children[g.children.length - 5], { px: 3, edges: false });
  // foam where the hull meets the water
  const foam = flat(mesh(new THREE.RingGeometry(0.93, 1.05, 80).rotateX(-PI / 2), toon({ color: "#eefaff", glow: 0.5, opacity: 0.7 }), [0, SEA + 0.03, -14])); foam.scale.set(5.6, 1, 24.5); g.add(foam);
  // blocks and snow lie about on the deck
  for (const [x, z, s] of [[-3.5, -3.2, 0.6], [-3.0, -4.6, 0.8], [3.6, -3.4, 0.55], [3.7, 1.4, 0.5]]) { const b = iceBlock(s, s * 0.8, s, { seed: x * 7 }); b.position.set(x, 0, z); b.rotation.y = x; g.add(b); }
  return g;
};

// ---------- the laboratory ----------
export const VAT: V3 = [-1.55, 0, -0.1], VAT_R = 0.62, VAT_H = 0.62, TABLE_Y = 0.6, CLEAR_X = 1.35, PULP_X = 2.15, BZ = 0.0;
export const room = (x0: number, x1: number, z0: number, z1: number, h: number, wall: string, floor: string, wallC = "#ffffff", hole?: [number, number, number, number]) => {
  const g = new THREE.Group(), w = paint(wall), f = paint(floor), W = x1 - x0, D = z1 - z0, side = (a: number, b: number, p: V3, ry: number) => { const m = mesh(new THREE.PlaneGeometry(a, b), toon({ map: w.map, repeat: rep(w, a, b), color: wallC }), p); m.rotation.y = ry; flat(m); g.add(m); };
  g.add(flat(mesh(new THREE.PlaneGeometry(W, D).rotateX(-PI / 2), toon({ map: f.map, repeat: rep(f, W, D) }), [(x0 + x1) / 2, 0, (z0 + z1) / 2])), flat(mesh(new THREE.PlaneGeometry(W, D).rotateX(PI / 2), wood("#8a5a36"), [(x0 + x1) / 2, h, (z0 + z1) / 2])));
  if (hole) { const [a, b, c, d] = hole; side(a - x0, h, [(x0 + a) / 2, h / 2, z0], 0); side(x1 - b, h, [(x1 + b) / 2, h / 2, z0], 0); side(b - a, c, [(a + b) / 2, c / 2, z0], 0); side(b - a, h - d, [(a + b) / 2, (h + d) / 2, z0], 0); } else side(W, h, [(x0 + x1) / 2, h / 2, z0], 0);
  side(W, h, [(x0 + x1) / 2, h / 2, z1], PI); side(D, h, [x0, h / 2, (z0 + z1) / 2], PI / 2); side(D, h, [x1, h / 2, (z0 + z1) / 2], -PI / 2);
  const beam = toon({ color: "#6b4028", coat: "wood" }), trim = new THREE.Group(); for (let i = 0; i * 1.5 < W; i++) trim.add(mesh(new THREE.BoxGeometry(0.16, 0.2, D), beam, [x0 + 0.5 + i * 1.5, h - 0.1, (z0 + z1) / 2])); for (const z of [z0 + 0.03, z1 - 0.03]) trim.add(mesh(new THREE.BoxGeometry(W, 0.16, 0.06), beam, [(x0 + x1) / 2, 0.08, z])); inkAll(trim, { px: 2.6 }); trim.traverse((m) => (m.castShadow = false)); g.add(trim);
  return g;
};
export const frame = (a: number, b: number, c: number, d: number, z: number, color = "#7a4a2c") => { const g = new THREE.Group(), m = toon({ color, coat: "wood" }), bar = (w: number, h: number, x: number, y: number) => g.add(mesh(new THREE.BoxGeometry(w, h, 0.12), m, [x, y, z])); bar(b - a + 0.2, 0.1, (a + b) / 2, c - 0.03); bar(b - a + 0.2, 0.1, (a + b) / 2, d + 0.03); bar(0.1, d - c, a - 0.03, (c + d) / 2); bar(0.1, d - c, b + 0.03, (c + d) / 2); bar(0.045, d - c, (a + b) / 2, (c + d) / 2); bar(b - a, 0.045, (a + b) / 2, (c + d) / 2); inkAll(g, { px: 2.6 }); return g; };
export const table = (x0: number, x1: number, z: number, d: number, y: number, color = "#a86a3c") => { const g = new THREE.Group(), m = toon({ color, coat: "wood" }); g.add(mesh(new THREE.BoxGeometry(x1 - x0, 0.07, d), m, [(x0 + x1) / 2, y - 0.035, z])); for (const x of [x0 + 0.1, x1 - 0.1]) for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.08, y - 0.07, 0.08), m, [x, (y - 0.07) / 2, z + s * (d / 2 - 0.08)])); inkAll(g, { px: 3 }); return g; };
export const lab = () => {
  const hole: [number, number, number, number] = [-2.3, -0.8, 1.35, 2.35], g = room(-3.3, 5.0, -2.3, 3.9, 3.3, "brick", "flagstone", "#ffffff", hole); g.add(skyDome(), frame(...hole, -2.28), table(0.75, 2.75, BZ, 0.72, TABLE_Y)); clouds(g, 3, 60, 14);
  // the vat: a tub of planks with hoops, full of water
  const tub = new THREE.Group(), st = paint("staves"), round = new THREE.CylinderGeometry(VAT_R, VAT_R * 0.9, VAT_H, 48, 1, true), RU = round.attributes.uv, wall = mesh(round, toon({ map: st.map, repeat: [1, 3], side: THREE.DoubleSide }), [0, VAT_H / 2, 0]); for (let i = 0; i < RU.count; i++) RU.setXY(i, RU.getY(i) * 0.4, RU.getX(i)); tub.add(wall, mesh(new THREE.TorusGeometry(VAT_R, 0.028, 10, 60).rotateX(PI / 2), toon({ color: "#a86a3c" }), [0, VAT_H, 0])); for (const y of [0.14, 0.46]) tub.add(mesh(new THREE.TorusGeometry(VAT_R * (0.9 + 0.1 * (y / VAT_H)) + 0.008, 0.022, 10, 60).rotateX(PI / 2), toon({ color: "#4a5262", spec: 0.5 }), [0, y, 0])); inkAll(tub, { px: 3, edges: false }); tub.position.set(...VAT); g.add(tub, contact(VAT[0], VAT[2], 0.85));
  // shelves with jars, sacks of pulp, a lamp
  const shelf = new THREE.Group(), jar = ["#d8483a", "#3f8f7a", "#f0b84a", "#4a7fc0", "#8f5aa8"]; for (const y of [1.55, 2.1]) { shelf.add(mesh(new THREE.BoxGeometry(2.6, 0.05, 0.3), toon({ color: "#8a5a36", coat: "wood" }), [1.9, y, -2.12])); for (let i = 0; i < 7; i++) shelf.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.2 + 0.07 * ((i * 3) % 3), 20), toon({ color: jar[(i + (y > 2 ? 2 : 0)) % 5], spec: 0.5 }), [0.85 + i * 0.35, y + 0.13 + 0.035 * ((i * 3) % 3), -2.12])); } inkAll(shelf, { px: 2.4 }); g.add(shelf);
  for (const [x, z, k] of [[-2.7, -1.6, 1], [-2.15, -1.75, 0.85], [-2.75, -0.95, 0.8]]) { const s = mesh(roughen(new THREE.SphereGeometry(0.3, 28, 20), { seed: x * 9, freq: 3, amp: 0.1 }), toon({ color: "#d9b88a", coat: "burlap" }), [x, 0.26 * k, z]); s.scale.set(k, k * 1.05, k); inkAll(s, { px: 2.6, edges: false }); g.add(s, contact(x, z, 0.34)); }
  return g;
};

// ---------- the cut through the ice ----------
export const EDGE = 4.6;
export const irisan = () => {
  const g = new THREE.Group().add(skyDome(), toonSea(-3)), wall = (x0: number, x1: number, pulp: boolean) => { const geo = new THREE.PlaneGeometry(x1 - x0, 11, 60, 50).translate((x0 + x1) / 2, 2, 0); metres(geo, pulp ? 2.0 : 3.2); return flat(mesh(geo, iceMat(pulp))); }; clouds(g, 10, 150, 22);
  g.add(wall(-14, 0, false), wall(0, EDGE, true));
  // the side of the block that looks at the sun
  const side = new THREE.PlaneGeometry(4, 11, 20, 50).rotateY(PI / 2).translate(EDGE, 2, -2); metres(side, 2.0); g.add(flat(mesh(side, iceMat(true))));
  const seam: V3[] = Array.from({ length: 24 }, (_, i) => [0.05 * Math.sin(i * 2.1), -3.4 + i * 0.47, 0.01] as V3); g.add(tube(seam, 0.035, "#6b4a34", 1), tube(seam.map(([, y]) => [EDGE, y, 0] as V3), 0.03, "#6b4a34", 1));
  // bubbles sleep in the plain ice, fibres lie across the other
  const r = rng(8), b = toon({ color: "#f4fdff", glow: 0.5, spec: 0.8 }); for (let i = 0; i < 60; i++) { const s = 0.02 + 0.05 * r() ** 2; g.add(flat(mesh(new THREE.SphereGeometry(s, 14, 10), b, [-8 + 7.8 * r(), -0.6 + 4.6 * r(), 0.0]))); }
  for (let i = 0; i < 85; i++) { const x = 0.35 + 3.9 * r(), y = -1.2 + 5.8 * r(), a = r() * PI, L = 0.25 + 0.35 * r(), d = (r() - 0.5) * 0.2; if (Math.abs(y - 1.6) < 0.5 && x < 3) continue; const m = tube([[x - Math.cos(a) * L, y - Math.sin(a) * L, 0.02], [x + d, y - d, 0.06], [x + Math.cos(a) * L, y + Math.sin(a) * L, 0.02]], 0.028 + 0.02 * r(), ["#a87444", "#c9965a", "#8a5a36", "#e2bd84"][i % 4]); m.castShadow = false; g.add(m); inkAll(m, { px: 2, edges: false }); }
  return g;
};

// ---------- the lake ----------
export const WATER = -0.35, BARGE: V3 = [-0.4, WATER, -3.0];
const peak = (at: V3, r: number, h: number, seed: number) => { const geo = roughen(new THREE.ConeGeometry(r, h, 56, 30).translate(0, h / 2, 0), { seed, freq: 1.7 / r, amp: 0.55, octaves: 5, fractal: "ridged", level: true }), P = geo.attributes.position, c: number[] = []; for (let i = 0; i < P.count; i++) { const y = P.getY(i) / h + 0.05 * Math.sin(P.getX(i) * 0.6) + 0.04 * Math.sin(P.getZ(i) * 0.9); c.push(...(y > 0.56 ? [1, 1, 1] : y > 0.2 ? [0.56, 0.6, 0.72] : [0.36, 0.52, 0.45])); } geo.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); const m = mesh(geo, toon({ color: "#ffffff", vertexColors: true, shade: "#7f86b8" }), at); m.userData.noInk = true; m.castShadow = false; return m; };
export const danau = () => {
  const up0 = hills({ seed: 5, at: [1, -8], flat: 34, rise: 60, h: 9 }), shore = (x: number, z: number) => { const a = Math.atan2(z + 9, x - 1), R = 21 + 2.5 * Math.sin(a * 3) + 1.5 * Math.sin(a * 5 + 1), d = Math.hypot(x - 1, z + 9); return Math.min(1, Math.max(-1, (d - R) / 3.5)); }, up = (x: number, z: number) => up0(x, z) - 0.3 + 1.1 * shore(x, z), g = new THREE.Group().add(skyDome(), toonSea(WATER), land({ paint: "earth", color: "#93b45e", height: up, cells: 200, size: 420 }));
  for (const [x, z, r, h, s] of [[-52, -112, 42, 52, 1], [4, -135, 50, 66, 2], [58, -110, 40, 47, 3], [110, -60, 45, 50, 4], [-108, -50, 44, 48, 5], [-90, 60, 46, 46, 6], [95, 60, 46, 44, 7], [0, 120, 60, 46, 8]]) g.add(peak([x, -2, z], r, h, s));
  const r = rng(4), spots = Array.from({ length: 230 }, () => { for (;;) { const a = r() * 2 * PI, d = 25 + 62 * r() ** 1.4, x = 1 + Math.cos(a) * d, z = -9 + Math.sin(a) * d; if (shore(x, z) > 0.8) return [x, up(x, z), z] as V3; } });
  g.add(plants(["spruce_far"], spots.length, 6, (i, q) => ({ p: spots[i], h: 4.5 + 4.5 * q(), k: 0.4 }), { dark: "#1f5a4a", light: "#6fae78" })); clouds(g, 9, 180, 56);
  // the landing stage, on piles
  const dock = new THREE.Group(), pl = toon({ color: "#b98555", coat: "wood" }), dark = toon({ color: "#7a4a2c", coat: "wood" }); for (let i = 0; i < 44; i++) dock.add(mesh(new THREE.BoxGeometry(0.285, 0.07, 3.0), pl, [-3.6 + i * 0.3, -0.035, 0.6])); for (const z of [-0.85, 2.0]) { dock.add(mesh(new THREE.BoxGeometry(13.2, 0.13, 0.1), dark, [2.85, -0.13, z])); for (let i = 0; i < 7; i++) dock.add(mesh(new THREE.CylinderGeometry(0.09, 0.1, 1.5, 16), dark, [-3.5 + i * 2.12, -0.45, z])); } inkAll(dock, { px: 2.6 }); g.add(dock);
  for (const [x, z, s] of [[-9, 3.5, 1.1], [13, 4.6, 1.4], [15.5, -2.5, 1]]) g.add(rock([x, WATER, z], [s, s * 0.7, s], x, { color: "#a8adb8" }));
  return g;
};

// ---------- the cabin ----------
export const GLASS: V3 = [0, 0.64, 0.14];
export const pondok = () => {
  const hole: [number, number, number, number] = [-1.35, -0.35, 1.05, 2.0], g = room(-2.7, 2.7, -1.9, 3.4, 2.8, "cabin_wall", "cabin_floor", "#ffffff", hole); g.add(skyDome(), frame(...hole, -1.88), table(-1.0, 1.0, 0.12, 0.72, GLASS[1], "#b9743f"));
  g.add(peak([-9, -7, -34], 13, 17, 2), peak([-24, -7, -36], 12, 14, 3), peak([6, -7, -40], 14, 15, 5), flat(mesh(new THREE.PlaneGeometry(120, 60).rotateX(-PI / 2), toon({ color: "#7da05c" }), [0, -1.4, -33]))); g.add(plants(["spruce_far"], 9, 4, (i, q) => ({ p: [-7.5 + i * 1.5, -1.4, -8 - 3 * q()], h: 2.6 + 1.4 * q(), k: 0.4 }), { dark: "#1f5a4a", light: "#6fae78" }));
  // a picture of the ship on the wall, a lamp on the table
  const lamp = new THREE.Group(); lamp.add(mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.05, 28), toon({ color: "#8a5a36" }), [0, 0.025, 0]), mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.24, 12), toon({ color: "#e0a33a", spec: 0.6 }), [0, 0.16, 0]), mesh(new THREE.CylinderGeometry(0.07, 0.15, 0.17, 32, 1, true), toon({ color: "#ffc45a", glow: 0.85, side: THREE.DoubleSide }), [0, 0.35, 0])); inkAll(lamp, { px: 2.6, edges: false }); lamp.position.set(-0.78, GLASS[1], -0.02); g.add(lamp);
  return g;
};
