// Tikus ranjau · THE THINGS: the rat in its harness, sleepy mines, the boot, the rope, the banana, the detector and the signs.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { realAnimal } from "../../kit/toon/real_animals";
import { inkAll } from "../../kit/toon/ink";
import { paintTex, type Tex } from "../../kit/toon/tex";
import { mesh } from "../../kit/toon/props";

const PI = Math.PI, TAU = 2 * PI, INK = "#2b1a20";
type Ctx = CanvasRenderingContext2D;

// ---------- the rat ----------
export const RAT = 2.5; // a giant pouched rat, a little bigger than life
/** a red harness: a band behind the forelegs, one before the hips, a strap along the back */
const HARNESS = /* glsl */ `vec4 paint(vec3 p){
  float b = step(0.026, p.y) * (step(abs(p.x - 0.012), 0.0075) + step(abs(p.x + 0.030), 0.0075)), s = step(abs(p.z), 0.007) * step(0.045, p.y) * step(-0.030, p.x) * step(p.x, 0.012);
  return vec4(0.86, 0.13, 0.10, min(1.0, b + s)); }`;
export const rat = (o: { harness?: boolean; shells?: number } = {}) => realAnimal("rat_giant", { size: RAT, shells: o.shells ?? 14, tint: [1.75, 1.4, 1.1], paint: o.harness === false ? undefined : HARNESS });

// ---------- faces painted on things ----------
const dot = (x: Ctx, cx: number, cy: number, rx: number, ry = rx) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill(); };
export type MineFace = "sleep" | "peek" | "awake";
const mineFace = (k: MineFace) => paintTex("mine_" + k, 512, 256, [1, 1], (x) => {
  x.clearRect(0, 0, 512, 256); x.strokeStyle = x.fillStyle = INK; x.lineWidth = 15; x.lineCap = "round";
  for (const s of [-1, 1]) {
    const cx = 256 + s * 92, shut = k === "sleep" || (k === "peek" && s < 0);
    if (shut) { x.beginPath(); x.arc(cx, 84, 40, 0.15 * PI, 0.85 * PI); x.stroke(); }
    else { const r = k === "awake" ? 54 : 42; x.fillStyle = "#fffaf0"; dot(x, cx, 98, r, r); x.beginPath(); x.arc(cx, 98, r, 0, TAU); x.stroke(); x.fillStyle = INK; dot(x, cx, k === "awake" ? 78 : 80, k === "awake" ? 13 : 17); if (k === "peek") { x.clearRect(0 + cx - 60, 30, 120, 50); x.beginPath(); x.moveTo(cx - 42, 82); x.lineTo(cx + 42, 82); x.stroke(); } }
  }
  x.beginPath();
  if (k === "awake") { x.moveTo(196, 208); for (let i = 0; i <= 8; i++) x.lineTo(196 + i * 15, 208 + (i % 2 ? -16 : 6)); } else if (k === "peek") { x.moveTo(228, 200); x.lineTo(288, 194); } else x.ellipse(256, 196, 17, 13, 0, 0, TAU);
  x.stroke();
});
const decal = (t: Tex, w: number, h: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon({ map: t.map, glow: 1, relief: 0, fog: 0 })); (m.material as THREE.ShaderMaterial).transparent = true; m.userData.noInk = m.userData.noAO = true; m.castShadow = m.receiveShadow = false; return m; };

/** a mine with a face to +z; press(k) lets its plate down, face(kind) */
export const mine = (r = 0.24) => {
  const g = new THREE.Group(), green = toon({ color: "#6f8750" }), dark = toon({ color: "#4d6138" }), h = r * 0.82;
  const plate = new THREE.Group().add(mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.56, r * 0.2, 40), toon({ color: "#c65a3a" })), mesh(new THREE.CylinderGeometry(r * 0.13, r * 0.13, r * 0.1, 20), dark, [0, r * 0.14, 0]));
  g.add(mesh(new THREE.CylinderGeometry(r * 0.96, r, h, 56), green, [0, h / 2, 0]), mesh(new THREE.TorusGeometry(r * 0.97, r * 0.055, 12, 60).rotateX(PI / 2), dark, [0, h * 0.94, 0]), mesh(new THREE.TorusGeometry(r, r * 0.055, 12, 60).rotateX(PI / 2), dark, [0, h * 0.06, 0]), plate);
  inkAll(g, { px: 3, line: 1.2, angle: 50 });
  const geo = new THREE.CylinderGeometry(r * 1.004, r * 1.012, h * 0.84, 40, 1, true, -0.8, 1.6), faces = (["sleep", "peek", "awake"] as const).map((k) => { const m = new THREE.Mesh(geo, toon({ map: mineFace(k).map, glow: 0.75, relief: 0 })); (m.material as THREE.ShaderMaterial).transparent = true; m.position.y = h / 2; m.userData.noInk = m.userData.noAO = true; m.castShadow = false; g.add(m); return m; });
  const press = (k: number) => { plate.position.y = h + r * 0.1 - r * 0.17 * k; };
  press(0);
  return Object.assign(g, { press, face: (k: MineFace) => faces.forEach((m, i) => (m.visible = ["sleep", "peek", "awake"][i] === k)), top: h + r * 0.24 });
};
/** the boot of a soldier with the leg that goes out of the picture; the sole is at y = 0, the toe to +x */
export const boot = (s = 0.5) => {
  const g = new THREE.Group(), hide = toon({ color: "#5a3a2a", spec: 0.35 }), sole = toon({ color: "#2c2226" }), out = new THREE.Shape();
  out.moveTo(-0.3, 0); out.lineTo(0.62, 0); out.bezierCurveTo(0.76, 0.02, 0.76, 0.3, 0.56, 0.34); out.bezierCurveTo(0.36, 0.4, 0.26, 0.42, 0.24, 0.6); out.lineTo(0.25, 1.0); out.lineTo(-0.27, 1.0); out.bezierCurveTo(-0.24, 0.6, -0.36, 0.4, -0.3, 0);
  g.add(mesh(new THREE.ExtrudeGeometry(out, { depth: 0.26, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.09, bevelSegments: 6, curveSegments: 20 }).translate(0, 0.14, -0.13), hide), mesh(new THREE.BoxGeometry(1.08, 0.12, 0.44), sole, [0.17, 0.06, 0]), mesh(new THREE.CylinderGeometry(0.3, 0.3, 5, 30).translate(0, 3.5, 0), toon({ color: "#6d7f4c" })), mesh(new THREE.TorusGeometry(0.29, 0.07, 12, 36).rotateX(PI / 2), toon({ color: "#57683c" }), [0, 1.1, 0]));
  for (let i = 0; i < 5; i++) g.add(mesh(new THREE.BoxGeometry(0.13, 0.1, 0.42), sole, [-0.26 + i * 0.22, -0.03, 0]));
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.CapsuleGeometry(0.022, 0.24, 4, 10).rotateX(PI / 2), toon({ color: "#e8d8b0" }), [0.38 - i * 0.055, 0.5 + i * 0.15, 0], [0, 0, 0.5]));
  inkAll(g, { px: 3.2, line: 1.4, angle: 50 }); g.scale.setScalar(s);
  return g;
};
/** a rope between two points that hangs; pull(a, b, sag, dip): dip = [x at which it is pulled down, how far] */
export const rope = (color = "#f0d9a0", r = 0.012) => {
  const N = 40, m = mesh(new THREE.BufferGeometry(), toon({ color }));
  m.frustumCulled = false; m.userData.noInk = m.userData.noAO = true;
  return Object.assign(m, { pull: (a: V3, b: V3, sag = 0.1, via?: V3) => {
    const q = (u: number) => { if (!via) return new THREE.Vector3(...a).lerp(new THREE.Vector3(...b), u).add(new THREE.Vector3(0, -sag * 4 * u * (1 - u), 0)); const k = Math.min(0.95, Math.max(0.05, (via[0] - a[0]) / (b[0] - a[0]))), [p, w, v] = u < k ? [a, via, u / k] : [via, b, (u - k) / (1 - k)]; return new THREE.Vector3(...(p as V3)).lerp(new THREE.Vector3(...(w as V3)), v as number); };
    m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, i) => q(i / 16))), N, r, 8);
  } });
};
/** a banana with its middle at 0, the ends up; L = its length */
export const banana = (L = 0.3) => {
  const g = new THREE.Group(), c = new THREE.CatmullRomCurve3([[-0.5, 0.2], [-0.3, 0.02], [0, -0.05], [0.3, 0.02], [0.47, 0.17]].map(([x, y]) => new THREE.Vector3(x * L, y * L, 0))), geo = new THREE.TubeGeometry(c, 40, L * 0.115, 7), P = geo.attributes.position, v = new THREE.Vector3(), m = new THREE.Vector3();
  for (let i = 0; i <= 40; i++) { const u = i / 40, k = 0.24 + 0.76 * Math.sin(PI * Math.min(1, Math.max(0, 0.06 + 0.88 * u))) ** 0.55; c.getPointAt(u, m); for (let j = 0; j <= 7; j++) { const n = i * 8 + j; v.fromBufferAttribute(P, n).sub(m).multiplyScalar(k).add(m); P.setXYZ(n, v.x, v.y, v.z); } }
  geo.computeVertexNormals();
  const tip = toon({ color: "#5a3a22" });
  g.add(mesh(geo, toon({ color: "#ffd735", shade: "#d99a1e" })), mesh(new THREE.CylinderGeometry(L * 0.026, L * 0.034, L * 0.13, 10), tip, [-0.52 * L, 0.24 * L, 0], [0, 0, 0.7]), mesh(new THREE.SphereGeometry(L * 0.03, 10, 8), tip, [0.48 * L, 0.185 * L, 0]));
  inkAll(g, { px: 2.8, edges: false });
  return g;
};
/** a metal detector: held at 0, its ring lies on the ground at `reach` */
export const detector = () => {
  const g = new THREE.Group(), pole = mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 12), toon({ color: "#b9bec8", spec: 0.6 })), coil = new THREE.Group().add(mesh(new THREE.TorusGeometry(0.15, 0.028, 14, 44).rotateX(PI / 2), toon({ color: "#3a3f4c" })), mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.035, 20), toon({ color: "#5a6072" })), mesh(new THREE.BoxGeometry(0.28, 0.02, 0.03), toon({ color: "#3a3f4c" }))), box = mesh(new THREE.BoxGeometry(0.1, 0.09, 0.16), toon({ color: "#f0b429" })), lamp = mesh(new THREE.SphereGeometry(0.032, 16, 12), toon({ color: "#ff3a24" }));
  g.add(pole, coil, box, lamp); inkAll(g, { px: 2.6, edges: false });
  const up = new THREE.Vector3(0, 1, 0);
  return Object.assign(g, { aim: (hand: V3, ground: V3, lit: number) => {
    const a = new THREE.Vector3(...hand), b = new THREE.Vector3(...ground), d = a.clone().sub(b), L = d.length();
    pole.position.copy(a).add(b).multiplyScalar(0.5); pole.scale.y = L; pole.quaternion.setFromUnitVectors(up, d.normalize()); coil.position.copy(b); box.position.copy(b).addScaledVector(d, L * 0.88); box.quaternion.copy(pole.quaternion); lamp.position.copy(box.position).add(new THREE.Vector3(0, 0.07, 0));
    (lamp.material as THREE.ShaderMaterial).uniforms.uGlow.value = lit; coil.scale.setScalar(1 + 0.08 * lit);
  } });
};
/** a nail, a flat tin and a spoon of old iron */
export const nail = (L = 0.26) => { const g = new THREE.Group(), m = toon({ color: "#9aa3b2", spec: 0.6 }); g.add(mesh(new THREE.CylinderGeometry(L * 0.05, L * 0.05, L, 14), m), mesh(new THREE.CylinderGeometry(L * 0.14, L * 0.14, L * 0.06, 20), m, [0, L / 2, 0]), mesh(new THREE.ConeGeometry(L * 0.05, L * 0.14, 14).rotateX(PI), m, [0, -L * 0.57, 0])); inkAll(g, { px: 2.6, edges: false }); return g; };
export const tin = (r = 0.13, color = "#d8483a") => { const g = new THREE.Group(), m = toon({ color: "#b9c0cc", spec: 0.6 }); g.add(mesh(new THREE.CylinderGeometry(r, r, r * 2, 40, 1, true), Object.assign(toon({ color: "#b9c0cc", side: THREE.DoubleSide }))), mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, r * 1.35, 40, 1, true), toon({ color })), mesh(new THREE.TorusGeometry(r, r * 0.06, 10, 40).rotateX(PI / 2), m, [0, r, 0]), mesh(new THREE.TorusGeometry(r, r * 0.06, 10, 40).rotateX(PI / 2), m, [0, -r, 0])); inkAll(g, { px: 2.8, edges: false }); return g; };

// ---------- signs ----------
const line = (x: Ctx, s: string, cx: number, cy: number, size: number, color: string, max = 1e9) => { x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `900 ${size}px "Libre Franklin", "Arial Black", Arial, sans-serif`; const w = x.measureText(s).width; if (w > max) x.font = x.font.replace(/\d+px/, `${Math.floor((size * max) / w)}px`); x.fillText(s, cx, cy); };
const plane = (key: string, W: number, H: number, back: string, w: number, h: number, draw: (x: Ctx) => void) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon({ map: paintTex("ranjau_" + key, W, H, [1, H / W], (x) => { x.fillStyle = back; x.fillRect(0, 0, W, H); draw(x); }).map, glow: 0.3, relief: 0 })); m.userData.noInk = m.userData.noAO = true; return m; };
const post = (h: number) => mesh(new THREE.CylinderGeometry(0.035, 0.04, h, 14), toon({ color: "#8a5a36", coat: "wood" }), [0, h / 2, -0.05]);
/** the red board with the skull */
export const danger = () => {
  const g = new THREE.Group(), back = mesh(new THREE.BoxGeometry(0.62, 0.5, 0.05), toon({ color: "#8f1d16" }), [0, 0.95, -0.012]);
  const face = plane("skull", 620, 500, "#d8301f", 0.58, 0.46, (x) => {
    x.fillStyle = "#fff6e4"; dot(x, 310, 160, 105, 98); x.beginPath(); x.roundRect(255, 220, 110, 70, 18); x.fill();
    x.fillStyle = "#d8301f"; dot(x, 270, 165, 27, 31); dot(x, 350, 165, 27, 31); x.beginPath(); x.moveTo(310, 195); x.lineTo(296, 222); x.lineTo(324, 222); x.fill(); for (const u of [283, 310, 337]) x.fillRect(u - 3, 250, 6, 40);
    line(x, "AWAS RANJAU", 310, 400, 92, "#fff6e4", 560);
  });
  face.position.set(0, 0.95, 0.016); g.add(post(0.95), back); inkAll(g, { px: 3 }); g.add(face);
  return g;
};
/** a board on two legs, `draw` fills it */
const board = (key: string, w: number, h: number, y: number, draw: (x: Ctx, W: number, H: number) => void) => {
  const g = new THREE.Group(), W = 1024, H = Math.round((1024 * h) / w);
  for (const s of [-1, 1]) { const p = post(y); p.position.x = s * w * 0.36; g.add(p); }
  g.add(mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.06), toon({ color: "#8a5a36", coat: "wood" }), [0, y, -0.02])); inkAll(g, { px: 3 });
  const f = plane(key, W, H, "#fbf1dc", w, h, (x) => draw(x, W, H)); f.position.set(0, y, 0.016); g.add(f);
  return g;
};
export const timeBoard = (who: string, time: string, color: string, y = 1.42) => board(who, 1.0, 0.56, y, (x, W, H) => { line(x, who, W / 2, H * 0.24, 130, INK, W * 0.8); line(x, time, W / 2, H * 0.66, 260, color, W * 0.88); });
/** how many mines Ronin has found: count(n) */
export const record = () => {
  const g = board("ronin", 1.5, 1.05, 1.45, (x, W, H) => { line(x, "RONIN", W / 2, H * 0.17, 170, INK, W * 0.8); line(x, "RANJAU DITEMUKAN", W / 2, H * 0.86, 100, "#8a5a36", W * 0.88); x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.moveTo(60, H * 0.3); x.lineTo(W - 60, H * 0.3); x.stroke(); });
  const glyph = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => paintTex("ranjau_d" + d, 200, 256, [1, 1], (x) => { x.fillStyle = "#fbf1dc"; x.fillRect(0, 0, 200, 256); line(x, String(d), 100, 138, 262, "#d8301f"); }).map);
  const row = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.46), toon({ map: glyph[0], glow: 0.3, relief: 0 })); m.position.set(0, 1.42, 0.022 + i * 0.001); m.userData.noInk = m.userData.noAO = true; g.add(m); return m; });
  return Object.assign(g, { count: (n: number, big = 1) => { const s = String(Math.round(n)); row.forEach((m, i) => { m.visible = i < s.length; if (!m.visible) return; (m.material as THREE.ShaderMaterial).uniforms.uMap.value = glyph[+s[i]]; m.position.x = (i - (s.length - 1) / 2) * 0.35 * big; m.scale.setScalar(big); }); } });
};
/** a curly smell: a ribbon that runs from a to b; grow 0..1, t = s */
export const scent = (color = "#ff7a2a") => {
  const m = mesh(new THREE.BufferGeometry(), toon({ color, glow: 0.85, relief: 0 })); m.frustumCulled = false; m.castShadow = false; m.userData.noAO = m.userData.noInk = true; (m.material as THREE.ShaderMaterial).transparent = true;
  return Object.assign(m, { rise: (a: V3, b: V3, grow: number, t: number, wide = 0.05, r = 0.017) => {
    m.visible = grow > 0.03; if (!m.visible) return;
    const N = 48, pts = Array.from({ length: N + 1 }, (_, i) => { const u = (i / N) * grow, w = wide * Math.sin(PI * Math.min(1, u * 1.15)); return new THREE.Vector3(a[0] + (b[0] - a[0]) * u ** 1.4 + w * Math.sin(u * 15 - t * 5), a[1] + (b[1] - a[1]) * u + 0.05 * Math.sin(PI * u), a[2] + (b[2] - a[2]) * u + 0.4 * w * Math.cos(u * 12 - t * 4)); });
    m.geometry.dispose(); const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, r, 8), P = geo.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3(), curve = new THREE.CatmullRomCurve3(pts);
    for (let i = 0; i <= 90; i++) { const u = i / 90, k = Math.sin(PI * (0.04 + 0.92 * u)) ** 0.6; curve.getPointAt(u, c); for (let j = 0; j <= 8; j++) { const n = i * 9 + j; v.fromBufferAttribute(P, n).sub(c).multiplyScalar(k).add(c); P.setXYZ(n, v.x, v.y, v.z); } }
    m.geometry = geo;
  } });
};
