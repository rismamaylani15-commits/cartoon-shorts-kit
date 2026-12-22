// Kapal es · THE THINGS: ice (plain and mixed with wood pulp), the ship of ice, aeroplanes, a submarine and freighters with eyes, the bullet, the crack, fibres, the glass.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { noise } from "../../kit/noise";
import { inkAll } from "../../kit/toon/ink";
import { paintTex, rng, type Tex } from "../../kit/toon/tex";
import { mesh } from "../../kit/toon/props";
import { glass } from "../tetes_kaca/glass";

const PI = Math.PI, TAU = 2 * PI, INK = "#2b1a20";
type Ctx = CanvasRenderingContext2D;
export type Mood = "ok" | "tired" | "cool" | "sly" | "scared" | "sleep";
const dot = (x: Ctx, cx: number, cy: number, rx: number, ry = rx) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill(); };

// ---------- faces ----------
const faceTex = (k: Mood, mouth: boolean) => paintTex(`es_face_${k}_${mouth}`, 512, mouth ? 320 : 220, [1, 1], (x) => {
  x.strokeStyle = x.fillStyle = INK; x.lineWidth = 14; x.lineCap = "round";
  for (const s of [-1, 1]) {
    const cx = 256 + s * 98, cy = 108;
    if (k === "sleep") { x.beginPath(); x.arc(cx, cy - 12, 46, 0.15 * PI, 0.85 * PI); x.stroke(); continue; }
    x.fillStyle = "#fffaf0"; dot(x, cx, cy, 72, 78); x.beginPath(); x.ellipse(cx, cy, 72, 78, 0, 0, TAU); x.stroke();
    x.fillStyle = INK; const q = k === "scared" ? 15 : 27; dot(x, cx + (k === "sly" ? 24 : 0), cy + (k === "tired" ? 24 : 4), q, q * 1.2); x.fillStyle = "#fff"; if (k !== "scared") dot(x, cx + (k === "sly" ? 33 : 9), cy + (k === "tired" ? 15 : -8), 8);
    // a heavy lid
    const lid = { ok: 0, tired: 0.52, cool: 0.36, sly: 0.42, scared: 0, sleep: 0 }[k];
    if (lid) { x.save(); x.beginPath(); x.ellipse(cx, cy, 72, 78, 0, 0, TAU); x.clip(); const y = cy - 78 + 156 * lid, t = (k === "sly" ? 22 : k === "tired" ? -18 : 6) * s; x.fillStyle = "#8fa4b4"; x.beginPath(); x.moveTo(cx - 90, 0); x.lineTo(cx + 90, 0); x.lineTo(cx + 90, y - t); x.lineTo(cx - 90, y + t); x.fill(); x.fillStyle = INK; x.beginPath(); x.moveTo(cx - 90, y + t); x.lineTo(cx + 90, y - t); x.stroke(); x.restore(); x.beginPath(); x.ellipse(cx, cy, 72, 78, 0, 0, TAU); x.stroke(); }
  }
  if (!mouth) return;
  x.fillStyle = INK; x.beginPath();
  if (k === "ok" || k === "cool") x.arc(256, 212, 58, 0.15 * PI, 0.85 * PI); else if (k === "sly") { x.moveTo(196, 262); x.quadraticCurveTo(270, 296, 322, 236); } else if (k === "sleep") x.ellipse(256, 250, 18, 14, 0, 0, TAU); else for (let i = 0; i <= 8; i++) x[i ? "lineTo" : "moveTo"](184 + i * 18, 262 + (i % 2 ? -18 : 10));
  x.stroke();
});
const decal = (t: Tex, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon({ map: t.map, glow: 0.85, relief: 0, fog: 0 })); (m.material as THREE.ShaderMaterial).transparent = true; m.userData.noInk = m.userData.noAO = true; m.castShadow = m.receiveShadow = false; m.renderOrder = 4; return m; };
/** eyes (and a mouth) w metres wide; set(mood) */
export const face = (w: number, moods: Mood[], mouth = true) => {
  const g = new THREE.Group(), l = moods.map((k) => decal(faceTex(k, mouth), w, (w * (mouth ? 320 : 220)) / 512)); g.add(...l);
  const set = (k: Mood) => l.forEach((m, i) => (m.visible = moods[i] === k)); set(moods[0]);
  return Object.assign(g, { set });
};

// ---------- ice ----------
/** ice laid in metres: pale, with deep blue clouds and white cracks; pulp = brownish with fibres */
export const iceTex = (pulp = false) => paintTex(pulp ? "es_pulp" : "es_ice", 1024, 1024, [2.4, 2.4], (x, r) => {
  const n = noise({ seed: pulp ? 5 : 9, freq: 0.006, octaves: 4, warp: 40 }), tile = (a: number, b: number) => { const u = a / 1024, v = b / 1024; return n(a, b) * (1 - u) * (1 - v) + n(a - 1024, b) * u * (1 - v) + n(a, b - 1024) * (1 - u) * v + n(a - 1024, b - 1024) * u * v; };
  const im = x.createImageData(1024, 1024), A = pulp ? [226, 201, 160] : [214, 240, 249], B = pulp ? [196, 164, 118] : [138, 203, 230];
  for (let j = 0; j < 1024; j++) for (let i = 0; i < 1024; i++) { const v = tile(i, j), k = Math.min(1, Math.max(0, (Math.floor((v + 0.6) * 5) / 5) * 0.9)), o = 4 * (j * 1024 + i); for (let c = 0; c < 3; c++) im.data[o + c] = B[c] + (A[c] - B[c]) * k; im.data[o + 3] = 255; }
  x.putImageData(im, 0, 0);
  const wrap = (f: () => void) => { for (const a of [-1024, 0, 1024]) for (const b of [-1024, 0, 1024]) { x.save(); x.translate(a, b); f(); x.restore(); } };
  if (pulp) for (let i = 0; i < 420; i++) { const X = r() * 1024, Y = r() * 1024, a = r() * TAU, L = 30 + 60 * r(), b = (r() - 0.5) * 40; x.strokeStyle = ["#8a5a32", "#a87444", "#f4e2be"][i % 3]; x.lineWidth = 3 + 3 * r(); wrap(() => { x.beginPath(); x.moveTo(X, Y); x.quadraticCurveTo(X + Math.cos(a) * L * 0.5 + b, Y + Math.sin(a) * L * 0.5 - b, X + Math.cos(a) * L, Y + Math.sin(a) * L); x.stroke(); }); }
  else for (let i = 0; i < 9; i++) { const pts = [[r() * 1024, r() * 1024]]; let a = r() * TAU; for (let k = 0; k < 5; k++) { a += (r() - 0.5) * 1.3; const [u, v] = pts[k], L = 40 + 80 * r(); pts.push([u + Math.cos(a) * L, v + Math.sin(a) * L]); } x.strokeStyle = "rgba(255,255,255,0.85)"; x.lineWidth = 4 + 4 * r(); wrap(() => { x.beginPath(); pts.forEach(([u, v], k) => x[k ? "lineTo" : "moveTo"](u, v)); x.stroke(); }); }
});
export const iceMat = (pulp = false, color = "#ffffff") => { const t = iceTex(pulp); return toon({ map: t.map, color, shade: pulp ? "#8d6f72" : "#7f9fc9", spec: pulp ? 0.15 : 0.45, relief: 0 }); };
/** lays a map in metres on every face, by the way it looks */
export const metres = <G extends THREE.BufferGeometry>(g: G, size = 2.4): G => {
  const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const a = Math.abs(N.getX(i)), b = Math.abs(N.getY(i)), c = Math.abs(N.getZ(i)); if (b >= a && b >= c) U.setXY(i, P.getX(i) / size, P.getZ(i) / size); else if (a >= c) U.setXY(i, P.getZ(i) / size, P.getY(i) / size); else U.setXY(i, P.getX(i) / size, P.getY(i) / size); }
  return g;
};
/** every corner moved a little by noise; keep(x, y, z) = 0 leaves it */
const chip = <G extends THREE.BufferGeometry>(g: G, amp: number, freq: number, seed: number, keep: (x: number, y: number, z: number) => number = () => 1): G => {
  const n = noise({ seed, freq, octaves: 3 }), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = amp * keep(x, y, z); P.setXYZ(i, x + k * n(x, y, z), y + k * n(x + 31, y, z), z + k * n(x, y + 57, z)); }
  return g;
};
/** a block of ice, its foot at 0 */
export const iceBlock = (w: number, h: number, d: number, o: { pulp?: boolean; seed?: number; px?: number; color?: string } = {}) => {
  const n = 6, geo = chip(metres(new THREE.BoxGeometry(w, h, d, n, n, n), Math.max(0.9, h * 1.6)), 0.05 * Math.min(w, h, d), 2.2 / Math.min(w, h, d), o.seed ?? 3); geo.translate(0, h / 2, 0); geo.computeVertexNormals();
  const g = new THREE.Group().add(mesh(geo, iceMat(o.pulp, o.color))); inkAll(g, { px: o.px ?? 3, edges: false }); return g;
};
/** clear ice: one sees through it */
export const clearBlock = (w: number, h: number, d: number) => {
  const g = new THREE.Group(), body = mesh(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), toon({ color: "#bfeaf6", opacity: 0.55, spec: 0.8 })), white = toon({ color: "#ffffff", glow: 0.7, relief: 0 });
  body.renderOrder = 3; body.castShadow = false; g.add(body); inkAll(g, { px: 2.6, line: 2.2 });
  for (const [x, y, L] of [[-0.2, 0.7, 0.3], [-0.12, 0.62, 0.18]]) { const m = mesh(new THREE.CapsuleGeometry(w * 0.018, w * L, 3, 8), white, [x * w, y * h, d / 2 + 0.004], [0, 0, -0.7]); m.userData.noInk = true; g.add(m); }
  return g;
};
/** shards that fly from a place and lie down; at(age) */
export const shards = (n: number, o: { v?: number; size?: number; seed?: number; floor?: number; pulp?: boolean; dir?: V3; spread?: number } = {}) => {
  const r = rng(o.seed ?? 4), m = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1, 0), toon({ color: o.pulp ? "#d8b98a" : "#d2f2fb", spec: 0.6, flat: true }), n), q = new THREE.Object3D(), D = o.dir ?? [0, 0.6, 0], sp = o.spread ?? 0.1,
    l = Array.from({ length: n }, () => ({ p: [(r() - 0.5) * sp, (r() - 0.5) * sp, (r() - 0.5) * sp], v: [(r() - 0.5) * 2 + D[0], r() * 1.3 + D[1], (r() - 0.5) * 2 + D[2]].map((v) => v * (o.v ?? 1.6)), s: (o.size ?? 0.05) * (0.35 + r() ** 2), a: [r() * 6, r() * 6, r() * 14 - 7] }));
  m.frustumCulled = false; m.userData.noInk = true; const F = o.floor ?? -1;
  return Object.assign(m, { at: (t: number) => { m.visible = t >= 0; if (t < 0) return; l.forEach((c, i) => { const land = (c.v[1] + Math.sqrt(Math.max(0, c.v[1] ** 2 + 2 * 6 * (c.p[1] - F)))) / 6, u = Math.min(t, land); q.position.set(c.p[0] + c.v[0] * u, c.p[1] + c.v[1] * u - 3 * u * u, c.p[2] + c.v[2] * u); q.rotation.set(c.a[0] + c.a[2] * u, c.a[1], c.a[2] * u); q.scale.set(c.s, c.s * 1.6, c.s * 0.6); q.updateMatrix(); m.setMatrixAt(i, q.matrix); }); m.instanceMatrix.needsUpdate = true; } });
};

// ---------- the ship of ice ----------
/** the runway goes along z; the bow is at +z. Deck at y = 0, H = how far down the hull goes */
export const SHIP = { L: 46, W: 9, H: 3.6, bow: 9 };
export const carrier = (o: { px?: number; mini?: boolean } = {}) => {
  const { L, W, H, bow } = SHIP, g = new THREE.Group(), geo = new THREE.BoxGeometry(W, H, L, 12, 6, 64), P = geo.attributes.position;
  geo.translate(0, -H / 2, bow - L / 2); metres(geo);
  for (let i = 0; i < P.count; i++) { const z = P.getZ(i), y = P.getY(i), k = Math.max(0, (z - bow + 7) / 7); P.setX(i, P.getX(i) * (1 - 0.72 * k ** 1.8) * (1 + 0.12 * (y / H))); P.setZ(i, z + 0.18 * k * y * 1.6); }
  chip(geo, 0.32, 0.5, 6, (_x, y) => Math.min(1, -y * 3)); geo.computeVertexNormals(); g.add(mesh(geo, iceMat()));
  const strip = (w: number, l: number, x: number, z: number, c: string, y = 0.012) => { const m = mesh(new THREE.PlaneGeometry(w, l).rotateX(-PI / 2), toon({ color: c, relief: 0 }), [x, y, z]); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; g.add(m); };
  strip(3.2, L - 9, 0, bow - L / 2 - 1.5, "#6f93b3"); for (const s of [-1, 1]) strip(0.09, L - 9, s * 1.5, bow - L / 2 - 1.5, "#ffffff", 0.018); for (let i = 0; i < 17; i++) strip(0.2, 1.1, 0, 3.6 - i * 2.2, "#ffffff", 0.018);
  // the tower of ice blocks
  const tower = new THREE.Group(), T: [number, number, number, number, number][] = [[1.7, 1.5, 4.2, 0, 0], [1.4, 1.1, 2.6, 1.5, 0.3], [1.0, 0.8, 1.5, 2.6, 0.5]];
  for (const [w, h, d, y, z] of T) { const b = iceBlock(w, h, d, { seed: y + 2, px: o.px }); b.position.set(0, y, z); tower.add(b); }
  const pane = toon({ color: "#ffd98a", glow: 0.6 }); for (let i = 0; i < 4; i++) tower.add(mesh(new THREE.BoxGeometry(0.02, 0.32, 0.4), pane, [-0.72, 2.1, -0.65 + i * 0.6]));
  tower.add(mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.8, 10), toon({ color: "#8a5a36" }), [0, 4.2, 0.5])); const banner = mesh(new THREE.PlaneGeometry(1.2, 0.7, 14, 4).translate(0.6, 0, 0), toon({ color: "#2f7fd0", side: THREE.DoubleSide }), [0.04, 4.7, 0.5]); banner.userData.noEdges = true; tower.add(banner); tower.position.set(3.3, 0, -9); g.add(tower);
  // icicles under the edge of the deck
  const r = rng(3), n = o.mini ? 0 : 130; if (n) { const ic = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 7).translate(0, -0.5, 0).rotateX(0), toon({ color: "#e4f7fd", spec: 0.6 }), n), q = new THREE.Object3D(); for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, z = 2 - r() * 36, w = 0.05 + 0.08 * r(); q.position.set(s * (W / 2 + 0.02), -0.02, z); q.scale.set(w, 0.3 + 0.9 * r() ** 2, w); q.updateMatrix(); ic.setMatrixAt(i, q.matrix); } ic.frustumCulled = false; g.add(ic); }
  inkAll(g, { px: o.px ?? 3, line: o.px ?? 2.4, angle: 60 });
  const B = banner.geometry.attributes.position, X0 = Array.from({ length: B.count }, (_, i) => B.getX(i));
  return Object.assign(g, { wave: (t: number) => { for (let i = 0; i < B.count; i++) B.setZ(i, 0.12 * X0[i] * Math.sin(X0[i] * 5 - t * 7)); B.needsUpdate = true; } });
};

// ---------- what flies and floats ----------
/** an aeroplane, the nose to +z, wheels on 0; its eyes are in the window */
export const aeroplane = (color: string, moods: Mood[], o: { band?: string; sleek?: boolean; px?: number } = {}) => {
  const g = new THREE.Group(), skin = toon({ color, spec: 0.35 }), band = toon({ color: o.band ?? "#fff4dc" }), dark = toon({ color: "#3a3f4c" }), long = o.sleek ? 1.2 : 1, Y = 0.62;
  const prof: [number, number][] = [[0, -1.25], [0.1, -1.2], [0.2, -0.7], [0.36, 0.1], [0.42, 0.55], [0.36, 0.86], [0.2, 0.98], [0, 1.0]];
  g.add(mesh(new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z * long)), 40).rotateX(PI / 2), skin, [0, Y, 0]));
  const wing = (w: number, d: number, t: number) => { const s = new THREE.Shape(), a = w / 2, b = d / 2; s.moveTo(-a + b, -b); s.lineTo(a - b, -b); s.absarc(a - b, 0, b, -PI / 2, PI / 2, false); s.lineTo(-a + b, b); s.absarc(-a + b, 0, b, PI / 2, PI * 1.5, false); return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 16 }).rotateX(-PI / 2); };
  g.add(mesh(wing(o.sleek ? 3.3 : 2.7, 0.52, 0.05), skin, [0, Y - 0.12, 0.25]), mesh(wing(1.05, 0.28, 0.04), skin, [0, Y + 0.05, -1.05 * long])); const fin = mesh(wing(0.62, 0.34, 0.04), band, [-0.02, Y + 0.3, -1.05 * long]); fin.rotation.z = PI / 2; g.add(fin);
  for (const s of [-1, 1]) { g.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 32), band, [s * 0.95, Y - 0.045, 0.25]), mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.016, 24), toon({ color: "#d8402f" }), [s * 0.95, Y - 0.04, 0.25]), mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 8), dark, [s * 0.36, Y - 0.32, 0.35]), mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.09, 24).rotateZ(PI / 2), dark, [s * 0.36, 0.13, 0.35])); }
  const pane = mesh(new THREE.SphereGeometry(0.33, 28, 20), toon({ color: "#fffaf0", spec: 0.7 }), [0, Y + 0.4, 0.3]); pane.scale.set(1.08, 0.95, 1.05); const eyes = face(0.74, moods, false); eyes.position.set(0, Y + 0.52, 0.665); eyes.rotation.x = -0.14;
  const hub = mesh(new THREE.ConeGeometry(0.11, 0.24, 20).rotateX(PI / 2), toon({ color: "#ffc93a" }), [0, Y, 1.08 * long]); g.add(pane, hub); inkAll(g, { px: o.px ?? 3, line: o.px ?? 2, angle: 50 }); g.add(eyes);
  const prop = new THREE.Group(), blades = [0, 1].map((i) => mesh(new THREE.BoxGeometry(1.15, 0.1, 0.02), dark, [0, 0, 0], [0, 0, (i * PI) / 2])), blur = mesh(new THREE.CircleGeometry(0.6, 40), toon({ color: "#e8f2f8", opacity: 0.38 })); blur.userData.noInk = blur.userData.noAO = true; blur.castShadow = false; prop.add(...blades); inkAll(prop, { px: 2 }); prop.add(blur); prop.position.set(0, Y, 1.02 * long); g.add(prop);
  return Object.assign(g, { spin: (a: number, fast = true) => { prop.rotation.z = a; blur.visible = fast; }, mood: eyes.set });
};
/** a submarine along x: only the back, the tower and the periscope come up; the origin is on the water */
export const submarine = () => {
  const g = new THREE.Group(), steel = toon({ color: "#5d6b78", spec: 0.4 }), dark = toon({ color: "#3b4652" }), hull = mesh(new THREE.CapsuleGeometry(0.75, 5, 12, 36).rotateZ(PI / 2), steel, [0, -0.55, 0]); hull.scale.z = 0.9;
  g.add(hull, mesh(new THREE.CapsuleGeometry(0.42, 0.7, 8, 28), steel, [0, 0.55, 0])); const eye = new THREE.Group(); eye.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.3, 16), dark, [0, 0.4, 0]), mesh(new THREE.CapsuleGeometry(0.17, 0.2, 8, 20).rotateX(PI / 2), dark, [0, 1.15, 0.08])); eye.position.y = 1.0;
  inkAll(g, { px: 3, edges: false }); inkAll(eye, { px: 3, edges: false }); const f = face(0.62, ["sly"], false); f.position.set(0, 1.2, 0.38); eye.add(f); g.add(eye);
  return Object.assign(g, { look: (a: number, up = 1) => { eye.rotation.y = a; eye.position.y = up; } });
};
/** a freighter, its bow to +x, water line at 0; its face is on the side to +z */
export const freighter = (color = "#c8503a") => {
  const g = new THREE.Group(), s = new THREE.Shape(); s.moveTo(-1.7, 0.75); s.lineTo(-1.55, -0.5); s.lineTo(1.3, -0.5); s.quadraticCurveTo(1.75, 0.2, 2.05, 0.95); s.lineTo(1.2, 0.72); s.closePath();
  g.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.12, bevelSegments: 5 }).translate(0, 0, -0.45), toon({ color })), mesh(new THREE.BoxGeometry(0.9, 0.65, 0.8), toon({ color: "#fff4dc" }), [-0.95, 1.1, 0]), mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.6, 24), toon({ color: "#3a3f4c" }), [-0.95, 1.7, 0]), mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.16, 24), toon({ color: "#d8402f" }), [-0.95, 1.75, 0]));
  ["#f0b84a", "#3f8f7a", "#4a7fc0"].forEach((c, i) => g.add(mesh(new THREE.BoxGeometry(0.42, 0.34 + 0.06 * (i % 2), 0.6), toon({ color: c }), [-0.12 + i * 0.47, 0.95, 0]))); inkAll(g, { px: 2.8, line: 1.8, angle: 40 }); const f = face(0.95, ["ok", "scared"]); f.position.set(0.75, 0.22, 0.6); g.add(f);
  return Object.assign(g, { mood: f.set });
};
/** a white ring on the water that spreads: at(age) */
export const ripple = (R = 1) => { const m = mesh(new THREE.RingGeometry(0.86, 1, 48).rotateX(-PI / 2), toon({ color: "#eefaff", glow: 0.6, opacity: 0.8 })); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; return Object.assign(m, { at: (age: number, life = 1.4) => { const u = age / life; m.visible = u >= 0 && u < 1; m.scale.setScalar(Math.max(0.01, R * (0.3 + 0.7 * u))); (m.material as THREE.ShaderMaterial).uniforms.uOpacity.value = 0.8 * (1 - u); } }); };

// ---------- the shot ----------
/** a bullet that flies to +x */
export const bullet = (L = 0.2) => {
  const g = new THREE.Group(), r = L * 0.24; g.add(mesh(new THREE.LatheGeometry([[0, -0.5], [0.24, -0.5], [0.24, 0.1], [0.2, 0.28], [0.1, 0.45], [0, 0.5]].map(([a, b]) => new THREE.Vector2(a * L, b * L)), 28).rotateZ(-PI / 2), toon({ color: "#e0a33a", spec: 0.9 })), mesh(new THREE.CylinderGeometry(r * 1.05, r * 1.05, L * 0.08, 28).rotateZ(PI / 2), toon({ color: "#a86a22" }), [-L * 0.3, 0, 0])); inkAll(g, { px: 2.6, edges: false });
  const f = face(L * 0.42, ["cool", "scared"]); f.position.set(L * 0.05, 0.004, r + 0.004); g.add(f); return Object.assign(g, { mood: f.set });
};
/** a big old revolver: the grip at 0, the barrel to +x */
export const pistol = () => { const g = new THREE.Group(), steel = toon({ color: "#5b6472", spec: 0.7 }), grip = toon({ color: "#8a4a2a" }); g.add(mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.3, 20).rotateZ(PI / 2), steel, [0.24, 0.1, 0]), mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.1, 24).rotateZ(PI / 2), steel, [0.06, 0.09, 0]), mesh(new THREE.BoxGeometry(0.1, 0.06, 0.04), steel, [-0.02, 0.09, 0]), mesh(new THREE.CapsuleGeometry(0.03, 0.1, 6, 14), grip, [-0.05, 0.01, 0], [0, 0, -0.35]), mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 20), steel, [0.03, 0.035, 0])); inkAll(g, { px: 2.6, line: 1.4, angle: 50 }); return g; };

// ---------- inside the ice ----------
/** a tube with thin ends through points */
export const tube = (pts: V3[], r: number, color: string, thin = 0.35, sharp = false) => {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", sharp ? 0 : 0.5), n = 40, geo = new THREE.TubeGeometry(c, n, r, 12), P = geo.attributes.position, m = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const u = i / n, k = thin + (1 - thin) * Math.sin(PI * u) ** 0.5; c.getPointAt(u, m); for (let j = 0; j <= 12; j++) { const q = i * 13 + j; v.fromBufferAttribute(P, q).sub(m).multiplyScalar(k).add(m); P.setXYZ(q, v.x, v.y, v.z); } } geo.computeVertexNormals();
  return mesh(geo, toon({ color }));
};
/** a crack along points: a dark zigzag with a white edge and a sly face at its head; grow(0..1) */
export const crack = (pts: [number, number][], z = 0.03, w = 0.06, eyes = true) => {
  const g = new THREE.Group(), at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const L = at[at.length - 1];
  const strip = (color: string, k: number, dz: number, glow: number) => { const m = mesh(new THREE.BufferGeometry(), toon({ color, glow, relief: 0, side: THREE.DoubleSide })); m.userData.noInk = m.userData.noAO = true; m.castShadow = false; m.frustumCulled = false; g.add(m); return { m, k, dz }; }, l = [strip("#ffffff", 1.9, 0, 0.8), strip("#17304a", 1, 0.006, 0.2)], f = face(0.52, ["sly", "scared"]); if (eyes) g.add(f);
  const point = (s: number): [number, number] => { let i = 1; while (i < pts.length - 1 && at[i] < s) i++; const u = Math.min(1, Math.max(0, (s - at[i - 1]) / (at[i] - at[i - 1]))); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]; };
  return Object.assign(g, { point: (k: number) => point(L * k), mood: f.set, grow: (k: number) => {
    g.visible = k > 0.004; if (!g.visible) return; const s = L * k, list = [...at.map((a, i) => ({ a, p: pts[i] })).filter((q) => q.a < s), { a: s, p: point(s) }];
    for (const { m, k: wide, dz } of l) { const pos: number[] = [], idx: number[] = []; list.forEach((q, i) => { const a = list[Math.max(0, i - 1)].p, b = list[Math.min(list.length - 1, i + 1)].p, d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, h = (w / 2) * wide * Math.min(1, (s - q.a) / 0.5 + (wide > 1.5 ? 0.12 : 0.02)); pos.push(q.p[0] + nx * h, q.p[1] + ny * h, z + dz, q.p[0] - nx * h, q.p[1] - ny * h, z + dz); if (i) { const o = i * 2; idx.push(o - 2, o - 1, o, o - 1, o + 1, o); } }); const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); geo.setIndex(idx); geo.computeVertexNormals(); m.geometry.dispose(); m.geometry = geo; }
    const h = point(s); f.position.set(h[0], h[1] + 0.02, z + 0.05);
  } });
};

// ---------- paper and glass ----------
export const line = (x: Ctx, s: string, cx: number, cy: number, size: number, color: string, max = 1e9) => { x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `900 ${size}px "Libre Franklin", "Arial Black", Arial, sans-serif`; const w = x.measureText(s).width; if (w > max) x.font = x.font.replace(/\d+px/, `${Math.floor((size * max) / w)}px`); x.fillText(s, cx, cy); };
export const sheet = (key: string, W: number, H: number, w: number, h: number, draw: (x: Ctx, W: number, H: number) => void, clear = false) => { const m = mesh(new THREE.PlaneGeometry(w, h), toon({ map: paintTex("es_" + key, W, H, [1, 1], (x) => { if (clear) x.clearRect(0, 0, W, H); draw(x, W, H); }).map, glow: 0.25, relief: 0, side: THREE.DoubleSide })); if (clear) (m.material as THREE.ShaderMaterial).transparent = true; m.userData.noInk = m.userData.noAO = true; m.castShadow = false; return m; };
/** the plan of the ship on a board, and the stamp that falls on it: stamp(0..1) */
export const plan = () => {
  const g = new THREE.Group(), wood = toon({ color: "#8a5a36", coat: "wood" }); for (const s of [-1, 1]) g.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.9, 12), wood, [s * 0.5, 0.95, -0.06])); g.add(mesh(new THREE.BoxGeometry(1.5, 1.1, 0.05), wood, [0, 1.35, -0.03])); inkAll(g, { px: 3 });
  const p = sheet("plan", 1024, 740, 1.4, 1.0, (x, W, H) => { x.fillStyle = "#2f6fb0"; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(255,255,255,0.22)"; x.lineWidth = 2; for (let i = 0; i < W; i += 50) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.moveTo(0, i); x.lineTo(W, i); x.stroke(); } x.strokeStyle = "#fff"; x.lineWidth = 9; x.beginPath(); x.moveTo(110, 360); x.lineTo(900, 360); x.lineTo(820, 540); x.lineTo(170, 540); x.closePath(); x.moveTo(600, 360); x.lineTo(600, 260); x.lineTo(720, 260); x.lineTo(720, 360); x.stroke(); x.beginPath(); x.moveTo(210, 320); x.lineTo(330, 320); x.lineTo(350, 290); x.moveTo(250, 340); x.lineTo(290, 300); x.stroke(); line(x, "KAPAL INDUK ES", W / 2, 120, 96, "#fff", W * 0.86); }); p.position.set(0, 1.35, 0.004); g.add(p);
  const st = sheet("stamp", 800, 340, 1.15, 0.49, (x, W, H) => { x.strokeStyle = "#d8301f"; x.lineWidth = 26; x.strokeRect(30, 30, W - 60, H - 60); line(x, "BATAL", W / 2, H / 2 + 8, 230, "#d8301f", W - 130); }, true); g.add(st);
  return Object.assign(g, { stamp: (k: number) => { st.visible = k > 0; const q = 1 + 2.2 * (1 - k); st.scale.setScalar(q); st.position.set(0, 1.3, 0.012 + 0.5 * (1 - k)); st.rotation.z = 0.2; } });
};
/** the bill: it unrolls down from the hand by `out` metres and then along the floor */
export const bill = () => {
  const W = 0.42, L = 3.4, N = 60, geo = new THREE.PlaneGeometry(W, L, 1, N), m = mesh(geo, toon({ map: paintTex("es_bill", 420, 3400, [1, 1], (x) => { x.fillStyle = "#fffaf0"; x.fillRect(0, 0, 420, 3400); line(x, "TAGIHAN", 210, 70, 80, "#d8301f", 370); for (let i = 0; i < 34; i++) { x.fillStyle = "#6b5a5a"; x.fillRect(35, 170 + i * 92, 120 + 60 * ((i * 7) % 3) * 0.5, 16); line(x, "£" + "0".repeat(3 + (i % 5)), 310, 178 + i * 92, 46, "#2b1a20", 180); } }).map, glow: 0.2, relief: 0, side: THREE.DoubleSide })), roll = mesh(new THREE.CylinderGeometry(0.07, 0.07, W + 0.01, 24).rotateZ(PI / 2), toon({ color: "#f4e8d4" })), g = new THREE.Group().add(m, roll); m.frustumCulled = false; m.userData.noInk = true; inkAll(roll, { px: 2.4 });
  return Object.assign(g, { out: (hand: V3, floor: number, len: number) => { const P = geo.attributes.position, drop = Math.max(0.05, hand[1] - floor - 0.02), at = (s: number): [number, number] => (s < drop ? [hand[1] - s, 0] : [floor + 0.015, s - drop]); for (let i = 0; i <= N; i++) { const [y, z] = at(Math.min(len, (i / N) * L)); for (const j of [0, 1]) P.setXYZ(i * 2 + j, hand[0] + (j - 0.5) * W, y, hand[2] + z); } P.needsUpdate = true; geo.computeVertexNormals(); const [y, z] = at(len), k = 0.4 + 0.6 * (1 - len / L); roll.scale.set(1, k, k); roll.position.set(hand[0], Math.max(y, floor + 0.07 * k), hand[2] + z); } });
};
/** a board that says which summer it is: show(1..3) */
export const summers = () => {
  const g = new THREE.Group(), wood = toon({ color: "#8a5a36", coat: "wood" }); g.add(mesh(new THREE.CylinderGeometry(0.04, 0.045, 1.5, 12), wood, [0, 0.75, -0.05]), mesh(new THREE.BoxGeometry(1.06, 0.86, 0.05), wood, [0, 1.45, -0.03])); inkAll(g, { px: 3 });
  const l = [1, 2, 3].map((n) => { const m = sheet("sum" + n, 800, 640, 0.98, 0.78, (x, W, H) => { x.fillStyle = "#fbf1dc"; x.fillRect(0, 0, W, H); line(x, "MUSIM PANAS", W / 2, 120, 100, INK, W * 0.88); line(x, "KE-" + n, W / 2, 400, 330, "#e8702a", W * 0.88); }); m.position.set(0, 1.45, 0.004); g.add(m); return m; });
  return Object.assign(g, { show: (n: number) => l.forEach((m, i) => (m.visible = i + 1 === n)) });
};
/** a wide glass with a drink; r = its radius, h = its height; top = where the drink ends */
export const tumbler = (r = 0.3, h = 0.52) => { const g = new THREE.Group(), wall = mesh(new THREE.LatheGeometry([[0, 0], [r * 0.92, 0], [r, h], [r * 0.95, h], [r * 0.87, 0.07], [0, 0.07]].map(([a, b]) => new THREE.Vector2(a, b)), 64), glass({ a: 0.12, rim: 0.7 })); wall.renderOrder = 5; wall.castShadow = false; wall.userData.noInk = wall.userData.noAO = true; const top = h * 0.68, drink = mesh(new THREE.CylinderGeometry(r * 0.93, r * 0.86, top - 0.07, 56), toon({ color: "#f0a63a", opacity: 0.72, glow: 0.35, spec: 0.5 }), [0, 0.07 + (top - 0.07) / 2, 0]); drink.renderOrder = 2; drink.castShadow = false; drink.userData.noAO = true; g.add(drink, wall); return Object.assign(g, { top }); };
