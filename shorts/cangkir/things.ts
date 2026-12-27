// Cangkir · THE SMALL THINGS that need more than a model of Sculta: china painted blue, a cup with light in it, coins, clay in many colours, a rope of bed sheets, a pan of nuts.
import * as THREE from "three";
import { inkAll } from "../../kit/toon/ink";
import { toon, type V3 } from "../../kit/toon/look";
import { many, model } from "../../kit/toon/models";
import { mesh } from "../../kit/toon/props";
import { paintTex, rng } from "../../kit/toon/tex";

const PI = Math.PI, BLUE = ["#1f4fa8", "#3f73c8", "#7fa6e2"];
type C = CanvasRenderingContext2D;
/** a flower of blue paint: petals round a pale middle */
const bloom = (x: C, X: number, Y: number, R: number, n: number, a = 0) => { for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const b = a + ((i + 0.5 * k) / n) * 2 * PI, q = R * (k ? 0.45 : 0.66); x.fillStyle = BLUE[k ? 0 : 1]; x.beginPath(); x.ellipse(X + q * Math.cos(b), Y + q * Math.sin(b), R * (k ? 0.3 : 0.42), R * (k ? 0.17 : 0.26), b, 0, 2 * PI); x.fill(); } x.fillStyle = "#f7f8ff"; x.beginPath(); x.arc(X, Y, R * 0.2, 0, 2 * PI); x.fill(); },
  leaf = (x: C, X: number, Y: number, R: number, a: number, c = BLUE[1]) => { x.fillStyle = c; x.beginPath(); x.ellipse(X, Y, R, R * 0.36, a, 0, 2 * PI); x.fill(); };
/** what is painted round a vase: vines with flowers between two borders */
const vines = () => paintTex("cangkir_biru", 1024, 1024, [1, 1], (x, r) => {
  x.fillStyle = "#fafbff"; x.fillRect(0, 0, 1024, 1024);
  for (const [Y, s] of [[70, 1], [954, -1]] as const) { x.fillStyle = BLUE[0]; x.fillRect(0, Y - 34, 1024, 10); x.fillRect(0, Y + 24, 1024, 10); for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(i * 64, Y + 34 * s); x.quadraticCurveTo(i * 64 + 32, Y + 128 * s, i * 64 + 64, Y + 34 * s); x.fillStyle = i % 2 ? BLUE[1] : BLUE[0]; x.fill(); } }
  x.lineWidth = 9; x.strokeStyle = BLUE[1]; for (let j = 0; j < 3; j++) { x.beginPath(); for (let X = 0; X <= 1024; X += 8) { const Y = 280 + 232 * j + 60 * Math.sin((X / 1024) * 4 * PI + j * 1.9); if (X) x.lineTo(X, Y); else x.moveTo(X, Y); } x.stroke(); }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) { const X = i * 128 + 64 * (j % 2), Y = 280 + 232 * j + 60 * Math.sin((X / 1024) * 4 * PI + j * 1.9); if (i % 2) for (const s of [-1, 1]) leaf(x, X + 34 * s, Y + 44 * s, 42, 0.7 * s + 0.6 * (r() - 0.5), BLUE[1 + (i % 4 === 3 ? 1 : 0)]); else for (const d of [-1024, 0, 1024]) bloom(x, X + d, Y, 74, 7, r()); }
});
/** what is painted on a plate */
const roundel = () => paintTex("cangkir_piring", 512, 512, [1, 1], (x) => { x.fillStyle = "#fafbff"; x.fillRect(0, 0, 512, 512); x.lineWidth = 9; x.strokeStyle = BLUE[0]; for (const R of [158, 244]) { x.beginPath(); x.arc(256, 256, R, 0, 2 * PI); x.stroke(); } for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; if (i % 2) leaf(x, 256 + 200 * Math.cos(a), 256 + 200 * Math.sin(a), 34, a + PI / 2); else bloom(x, 256 + 200 * Math.cos(a), 256 + 200 * Math.sin(a), 30, 5, a); } for (let i = 0; i < 6; i++) leaf(x, 256 + 100 * Math.cos(i * 1.047), 256 + 100 * Math.sin(i * 1.047), 40, i * 1.047, BLUE[2]); bloom(x, 256, 256, 84, 8); });
let china: THREE.Material, dish: THREE.Material;
/** lays the paint round the china things of Sculta, once: round the axis on vases, flat on plates */
const glaze = () => {
  if (china) return; china = toon({ map: vines().map, spec: 0.85, relief: 0 }); dish = toon({ map: roundel().map, spec: 0.6, relief: 0 });
  for (const name of ["china_vase", "china_jar", "china_plate"]) model(name).traverse((o) => {
    const m = o as THREE.Mesh, flat = m.userData.paint === "china_dish"; if (!m.isMesh || (!flat && m.userData.paint !== "china_blue")) return; const P = m.geometry.attributes.position, uv = new Float32Array(P.count * 2), v = new THREE.Vector3(), b = new THREE.Box3(); m.updateWorldMatrix(true, false); for (let i = 0; i < P.count; i++) b.expandByPoint(v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld));
    for (let i = 0; i < P.count; i += 3) { const u: number[] = []; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(P, i + k).applyMatrix4(m.matrixWorld); u.push(Math.atan2(v.x, v.z) / (2 * PI) + 0.5); uv.set(flat ? [v.x / 0.42 + 0.5, v.y / 0.42 + 0.5] : [0, (v.y - b.min.y) / (b.max.y - b.min.y)], 2 * (i + k)); } if (flat) continue; const top = Math.max(...u); u.forEach((q, k) => { uv[2 * (i + k)] = top - q > 0.5 ? q + 1 : q; }); }
    m.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  });
}, repaint = (g: THREE.Object3D, name: string) => { const own = new Map<THREE.Material, THREE.Material>(); model(name).traverse((o) => { const p = o.userData.paint; if (p === "china_blue") own.set((o as THREE.Mesh).material as THREE.Material, china); if (p === "china_dish") own.set((o as THREE.Mesh).material as THREE.Material, dish); }); g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && own.has(m.material as THREE.Material)) m.material = own.get(m.material as THREE.Material)!; }); return g; };
type Ware = "china_vase" | "china_jar" | "china_plate";
export const ware = (name: Ware, o: { px?: number; line?: number } = {}) => { glaze(); return repaint(model(name, { px: 2.4, line: 1, angle: 50, ...o }), name); };
/** many of them at once */
export const wares = (name: Ware, L: THREE.Matrix4[], px = 1.6) => { glaze(); return repaint(many(name, L.length, px).at((i) => L[i]), name); };

const silver = () => toon({ color: "#dfe5f0", spec: 0.8 }), gold = () => toon({ color: "#f6c23a", spec: 0.9 });
/** a coin 0.12 m wide that lies flat */
export const coin = (kind: "silver" | "gold", px = 1.6) => { const c = model("coin_big", { px, line: 0.7, mats: kind === "gold" ? { silver: gold(), silver_dark: toon({ color: "#c98a24", spec: 0.5 }) } : { silver: silver(), silver_dark: toon({ color: "#8f9ab4", spec: 0.4 }) } }); c.rotation.x = PI / 2; c.position.y = 0.008; return new THREE.Group().add(c); };
/** a tub of clay in a colour of the earth */
export const tub = (color: string, px = 2.2) => model("clay_tub", { px, line: 1, angle: 40, mats: { heap_paste: toon({ color, coat: "earth", coatK: 0.5 }) } });

// ---------- the cup with light in it ----------
/** the outside of the cup, as in china_cup.sculta (m) */
const WALL: [number, number][] = [[0.0285, 0.006], [0.036, 0.014], [0.0425, 0.025], [0.046, 0.034], [0.05, 0.058], [0.0535, 0.0745]];
/** a candle behind it: the china glows like warm milk, and the fingers that hold it show as shadows. Its own open side looks to +Z */
const lit = () => paintTex("cangkir_tembus", 1024, 512, [1, 1], (x) => {
  const g = x.createRadialGradient(512, 250, 20, 512, 250, 420); g.addColorStop(0, "#fff8dc"); g.addColorStop(0.35, "#ffe3a4"); g.addColorStop(0.75, "#ffc274"); g.addColorStop(1, "#f3a55e"); x.fillStyle = g; x.fillRect(0, 0, 1024, 512); x.filter = "blur(7px)"; x.fillStyle = "#c4693a"; x.strokeStyle = "#c4693a"; x.lineCap = "round";
  for (const [Y, X, w] of [[118, 560, 60], [214, 610, 66], [312, 590, 62], [402, 540, 52]] as const) { x.lineWidth = w; x.beginPath(); x.moveTo(230, Y + 14); x.quadraticCurveTo((230 + X) / 2, Y - 14, X, Y + 6); x.stroke(); }
}, 3);
/** fingers = false: red hot from the kiln, no hand behind it */
export const glowCup = (fingers = true) => { const g = new THREE.Group().add(model("china_cup", { px: 2.6, line: 1, angle: 60, mats: { china: toon({ color: "#fdfcff", spec: 0.7, glow: 0.3 }) } })), shell = mesh(new THREE.LatheGeometry(WALL.map(([r, y]) => new THREE.Vector2(r + 0.0004, y)), 72, PI), toon({ ...(fingers ? { map: lit().map, relief: 0 } : { color: "#ffa24e" }), glow: 0.94, side: THREE.DoubleSide, opacity: 0.99 })); shell.userData.noInk = true; shell.castShadow = false; shell.scale.setScalar(1.012); shell.position.y = -0.0004; g.add(shell); /** light: 0 = only china */ return Object.assign(g, { at: (k: number) => { shell.visible = k > 0.02; (shell.material as THREE.ShaderMaterial).uniforms.uOpacity.value = Math.min(1, k); } }); };

// ---------- a rope of bed sheets ----------
export const sheetRope = (from: V3, to: V3, knots = 7) => {
  const g = new THREE.Group(), cloth = [toon({ color: "#f6efe2" }), toon({ color: "#dfe6f2" })], a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), r = rng(9), P: THREE.Vector3[] = []; for (let i = 0; i <= knots; i++) P.push(a.clone().lerp(b, i / knots).add(new THREE.Vector3(i && i < knots ? 0.05 * (r() - 0.5) : 0, 0, i && i < knots ? 0.05 * r() : 0)));
  for (let i = 0; i < knots; i++) { const L = P[i].distanceTo(P[i + 1]), seg = new THREE.CylinderGeometry(0.045, 0.045, L, 14, 12), Q = seg.attributes.position; for (let k = 0; k < Q.count; k++) { const y = Q.getY(k) / L, q = Math.atan2(Q.getZ(k), Q.getX(k)), w = 0.7 + 1.0 * Math.max(0, Math.sin((y + 0.5) * PI)) ** 0.8 * (0.85 + 0.15 * Math.sin(5 * q + 9 * y)); Q.setX(k, Q.getX(k) * w); Q.setZ(k, Q.getZ(k) * w); } seg.computeVertexNormals(); const m = mesh(seg, cloth[i % 2]); m.position.copy(P[i]).add(P[i + 1]).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), P[i].clone().sub(P[i + 1]).normalize()); m.userData.noEdges = true; g.add(m); const k = mesh(new THREE.TorusKnotGeometry(0.045, 0.026, 40, 8), cloth[i % 2]); k.position.copy(P[i + 1]); k.rotation.set(1, i, 0); k.userData.noEdges = true; g.add(k); }
  inkAll(g, { px: 2, edges: false }); return g;
};

// ---------- velvet ----------
/** a hanging curtain, w x h m, its top edge at y 0, pleats towards +Z; tie: how far down it is tied back to its side (0 = it hangs straight), side: to which one */
export const drape = (w: number, h: number, color: string, o: { tie?: number; side?: 1 | -1; pleats?: number } = {}) => {
  const n = o.pleats ?? Math.round(w * 9), nx = n * 8, ny = 40, P: number[] = [], I: number[] = [], trim: THREE.Vector3[] = [], gold = toon({ color: "#e8b43c", spec: 0.8 });
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, q = o.tie ? (v < o.tie ? 1 - 0.74 * Math.sin((v / o.tie) * (PI / 2)) ** 2.2 : 0.26 + 0.3 * Math.sin(((v - o.tie) / (1 - o.tie)) * (PI / 2))) : 1, x = (o.side ?? 1) * (w / 2 - w * u * q), z = 0.055 * Math.sin(u * n * 2 * PI + 0.5 * Math.sin(v * 5)) * (0.55 + 0.45 * v) * (0.7 + 0.5 * (1 - q)); P.push(x, -h * v, z); if (i === nx) trim.push(new THREE.Vector3(x, -h * v, z + 0.012)); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1; I.push(a, c, b, b, c, c + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((P.length / 3) * 2), 2)); geo.setIndex(I); geo.computeVertexNormals();
  const g = new THREE.Group(), m = new THREE.Mesh(geo, toon({ color, side: THREE.DoubleSide })), cord = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trim), 60, 0.018, 8), gold); m.castShadow = m.receiveShadow = true; m.userData.noEdges = cord.userData.noEdges = true; g.add(m, cord);
  if (o.tie) { const y = -h * o.tie, x = (o.side ?? 1) * (w / 2 - 0.13 * w), t = mesh(new THREE.TorusGeometry(0.15 * w, 0.03, 10, 28).rotateX(PI / 2).scale(1, 1, 0.6), gold, [x, y, 0]), ball = mesh(new THREE.SphereGeometry(0.05, 16, 12), gold, [x - (o.side ?? 1) * 0.1 * w, y - 0.08, 0.1]), tassel = mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.2, 14), gold, [x - (o.side ?? 1) * 0.1 * w, y - 0.22, 0.1]); for (const q of [t, ball, tassel]) { q.userData.noEdges = true; g.add(q); } }
  inkAll(g, { px: 2, edges: false }); return g;
};

// ---------- nuts and sugar ----------
/** a slab of nuts in clear sugar on a wooden board, w x d m; k = 0: only the nuts, 1: the sugar fills every gap */
export const brittle = (w = 0.34, d = 0.24) => {
  const g = new THREE.Group(), r = rng(21), nuts: THREE.Matrix4[] = [], q = new THREE.Object3D(); for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) { q.position.set((i - 4) * (w / 9.6) + 0.008 * (r() - 0.5) + (j % 2 ? w / 40 : -w / 40), 0.002 + 0.006 * r(), (j - 3.5) * (d / 8.6) + 0.006 * (r() - 0.5)); q.rotation.set(0.5 * (r() - 0.5), 6.28 * r(), 0.5 * (r() - 0.5)); q.scale.setScalar(1.9 + 0.3 * r()); q.updateMatrix(); nuts.push(q.matrix.clone()); }
  const heap = many("peanut", nuts.length, 1.8).at((i) => nuts[i]), shape = new THREE.Shape(), n = 40; for (let i = 0; i <= n; i++) { const a = (i / n) * 2 * PI, e = 0.55, c = Math.cos(a), s = Math.sin(a), k = 1 + 0.03 * Math.sin(a * 5) + 0.02 * Math.sin(a * 9 + 1), X = (w / 2 + 0.012) * Math.sign(c) * Math.abs(c) ** e * k, Y = (d / 2 + 0.012) * Math.sign(s) * Math.abs(s) ** e * k; if (i) shape.lineTo(X, Y); else shape.moveTo(X, Y); }
  const sugar = mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.011, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 3 }).rotateX(-PI / 2).translate(0, 0.005, 0), toon({ color: "#c8691c", opacity: 0.5, spec: 1.0 })); sugar.castShadow = false; sugar.userData.noInk = true; sugar.renderOrder = 2; const board = mesh(new THREE.BoxGeometry(w + 0.14, 0.02, d + 0.1), toon({ color: "#a8683c", coat: "wood", flat: true }), [0, -0.01, 0]); inkAll(board, { px: 2.2 });
  g.add(board, heap, sugar); return Object.assign(g, { at: (k: number) => { sugar.visible = k > 0.02; sugar.scale.set(0.3 + 0.7 * k, Math.max(0.05, k), 0.3 + 0.7 * k); } });
};
