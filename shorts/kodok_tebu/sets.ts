// Kodok tebu · THE PLACES. Metres, y up. The farm: a dirt lane along X (z −3.5 to 3.5), the cane to −Z of it, the yard with the house and the toad pen to +Z, more cane and wooded hills all round.
// Under the ground: a hollow in the red earth under the cane, everything in it 12 times as big as in life. The west: a red plain at sunset.
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { DAY, SUNSET, rgb, toon, type Look, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { contact, mesh } from "../../kit/toon/props";
import { blooms, meadow, turf } from "../../kit/toon/grass";
import { plants } from "../../kit/toon/plants";
import { mesa, rock } from "../../kit/toon/terrain";
import { put } from "../../kit/toon/player";
import { cloud, island, jungle, skyDome, toonSea } from "../../kit/toon/world";
import { shaft } from "../../kit/toon/fx";
import { inkAll } from "../../kit/toon/ink";
import { paint, rng, signTex } from "../../kit/toon/tex";
import { noise, roughen } from "../../kit/noise";

const PI = Math.PI, sm = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, tri = (v: V3) => new THREE.Vector3(...v);
/** a hot clear morning in the tropics */
export const MORNING: Look = { ...DAY, sun: [-0.46, 0.7, 0.55], fogD: [60, 620] };
/** under the ground: warm and dim, brown all round */
export const SOIL: Look = { ...DAY, sun: [0.12, 0.8, 0.58], lit: "#ffe0b4", shade: "#6d4436", cast: "#8a5a48", fog: "#3d2219", fogD: [9, 34], sky: DAY.sky.map(([h]) => [h, "#3d2219"]) as Look["sky"], character: { light: "#fff0dc", shade: "#d8b4a4", ink: "#22120e" } };
export const WEST: Look = { ...SUNSET, sun: [-0.5, 0.5, 0.7], fogD: [60, 700] };

// ---------- 1 · the farm ----------
const swell = noise({ seed: 21, freq: 0.02, octaves: 3 }), ridge = noise({ seed: 8, freq: 0.0075, octaves: 5 }), rag = noise({ seed: 4, freq: 0.45, octaves: 3 }), lump = noise({ seed: 17, freq: 0.42, octaves: 3 });
export const ground = (x: number, z: number) => { const d = Math.hypot(x, z - 8); return 0.5 * swell(x, z) * sm(34, 90, d) + (30 + 62 * (0.5 + 0.5 * ridge(x, z))) * sm(175, 520, d) + 40 * sm(480, 1100, d); };
/** the fields: x0, x1, z0, z1. The first one is the field of the story, with a path into it at x = PATH */
type Field = [number, number, number, number];
export const PATH = 0, FIELD: Field = [-44, 44, -70, -4.7], FAR: Field[] = [[50, 150, -70, -4.7], [-150, -50, -70, -4.7], [-150, 150, -168, -78], [40, 150, 6, 92], [-150, -42, 6, 92], [-150, 150, 66, 170]];
const line = (near: number, step: number, far: number[]) => { const a: number[] = []; for (let v = 0; v <= near + 1e-6; v += step) a.push(v); a.push(...far); return [...a.slice(1).map((v) => -v).reverse(), ...a]; };
/** a surface over a list of x and a list of z */
const sheet = (X: number[], Z: number[], y: (x: number, z: number) => number, tile = 5) => {
  const p: number[] = [], uv: number[] = [], ix: number[] = [], n = X.length;
  for (const z of Z) for (const x of X) { p.push(x, y(x, z), z); uv.push(x / tile, z / tile); }
  for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
const run = (a: number, b: number, d: number) => { const n = Math.max(1, Math.round((b - a) / d)); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
/** the tops of a field seen from far or from above: rows of green tufts, closed down to the ground at its edges */
const canopy = ([x0, x1, z0, z1]: Field, h = 2.35) => {
  const X = [x0, x0 + 0.02, ...run(x0 + 0.4, x1 - 0.4, 0.75), x1 - 0.02, x1], Z = [z0, z0 + 0.02, ...run(z0 + 0.4, z1 - 0.4, 0.95), z1 - 0.02, z1], edge = (x: number, z: number) => Math.min(x - x0, x1 - x, z - z0, z1 - z);
  const g = sheet(X, Z, (x, z) => (edge(x, z) < 0.01 ? -0.1 : (ground(x, z) + h * (edge(x, z) < 0.1 ? 0.86 : 1)) + 0.55 * lump(x * 1.7, z * 1.7) + 0.16 * Math.cos(x * (2 * PI) / 1.5))), P = g.attributes.position, C = new Float32Array(P.count * 3), dark = rgb("#4f8a34"), light = rgb("#b9d860"), low = rgb("#3c5f28");
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), c = dark.clone().lerp(light, Math.min(1, Math.max(0, 0.45 + 0.75 * lump(x * 1.7, z * 1.7) + 0.35 * swell(x * 2, z * 2)))); if (edge(x, z) < 0.3) c.lerp(low, y < 0.5 ? 1 : 0.3); c.toArray(C, 3 * i); }
  g.setAttribute("color", new THREE.BufferAttribute(C, 3)); const m = mesh(g, toon({ vertexColors: true, side: THREE.DoubleSide })); m.castShadow = false; m.userData.noInk = true; return m;
};
export const HOUSE: V3 = [-13, 0, 27], TANK: V3 = [-4.6, 0, 26], PEN: V3 = [8, 0, 13.5], PEN_W = 8, PEN_D = 6, POND: V3 = [8.6, 0.03, 14.3], POND_R = 1.75;
/** where the cane is dying: x, z, radius */
export const SICK: [number, number, number] = [-14, -7, 7];
/** a board with words on it */
export const sign = (text: string | string[], o: { ink?: string; scale?: number[] } = {}) => {
  const g = model("job_sign", { px: 2.4, line: 1.1, angle: 34 }), t = signTex(text, { w: 1.44, h: 0.54, back: "#fbeac0", ink: o.ink ?? "#8a2a1c", face: "roman", scale: o.scale }), m = mesh(new THREE.PlaneGeometry(1.44, 0.54), toon({ map: t.map }), [0, 1.25, 0.036]); m.userData.noInk = true; m.castShadow = false; g.add(m); return g;
};
/** wood shavings: n of them where `at` says */
export const shavings = (n: number, seed: number, at: (r: () => number) => V3, s = 1.35) => {
  let geo: THREE.BufferGeometry | undefined; model("wood_curl", { px: 1.4 }).traverse((m) => { if ((m as THREE.Mesh).isMesh && !m.userData.isInk && !geo) geo = (m as THREE.Mesh).geometry; });
  const r = rng(seed), im = new THREE.InstancedMesh(geo!, toon({ color: "#f6d392", side: THREE.DoubleSide }), n), q = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { q.position.set(...at(r)); q.rotation.set(6.28 * r(), 6.28 * r(), 6.28 * r()); q.scale.setScalar(s * (0.7 + 0.8 * r())); q.updateMatrix(); im.setMatrixAt(i, q.matrix); const k = 0.82 + 0.2 * r(); im.setColorAt(i, c.setRGB(k, k * 0.97, k * 0.92)); }
  im.castShadow = im.receiveShadow = true; im.frustumCulled = false; inkAll(im, { px: 1.4, edges: false }); return im;
};
/** a travelling crate full of wet shavings; open = how far its lid is up (rad) */
export const toadCrate = (open = 1.9, seed = 3) => {
  const M = { px: 2.4, line: 1.1, angle: 34 }, g = model("toad_crate", M), lid = model("toad_crate_lid", M); lid.position.set(0, 0.5, -0.38); lid.rotation.x = -open; g.add(lid, shavings(170, seed, (r) => [(r() - 0.5) * 0.98, 0.07 + 0.24 * r(), (r() - 0.5) * 0.64])); return Object.assign(g, { lid });
};
/** a disc of still water with a pale rim */
const water = (r: number) => { const g = new THREE.Group(), a = mesh(new THREE.CircleGeometry(r, 64).rotateX(-PI / 2), toon({ color: "#3f9fae", spec: 0.7 })), b = mesh(new THREE.RingGeometry(r * 0.93, r * 1.02, 64).rotateX(-PI / 2), toon({ color: "#c9f0ea" }), [0, 0.004, 0]); for (const m of [a, b]) { m.castShadow = false; m.userData.noInk = m.userData.noAO = true; g.add(m); } return g; };
export const kebun = () => {
  const g = new THREE.Group(), r = rng(5), M = { px: 2.2, line: 1.1, angle: 34 };
  // the ground: grass to the hills; red earth on the lane, under the cane and round the pen
  const land = turf(sheet(line(60, 4, [68, 80, 96, 118, 146, 178, 215, 260, 320, 400, 500, 640, 820, 1050, 1300]), line(60, 4, [68, 80, 96, 118, 146, 178, 215, 260, 320, 400, 500, 640, 820, 1050, 1300]).map((z) => z + 8), ground), "lawn", [0, 16], 26);
  const red = (X: number[], Z: number[], y: number, wob: (x: number, z: number) => [number, number]) => { const q = sheet(X, Z, () => 0), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const [a, b] = wob(P.getX(i), P.getZ(i)); P.setXYZ(i, a, ground(a, b) + y, b); } q.computeVertexNormals(); const m = mesh(q, toon({ color: "#b8683f", coat: "earth", coatK: 1.15 })); m.castShadow = false; m.userData.noInk = true; return m; };
  g.add(land, skyDome(),
    red([-1200, -600, -300, ...run(-150, 150, 0.9), 300, 600, 1200], [-6, -2.5, 0, 2, 3.5], 0.045, (x, z) => [x, z > 3 ? 3.4 + 0.7 * rag(x * 0.5, 3) : z]),
    red(run(-46, 46, 1.5), run(-72, -4.4, 1.7), 0.04, (x, z) => [x, z]));
  // the cane of the story: whole plants along the lane and the path, light ones behind them, then only the tops
  const inField = (x: number, z: number) => Math.abs(x - PATH - 0.5 * Math.sin(z * 0.12) * sm(-6, -20, z)) > 1.5, ill = (x: number, z: number) => Math.hypot(x - SICK[0], z - SICK[1]) < SICK[2] + 1.4 * rag(x * 0.3, z * 0.3);
  const near: V3[] = [], mid: V3[] = [], sick: V3[] = [];
  for (let i = 0; i < 59; i++) for (let k = 0; k < 24; k++) { const x = FIELD[0] + 0.6 + 1.5 * i + 0.25 * (r() - 0.5), z = FIELD[3] - 0.5 - 0.82 * k + 0.3 * (r() - 0.5); if (!inField(x, z)) continue; const p: V3 = [x, 0.03, z]; (ill(x, z) ? sick : (Math.abs(x) < 9 && k < 5) || (Math.abs(x - PATH) < 3.2 && k < 14) ? near : mid).push(p); }
  for (let z = -24.2; z > -43.6; z -= 0.85) for (const d of [-3.1, -4.3, 3.1, 4.3]) mid.push([PATH + d + 0.3 * (r() - 0.5), 0.03, z + 0.3 * r()]);
  for (let i = 0; i < 12; i++) mid.push([PATH - 3.3 + 0.6 * i, 0.03, -43.7 - 0.4 * r()]); // the end of the path is cane too
  const rows = (L: V3[], kind: "sugarcane" | "sugarcane_far", seed: number, c: { dark: string; light: string; cell?: number }, h = 2.75) => plants([kind], L.length, seed, (i, q) => ({ p: L[i], h: h * (0.9 + 0.22 * q()), k: 0.15 + 0.7 * q(), lean: 0.05 * (q() - 0.5) }), c), GREEN = { dark: "#4f8f36", light: "#c4e070" }, DRY = { dark: "#8f6a34", light: "#e0bf6c" };
  const cane = new THREE.Group().add(rows(near, "sugarcane", 3, { ...GREEN, cell: 3 }), rows(mid, "sugarcane_far", 4, GREEN), rows(sick, "sugarcane", 6, DRY, 2.35));
  g.add(cane, canopy([FIELD[0], PATH - 3, FIELD[2], -23.6]), canopy([PATH + 3, FIELD[1], FIELD[2], -23.6]), canopy([PATH - 3.2, PATH + 3.2, FIELD[2], -44]), ...FAR.map((f) => canopy(f)));
  const rim: V3[] = []; for (const [x0, x1, z0, z1] of FAR) { for (let x = x0; x < x1; x += 1.2) for (const z of [z0, z1]) if (Math.abs(x) < 110 && Math.abs(z) < 100) rim.push([x + 0.4 * r(), ground(x, z), z]); for (let z = z0; z < z1; z += 1.2) for (const x of [x0, x1]) if (Math.abs(x) < 110 && Math.abs(z) < 100) rim.push([x, ground(x, z), z + 0.4 * r()]); }
  g.add(rows(rim, "sugarcane_far", 8, GREEN));
  // the yard: house, tank, trees
  const house = put(model("queenslander", M), HOUSE, PI - 0.18), tank = put(model("iron_tank", M), TANK, PI + 0.3); g.add(house, tank);
  const yard = (x: number, z: number) => Math.hypot(x - HOUSE[0], z - HOUSE[2]) > 9 && Math.hypot(x - TANK[0], z - TANK[2]) > 2.4 && !(Math.abs(x - PEN[0]) < PEN_W / 2 + 0.3 && Math.abs(z - PEN[2]) < PEN_D / 2 + 0.3), TREES: [("mango" | "fig" | "palm" | "banana" | "gum"), number, number, number][] = [["mango", 20, 22, 8], ["fig", -29, 40, 13], ["palm", 3, 30, 8.5], ["palm", 6.5, 33, 7], ["banana", -2, 31, 3.6], ["banana", -0.2, 32.6, 4], ["mango", 27, 34, 9], ["gum", 14, 44, 12], ["gum", -34, 18, 12], ["mango", -24, 52, 9], ["gum", 33, 14, 11], ["banana", 1.4, 30.6, 3.2]];
  TREES.forEach(([k, x, z, h], i) => g.add(plants([k], 1, 40 + i, () => ({ p: [x, 0, z], h, k: 0.5 }), k === "gum" ? { dark: "#5f8a5a", light: "#b8cf8a" } : {})));
  // woods on the hills
  const wood = (n: number, a: number, b: number, h: number) => { const L: { p: V3; h: number; k: number }[] = []; while (L.length < n) { const q = r() * 2 * PI, d = a + (b - a) * r(), x = Math.cos(q) * d, z = 8 + Math.sin(q) * d; L.push({ p: [x, ground(x, z) - 0.3, z], h: h * (0.7 + 0.6 * r()), k: 0.1 + 0.6 * r() }); } return (i: number) => L[i]; };
  g.add(plants(["fig_far", "mango_far"], 420, 9, wood(420, 186, 420, 17), { dark: "#2c6a3e", light: "#86b85a" }));
  const bare = (x: number, z: number) => z < 4.4 + 0.7 * rag(x * 0.5, 3) || !yard(x, z), lawns = ([[8, 9, 13], [-10, 14, 12], [8, 13.5, 0]] as const).filter((l) => l[2]).map(([x, z, q], i) => ({ preset: "lawn" as const, at: [x, z] as [number, number], r: q, h: 0.2, seed: 7 + i, height: ground, bare }));
  g.add(...lawns.flatMap((l) => [meadow(l), blooms({ ...l, flowers: 0.5 })]));
  // the pen: boards and netting round a small pond, a few logs and ferns
  const pen = new THREE.Group(), side = (n: number, x: number, z: number, ry: number) => { for (let i = 0; i < n; i++) { const o = model("pen_panel", { px: 2, line: 0.9, angle: 40 }), a = 2 * (i - (n - 1) / 2); o.position.set(x + Math.cos(ry) * a, 0, z - Math.sin(ry) * a); o.rotation.y = ry; pen.add(o); } };
  side(4, PEN[0], PEN[2] - PEN_D / 2, PI); side(4, PEN[0], PEN[2] + PEN_D / 2, 0); side(3, PEN[0] - PEN_W / 2, PEN[2], -PI / 2); side(3, PEN[0] + PEN_W / 2, PEN[2], PI / 2);
  const mud = mesh(new THREE.CircleGeometry(1, 56).rotateX(-PI / 2), toon({ color: "#a86a44", coat: "earth", coatK: 1 }), [PEN[0], 0.02, PEN[2]]); mud.scale.set(PEN_W / 2 - 0.1, 1, PEN_D / 2 - 0.1); mud.castShadow = false; mud.userData.noInk = true;
  pen.add(mud, put(water(POND_R), POND)); for (let i = 0; i < 17; i++) { const a = (i / 17) * 2 * PI, h = 0.12 + 0.1 * r(); pen.add(rock([POND[0] + Math.cos(a) * (POND_R + 0.12), 0.03, POND[2] + Math.sin(a) * (POND_R + 0.12)], [h * 1.5, h, h * 1.2], 60 + i, { color: "#a89c90" })); }
  pen.add(plants(["fern"], 7, 12, (i) => ({ p: [[11.4, 15.9, 0.6], [11.3, 11.2, 0.5], [4.6, 16, 0.6], [4.7, 14.6, 0.5], [6.6, 16, 0.5], [10.3, 16.1, 0.6], [11.5, 13.6, 0.5]].map(([x, z]) => [x, 0, z] as V3)[i], h: 0.75, k: 0.6 })));
  g.add(pen, put(sign("KANDANG KODOK", { ink: "#1f5f3a" }), [PEN[0] - 2.35, 0.12, PEN[2] - PEN_D / 2 - 0.3], 0.06));
  for (const [x, y, z, w, n] of [[-150, 110, -330, 120, 11], [70, 140, -380, 150, 14], [260, 105, -200, 110, 3], [-300, 115, 60, 120, 4], [180, 120, 260, 130, 5], [-80, 135, 330, 140, 6]] as const) g.add(cloud([x, y, z], w, n));
  return Object.assign(g, { userData: { house, pen, cane } });
};
/** one long leaf of cane, bent over, with bites out of its edges: from its foot at the origin up and out along +X. bites: [share of the length, side, size (m)] */
export const leaf = (L: number, w: number, o: { rise?: number; fall?: number; /** its near edge dips (rad) */ twist?: number; bites?: [number, 1 | -1, number][]; color?: string } = {}) => {
  const n = 260, P: number[] = [], C: number[] = [], ix: number[] = [], base = rgb(o.color ?? "#6fae3c"), rib = rgb("#e3f0a4"), edge = rgb("#4c8a30"), chewed = rgb("#7a5a2a"), pts: THREE.Vector3[] = [], up0 = o.rise ?? 1.1, fall = o.fall ?? 2.0, tw = o.twist ?? 0;
  let x = 0, y = 0; for (let i = 0; i <= n; i++) { const s = i / n, a = up0 - fall * s * s; pts.push(new THREE.Vector3(x, y, 0)); x += (Math.cos(a) * L) / n; y += (Math.sin(a) * L) / n; }
  const half = (s: number, k: number) => { const full = (w / 2) * sm(-0.03, 0.1, s) * (1 - s ** 2.4) ** 0.9; let h = full; for (const [b, sd, q] of o.bites ?? []) { const d = (s - b) * L; if (sd === k && Math.abs(d) < q) h = Math.min(h, Math.max(0.15 * full, full - Math.sqrt(q * q - d * d) * 1.6)); } return Math.max(h, 0.0008); };
  for (let i = 0; i <= n; i++) { const s = i / n, t = pts[Math.min(n, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(), nor = new THREE.Vector3(-t.y, t.x, 0); for (const [k, q] of [[-1, 1], [-1, 0.55], [-1, 0.12], [1, 0], [1, 0.12], [1, 0.55], [1, 1]] as const) { const h = half(s, k) * q, v = pts[i].clone().addScaledVector(nor, 0.32 * h * Math.cos(tw) - k * h * Math.sin(tw)).setZ(k * h * Math.cos(tw) + 0.32 * h * Math.sin(tw)); P.push(v.x, v.y, v.z); const c = q <= 0.12 ? rib.clone() : base.clone().lerp(edge, q === 1 ? 0.55 : 0.1 * Math.sin(i * 0.7) ** 2); if (q === 1 && (o.bites ?? []).some(([b, sd, z]) => sd === k && Math.abs(s - b) * L < z)) c.lerp(chewed, 0.85); C.push(c.x, c.y, c.z); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const a = i * 7 + j; ix.push(a, a + 1, a + 7, a + 1, a + 8, a + 7); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(C, 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); g.setIndex(ix); g.computeVertexNormals();
  const m = mesh(g, toon({ vertexColors: true, side: THREE.DoubleSide })); m.userData.noEdges = true; inkAll(m, { px: 2.2, edges: false });
  /** the point at share s of its length, and the way it runs there (rad over the level) */
  const spot = (s: number): { p: V3; a: number } => { const i = Math.min(n - 1, Math.floor(s * n)), t = pts[i + 1].clone().sub(pts[i]); return { p: pts[i].toArray() as V3, a: Math.atan2(t.y, t.x) }; };
  return Object.assign(m, { spot });
};

// ---------- 2 · under the ground ----------
const tube = (pts: V3[], rad: (s: number) => number, n = 60, seg = 12) => {
  const c = new THREE.CatmullRomCurve3(pts.map(tri)), geo = new THREE.TubeGeometry(c, n, 1, seg), P = geo.attributes.position, q = new THREE.Vector3(), o = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, o); for (let j = 0; j <= seg; j++) { const k = i * (seg + 1) + j; q.fromBufferAttribute(P, k).sub(o).multiplyScalar(rad(i / n)).add(o); P.setXYZ(k, q.x, q.y, q.z); } } geo.computeVertexNormals(); return Object.assign(geo, { curve: c });
};
/** the three stools of cane whose roots hang into the hollow */
export const STOOLS: V3[] = [[-2.6, 4.7, -1.6], [2.3, 4.9, -2.6], [-0.5, 5.0, 1.3]];
/** a white grub, 1 m from head to tail when it lies curled: a fat folded body, a brown head with two jaws, six small legs. at(t, chew) moves it; its head is at the origin and looks along +X */
export const grub = (seed = 1) => {
  const g = new THREE.Group(), N = 96, S = 22, P = new Float32Array((N + 1) * (S + 1) * 3), C = new Float32Array(P.length), ix: number[] = [], geo = new THREE.BufferGeometry(), cream = rgb("#fbf3dc"), fold = rgb("#e6cfa4"), gut = rgb("#9c8a78");
  for (let i = 0; i <= N; i++) for (let j = 0; j <= S; j++) { const s = i / N, c = cream.clone().lerp(fold, 0.8 * Math.max(0, -Math.cos(s * 2 * PI * 11)) ** 3).lerp(gut, 0.75 * sm(0.72, 0.94, s)); c.toArray(C, 3 * (i * (S + 1) + j)); if (i < N && j < S) { const k = i * (S + 1) + j; ix.push(k, k + 1, k + S + 1, k + 1, k + S + 2, k + S + 1); } }
  geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("color", new THREE.BufferAttribute(C, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); geo.setIndex(ix);
  const body = mesh(geo, toon({ vertexColors: true, spec: 0.35, side: THREE.DoubleSide })), brown = toon({ color: "#b5652c", spec: 0.7 }), dark = toon({ color: "#3a1c12", spec: 0.6 }), head = new THREE.Group(), skull = mesh(new THREE.SphereGeometry(0.115, 28, 20), brown), jaws = [1, -1].map((s) => { const j = new THREE.Group(), c = mesh(new THREE.ConeGeometry(0.03, 0.11, 14).rotateZ(-PI / 2).translate(0.05, 0, 0), dark); c.rotation.y = 0.35 * s; j.position.set(0.085, -0.045, 0.05 * s); j.add(c); return j; });
  const eyes = [1, -1].map((s) => mesh(new THREE.SphereGeometry(0.02, 14, 10), dark, [0.07, 0.035, 0.085 * s])), legs = Array.from({ length: 6 }, (_, i) => { const s = i % 2 ? 1 : -1, l = new THREE.Group(), m = mesh(tube([[0, 0, 0], [0.05, -0.07, 0.05 * s], [0.12, -0.15, 0.03 * s]], (q) => 0.017 * (1 - 0.6 * q), 14, 8), brown); l.add(m); return l; }); head.add(skull, ...jaws, ...eyes); g.add(body, head, ...legs);
  body.frustumCulled = false; g.traverse((m) => { if ((m as THREE.Mesh).isMesh) m.castShadow = m.receiveShadow = true; }); inkAll(g, { px: 2.4, edges: false });
  const at = (t: number, chew = 1) => {
    const w = 0.05 * Math.sin(2.1 * t + seed * 1.7), R0 = 0.36, pts: THREE.Vector3[] = []; // it lies on its side like the letter C
    let x = -0.09, y = 0.0, a = PI + 0.35 + 0.05 * Math.sin(3 * t + seed); const l = 1.35 / N; for (let i = 0; i <= N; i++) { pts.push(new THREE.Vector3(x, y, 0)); const s = i / N; a -= (l / R0) * (0.55 + 0.75 * s + w * Math.sin(5 * s)); x += Math.cos(a) * l; y += Math.sin(a) * l; }
    const T = new THREE.Vector3(), up = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i <= N; i++) { const s = i / N, pulse = 1 + 0.06 * Math.sin(6 * t - 9 * s + seed), rad = (0.098 + 0.1 * sm(0, 0.45, s) - 0.02 * sm(0.55, 0.8, s)) * Math.sqrt(Math.max(0, 1 - sm(0.86, 1, s) ** 2 * 0.995)) * (1 + 0.05 * Math.cos(s * 2 * PI * 11)) * pulse; T.copy(pts[Math.min(N, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize(); up.crossVectors(Z, T); for (let j = 0; j <= S; j++) { const b = (j / S) * 2 * PI, k = 3 * (i * (S + 1) + j); P[k] = pts[i].x + up.x * Math.cos(b) * rad; P[k + 1] = pts[i].y + up.y * Math.cos(b) * rad; P[k + 2] = pts[i].z + Math.sin(b) * rad; } }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
    head.rotation.z = 0.12 * chew * Math.sin(9 * t + seed); jaws.forEach((j, i) => { j.rotation.y = (i ? -1 : 1) * (-0.1 + 0.4 * chew * (0.5 + 0.5 * Math.sin(18 * t + seed))); }); legs.forEach((q, i) => { const p = pts[7 + 5 * Math.floor(i / 2)]; q.position.set(p.x + 0.03, p.y + 0.09, 0.07 * (i % 2 ? 1 : -1)); q.rotation.z = 0.9 + 0.3 * Math.sin(7 * t + i * 1.9); });
  };
  at(0); return Object.assign(g, { at });
};
export const tanah = () => {
  const g = new THREE.Group(), r = rng(9), R: V3 = [10.5, 6.2, 9.5], shell = roughen(mergeVertices(new THREE.IcosahedronGeometry(1, 34).deleteAttribute("uv").deleteAttribute("normal")), { seed: 7, freq: 1.5, amp: 0.26, octaves: 5 }), P = shell.attributes.position, C = new Float32Array(P.count * 3), wavy = noise({ seed: 3, freq: 0.25, octaves: 3 });
  const LAYERS: [number, string][] = [[5.2, "#4a2f22"], [3.4, "#6b3d28"], [1.2, "#9a5232"], [-1.6, "#b3643c"], [-4.0, "#c98350"], [-9, "#a8653e"]];
  for (let i = 0; i < P.count; i++) { P.setXYZ(i, P.getX(i) * R[0], Math.max(-3.4 + 0.5 * wavy(P.getX(i) * 9, P.getZ(i) * 9), P.getY(i) * R[1]), P.getZ(i) * R[2]); const y = P.getY(i) + 0.9 * wavy(P.getX(i), P.getZ(i) + 9), k = Math.max(1, LAYERS.findIndex((l) => l[0] < y) < 0 ? LAYERS.length - 1 : LAYERS.findIndex((l) => l[0] < y)), a = LAYERS[k - 1], b = LAYERS[k]; rgb(a[1]).lerp(rgb(b[1]), sm(0.35, 0.65, (a[0] - y) / (a[0] - b[0]))).toArray(C, 3 * i); }
  shell.setAttribute("color", new THREE.BufferAttribute(C, 3)); shell.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(P.count * 2), 2)); shell.computeVertexNormals(); const earth = mesh(shell, toon({ vertexColors: true, coat: "earth", coatK: 1.3, relief: 1.2, side: THREE.DoubleSide })); earth.castShadow = false; earth.userData.noInk = true; g.add(earth);
  const wallR = (x: number, z: number) => Math.hypot(x / R[0], z / R[2]);
  for (let i = 0; i < 44; i++) { const a = 6.283 * r(), up = r() < 0.55, y = up ? -3.0 + 6.4 * r() : -3.35, d = up ? 0.97 * Math.sqrt(1 - Math.min(0.9, (y / R[1]) ** 2)) : 0.25 + 0.65 * r(), h = 0.18 + 0.5 * r() ** 2, o = rock([Math.cos(a) * d * R[0], y, Math.sin(a) * d * R[2]], [h * 1.4, h, h * 1.2], 90 + i, { color: ["#b9a48c", "#8f7f78", "#c98f5f"][i % 3] }); o.rotation.y = 6 * r(); g.add(o); }
  // the stools of the cane and their roots
  const pale = toon({ color: "#e9cf98" }), old = toon({ color: "#c49a5e" }), ROOTS: { curve: THREE.CatmullRomCurve3; r: number }[] = [], roots = new THREE.Group();
  STOOLS.forEach((s, q) => {
    for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283, d = i ? 0.36 : 0, stalk = mesh(new THREE.CylinderGeometry(0.2, 0.17, 2.4, 20), toon({ color: ["#a9b84e", "#8fa843", "#b98a5a"][i % 3] }), [s[0] + Math.cos(a) * d, s[1] + 0.9, s[2] + Math.sin(a) * d], [0.12 * Math.sin(a), 0, -0.12 * Math.cos(a)]); roots.add(stalk); for (const y of [-0.9, -0.5, 0]) { const ring = mesh(new THREE.TorusGeometry(0.195, 0.028, 10, 24).rotateX(PI / 2), old, [0, y, 0]); stalk.add(ring); } }
    for (let i = 0; i < 15; i++) { const a = (i / 15) * 6.283 + 0.4 * r(), reach = 1 + 3.2 * r(), deep = 3.2 + 4.2 * r(), pts: V3[] = Array.from({ length: 7 }, (_, k) => { const u = k / 6; return [s[0] + Math.cos(a) * (0.25 + reach * u ** 0.8) + 0.35 * (r() - 0.5) * u * 2, s[1] - 0.2 - deep * u ** 1.1, s[2] + Math.sin(a) * (0.25 + reach * u ** 0.8) + 0.35 * (r() - 0.5) * u * 2]; }), rad = 0.06 + 0.07 * r(), geo = tube(pts, (u) => rad * (1 - 0.85 * u) + 0.008); roots.add(mesh(geo, i % 3 ? pale : old)); ROOTS.push({ curve: geo.curve, r: rad });
      for (let k = 0; k < 4; k++) { const u = 0.2 + 0.7 * r(), o = geo.curve.getPointAt(u), b = 6.283 * r(), l = 0.4 + 0.8 * r(); roots.add(mesh(tube([o.toArray() as V3, [o.x + Math.cos(b) * l * 0.5, o.y - 0.12 * l, o.z + Math.sin(b) * l * 0.5], [o.x + Math.cos(b) * l * 0.8, o.y - 0.6 * l, o.z + Math.sin(b) * l * 0.8]], (v) => 0.024 * (1 - 0.8 * v), 16, 7), pale)); } }
  });
  roots.traverse((m) => { if ((m as THREE.Mesh).isMesh) { m.castShadow = m.receiveShadow = true; } }); inkAll(roots, { px: 2, edges: false }); g.add(roots);
  // light that falls in where the earth is thin
  const sun = mesh(new THREE.CircleGeometry(0.85, 40).rotateX(PI / 2), toon({ color: "#fff6d8", glow: 1, side: THREE.DoubleSide }), [1.15, 5.35, 0.9]); sun.castShadow = false; sun.userData.noInk = sun.userData.noAO = true; g.add(sun, shaft([0.35, 5.3, 0.9], [1.95, 5.3, 0.9], [-0.12, -1, 0.05], 10, { color: "#ffe2a8", strength: 0.32 }));
  return Object.assign(g, { userData: { ROOTS, wallR } });
};

// ---------- 3 · the west ----------
const dune = noise({ seed: 31, freq: 0.03, octaves: 3 });
export const plain = (x: number, z: number) => { const d = Math.hypot(x, z); return 0.55 * dune(x, z) * sm(8, 40, d) + 1.6 * dune(x * 0.3, z * 0.3 + 40) * sm(40, 160, d) + 26 * sm(420, 1150, d); };
export const barat = () => {
  const g = new THREE.Group(), r = rng(15), L = line(40, 2, [44, 50, 58, 68, 80, 96, 118, 146, 180, 225, 290, 380, 500, 680, 900, 1250]), floor = mesh(sheet(L, L, plain), toon({ color: "#d2613a", coat: "earth", coatK: 1.1 })); floor.castShadow = false; floor.userData.noInk = true; g.add(floor, skyDome());
  // red tables of rock on the horizon
  for (const [x, z, w, h, n] of [[-70, -330, 120, 46, 1], [90, -380, 150, 60, 2], [-260, -210, 100, 40, 3], [270, -150, 120, 50, 4], [-280, 130, 130, 44, 5], [230, 190, 120, 48, 6], [0, 340, 170, 50, 7]] as const) g.add(mesa([x, plain(x, z) - 3, z], w, h, n, { color: "#c9603c" }));
  // dry grass in tufts, termite hills, gum trees
  const free = (x: number, z: number) => Math.abs(x + 1.5) > 5.5 || z > 6;
  g.add(meadow({ preset: "goldenSavanna", at: [0, 0], r: 26, h: 0.42, seed: 5, height: plain, thick: 0.5, bare: (x, z) => rag(x * 0.22, z * 0.22) < 0.12 || !free(x, z) }));
  const hill = (x: number, z: number, h: number, i: number) => { const o = mesh(roughen(new THREE.ConeGeometry(0.42 * h, h, 40, 24), { seed: i, freq: 2.2, amp: 0.24, octaves: 4 }), toon({ color: "#b8502f", coat: "earth", coatK: 1.4, relief: 1.4 }), [x, plain(x, z) + 0.42 * h, z]); o.userData.noEdges = true; inkAll(o, { px: 2.2, edges: false }); return o; };
  [[-9, -9, 2.2], [9.5, -15, 2.8], [-13, -26, 2.6], [15, -31, 2.2], [-19, 3, 2.4], [17, 5, 2.0], [-6, 19, 2.4], [22, -52, 3], [-26, -47, 3.2]].forEach(([x, z, h], i) => g.add(hill(x, z, h, 3 + i)));
  const T = { dark: "#5f7f4a", light: "#c9c477" }, spots: V3[] = [[-12, -16, 7.5], [12.5, -23, 8.5], [19, -7, 7], [-24, -14, 8], [-16, 12, 7], [14, 17, 8]]; g.add(plants(["gum"], spots.length, 5, (i) => ({ p: [spots[i][0], plain(spots[i][0], spots[i][1]), spots[i][1]], h: spots[i][2], k: 0.5 }), T));
  const far: { p: V3; h: number }[] = []; while (far.length < 130) { const a = 6.283 * r(), d = 42 + 190 * r(), x = Math.cos(a) * d, z = Math.sin(a) * d; if (Math.abs(x) > 9) far.push({ p: [x, plain(x, z), z], h: 5 + 4 * r() }); } g.add(plants(["gum_far"], far.length, 6, (i) => far[i], T));
  for (let i = 0; i < 26; i++) { const x = (r() - 0.5) * 50, z = (r() - 0.5) * 50, h = 0.1 + 0.3 * r() ** 2; if (free(x, z)) g.add(rock([x, plain(x, z) + 0.3 * h, z], [h * 1.5, h, h * 1.2], 200 + i, { color: "#c26a45" })); }
  return g;
};

// ---------- 4 · Hawaii ----------
/** a beach under palms: the sea and an old crater to -Z, the jungle behind the lens */
export const hawaii = () => {
  const g = new THREE.Group(), land = island({ shore: (a) => 27 + 2.4 * Math.sin(a * 3 + 1) + 1.6 * Math.sin(a * 5), sea: -0.6, tex: paint("sand").map }); land.position.set(0, -0.02, 17); g.add(skyDome(), toonSea(-0.6), land);
  // the crater: a wide ring wall, green below and bare above, its rim higher on one side
  const crater = (at: V3, w: number, h: number, seed: number) => { const q = roughen(new THREE.CylinderGeometry(0.36, 1, 1, 150, 40, true), { seed, freq: 2.4, amp: 0.13, octaves: 5 }), P = q.attributes.position, C = new Float32Array(P.count * 3), low = rgb("#3f8a4c"), up = rgb("#a9a05a"), bare = rgb("#c98f66"); for (let i = 0; i < P.count; i++) { const y = P.getY(i) + 0.5, a = Math.atan2(P.getZ(i), P.getX(i)); P.setY(i, y * (0.82 + 0.18 * Math.cos(a - 2.6)) + 0.05 * y * Math.sin(a * 5)); low.clone().lerp(up, sm(0.15, 0.6, y + 0.2 * rag(a * 3, y * 4))).lerp(bare, sm(0.55, 0.95, y + 0.25 * rag(a * 5, y * 6))).toArray(C, 3 * i); } q.setAttribute("color", new THREE.BufferAttribute(C, 3)); q.computeVertexNormals(); const m = mesh(q, toon({ vertexColors: true, side: THREE.DoubleSide }), [at[0], at[1], at[2]]); m.scale.set(w, h, w); m.castShadow = false; m.userData.noInk = true; return m; };
  g.add(crater([46, -1, -250], 92, 50, 3), crater([-150, -1, -330], 120, 34, 6), jungle({ at: [-58, -2, -46], w: 60, h: 17, d: 34, n: 900, turn: 0.5 }), jungle({ at: [0, -1, 44], w: 70, h: 9, d: 24, n: 420, seed: 9, turn: PI }), jungle({ at: [-34, -1, 16], w: 40, h: 8, d: 20, n: 300, seed: 8, turn: PI / 2 }), jungle({ at: [34, -1, 16], w: 40, h: 8, d: 20, n: 300, seed: 7, turn: -PI / 2 }));
  ([[-3.6, -3.4, 6.4, 0.16], [-5.6, -1.2, 5.6, -0.1], [3.9, -4.4, 6.8, -0.18], [5.8, -2.0, 5.4, 0.12], [-7.4, -4.6, 6.6, 0.08], [8.2, -4.8, 6, -0.1]] as const).forEach(([x, z, h, lean], i) => g.add(plants(["palm"], 1, 20 + i, () => ({ p: [x, 0, z], h, lean, k: 0.55 })), contact(x, z, 0.5)));
  g.add(plants(["fern", "monstera", "banana"], 12, 31, (i) => ({ p: ([[-3.0, -2.2], [-4.4, -2.4], [-6.2, -3], [3.2, -3.1], [4.6, -2.6], [6.6, -3.6], [-4.6, 0.6], [5.2, 0.4], [-7, 1.4], [-2.9, -4.2], [6.4, 1.6], [7.4, -1.6]] as const).map(([x, z]): V3 => [x, 0, z])[i], h: [0.7, 1.1, 2.4][i % 3], k: 0.6 })));
  g.add(put(sign("HAWAII", { ink: "#1f6f8a" }), [-1.95, -0.02, -2.5], 0.22), rock([2.7, 0.1, -2.6], [0.5, 0.34, 0.4], 61, { color: "#8d7a74" }), rock([3.2, 0.08, -2.1], [0.3, 0.2, 0.26], 62, { color: "#a08a80" }));
  for (const [x, y, z, w, n] of [[-120, 95, -330, 120, 11], [110, 120, -380, 150, 14], [260, 105, -100, 110, 3], [-300, 115, 60, 120, 4], [60, 120, 300, 130, 5]] as const) g.add(cloud([x, y, z], w, n));
  return g;
};
export { contact };
