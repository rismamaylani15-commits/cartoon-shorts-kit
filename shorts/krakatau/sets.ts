// Suara Krakatau · THE PLACES. Metres, y up. Every ship is from threejs-worldgen, every other thing from Sculta.
// 1 pelabuhan: a quay on the sea, warehouses behind it. 2 benteng: a palisade fort on a low hill in the jungle. 3 pulau: the police post on the beach of a far island.
// 4 selat: Krakatau in its sea, before, during and after, with the coast of Java at +Z. 5 kolam: a pond in a garden. 6 bumi: the globe. 7 batavia: a canal street with a shop. 8 paris: the room of the barograph.
import * as THREE from "three";
import { inkAll } from "../../kit/toon/ink";
import { DAY, ROOM, toon, type Glow, type Look, type V3 } from "../../kit/toon/look";
import { many, model } from "../../kit/toon/models";
import { contact, mesh, sail } from "../../kit/toon/props";
import { blooms, meadow, turf } from "../../kit/toon/grass";
import { leaves, plants } from "../../kit/toon/plants";
import { put } from "../../kit/toon/player";
import { rock } from "../../kit/toon/terrain";
import { cloud, mist, skyDome, toonSea } from "../../kit/toon/world";
import { paintTex, rng, signTex } from "../../kit/toon/tex";
import { noise } from "../../kit/noise";
import { PLACES, airRing, ash, bolt, bombs, earth, pondRings, tsunami } from "./alam";

const PI = Math.PI, sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
const M = { px: 2.2, line: 1.1, angle: 34 }, FAR = { px: 1.6, line: 0.8, angle: 36 };

// ---------- the light ----------
export const PAGI: Look = { ...DAY, sun: [0.5, 0.62, 0.6], fogD: [70, 760], fog: "#c3dbe6" };
export const HUTAN: Look = { ...DAY, sun: [-0.55, 0.72, 0.42], fogD: [40, 420], fog: "#b9d6cf" };
export const LAGUNA: Look = { ...DAY, sun: [0.48, 0.7, 0.52], fogD: [70, 760], sea: { far: "#7fd0d2", mid: "#2fc0c0", near: "#0f8fa0", stroke: "#c4f2ea", dark: "#1a9aa6" } };
/** the sky over the smoking island in May */
export const MEI: Look = { ...DAY, sun: [-0.5, 0.66, 0.56], fogD: [140, 1100], fog: "#c4dbe4" };
/** the morning of the 27th of August: ash over everything, fire under it */
export const LEDAK: Look = {
  ...DAY, sun: [0.42, 0.5, 0.62], lit: "#d9b8a2", shade: "#5a4a68", cast: "#7a647c", fog: "#8a6f72", fogD: [120, 1300],
  sky: [[0, "#e88a4a"], [0.04, "#c9704a"], [0.1, "#95606a"], [0.18, "#6c5470"], [0.3, "#51476a"], [0.48, "#3f3a5a"], [0.72, "#322f4c"], [1, "#27253f"]],
  sea: { far: "#9a6a5e", mid: "#33596a", near: "#16323f", stroke: "#d39a78", dark: "#1c3b48" }, cloud: { top: "#a58a90", low: "#4c4058" }, character: { light: "#f0d6c4", shade: "#b89aa4", rim: "#ff9a4a", ink: "#241620" },
};
/** the days after: grey sky, grey sea, no wind */
export const ABU: Look = {
  ...DAY, sun: [-0.3, 0.8, 0.45], lit: "#d9d6d4", shade: "#858392", cast: "#9a96a2", fog: "#bcbabd", fogD: [30, 420],
  sky: [[0, "#d3cdc6"], [0.05, "#cac5c2"], [0.12, "#bab8bc"], [0.22, "#a7a8b1"], [0.36, "#9698a5"], [0.55, "#878a99"], [0.78, "#7a7d8d"], [1, "#6d7082"]],
  sea: { far: "#b5b3b2", mid: "#848d95", near: "#525e69", stroke: "#c6c6c4", dark: "#5f6b75" }, cloud: { top: "#cfcccb", low: "#9a99a4" }, character: { light: "#eceaea", shade: "#c4c2cc", ink: "#262230" },
};
export const KEBUN: Look = { ...DAY, sun: [-0.45, 0.75, 0.48], fogD: [30, 300], fog: "#bcd8c8" };
export const ANGKASA: Look = { ...DAY, sun: [0.42, 0.42, 0.8], lit: "#ffffff", fogD: [1e4, 2e4], sky: DAY.sky };
export const BATAVIA: Look = { ...DAY, sun: [-0.42, 0.66, 0.62], lit: "#fff6e2", fog: "#dcd6c4", fogD: [40, 420] };
export const PARIS: Look = { ...ROOM, sun: [0.42, 0.6, -0.68], lit: "#fff2da", shade: "#8c8aa8", cast: "#9a92ae", sky: DAY.sky, fogD: [30, 600], fog: "#cfd9e4" };
/** today: clear air, a blue sea */
export const KINI: Look = { ...DAY, sun: [0.5, 0.64, 0.58], fogD: [160, 1400], fog: "#bcdcec" };

// ---------- ground ----------
const rag = noise({ seed: 6, freq: 0.4, octaves: 3 }), swell = noise({ seed: 31, freq: 0.02, octaves: 3 }), ridge = noise({ seed: 12, freq: 0.008, octaves: 5 }), patch = noise({ seed: 52, freq: 0.13, octaves: 4 }), gully = noise({ seed: 77, freq: 0.03, octaves: 4 }), shoreN = noise({ seed: 21, freq: 0.03, octaves: 3 });
const run = (a: number, b: number, d: number) => { const n = Math.max(1, Math.round((b - a) / d)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
/** lines of a ground: d metres apart within r of c, then wider and wider to the end of the picture */
const lines = (c: number, r: number, d: number, k = 1.16) => { const h: number[] = []; for (let v = 0, s = d; v < 1500; v += s) { h.push(v); if (v > r) s *= k; } return [...h.slice(1).reverse().map((v) => c - v), ...h.map((v) => c + v)]; }, join = (...L: number[][]) => L.flat().sort((a, b) => a - b).filter((v, i, A) => !i || v - A[i - 1] > 0.04);
type Hgt = (x: number, z: number) => number;
const sheet = (X: number[], Z: number[], y: Hgt, tile = 5) => {
  const p: number[] = [], uv: number[] = [], ix: number[] = [], n = X.length;
  for (const z of Z) for (const x of X) { p.push(x, y(x, z), z); uv.push(x / tile, z / tile); }
  for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
/** a ground in one colour or one that changes from place to place, with its Material Maker coat: no line round it, no shadow of its own */
const floor = (geo: THREE.BufferGeometry, color: string | ((x: number, y: number, z: number, ny: number) => THREE.Color), coat: "earth" | "stone" = "earth", coatK = 0.6) => {
  const P = geo.attributes.position, N = geo.attributes.normal, C = new Float32Array(P.count * 3), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), k = 1 + 0.18 * patch(x, z) + 0.06 * rag(x, z); if (typeof color === "string") c.setRGB(1, 1, 1); else c.copy(color(x, P.getY(i), z, N.getY(i))); C.set([c.r * k, c.g * k, c.b * 0.98 * k], 3 * i); }
  geo.setAttribute("color", new THREE.BufferAttribute(C, 3)); const m = mesh(geo, toon({ color: typeof color === "string" ? color : "#ffffff", coat, coatK, vertexColors: true, relief: 0.8 })); m.castShadow = false; m.userData.noInk = true; return m;
};
const SAND = "#f3dcae", CORAL = "#fbeed2";
/** the raw rgb of a colour for the vertices of a ground */
const tint = (h: string) => new THREE.Color().setStyle(h, THREE.LinearSRGBColorSpace);
const woods = (kinds: Parameters<typeof plants>[0], n: number, seed: number, box: [number, number, number, number], y: Hgt, h: number, ok: Hgt | ((x: number, z: number) => boolean) = () => true, cell = 26) => {
  const r = rng(seed), L: { p: V3; h: number; k: number }[] = []; for (let i = 0; L.length < n && i < n * 40; i++) { const x = mix(box[0], box[1], r()), z = mix(box[2], box[3], r()); if (ok(x, z)) L.push({ p: [x, y(x, z) - 0.2, z], h: h * (0.72 + 0.56 * r()), k: 0.1 + 0.65 * r() }); }
  return plants(kinds, L.length, seed, (i) => L[i], { cell });
};
const spots = (n: number, seed: number, f: (r: () => number, i: number) => THREE.Matrix4 | null) => { const r = rng(seed), L: THREE.Matrix4[] = []; for (let i = 0; i < n * 20 && L.length < n; i++) { const m = f(r, i); if (m) L.push(m); } return L; };
const q0 = new THREE.Object3D(), at = (p: V3, ry = 0, s: number | V3 = 1, rx = 0, rz = 0) => { q0.position.set(...p); q0.rotation.set(rx, ry, rz); typeof s === "number" ? q0.scale.setScalar(s) : q0.scale.set(...s); q0.updateMatrix(); return q0.matrix.clone(); };
const all = (name: string, L: THREE.Matrix4[], px = 1.8) => many(name, L.length, px).at((i) => L[i]);

// ---------- small things ----------
const banner = (key: string, w: number, h: number, draw: (x: CanvasRenderingContext2D) => void) => paintTex(`krakatau_${key}`, 384, 256, [w, h], (x) => draw(x as unknown as CanvasRenderingContext2D));
/** a flag that waves on a pole; the pole stands at the origin */
export const flagpole = (kind: "nl" | "uk", H = 7, w = 1.7) => {
  const h = w * 0.62, tex = banner(kind, w, h, (x) => {
    if (kind === "nl") ["#c8323a", "#fbf6ea", "#2f4f9e"].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, (i * 256) / 3, 384, 86); });
    else { x.fillStyle = "#26407f"; x.fillRect(0, 0, 384, 256); const line = (a: [number, number], b: [number, number], c: string, k: number) => { x.strokeStyle = c; x.lineWidth = k; x.lineCap = "butt"; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); }; for (const [c, k] of [["#fbf6ea", 48], ["#c8323a", 18]] as const) { line([-10, -7], [394, 263], c, k); line([-10, 263], [394, -7], c, k); } for (const [c, k] of [["#fbf6ea", 78], ["#c8323a", 44]] as const) { line([192, 0], [192, 256], c, k); line([0, 128], [384, 128], c, k); } }
  }), f = sail([[0, 0], [w, 0], [w, h], [0, h]], { belly: 0, wave: 0.12 * w, tex }), g = new THREE.Group(), white = toon({ color: "#f6f0e2" });
  g.add(mesh(new THREE.CylinderGeometry(0.045, 0.08, H, 14), white, [0, H / 2, 0]), mesh(new THREE.SphereGeometry(0.11, 14, 10), toon({ color: "#e0a83a", spec: 0.8 }), [0, H + 0.06, 0]), mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.3, 18), toon({ color: "#d8ccb8", coat: "stone" }), [0, 0.1, 0])); inkAll(g, { px: 2, edges: false });
  f.position.set(0.05, H - h - 0.15, 0); g.add(f); return g;
};
/** a ship of worldgen on the water; its bow looks along ry (0 = +Z) */
export const ship = (name: "gunboat" | "mail_ship" | "perahu" | "sloop", far = false) => { const g = new THREE.Group(), b = model(name, far ? FAR : { px: 2, line: 1, angle: 36 }); g.add(b);
  return Object.assign(g, { sail: (t: number, x: number, z: number, ry: number, y = 0, k = 1) => { g.position.set(x, y + 0.07 * k * Math.sin(t * 1.1 + x), z); g.rotation.set(0.012 * k * Math.sin(t * 0.9 + z), ry, 0.02 * k * Math.sin(t * 0.8 + 1)); } }); };
const clouds = (g: THREE.Group, L: readonly (readonly [number, number, number, number, number])[]) => L.forEach(([x, y, z, w, n]) => g.add(cloud([x, y, z], w, n)));

// ---------- 1 · the harbour ----------
/** the sea lies this far under the quay; the edge of the quay is z = 0, the sea at −Z */
export const LOW = -1.7, QX = 68;
const shoreP = (x: number) => 9 * sm(QX, QX + 18, Math.abs(x)) - 230 * sm(130, 360, Math.abs(x)) + 3 * shoreN(x, 0) * sm(QX, QX + 20, Math.abs(x));
const harbour: Hgt = (x, z) => { const d = z - shoreP(x), q = 1 - sm(QX - 2, QX + 4, Math.abs(x)); const beach = d < 0 ? LOW - 5 * sm(0, 26, -d) : LOW + 1.7 * sm(0, 15, d) + (34 * (0.55 + 0.5 * ridge(x, z)) + 6) * sm(80, 420, d); return mix(beach, z < 0.4 ? -7 : -0.3 + (34 * (0.55 + 0.5 * ridge(x, z)) + 6) * sm(80, 420, z), q); };
export const pelabuhan = () => {
  const g = new THREE.Group(), r = rng(4), X = join(lines(0, 60, 3, 1.14), [-QX - 4, -QX + 2, QX - 2, QX + 4]), Z = join(lines(8, 40, 3, 1.14), [-0.02, 0.4]);
  g.add(skyDome(), put(toonSea(0), [0, LOW, 0]));
  g.add(turf(sheet(X, Z, (x, z) => harbour(x, z) - 0.7 * (1 - sm(9, 15, z - shoreP(x)))), "lawn", [0, 44], 30), floor(sheet(X, Z, (x, z) => harbour(x, z) - 0.7 * sm(10, 16, z - shoreP(x))), SAND));
  // the quay: a wall of blocks, a paved top with a kerb
  const st = toon({ color: "#c9b79f", coat: "stone", coatK: 1.7 }), w = mesh(new THREE.BoxGeometry(2 * QX, 7, 26), st, [0, -3.5, 13]); g.add(w, floor(sheet(run(-QX, QX, 1.4), run(0, 26, 1.3), () => 0.012), "#dccbb0", "stone", 1.1), mesh(new THREE.BoxGeometry(2 * QX, 0.24, 0.7), toon({ color: "#e6d6bc", coat: "stone", coatK: 1.5 }), [0, 0.1, 0.33]));
  // warehouses, trees between them, palms along the beach
  g.add(all("godown", [-52, -36, -20, 14, 30, 46].map((x) => at([x, 0, 31], PI)), 1.8), all("godown", [-44, -28, 22, 38].map((x) => at([x, 0, 48], PI, 1.1)), 1.4));
  for (const x of [-52, -36, -20, 14, 30, 46]) g.add(contact(x, 27, 7, 0.02, 0.3, 1.2));
  g.add(plants(["palm"], 8, 3, (i, q) => ({ p: [[-60, -28, -11, -5, 5.6, 22.2, 38, 56][i], 0, 27.5 + 3 * q()], h: 7.5 + 2.5 * q(), k: 0.5, lean: 0.1 * (q() - 0.5) })), woods(["palm_far", "mango_far", "fig_far"], 230, 8, [-230, 230, 26, 190], harbour, 10, (x, z) => z - shoreP(x) > 16 && (Math.abs(x) > 60 || z > 58)), leaves(520, 5, (i, q) => { const x = (q() - 0.5) * 700, z = shoreP(x) + 90 + 260 * q(); return { p: [x, harbour(x, z), z], s: 8 + 6 * q(), k: 0.2 + 0.5 * q() }; }), woods(["palm_far"], 90, 9, [-420, 420, -220, 60], harbour, 9, (x, z) => { const d = z - shoreP(x); return d > 5 && d < 24 && Math.abs(x) > QX + 6; }));
  // what a quay is full of
  const crane = put(model("harbour_crane", M), [-15, 0, 3.0], PI / 2); g.add(crane, contact(-15, 3, 1.3, 0.02));
  const goods: [string, V3, number, number?][] = [["crate", [-11.6, 0, 4.6], 0.2, 1.3], ["crate", [-10.5, 0, 5.2], -0.3, 1.2], ["crate", [-11.1, 0.72, 4.9], 0.5, 1.1], ["barrel", [-8.6, 0, 6.4], 0, 0.95], ["barrel", [-7.7, 0, 6.9], 1, 0.95], ["barrel", [-8.4, 0, 7.4], 2, 0.95], ["rope_coil", [-3.6, 0, 1.5], 0, 1.2], ["rope_coil", [8.4, 0, 1.6], 1, 1.1], ["sandbag", [5.6, 0, 6.4], 0.2, 1.3], ["sandbag", [6.4, 0, 6.7], 0.5, 1.3], ["sandbag", [6.0, 0.24, 6.5], 0.9, 1.3], ["crate", [11, 0, 5.2], 0.1, 1.4], ["crate", [12.4, 0, 5.4], -0.2, 1.3], ["barrel", [13.8, 0, 4.7], 0, 1], ["oil_lantern", [-10.6, 1.72, 4.9], 0, 1]];
  for (const [n, p, a, k] of goods) { const o = put(model(n, M), p, a); o.scale.setScalar(k ?? 1); g.add(o); if (p[1] < 0.1) g.add(contact(p[0], p[2], 0.62 * (k ?? 1), 0.02)); }
  const post = toon({ color: "#4a4652", spec: 0.4 }), B = [-40, -30, -20.5, -8.4, -1.2, 9.6, 20, 30, 40]; for (const x of B) { const b = new THREE.Group().add(mesh(new THREE.CylinderGeometry(0.17, 0.23, 0.6, 18), post, [0, 0.5, 0]), mesh(new THREE.SphereGeometry(0.25, 18, 12), post, [0, 0.82, 0])); b.position.set(x, 0, 0.5); inkAll(b, { px: 2, edges: false }); g.add(b); }
  g.add(put(flagpole("nl", 9, 2.2), [3.2, 0, 13]));
  // the warship at the quay, small sailing boats on the roads
  const war = ship("gunboat"), boats = ([[-24, -30, 0.9], [-52, -62, -0.6], [-7, -96, 1.3], [66, -74, -1.2], [-110, -120, 0.4]] as const).map(([x, z, a], i) => { const b = ship("perahu", i > 0); b.userData.at0 = [x, z, a]; return b; }), jet = ash(16, 5, { top: "#8c8792", low: "#4c4652" }); g.add(war, ...boats, jet);
  clouds(g, [[-230, 60, -420, 190, 1], [-60, 96, -520, 230, 2], [170, 62, -460, 200, 3], [380, 70, -260, 210, 4], [-430, 74, -160, 220, 5], [-330, 90, 330, 240, 1], [60, 110, 480, 250, 2], [390, 90, 300, 230, 3]]);
  /** o.war = where the warship is: x, z, ry; smoke = how hard she steams */
  g.userData.at = (t: number, o: { war?: V3; smoke?: number; boats?: boolean } = {}) => { const [x, z, a] = o.war ?? [17, -5.4, PI / 2], k = o.smoke ?? 0.35; war.sail(t, x, z, a, LOW); war.updateMatrixWorld(); boats.forEach((b) => { const [p, q, e] = b.userData.at0 as V3; b.sail(t, p + Math.sin(e) * t * 0.25, q + Math.cos(e) * t * 0.25, e, LOW, 2); b.visible = o.boats ?? true; }); const f = new THREE.Vector3(0, 8.4, 4.2).applyMatrix4(war.matrixWorld); jet.position.copy(f); jet.at(t, { H: 4 + 9 * k, R: 0.42 + 0.3 * k, wide: 1.6, a: 0.35 + 0.6 * k, speed: 0.16, lean: [-0.5, 0.1] }); };
  return g;
};

// ---------- 2 · the fort ----------
/** half the side of the palisade; soldiers stand on a bank behind it */
export const WALL = 10.6, BANK = 0.95;
export const fort: Hgt = (x, z) => { const d = Math.max(Math.abs(x), Math.abs(z)), e = Math.hypot(x, z); return BANK * sm(7.6, 8.8, d) - (BANK + 0.5) * sm(10.9, 12.2, d) - 3.2 * sm(13, 34, e) + (26 * (0.6 + 0.6 * ridge(x, z)) + 4) * sm(70, 330, e) + 0.05 * rag(x, z); };
export const benteng = () => {
  const g = new THREE.Group(), r = rng(8), X = join(lines(0, 14, 0.5, 1.13), run(6.6, 13, 0.3), run(-13, -6.6, 0.3));
  g.add(skyDome(), turf(sheet(X, X, (x, z) => fort(x, z) - 0.5 * (1 - sm(12.6, 14, Math.max(Math.abs(x), Math.abs(z))))), "lawn", [0, 0], 34), floor(sheet(X, X, (x, z) => fort(x, z) - 0.5 * sm(12.8, 14.4, Math.max(Math.abs(x), Math.abs(z)) + 0.8 * rag(x, z))), "#d9a876", "earth", 0.9));
  const F: THREE.Matrix4[] = []; for (let i = 0; i < 7; i++) { const u = -9 + 3 * i; F.push(at([u, BANK - 1.95, WALL], 0), at([u, BANK - 1.95, -WALL], PI), at([WALL, BANK - 1.95, u], PI / 2), at([-WALL, BANK - 1.95, u], -PI / 2)); } g.add(all("palisade", F, 2)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(put(mesh(new THREE.CylinderGeometry(0.24, 0.27, 3.6, 14), toon({ color: "#8a5c3a", coat: "wood" })), [a * WALL, 0.5, b * WALL]));
  g.add(put(model("watchtower", M), [-5.4, 0, -5.4], 0.5), contact(-5.4, -5.4, 2.4, 0.03), put(flagpole("nl", 8, 1.9), [2.6, 0, -4.6]));
  for (const [x, z, a] of [[5.2, -5.2, -0.5], [6.0, -1.4, -1.2], [-6.0, 0.6, 1.5]] as const) g.add(put(model("army_tent", M), [x, 0, z], a), contact(x, z, 2.1, 0.03));
  // guns on the bank, their muzzles over the wall
  for (const [x, z, a] of [[-3, 9.0, -PI / 2], [4.4, 9.0, -PI / 2], [9.0, 4.0, 0], [-9.0, -2.4, PI], [0, -9.0, PI / 2]] as const) { const c = put(model("cannon", M), [x, BANK, z], a); c.scale.setScalar(0.86); g.add(c, contact(x, z, 1.1, BANK + 0.03)); }
  const goods: [string, V3, number, number][] = [["barrel", [-6.9, 0, 5.4], 0, 0.85], ["barrel", [-6.1, 0, 6.0], 1, 0.85], ["crate", [6.6, 0, 4.0], 0.3, 1.1], ["crate", [6.2, 0, 5.2], -0.2, 1.2], ["crate", [6.5, 0.66, 4.6], 0.7, 1], ["bucket", [2.2, 0, 6.2], 0, 1], ["rope_coil", [-2.6, 0, 6.0], 0, 1]];
  for (let i = 0; i < 5; i++) goods.push(["sandbag", [-1.4 + 0.64 * i, BANK, 9.75], 0.1, 1.05]); for (const [n, p, a, k] of goods) { const o = put(model(n, M), p, a); o.scale.setScalar(k); g.add(o, contact(p[0], p[2], 0.6 * k, p[1] + 0.03)); }
  // the jungle closes in on every side
  const free = (x: number, z: number) => Math.max(Math.abs(x), Math.abs(z)) > 17;
  g.add(woods(["palm_far", "fig_far", "mango_far", "banana_far"], 260, 3, [-62, 62, -62, 62], fort, 8.5, free, 20), woods(["fig_far", "mango_far", "palm_far"], 420, 4, [-300, 300, -300, 300], fort, 15, (x, z) => { const e = Math.hypot(x, z); return e > 56 && e < 300; }, 40), leaves(620, 6, (i, q) => { const a = q() * 2 * PI, d = 24 + 60 * q(), x = Math.cos(a) * d, z = Math.sin(a) * d; return { p: [x, fort(x, z), z], s: 2.6 + 2.6 * q(), k: 0.15 + 0.5 * q() }; }), leaves(500, 7, (i, q) => { const a = q() * 2 * PI, d = 130 + 380 * q(), x = Math.cos(a) * d, z = Math.sin(a) * d; return { p: [x, fort(x, z), z], s: 11 + 8 * q(), k: 0.2 + 0.4 * q() }; }), meadow({ preset: "lawn", at: [0, 0], r: 26, h: 0.24, height: fort, bare: (x, z) => Math.max(Math.abs(x), Math.abs(z)) < 13.4 }));
  clouds(g, [[-180, 90, -300, 170, 1], [120, 110, -340, 190, 2], [330, 100, -60, 180, 3], [220, 110, 280, 190, 4], [-140, 120, 330, 190, 5], [-340, 100, 60, 180, 1]]);
  g.userData.at = () => undefined; return g;
};

// ---------- 3 · the far island ----------
const shoreR = (x: number) => 2.4 * shoreN(x * 0.8, 40) + 0.004 * x * x * (Math.abs(x) < 60 ? 1 : 0) + (Math.abs(x) >= 60 ? 14.4 + 0.42 * (Math.abs(x) - 60) : 0);
export const POST: V3 = [6.2, 0.92, 15];
export const strand: Hgt = (x, z) => { const d = z - shoreR(x); return (d < 0 ? -2.2 * sm(0, 40, -d) - 0.05 * Math.min(1, -d) - 6 * sm(60, 110, -d) : 0.95 * sm(0, 13, d) + 0.03 * rag(x, z) * sm(1, 5, d)) + (44 * (0.6 + 0.6 * ridge(x + 300, z)) + 4) * sm(46, 300, d); };
export const pulau = () => {
  const g = new THREE.Group(), r = rng(6), X = lines(2, 16, 0.7, 1.13), Z = lines(6, 14, 0.7, 1.13), S = (x: number, z: number) => z - shoreR(x) + 1.6 * rag(x * 0.5, z * 0.5);
  g.add(skyDome(), put(toonSea(0), [0, 0, 0]), turf(sheet(X, Z, (x, z) => strand(x, z) - 0.6 * (1 - sm(10.5, 13, S(x, z)))), "lawn", [4, 16], 26), floor(sheet(X, Z, (x, z) => strand(x, z) - 0.6 * sm(11, 13.6, S(x, z))), CORAL));
  g.add(put(model("police_post", M), [POST[0], POST[1] - 0.02, POST[2]], PI), contact(POST[0], POST[2], 5.4, POST[1] + 0.03, 0.34, 4.6), put(flagpole("uk", 7.4, 1.8), [-0.6, 0.86, 13.2]));
  const sign = mesh(new THREE.PlaneGeometry(2.5, 0.5), toon({ map: signTex("POLICE", { w: 1000, h: 200, back: "#f7f0dc", ink: "#26407f", face: "roman", border: "#26407f" } as never).map })); g.add(put(sign, [POST[0], POST[1] + 2.78, POST[2] - 3.56], PI)); inkAll(sign, { px: 2, edges: false });
  const boat = ship("sloop"); boat.position.set(-6.4, 0.36, 5.4); boat.rotation.set(0.02, 2.5, 0.1); g.add(boat, contact(-6.4, 5.4, 1.5, strand(-6.4, 5.4) + 0.04, 0.34, 1.7));
  // coral stones, driftwood, palms that lean to the sea, hills behind
  g.add(...spots(16, 5, (q) => at([-26 + 54 * q(), 0, 1 + 7 * q()])).map((m, i) => { const p = new THREE.Vector3().setFromMatrixPosition(m), k = 0.16 + 0.34 * r(); return Math.abs(p.x + 6.4) < 2.4 || (Math.abs(p.x) < 3 && i % 3) ? new THREE.Group() : rock([p.x, strand(p.x, p.z) + k * 0.1, p.z], [k * 1.4, k * 0.8, k], 30 + i, { color: "#d8cbb8" }); }), rock([-13, -0.1, -3.4], [1.7, 1.1, 1.3], 61, { color: "#a99c90" }), rock([-15.2, -0.1, -2.2], [1.0, 0.8, 1.1], 62, { color: "#a99c90" }), rock([19, 0, -1.6], [1.5, 0.9, 1.2], 63, { color: "#a99c90" }));
  const P: [number, number, number, number][] = [[-9.6, 11.4, 7.4, 0.2], [-12.6, 13.2, 8.6, 0.12], [-3.6, 16.2, 8.2, -0.06], [13.8, 10.8, 7.8, -0.18], [16.8, 13.4, 8.8, -0.1], [-18, 11, 7.6, 0.16], [24, 14, 8, -0.1], [12.4, 21, 9.4, 0.05], [-1, 22, 9, 0.04]]; g.add(plants(["palm"], P.length, 6, (i) => ({ p: [P[i][0], strand(P[i][0], P[i][1]) - 0.05, P[i][1]], h: P[i][2], k: 0.55, lean: P[i][3] })), plants(["fern", "monstera"], 14, 3, (i, q) => { const x = i % 2 ? POST[0] + (q() < 0.5 ? -5.2 : 5.2) + q() : -14 + 10 * q(), z = 13.5 + 5 * q(); return { p: [x, strand(x, z), z], h: 0.7 + 0.5 * q(), k: 0.4 }; }));
  for (const [x, z] of P) g.add(contact(x, z, 0.7, strand(x, z) + 0.04));
  g.add(woods(["palm_far", "fig_far", "mango_far"], 200, 9, [-170, 170, 22, 190], strand, 9, (x, z) => { const d = z - shoreR(x); return d > 15 && !(Math.abs(x - POST[0]) < 7.5 && z < 24) && !(Math.abs(x) < 9 && z < 21); }), leaves(560, 8, (i, q) => { const x = (q() - 0.5) * 720, z = shoreR(x) + 34 + 260 * q() ** 1.4; return { p: [x, strand(x, z), z], s: 4 + 7 * Math.min(1, (z - shoreR(x)) / 120) + 3 * q(), k: 0.2 + 0.5 * q() }; }), meadow({ preset: "lawn", at: [4, 14], r: 22, h: 0.2, height: strand, bare: (x, z) => S(x, z) < 12.6 || (Math.abs(x - POST[0]) < 4.4 && Math.abs(z - POST[2]) < 5) }), blooms({ at: [2, 18], r: 16, height: strand, bare: (x, z) => S(x, z) < 13.4 || (Math.abs(x - POST[0]) < 5 && Math.abs(z - POST[2]) < 6) }));
  // the reef: a white line far out
  for (let i = 0; i < 26; i++) { const x = -260 + 20 * i + 8 * r(); g.add(mist([x, 0.5, -118 - 10 * Math.sin(i * 0.9)], 24, 2.6, "#ffffff", 0.75)); }
  clouds(g, [[-190, 56, -430, 180, 2], [40, 84, -520, 220, 1], [250, 58, -420, 190, 4], [430, 70, -120, 200, 5], [-440, 70, -90, 210, 3], [-280, 130, 360, 230, 1], [220, 140, 400, 230, 2]]);
  g.userData.at = () => undefined; return g;
};

// ---------- 4 · Krakatau ----------
/** the crater of Perboewatan: its middle and the radius of its rim; the guests stand on the rim at the origin side, y = RIM */
export const CRATER: V3 = [0, 17, -30], CR = 25, RIM = 26;
/** the coast of Java: its shore line; the island that grows in the hole today */
export const COAST = 430, ANAK: V3 = [-4, 0, -150], ANAK_H = 44;
const bump = (x: number, z: number, cx: number, cz: number, r: number, p: number) => Math.exp(-((Math.hypot(x - cx, z - cz) / r) ** p));
const perb = (x: number, z: number) => { const r = Math.hypot(x - CRATER[0], z - CRATER[2]), n = 1.6 * gully(x * 2.2, z * 2.2) * sm(4, 14, Math.abs(r - CR)); return r < CR ? RIM - (RIM - CRATER[1]) * sm(CR, 13, r) + n * 0.6 : RIM * Math.max(0, 1 - (r - CR) / 70) ** 1.35 + n; };
const rakata = (x: number, z: number) => 168 * bump(x, z, 26, -345, 88, 1.25) + 9 * gully(x, z) * sm(0.05, 0.5, bump(x, z, 26, -345, 120, 1.3)), danan = (x: number, z: number) => 74 * bump(x, z, -38, -185, 52, 1.5) + 5 * gully(x + 90, z) * bump(x, z, -38, -185, 60, 2), low = (x: number, z: number) => 17 * Math.exp(-((((x - 4) / 112) ** 2 + ((z + 185) / 235) ** 2) ** 2));
const neighbours = (x: number, z: number) => 34 * bump(x, z, -285, -200, 74, 2.2) + 26 * bump(x, z, -262, -300, 60, 2) + 30 * bump(x, z, 290, -260, 66, 2.2), rest = (x: number, z: number) => { const e = Math.hypot(x, z + 170), a = Math.atan2(z + 170, x); return -16 + (120 * (0.45 + 0.7 * ridge(x, z)) + 20) * sm(860, 1250, e) * sm(0.05, 0.4, Math.abs(Math.sin(a * 1.5 + 0.5))); };
/** the island before the 27th of August 1883 (m over the sea) */
export const before: Hgt = (x, z) => { const h = Math.max(perb(x, z), rakata(x, z), danan(x, z), low(x, z)); return (h > 2.6 ? h - 2.6 : -14 * (1 - h / 2.6)) + 0.09 * rag(x, z); };
/** what is left of it: half of Rakata, cut down like a loaf, and the hole full of sea */
export const cliffZ = (x: number) => -338 + 9 * gully(x * 1.4, 7) - 0.0011 * (x - 26) ** 2;
export const after: Hgt = (x, z) => { const k = 1 - sm(cliffZ(x) - 17, cliffZ(x) - 9, z), h = rakata(x, z); return (h > 2.6 ? h - 2.6 : -14 * (1 - h / 2.6)) * k - 22 * (1 - k); };
const young: Hgt = (x, z) => { const r = Math.hypot(x - ANAK[0], z - ANAK[2]), n = 1.5 * gully(x * 2, z * 2); return r < 9 ? ANAK_H - 6 * sm(9, 2, r) : (ANAK_H + 4) * Math.exp(-(((r - 9) / 44) ** 1.15)) - 4 + n * sm(9, 20, r); };
export const java = (x: number, z: number) => { const d = z - (COAST + 8 * shoreN(x, 12) + 0.0022 * x * x * (Math.abs(x) < 200 ? 1 : 0) + (Math.abs(x) >= 200 ? 88 + 0.5 * (Math.abs(x) - 200) : 0)); return d < 0 ? -6 * sm(0, 60, -d) - 0.04 * Math.min(1, -d) : 3.2 * sm(0, 34, d) + 0.05 * rag(x, z) * sm(1, 6, d) + (70 * (0.5 + 0.6 * ridge(x, z)) + 6) * sm(90, 420, d); };
const GREEN = [tint("#6f9a52"), tint("#8fb463")], ASHC = [tint("#cbbfb4"), tint("#a99d98")], RED = tint("#b5694a"), PALE = tint("#e2b98c"), DARK = tint("#6a5a5e"), SUL = tint("#e6cf6a");
export const selat = () => {
  const g = new THREE.Group(), r = rng(2), c = new THREE.Color(), X = join(lines(0, 12, 0.6, 1.1), run(-150, 190, 7)), Z = join(lines(-2, 12, 0.6, 1.1).filter((z) => z < 380), run(-480, -96, 7), [-300, -310, -316, -322, -326, -330, -334, -338, -342, -346, -350, -356], [380]);
  const sky = skyDome(), sea = toonSea(0); g.add(sky, sea);
  // before: ash on the low end, green on the great cone
  const ashy = (x: number, z: number) => 1 - sm(110, 330, Math.hypot(x, z + 30) + 40 * patch(x * 0.2, z * 0.2)), old = new THREE.Group(), left = new THREE.Group(), now = new THREE.Group(), always = new THREE.Group(), coast = new THREE.Group(); g.add(old, left, now, always, coast);
  old.add(floor(sheet(X, Z, before, 11), (x, y, z, ny) => { const k = ashy(x, z), rr = Math.hypot(x - CRATER[0], z - CRATER[2]), s = 0.5 + 0.9 * patch(x * 0.6, z * 0.6); c.copy(GREEN[0]).lerp(GREEN[1], Math.min(1, Math.max(0, s))).lerp(DARK, 0.6 * (1 - sm(0.6, 0.8, ny))); c.lerp(new THREE.Color().copy(ASHC[1]).lerp(ASHC[0], sm(0.72, 0.95, ny)), k); if (rr < CR + 1) c.lerp(RED, 0.75 * sm(CR + 1, CR - 5, rr) * (1 - 0.6 * sm(12, 5, rr))).lerp(SUL, 0.55 * sm(0.15, 0.5, rag(x * 0.7, z * 0.7)) * sm(CR, CR - 6, rr)); return c; }, "earth", 0.6));
  const land = (x: number, z: number) => before(x, z);
  old.add(woods(["fig_far", "mango_far", "palm_far"], 420, 12, [-140, 170, -470, -120], land, 9, (x, z) => land(x, z) > 3 && ashy(x, z) < 0.35, 40), leaves(620, 13, (i, q) => { for (let k = 0; k < 30; k++) { const x = -130 + 300 * q(), z = -470 + 320 * q(); if (land(x, z) > 2 && ashy(x, z) < 0.4) return { p: [x, land(x, z), z], s: 5 + 5 * q(), k: 0.2 + 0.5 * q() }; } return { p: [26, 150, -345], s: 5 }; }));
  old.add(all("dead_tree", spots(46, 14, (q) => { const x = -80 + 160 * q(), z = -150 + 215 * q(), h = land(x, z), rr = Math.hypot(x - CRATER[0], z - CRATER[2]); return h > 2 && rr > CR + 5 && !(Math.abs(x) < 9 && z > -8 && z < 30) ? at([x, h, z], q() * 6, 0.8 + 0.7 * q(), 0.2 * (q() - 0.5), 0.2 * (q() - 0.5)) : null; }), 1.8), ...Array.from({ length: 26 }, (_, i) => { const a = r() * 2 * PI, d = i < 12 ? CR + 2 + 6 * r() : 4 + 30 * r(), x = i < 12 ? CRATER[0] + Math.cos(a) * d : (r() - 0.5) * 34, z = i < 12 ? CRATER[2] + Math.sin(a) * d : -1 + 26 * r(), k = 0.2 + 0.5 * r(); return Math.abs(x) < 4.4 && z > -6 && z < 8 ? new THREE.Group() : rock([x, land(x, z) + 0.1 * k, z], [k * 1.3, k * 0.9, k], 40 + i, { color: "#8d817f" }); }));
  // after: the back of the mountain, and its open face in layers
  left.add(floor(sheet(X, Z, after), (x, _y, z) => c.copy(GREEN[0]).lerp(GREEN[1], 0.5 + 0.5 * patch(x * 0.6, z * 0.6)), "earth", 0.9));
  const FX = run(-150, 200, 3.5), FR = 44, fp: number[] = [], fu: number[] = [], fi: number[] = []; FX.forEach((x, i) => { const top = Math.max(-3, rakata(x, cliffZ(x) - 17) - 2.6); for (let j = 0; j <= FR; j++) { const y = -4 + (top + 4) * Math.min(1, j / (FR - 1)), w = 2.4 * gully(x * 2.1, y * 2.4) + 0.9 * rag(x * 0.7, y * 0.7); fp.push(x, j === FR ? top + 0.3 : y, cliffZ(x) + (j === FR ? -19 : 2 - 0.07 * y + w * sm(-4, 6, y))); fu.push(x / 9, y / 9); if (i && j) { const a = (i - 1) * (FR + 1) + j - 1, b = a + FR + 1; fi.push(a, b, a + 1, a + 1, b, b + 1); } } });
  const face = new THREE.BufferGeometry(); face.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3)); face.setAttribute("uv", new THREE.Float32BufferAttribute(fu, 2)); face.setIndex(fi); face.computeVertexNormals();
  left.add(floor(face, (x, y) => { const v = y + 0.09 * x + 5 * gully(x * 0.7, y * 0.5), b = Math.sin(v * 0.5) + 0.5 * Math.sin(v * 1.27 + 1); return c.copy(RED).lerp(PALE, sm(-0.2, 0.7, b)).lerp(DARK, 0.75 * sm(0.5, 1.1, -b)); }, "stone", 0.8));
  const wood2 = new THREE.Group().add(leaves(520, 15, (i, q) => { for (let k = 0; k < 40; k++) { const x = -130 + 310 * q(), z = -470 + 140 * q(); if (after(x, z) > 3 && z < cliffZ(x) - 19) return { p: [x, after(x, z), z], s: 5 + 5 * q(), k: 0.25 + 0.5 * q() }; } return { p: [26, 60, -420], s: 5 }; }), woods(["fig_far", "mango_far"], 220, 16, [-130, 180, -470, -335], after, 9, (x, z) => after(x, z) > 3 && z < cliffZ(x) - 19, 40)); left.add(wood2);
  // today: the child of Krakatau
  now.add(floor(sheet(lines(ANAK[0], 60, 2.2, 1.6).filter((v) => Math.abs(v - ANAK[0]) < 130), lines(ANAK[2], 60, 2.2, 1.6).filter((v) => Math.abs(v - ANAK[2]) < 130), young), (x, y, z) => c.copy(DARK).lerp(tint("#4a4048"), 0.5 + 0.6 * patch(x, z)).lerp(RED, 0.6 * sm(ANAK_H - 9, ANAK_H, y)).lerp(GREEN[0], 0.75 * sm(8, 3, y) * sm(-0.2, 0.3, patch(x * 0.5, z * 0.5) + (z > ANAK[2] ? 0.1 : -0.2))), "earth", 1.1), leaves(150, 17, (i, q) => { const a = 0.3 + 2.3 * q(), d = 74 + 16 * q(), x = ANAK[0] + Math.cos(a) * d, z = ANAK[2] + Math.sin(a) * d; return { p: [x, Math.max(0.2, young(x, z)), z], s: 1.6 + 2.6 * q() * (young(x, z) > 0.2 ? 1 : 0.01), k: 0.3 + 0.5 * q() }; }));
  // the islands on both sides and the far mountains: always there
  const all1: Hgt = (x, z) => neighbours(x, z) - 5 + 3 * gully(x, z) * sm(2, 12, neighbours(x, z)); const N = (x0: number, x1: number, z0: number, z1: number) => floor(sheet(run(x0, x1, 9), run(z0, z1, 9), all1), (x, y) => c.copy(GREEN[0]).lerp(GREEN[1], 0.5 + 0.6 * patch(x * 0.4, y)).lerp(PALE, sm(3, 0.4, y)));
  always.add(N(-430, -160, -420, -80), N(180, 400, -400, -130), floor(sheet(lines(0, 100, 60, 1.05), lines(-170, 100, 60, 1.05).filter((z) => z < 380), rest), (x, y) => c.copy(tint("#7f9fae")).lerp(tint("#8fb0a4"), sm(0, 90, y))), leaves(520, 18, (i, q) => { for (let k = 0; k < 40; k++) { const s = q() < 0.6, x = s ? -400 + 220 * q() : 210 + 170 * q(), z = -390 + 290 * q(); if (all1(x, z) > 2) return { p: [x, all1(x, z), z], s: 6 + 6 * q(), k: 0.2 + 0.5 * q() }; } return { p: [-285, 20, -200], s: 6 }; }));
  // the coast: palms, bamboo houses, small boats, and nobody
  const CX = lines(0, 40, 2.4, 1.13), CZ = lines(COAST + 14, 34, 2.2, 1.13).filter((z) => z > 384), Sd = (x: number, z: number) => java(x, z) + 0.5 * rag(x * 0.4, z * 0.4);
  coast.add(turf(sheet(CX, CZ, (x, z) => java(x, z) - 0.8 * (1 - sm(2.3, 3, Sd(x, z)))), "lawn", [0, COAST + 40], 40), floor(sheet(CX, CZ, (x, z) => java(x, z) - 0.8 * sm(2.5, 3.2, Sd(x, z))), SAND));
  const H: [number, number, number][] = [[-19, 47, 0.2], [-6, 55, -0.1], [13, 49, 0.1], [27, 56, -0.3], [-34, 54, 0.4]]; for (const [x, z, a] of H) coast.add(put(model("stilt_house", M), [x, java(x, COAST + z), COAST + z], PI + a), contact(x, COAST + z, 3, java(x, COAST + z) + 0.06));
  coast.add(plants(["palm"], 30, 21, (i, q) => { const x = i > 25 ? [-11.5, -7.2, 9.4, 12.8][i - 26] : -52 + 4.2 * i + 2 * q(), z = i > 25 ? COAST + [15, 19, 14, 20][i - 26] : COAST + 24 + 22 * q(); return { p: [x, java(x, z), z], h: 8 + 3.5 * q(), k: 0.5, lean: 0.16 * (q() - 0.4) }; }), woods(["palm_far", "fig_far", "mango_far"], 260, 22, [-260, 260, COAST + 58, COAST + 230], java, 11, (x, z) => java(x, z) > 3), leaves(420, 23, (i, q) => { const x = (q() - 0.5) * 900, z = COAST + 100 + 330 * q() + 0.2 * Math.abs(x); return { p: [x, java(x, z), z], s: 9 + 7 * q(), k: 0.2 + 0.5 * q() }; }));
  const beach = ([[-10, 9, 2.7, "sloop"], [6, 12, 3.6, "sloop"], [17, 7, 2.9, "perahu"]] as const).map(([x, z, a, n]) => { const b = ship(n); b.position.set(x, java(x, COAST + z) + (n === "perahu" ? 0.5 : 0.28), COAST + z); b.rotation.set(0, a, 0.08); return b; }); coast.add(...beach);
  // the ship of the guests, the forces
  const mail = ship("mail_ship"), funnel = ash(12, 6, { top: "#8c8792", low: "#4c4652" }), fume = ash(46, 7, { top: "#f4efec", low: "#b3a8b2", fogK: 0.05 }), plume = ash(200, 9, { top: "#c4a498", low: "#33293a", fogK: 0.03 }), skirt = ash(64, 10, { top: "#8f7276", low: "#30242e", fogK: 0.02 }), flame = ash(70, 13, { top: "#ffb23e", low: "#d8401a", fogK: 0 }), young1 = ash(34, 11, { top: "#f6f2f0", low: "#b8b0bc", fogK: 0.05 }), lumps = bombs(26, 118, 46), wave = tsunami(1500);
  fume.position.set(CRATER[0] - 4, CRATER[1], CRATER[2] - 2); plume.position.set(-6, 6, -110); skirt.position.set(-6, 0, -118); flame.position.set(-6, 12, -64); flame.traverse((q) => { if (q !== flame) q.renderOrder = 3; }); lumps.position.set(-6, 20, -110); young1.position.set(ANAK[0], ANAK_H - 6, ANAK[2]); g.add(mail, funnel, fume, plume, skirt, flame, young1, lumps, wave);
  const bolts = [bolt([-40, 300, -120], [-6, 120, -90], 1.0, 3), bolt([44, 330, -110], [24, 150, -80], 0.9, 5), bolt([-90, 380, -130], [-60, 230, -90], 0.9, 8)]; g.add(...bolts);
  // what the sea carried for months: pumice, planks, an empty boat
  const raft = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), toon({ color: "#d9d2ca", coat: "stone", coatK: 1.1 }), 900), rq = rng(33), RP = Array.from({ length: 900 }, (_, i) => { const a = rq() * 2 * PI, d = 2.5 + 95 * rq() ** 1.6, x = Math.cos(a) * d, z = 330 + Math.sin(a) * d; return { x, z, k: (0.1 + 0.26 * rq()) * (1 + d / 60), e: rq() * 6, i }; }).filter((p) => shoreN(p.x * 1.6 + 200, p.z * 1.6) > -0.12), drift = ship("sloop"); raft.count = RP.length; raft.frustumCulled = false; inkAll(raft, { px: 1.4, edges: false }); g.add(raft, drift);
  const planks = new THREE.Group(); for (let i = 0; i < 7; i++) { const b = mesh(new THREE.BoxGeometry(1.8 + 1.4 * rq(), 0.09, 0.26), toon({ color: "#a98a6a", coat: "wood" }), [(rq() - 0.5) * 26, 0.03, 330 + (rq() - 0.5) * 22]); b.rotation.y = rq() * 3; planks.add(b); } inkAll(planks, { px: 1.8 }); g.add(planks);
  clouds(g, [[-420, 130, -640, 240, 1], [-120, 190, -760, 280, 2], [260, 150, -700, 250, 3], [620, 140, -330, 260, 4], [-680, 150, -160, 270, 5], [560, 150, 260, 250, 1], [-560, 160, 330, 260, 2], [60, 210, 720, 280, 3]]); const sky2 = g.children.filter((o) => o.renderOrder === -5);
  /** when: "mei" (green, one crater smokes), "ledak" (the 27th of August), "abu" (the grey days after), "kini" (today). boom = s since the blast; wave = z of the great wave, H its height */
  g.userData.at = (t: number, o: { when?: "mei" | "ledak" | "abu" | "kini"; boom?: number; wave?: [number, number, number]; gone?: number; ship?: V3; flash?: number } = {}) => {
    const w = o.when ?? "mei", b = o.boom ?? 4, L = w === "ledak", sunk = w === "abu" || w === "kini" || (o.gone ?? 0) > 0.5; old.visible = !sunk; left.visible = sunk; now.visible = w === "kini"; coast.visible = true; wood2.visible = w === "kini"; sky2.forEach((s) => (s.visible = !L));
    const [sx, sz, sa] = o.ship ?? [34, 92, 1.9]; mail.visible = funnel.visible = w === "mei"; mail.sail(t, sx, sz, sa, 0); mail.updateMatrixWorld(); funnel.position.copy(new THREE.Vector3(0, 8.3, 0.6).applyMatrix4(mail.matrixWorld)); if (mail.visible) funnel.at(t, { H: 8, R: 0.5, wide: 1.6, a: 0.6, speed: 0.12, lean: [0.5, 0] });
    if (w === "mei") fume.at(t, { H: 88, R: 5.2, wide: 1.5, a: 0.95, speed: 0.035, lean: [0.35, -0.15] }); else fume.visible = false;
    const up = L ? 1 - Math.exp(-b * 1.1) : 0; if (L) { plume.at(t, { H: 380 * up, R: 12 + 11 * up, fire: 0.62 * (1 - 0.35 * sm(1, 6, b)), wide: 5.2 * sm(0.4, 3, b), speed: 0.045 }); skirt.at(t, { H: 26 * up, R: 14 + 30 * up, fire: 0.42, wide: 1.2, speed: 0.12 }); flame.at(t, { H: (92 + 70 * Math.exp(-b * 0.7)) * up, R: 10, fire: 1.2, wide: 1.3, speed: 0.34 }); } else plume.visible = skirt.visible = flame.visible = false;
    lumps.at(L ? b % 5 : -1); if (w === "kini") young1.at(t, { H: 46, R: 3.4, wide: 1.6, a: 0.95, speed: 0.05, lean: [0.4, -0.1] }); else young1.visible = false;
    const glow: Glow[] = L ? [{ pos: [-6, 60, -90], color: "#ff7a2a", strength: 0.4, reach: 200 }] : [];
    bolts.forEach((x, i) => (x.visible = L && b > 0.8 && (o.flash ?? (Math.sin(t * 3.1 + i * 2.1) > 0.82 ? 1 : 0)) > 0)); if (o.wave) wave.at(t, ...o.wave, 0); else wave.visible = false;
    raft.visible = drift.visible = planks.visible = w === "abu"; if (raft.visible) { RP.forEach((p, i) => raft.setMatrixAt(i, at([p.x, 0.02 + 0.03 * Math.sin(t * 0.8 + p.e), p.z], p.e, [p.k * 1.3, p.k * 0.5, p.k]))); raft.instanceMatrix.needsUpdate = true; drift.sail(t, -1.6, 332, 0.9, 0.02, 1.2); planks.position.y = 0.03 * Math.sin(t * 0.8); }
    return glow;
  };
  return g;
};

// ---------- 5 · the pond ----------
export const KOLAM = 3.1;
export const garden: Hgt = (x, z) => { const d = Math.hypot(x, z); return d < KOLAM - 0.1 ? -0.8 : -0.8 + 0.92 * sm(KOLAM - 0.1, KOLAM + 0.22, d) + 0.06 * swell(x * 3, z * 3) * sm(4, 8, d) + (20 * (0.6 + 0.6 * ridge(x, z)) + 3) * sm(40, 220, d); };
export const kolam = () => {
  const g = new THREE.Group(), r = rng(9), X = join(lines(0, 12, 0.5, 1.15), run(-3.6, 3.6, 0.16)); g.add(skyDome(), turf(sheet(X, X, garden), "lawn", [0, 0], 24));
  const w = pondRings(KOLAM + 0.12); w.position.y = -0.06; g.add(w); const n = 34; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + 0.04 * r(), k = 0.27 + 0.16 * r(); g.add(rock([Math.cos(a) * (KOLAM + 0.16 + 0.1 * r()), 0.03, Math.sin(a) * (KOLAM + 0.16 + 0.1 * r())], [k * 1.15, k * 0.66, k], 100 + i, { color: ["#b9aca2", "#a59a96", "#c9bba8"][i % 3] })); }
  // lotus: round leaves with a notch, a few flowers, all near the rim
  const pad = new THREE.CircleGeometry(1, 28, 0.25, 2 * PI - 0.5).rotateX(-PI / 2), pads = new THREE.Group(), leaf = toon({ color: "#5fae5a", side: THREE.DoubleSide }), pet = toon({ color: "#f59ac0", side: THREE.DoubleSide }); for (const [a, d, s] of [[2.5, 2.35, 0.36], [2.8, 2.6, 0.27], [2.2, 2.7, 0.3], [5.4, 2.55, 0.33], [5.7, 2.75, 0.24], [3.9, 2.72, 0.28], [0.6, 2.75, 0.26]] as const) { const p = mesh(pad, leaf, [Math.cos(a) * d, 0.02, Math.sin(a) * d]); p.scale.setScalar(s); p.rotation.y = a * 7; pads.add(p); } for (const [a, d] of [[2.62, 2.05], [5.25, 2.75]] as const) for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) { const f = mesh(new THREE.SphereGeometry(1, 10, 8), pet); f.scale.set(0.035, 0.11 - 0.02 * k, 0.012); const b = (i / 8 + k / 16) * 2 * PI, q = 0.07 - 0.035 * k; f.position.set(Math.cos(a) * d + Math.cos(b) * q, 0.12 + 0.02 * k, Math.sin(a) * d + Math.sin(b) * q); f.rotation.set(0, -b + PI / 2, 0); f.rotateX(0.75 - 0.4 * k); pads.add(f); } inkAll(pads, { px: 1.8, edges: false }); g.add(pads);
  g.add(put(model("stilt_house", M), [-6.4, 0.08, -9.4], 0.35), contact(-6.4, -9.4, 3, 0.14)); const free = (x: number, z: number) => Math.hypot(x, z) > 8.5 && Math.hypot(x + 6.4, z + 9.4) > 5.4;
  g.add(plants(["banana"], 7, 5, (i) => { const [x, z] = [[4.6, -6.2], [6.2, -5.0], [5.6, -7.6], [-9.4, -4.4], [-7.8, 6.8], [7.6, 6.4], [-10.6, -5.6]][i]; return { p: [x, garden(x, z), z], h: 3.4 + 0.8 * r(), k: 0.55 }; }), plants(["monstera", "fern"], 16, 6, (i, q) => { const a = q() * 2 * PI, d = 4.2 + 2.4 * q(), x = Math.cos(a) * d, z = Math.sin(a) * d; return { p: [x, garden(x, z), z > 2.6 && Math.abs(x) < 3 ? -z : z], h: 0.6 + 0.5 * q(), k: 0.45 }; }), woods(["palm_far", "mango_far", "banana_far", "fig_far"], 130, 7, [-48, 48, -48, 48], garden, 8, free, 20), woods(["fig_far", "mango_far", "palm_far"], 260, 8, [-210, 210, -210, 210], garden, 13, (x, z) => Math.hypot(x, z) > 44, 40), leaves(420, 9, (i, q) => { const a = q() * 2 * PI, d = 17 + 30 * q(), x = Math.cos(a) * d, z = Math.sin(a) * d; return { p: [x, garden(x, z), z], s: 1.8 + 2 * q(), k: 0.2 + 0.5 * q() }; }), leaves(360, 10, (i, q) => { const a = q() * 2 * PI, d = 90 + 260 * q(), x = Math.cos(a) * d, z = Math.sin(a) * d; return { p: [x, garden(x, z), z], s: 8 + 6 * q(), k: 0.2 + 0.4 * q() }; }), meadow({ preset: "lawn", at: [0, 0], r: 17, h: 0.16, height: garden, bare: (x, z) => Math.hypot(x, z) < KOLAM + 0.5 }), blooms({ at: [0, 0], r: 12, height: garden, bare: (x, z) => Math.hypot(x, z) < KOLAM + 0.6 }));
  clouds(g, [[-160, 80, -260, 150, 1], [90, 95, -300, 170, 2], [290, 90, 40, 160, 3], [-60, 100, 300, 170, 4], [-300, 90, 40, 160, 5]]);
  /** drop: [x, z, s since the stone went in, how hard] */
  g.userData.at = (t: number, drop?: [number, number, number, number]) => { w.at(t, drop); pads.position.y = 0.01 * Math.sin(t * 1.5) + (drop && drop[2] > 1 ? 0.02 * Math.sin(drop[2] * 6) * Math.exp(-0.5 * drop[2]) : 0); }; return g;
};

// ---------- 6 · the globe ----------
export const GLOBE = 10;
export const bumi = () => {
  const g = new THREE.Group(), r = rng(12), ball = earth(GLOBE), ring = airRing(GLOBE, PLACES.krakatau), dome = new THREE.Mesh(new THREE.SphereGeometry(850, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: `varying vec3 v; float h(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5); } float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(mix(h(i), h(i+vec3(1,0,0)), f.x), mix(h(i+vec3(0,1,0)), h(i+vec3(1,1,0)), f.x), f.y), mix(mix(h(i+vec3(0,0,1)), h(i+vec3(1,0,1)), f.x), mix(h(i+vec3(0,1,1)), h(i+vec3(1,1,1)), f.x), f.y), f.z); }
    void main(){ float n = 0.6 * vn(v * 3.0) + 0.4 * vn(v * 7.0); vec3 c = mix(vec3(0.075, 0.085, 0.24), vec3(0.2, 0.16, 0.42), smoothstep(0.35, 0.75, n)); c = mix(c, vec3(0.1, 0.27, 0.46), 0.6 * smoothstep(0.5, 0.8, vn(v * 2.3 + 5.0))); gl_FragColor = vec4(c, 1.0); }` }));
  dome.userData.noInk = dome.userData.noAO = true; dome.renderOrder = -10; dome.frustumCulled = false; const P: number[] = [], S = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: "#fff4d8" }), 620); for (let i = 0; i < S.count; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(700); P.push(v.x); S.setMatrixAt(i, at([v.x, v.y, v.z], r() * 3, 0.9 + 2.6 * r() ** 4)); } S.frustumCulled = false; S.userData.noInk = S.userData.noAO = true; S.renderOrder = -9;
  // low clouds that lie on the globe
  const puffs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), toon({ color: "#ffffff", shade: "#b9c3e4" }), 190), o = new THREE.Object3D(); let k = 0; while (k < puffs.count) { const u = new THREE.Vector3(r() - 0.5, (r() - 0.5) * 0.9, r() - 0.5).normalize(); if ([PLACES.krakatau, PLACES.rodrigues, PLACES.paris].some((q) => u.angleTo(q) < 0.24)) continue; const e = new THREE.Vector3(0, 1, 0).cross(u).normalize(), m = 5 + Math.floor(4 * r()); for (let i = 0; i < m && k < puffs.count; i++, k++) { const v = i / (m - 1) - 0.5, s = (0.3 + 0.16 * r()) * (1 - 1.1 * Math.abs(v)); o.position.copy(u).multiplyScalar(GLOBE * 1.045).addScaledVector(e, 1.15 * v + 0.1 * (r() - 0.5)).addScaledVector(new THREE.Vector3(0, 1, 0), 0.3 * (r() - 0.35) * (1 - Math.abs(v))); o.scale.set(s * 1.15, s * 0.85, s); o.updateMatrix(); puffs.setMatrixAt(k, o.matrix); } } puffs.frustumCulled = false; puffs.castShadow = false; inkAll(puffs, { px: 1.2, edges: false });
  // the volcano on the globe, its smoke pointing away from the middle of the earth
  const V = new THREE.Group(), cone = mesh(new THREE.LatheGeometry([[0.62, -0.06], [0.42, 0.1], [0.25, 0.32], [0.17, 0.5], [0.12, 0.5], [0.06, 0.42], [0, 0.42]].map(([x, y]) => new THREE.Vector2(x, y)), 26), toon({ color: "#8a5a4a", side: THREE.DoubleSide })), smokeK = ash(26, 4, { top: "#c9b4ae", low: "#6a5058", fogK: 0 }); smokeK.position.y = 0.46; V.add(cone, smokeK); inkAll(cone, { px: 2, edges: false }); V.position.copy(PLACES.krakatau).multiplyScalar(GLOBE); V.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), PLACES.krakatau); g.add(dome, S, ball, puffs, V, ring);
  /** way = how far the push of air has come (1 = the far side of the earth); fire 0..1 */
  g.userData.at = (t: number, o2: { way?: number; k?: number; fire?: number } = {}) => { ring.at(o2.way ?? -1, o2.k ?? 1); smokeK.at(t, { H: 1.9, R: 0.17, fire: 0.45 * (o2.fire ?? 1), wide: 2.2, speed: 0.12 }); }; return g;
};

// ---------- 7 · Batavia ----------
/** the front of the shop stands at z = 0, its show window in the middle at x = SHOW; the canal runs along X from z = CANAL[0] to CANAL[1] */
export const SHOW: V3 = [-1.2, 1.75, 0], CANAL: [number, number] = [8.4, 17.6];
const TINT = ["#fbeed6", "#f7d596", "#b8dccd", "#f3b9a0", "#efe6d2", "#cdbbe0"], BRICK = ["#db6b54", "#f0b65c", "#7fb4ba", "#eedcb4"];
/** the same model in other wall colours */
const coatOf = new Map<string, THREE.Material>(), painted = (name: string, wall: string) => { if (!coatOf.has(wall)) coatOf.set(wall, toon({ color: wall, coat: "wall" })); return model(name, { ...M, px: 1.9, mats: { white_wall: coatOf.get(wall)! } }); };
export const batavia = () => {
  const g = new THREE.Group(), r = rng(15), flatY: Hgt = (x, z) => (z > CANAL[0] && z < CANAL[1] && Math.abs(x) < 96 ? -3 : -0.02) + (18 * (0.6 + 0.6 * ridge(x, z)) + 3) * sm(120, 420, Math.hypot(x, z - 13)); const X = join(lines(0, 100, 5, 1.2), [-96.1, -95.9, 95.9, 96.1]), Z = join(lines(13, 40, 4, 1.2), [CANAL[0], CANAL[0] + 0.05, CANAL[1] - 0.05, CANAL[1]]);
  g.add(skyDome(), turf(sheet(X, Z, flatY), "lawn", [0, 60], 30));
  // streets on both banks, a stone kerb and a wall down to the water
  const way = (z0: number, z1: number) => floor(sheet(run(-96, 96, 1.5), run(z0, z1, 1), (x, z) => 0.01 + 0.012 * rag(x, z)), "#e2bb8c", "earth", 0.9), st = toon({ color: "#d2bfa4", coat: "stone", coatK: 1.6 }); g.add(way(-0.2, CANAL[0] - 0.5), way(CANAL[1] + 0.5, 26.4), floor(sheet(run(-96, 96, 1.5), run(0, 1.7, 0.6), () => 0.06), "#d9c8ae", "stone", 1.2), mesh(new THREE.BoxGeometry(192, 0.14, 0.2), st, [0, 0.05, 1.78]));
  for (const z of CANAL) g.add(mesh(new THREE.BoxGeometry(192, 3.2, 0.6), st, [0, -1.45, z + (z === CANAL[0] ? -0.2 : 0.2)])); const water = toonSea(-1.05); g.add(water); // the sea plane is hidden by the ground outside the canal
  for (const s of [-1, 1]) g.add(mesh(new THREE.BoxGeometry(0.6, 3.2, CANAL[1] - CANAL[0]), st, [s * 96, -1.45, (CANAL[0] + CANAL[1]) / 2]));
  // houses shoulder to shoulder: our side looks at +Z, the other bank at −Z, and rows close both ends
  const shop = put(model("toko", M), [0, 0, -3]), glass = shop.getObjectByName("glass"); if (glass) { glass.traverse((q) => { if ((q as THREE.Mesh).isMesh) { (q as THREE.Mesh).material = toon({ color: "#d9f2f4", opacity: 0.24 }); q.castShadow = false; q.renderOrder = 2; } }); for (const [x, w] of [[-2.1, 0.34], [-1.62, 0.12], [-0.2, 0.22]]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), toon({ color: "#ffffff", opacity: 0.32, side: THREE.DoubleSide })), q = b.geometry.attributes.position; for (let i = 0; i < 4; i++) q.setXYZ(i, x + w * q.getX(i) + 0.42 * q.getY(i), 1.75 + 1.9 * q.getY(i), 3.03); b.geometry.computeVertexNormals(); b.userData.noInk = true; b.renderOrder = 3; glass.add(b); } } g.add(shop); let k = 1; for (const s of [-1, 1]) { let x = s * 3.5; while (Math.abs(x) < 90) { const n = k % 4 === 2 ? "toko" : "canal_house", w = n === "toko" ? 7.02 : 6.02, h = painted(n, n === "canal_house" ? BRICK[k % 4] : TINT[k % 6]); h.position.set(x + (s * w) / 2, 0, n === "toko" ? -3 : -3.5); g.add(h); x += s * w; k++; } }
  for (let x = -90; x < 92; x += 6.6, k++) { const n = k % 3 === 1 ? "toko" : "canal_house", h = painted(n, n === "canal_house" ? BRICK[k % 4] : TINT[k % 6]); h.position.set(x, 0, 26.4 + 3.4); h.rotation.y = PI; g.add(h); } for (const s of [-1, 1]) for (let z = -8; z < 34; z += 6.4, k++) { const h = painted("canal_house", BRICK[k % 4]); h.position.set(s * 101, 0, z); h.rotation.y = -s * (PI / 2); g.add(h); }
  // a white bridge, trees on the banks, small boats
  const wood = toon({ color: "#f4eee0", coat: "wood" }), br = new THREE.Group(); for (let i = 0; i < 17; i++) { const u = i / 16, y = 0.75 * Math.sin(PI * u) + 0.02; br.add(mesh(new THREE.BoxGeometry(3.2, 0.14, 0.64), toon({ color: "#c99a68", coat: "wood" }), [0, y, CANAL[0] - 0.2 + (CANAL[1] - CANAL[0] + 0.4) * u])); for (const s of [-1, 1]) { if (i % 2 === 0) br.add(mesh(new THREE.BoxGeometry(0.12, 1.0, 0.12), wood, [s * 1.55, y + 0.5, CANAL[0] - 0.2 + (CANAL[1] - CANAL[0] + 0.4) * u])); br.add(mesh(new THREE.BoxGeometry(0.1, 0.1, 0.66), wood, [s * 1.55, y + 0.98, CANAL[0] - 0.2 + (CANAL[1] - CANAL[0] + 0.4) * u])); } } br.position.x = 21; inkAll(br, { px: 1.8 }); g.add(br);
  const T: V3[] = []; for (let x = -84; x <= 84; x += 21) { if (Math.abs(x) > 6) T.push([x + 2 * r(), 0, CANAL[0] - 1.1]); T.push([x + 10 + 2 * r(), 0, CANAL[1] + 1.5]); } g.add(plants(["mango_far", "fig_far"], T.length, 6, (i, q) => ({ p: T[i], h: 4.6 + 1.1 * q(), k: 0.35 + 0.3 * q() }), { cell: 22 }), ...T.map(([x, , z]) => contact(x, z, 0.8, 0.05))); g.add(woods(["palm_far", "mango_far", "fig_far"], 240, 7, [-240, 240, -170, 200], () => 0, 13, (x, z) => (z < -12 || z > 40 || Math.abs(x) > 112) && Math.hypot(x, z) < 240, 40), leaves(420, 8, (i, q) => { const a = q() * 2 * PI, d = 200 + 260 * q(), x = Math.cos(a) * d, z = 13 + Math.sin(a) * d; return { p: [x, flatY(x, z), z], s: 10 + 7 * q(), k: 0.2 + 0.4 * q() }; }));
  const boats = ([[-9, 13.8, 1.45], [13.5, 11.6, 1.7], [-34, 12.4, 1.5], [44, 13.2, -1.6]] as const).map(([x, z, a]) => { const b = ship("sloop"); b.userData.at0 = [x, z, a]; g.add(b); return b; });
  // in the show window: what a shop of 1883 sells; over it the board
  const sign = mesh(new THREE.PlaneGeometry(5.6, 0.52), toon({ map: signTex("TOKO  JAM  &  LAMPU", { w: 1500, h: 140, back: "#2c6a5c", ink: "#f7e6b4", face: "roman" } as never).map })); g.add(put(sign, [0, 3.17, 0.21])); const goods: [string, V3, number, number][] = [["oil_lantern", [-2.45, 1.28, 0.62 - 1.2], 0.2, 1.0], ["ship_clock", [-1.75, 1.13, -0.55], 0, 1.25], ["hourglass", [-1.15, 0.8, -0.4], 0.3, 1.2], ["oil_lantern", [-0.6, 1.28, -0.55], -0.3, 1.0], ["pressure_gauge", [0.05, 0.8, -0.5], -0.1, 0.9], ["ship_clock", [-2.2, 2.2, -1.05], 0, 1.1], ["goblet", [-1.4, 1.78, -0.95], 0, 0.8], ["hourglass", [-0.85, 1.78, -0.95], 0, 0.9], ["goblet", [-0.3, 1.78, -0.95], 0, 0.8], ["mug", [0.1, 1.78, -0.95], 0.4, 2.2]]; for (const [n, p, a, s] of goods) { const o = put(model(n, M), p, a); o.scale.setScalar(s); if (n === "goblet") for (const c of [...o.children]) if (c.name === "stump") c.visible = false; g.add(o); }
  g.add(...[-14, 9, 27].map((x) => { const l = put(model("oil_lantern", M), [x, 3.2, 1.6]); l.scale.setScalar(1.6); return new THREE.Group().add(l, mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.3, 12), toon({ color: "#39404e" }), [x + 0.5, 1.65, 1.6]), mesh(new THREE.BoxGeometry(0.62, 0.07, 0.07), toon({ color: "#39404e" }), [x + 0.22, 3.25, 1.6])); }));
  clouds(g, [[-200, 90, -280, 170, 1], [60, 110, -340, 190, 2], [320, 95, -60, 180, 3], [170, 110, 330, 190, 4], [-160, 100, 340, 180, 5], [-350, 95, 60, 180, 2]]);
  Object.assign(g.userData, { glass, at: (t: number, o: { broken?: boolean } = {}) => { if (glass) glass.visible = !o.broken; boats.forEach((b) => { const [x, z, a] = b.userData.at0 as V3; b.sail(t, x, z, a, -1.02, 0.6); }); } }); return g;
};

// ---------- 8 · Paris ----------
/** the instrument stands here; its paper and its needle are painted and moved by the set */
export const BARO: V3 = [0.1, 0.73, 0.1], BK = 1.25;
export const paris = () => {
  const g = new THREE.Group(), r = rng(18), W = 3.6, D0 = -3.2, D1 = 4.6, H = 3.9, cream = toon({ color: "#efe6cf" }), blue = toon({ color: "#8fb0b8" }), white = toon({ color: "#fbf6e8" }), box = (w: number, h: number, d: number, m: THREE.Material, p: V3) => mesh(new THREE.BoxGeometry(w, h, d), m, p); g.add(skyDome());
  // the shell: panelled walls, a floor of boards, a ceiling; three tall windows to −Z
  const shell = new THREE.Group(); shell.add(box(2 * W, 0.2, D1 - D0, toon({ color: "#c98f5c", coat: "wood", coatK: 1.6 }), [0, -0.1, (D0 + D1) / 2]), box(2 * W + 0.4, 0.2, D1 - D0 + 0.4, cream, [0, H + 0.1, (D0 + D1) / 2]), box(0.2, H, D1 - D0, blue, [-W - 0.1, H / 2, (D0 + D1) / 2]), box(0.2, H, D1 - D0, blue, [W + 0.1, H / 2, (D0 + D1) / 2]), box(2 * W, H, 0.2, blue, [0, H / 2, D1 + 0.1])); const wx = [-2.3, 0, 2.3], ww = 1.35, y0 = 0.62, y1 = 3.3; shell.add(box(2 * W, y0, 0.24, blue, [0, y0 / 2, D0 - 0.1]), box(2 * W, H - y1, 0.24, blue, [0, (H + y1) / 2, D0 - 0.1])); let e = -W; for (const x of [...wx, 99]) { const a = Math.min(W, x - ww / 2); shell.add(box(a - e, y1 - y0, 0.24, blue, [(a + e) / 2, (y0 + y1) / 2, D0 - 0.1])); e = x + ww / 2; if (x > 90) break; }
  for (const x of wx) { shell.add(box(ww + 0.3, 0.12, 0.46, white, [x, y0, D0 + 0.02]), box(ww + 0.24, 0.12, 0.3, white, [x, y1, D0 - 0.05])); for (const s of [-1, 0, 1]) shell.add(box(s ? 0.12 : 0.06, y1 - y0, s ? 0.3 : 0.1, white, [x + (s * ww) / 2, (y0 + y1) / 2, D0 - 0.05])); for (const y of [1.5, 2.4]) shell.add(box(ww, 0.05, 0.08, white, [x, y, D0 - 0.05])); } // skirting, dado, cornice
  for (const s of [-1, 1]) shell.add(box(0.06, 0.24, D1 - D0, white, [s * (W - 0.03), 0.12, (D0 + D1) / 2]), box(0.08, 0.08, D1 - D0, white, [s * (W - 0.04), 1.05, (D0 + D1) / 2]), box(0.16, 0.16, D1 - D0, white, [s * (W - 0.08), H - 0.08, (D0 + D1) / 2])); shell.add(box(2 * W, 0.24, 0.06, white, [0, 0.12, D1 - 0.03]), box(2 * W, 0.16, 0.16, white, [0, H - 0.08, D0 + 0.08]), box(2 * W, 0.16, 0.16, white, [0, H - 0.08, D1 - 0.08])); const door = toon({ color: "#e9dcc0" }), gold = toon({ color: "#d9a441", spec: 0.8 }); shell.add(box(1.3, 2.6, 0.1, white, [1.7, 1.3, D1 - 0.02]), box(1.1, 2.46, 0.12, door, [1.7, 1.23, D1 - 0.05])); for (const y of [0.62, 1.72]) for (const x of [1.44, 1.96]) shell.add(box(0.38, y < 1 ? 0.8 : 1.0, 0.04, white, [x, y, D1 - 0.12])); shell.add(mesh(new THREE.SphereGeometry(0.05, 14, 10), gold, [1.26, 1.12, D1 - 0.16])); for (const [x, y, w, h, a, b] of [[-0.6, 2.1, 1.5, 1.05, "#7fb4cc", "#4f8a5a"], [-2.4, 2.0, 0.8, 1.05, "#d8b98a", "#8a5a4a"]] as const) shell.add(box(w + 0.16, h + 0.16, 0.08, gold, [x, y, D1 - 0.04]), box(w, h, 0.05, toon({ color: a }), [x, y, D1 - 0.08]), box(w, h * 0.42, 0.04, toon({ color: b }), [x, y - h * 0.29, D1 - 0.1]));
  shell.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.userData.shell = true; }); inkAll(shell, { px: 1.8 }); g.add(shell);
  // a wall of books on both sides
  const shelf = toon({ color: "#8a5230", coat: "wood" }), books = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), toon({ color: "#ffffff" }), 420), hue = ["#b5453a", "#3f6f8a", "#d9a441", "#5a7f52", "#7a4a68", "#e8dcc0", "#40505e"], cs = new THREE.Group(); let n = 0; for (const s of [-1, 1]) { const zc = s < 0 ? 0.3 : -0.9; for (const z of [-1.1, 1.1]) cs.add(box(0.36, 3.0, 0.08, shelf, [s * (W - 0.2), 1.5, zc + z])); for (let y = 0; y < 6; y++) { cs.add(box(0.36, 0.06, 2.2, shelf, [s * (W - 0.2), 0.12 + 0.57 * y, zc])); if (y < 5) for (let z = zc - 1.02; z < zc + 0.98 && n < 420; ) { const w = 0.05 + 0.05 * r(), h = 0.3 + 0.16 * r(); if (r() > 0.06) { books.setMatrixAt(n, at([s * (W - 0.22 + 0.03 * r()), 0.15 + 0.57 * y + h / 2, z + w / 2], 0, [0.24, h, w * 0.94])); books.setColorAt(n, new THREE.Color(hue[Math.floor(r() * 7)])); n++; } z += w; } } } books.count = n; books.frustumCulled = false; inkAll(cs, { px: 1.8 }); inkAll(books, { px: 1.4 }); g.add(cs, books);
  // the table with the barograph, a clock, a telescope at the window, a rug
  const table = put(model("work_table", M), [0, 0, 0.1]); g.add(table, contact(0, 0.1, 1.3, 0.012)); const baro = put(model("barograph", { px: 2.2, line: 1, angle: 36 }), BARO); baro.scale.setScalar(BK); g.add(baro, contact(BARO[0], BARO[2], 0.62, BARO[1] + 0.006)); const c = document.createElement("canvas"); c.width = 1024; c.height = 360; const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.NoColorSpace; tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 8; const paper = mesh(new THREE.CylinderGeometry(0.1315, 0.1315, 0.262, 64, 1, true), toon({ map: tex }), [0.17, 0.27, 0]); paper.userData.noInk = true; baro.add(paper);
  const arm = baro.getObjectByName("arm"), pivot = new THREE.Group(); pivot.position.set(-0.26, 0.27, 0.15); if (arm) { baro.add(pivot); arm.position.set(0.26, -0.27, -0.15); pivot.add(arm); }
  g.add(put(model("ship_clock", M), [0, 0, 0])); const clock = g.children.at(-1)!; clock.position.set(-1.15, 2.5, D0 + 0.06); clock.scale.setScalar(1.25); const tele = put(model("tripod", M), [-2.1, 0, -1.7], PI - 0.25); tele.scale.setScalar(1.45); g.add(tele, contact(-2.1, -1.7, 0.7, 0.012)); const books2: [V3, number, string, V3][] = [[[-0.72, 0.76, 0.02], 0.2, "#b5453a", [0.34, 0.07, 0.26]], [[-0.7, 0.83, 0.03], -0.1, "#3f6f8a", [0.3, 0.06, 0.24]], [[0.86, 0.735, 0.24], 0.12, "#f6eed8", [0.3, 0.015, 0.22]], [[0.82, 0.75, 0.2], -0.2, "#fbf6e8", [0.3, 0.012, 0.22]]]; const tb = new THREE.Group(); for (const [p, a, h, s] of books2) tb.add(put(box(...s, toon({ color: h }), [0, 0, 0]), p, a)); inkAll(tb, { px: 1.8 }); g.add(tb); const lamp = put(model("oil_lantern", M), [2.2, H - 0.7, 1.4]); lamp.scale.setScalar(1.7); g.add(lamp, box(0.03, 0.7, 0.03, toon({ color: "#39404e" }), [2.2, H - 0.35, 1.4]));
  const rug = floor(sheet(run(-1.9, 1.9, 0.4), run(-0.9, 2.6, 0.4), () => 0.008), "#b5554a", "earth", 0); g.add(rug, floor(sheet(run(-1.7, 1.7, 0.4), run(-0.7, 2.4, 0.4), () => 0.012), "#e6c88a", "earth", 0), floor(sheet(run(-1.6, 1.6, 0.4), run(-0.6, 2.3, 0.4), () => 0.016), "#a8483f", "earth", 0));
  // the city outside, one floor under the window sill: roofs behind roofs, the great dome, trees
  const Y = -13, roofs: [string, THREE.Matrix4][] = []; for (let row = 0; row < 7; row++) for (let i = -9 - row; i <= 9 + row; i++) { const x = i * 5.5 + (row % 2) * 2.7, z = -26 - row * 14, up = row % 3 === 1 ? 2.75 : 0; if (row < 5 && Math.abs(x + 22) < 13 && row > 2) continue; const a = 0; for (let f = 0; f < 3; f++) roofs.push(["storey", at([x, Y + 2.75 * f + up, z], a, [1.1, 1, 1.1])]); roofs.push(["storey_roof", at([x, Y + 8.25 + up, z], a, 1.1)]); }
  for (const name of ["storey", "storey_roof"]) g.add(all(name, roofs.filter(([m]) => m === name).map(([, m]) => m), 1.3)); g.add(put(model("great_dome", FAR), [-20, Y + 1, -84])); g.add(floor(sheet(lines(0, 60, 12, 1.25), lines(-40, 60, 12, 1.25), (x, z) => Y - 0.05 + (26 * (0.7 + 0.5 * ridge(x, z)) + 4) * sm(190, 420, Math.hypot(x, z + 40))), "#c9c2b0", "stone", 0.7), woods(["maple_far", "oak_far"], 90, 5, [-90, 90, -21, -14], () => Y, 9, () => true, 40), leaves(260, 6, (i, q) => { const a = q() * 2 * PI, d = 230 + 200 * q(); return { p: [Math.cos(a) * d, Y + 8 + 14 * q(), Math.sin(a) * d - 40], s: 12 + 8 * q(), k: 0.3 }; }));
  clouds(g, [[-120, 46, -330, 130, 1], [40, 62, -380, 160, 2], [190, 44, -320, 130, 3], [-300, 60, -200, 150, 4], [320, 60, -160, 150, 5]]);
  /** what the pen has drawn: line(x) for x in 0..1 of the paper, u = where the pen is now */
  const x = c.getContext("2d")!; let last = ""; const draw = (line: (u: number) => number, now: number) => { const key = `${now.toFixed(4)}`; if (key === last) return; last = key; x.fillStyle = "#fbf3da"; x.fillRect(0, 0, 1024, 360); x.lineWidth = 2; for (let i = 0; i <= 12; i++) { x.strokeStyle = i % 4 ? "#e9c7a4" : "#d98f6a"; x.beginPath(); x.moveTo(0, 15 + i * 27.5); x.lineTo(1024, 15 + i * 27.5); x.stroke(); } for (let i = 0; i < 32; i++) { x.strokeStyle = i % 4 ? "#e9c7a4" : "#d98f6a"; x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 360); x.stroke(); } x.strokeStyle = "#3a3f8f"; x.lineWidth = 7; x.lineJoin = "round"; x.beginPath(); for (let i = 0; i <= 400; i++) { const u = now - 0.62 * (1 - i / 400); x.lineTo((((u % 1) + 1) % 1) * 1024, 180 - line(u) * 150); } x.stroke(); tex.needsUpdate = true; };
  /** kick = where the needle is (−1..1), turn = how far the drum has turned (0..1 of a round); line = the curve it drew */
  g.userData.at = (_t: number, o: { kick?: number; turn?: number; line?: (u: number) => number; min?: number } = {}) => { const u = o.turn ?? 0.5, l = o.line ?? ((v: number) => 0.03 * Math.sin(v * 60)); draw(l, u); pivot.rotation.z = 0.27 * (o.kick ?? l(u)); paper.rotation.y = -u * 2 * PI; const m = clock.getObjectByName("minute"), h = clock.getObjectByName("hour"), min = o.min ?? 10; if (m && h) { m.rotation.z = (-min / 60) * 2 * PI; h.rotation.z = -((2 + min / 60) / 12) * 2 * PI; } }; return g;
};
