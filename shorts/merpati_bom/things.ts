// Merpati bom · THE THINGS: the pigeon and its vest, the glowing glass it pecks, drops of water, grain, the drawings.
// Models: tools/props/merpati_*.sculta. The pigeon: procedural-animals (kit/toon/pigeon.mjs). Motion of nature: FastNoiseLite. Metres, y up.
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { rng } from "../../kit/toon/tex";
import { noise } from "../../kit/noise";
import { realAnimal } from "../../kit/toon/real_animals";

export const thing = (n: string, p: V3 = [0, 0, 0], ry = 0, s = 1, px = 2.6, mats?: Record<string, THREE.Material>) => { const m = model("merpati_" + n, { px, line: 1.6, mats }); m.position.set(...p); m.rotation.y = ry; m.scale.setScalar(s); return m; };
export const quiet = <T extends THREE.Object3D>(m: T) => { m.userData.noInk = m.userData.noAO = true; m.castShadow = false; m.frustumCulled = false; return m; };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v)), INK = "#2b1a20", TAU = 2 * Math.PI;

// ---------- the pigeon ----------
/** the tip of its bill, for a bird of size 1 that looks straight ahead: [ahead, up]; at rest and in the hit of a peck */
export const BILL = { rest: [0.189, 0.304], hit: [0.266, 0.171] } as const;
/** a red vest with a cream edge; uVest 0..1 = how far it is pulled on */
const VEST = /* glsl */ `vec4 paint(vec3 p){
  float s = p.x * 0.8 + (p.y - 0.17) * 0.62, b = smoothstep(-0.056, -0.054, s) * (1.0 - smoothstep(0.050, 0.052, s)) * step(s, -0.056 + 0.112 * uVest), edge = 1.0 - step(0.0065, min(abs(s + 0.050), abs(s - 0.045)));
  float seam = step(abs(p.z), 0.0045) * step(0.0, p.x), dot = step(length(vec2(abs(p.z) - 0.012, mod(p.y, 0.022) - 0.011)), 0.0032) * step(0.0, p.x);
  return vec4(mix(vec3(0.88, 0.25, 0.15), vec3(1.0, 0.87, 0.52), max(max(edge, seam), dot)), b); }`;
export interface Pose { /** the moments its bill hits (s) */ hits?: number[]; /** -1 it looks to its left, 1 to its right */ look?: number; walk?: number; lid?: number; pupil?: number; /** its head down in the grain, 0..1 */ eat?: number; flap?: number }
/** how far a peck is struck out at t, 0..1 */
export const strike = (t: number, hits: number[]) => hits.reduce((m, h) => Math.max(m, t < h ? ease((t - h + 0.15) / 0.15) : 1 - ease((t - h) / 0.24)), 0);
/** size 1 = a bird of 0.31 m. It looks along its own +X; face(ry) turns it: 0 = to the right of the picture, PI/2 = away, -PI/2 = to the camera */
export const dove = (o: { size?: number; vest?: number; seed?: number; shells?: number; tint?: [number, number, number] } = {}) => {
  const uVest = { value: o.vest ?? 0 }, a = realAnimal("pigeon", { size: o.size ?? 1, shells: o.shells ?? 12, tint: o.tint, uniforms: { uVest }, paint: "uniform float uVest;\n" + VEST }), s = (o.seed ?? 1) * 17;
  return Object.assign(a, { vest: uVest, pose: (t: number, p: Pose = {}) => {
    const u = strike(t, p.hits ?? []), f = t * 30 + s, l = p.look ?? 0, mood = { lid: p.lid ?? 0, pupil: p.pupil ?? 0.35 };
    // a bird in the air goes on flapping while it pecks
    if (u > 0.002) a.at("peck", 5 + 8 * u, { ...mood, from: p.flap ? ["flap", f, 1 - 0.55 * Math.min(1, u * 1.5)] : ["watch", f, 1 - Math.min(1, u * 3)] });
    else if ((p.walk ?? 0) > 0) a.at("walk", f * 1.2, { ...mood, from: ["watch", f, 1 - p.walk!] });
    else if ((p.eat ?? 0) > 0) a.at("eat", f, { ...mood, from: ["watch", f, 1 - p.eat!] });
    else if ((p.flap ?? 0) > 0) a.at("flap", f, { ...mood, from: ["watch", f, 1 - p.flap!] });
    else a.at("watch", f, { ...mood, from: [l < 0 ? "left" : "right", f, Math.abs(l)] });
  } });
};

// ---------- the glass it pecks ----------
type Ctx = CanvasRenderingContext2D; type Kind = "ship" | "cloud" | "photo";
const pic = new Map<Kind, THREE.CanvasTexture>();
const dot = (x: Ctx, a: number, b: number, rx: number, ry = rx) => { x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, TAU); x.fill(); };
const picture = (k: Kind) => {
  let t = pic.get(k); if (t) return t;
  const c = document.createElement("canvas"); c.width = c.height = 768; const x = c.getContext("2d")!; x.lineJoin = x.lineCap = "round"; x.strokeStyle = INK; x.fillStyle = "#2a3e62"; x.lineWidth = 12;
  const P = (q: [number, number][], fill: string, line = true) => { x.beginPath(); q.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fillStyle = fill; x.fill(); if (line) x.stroke(); };
  if (k === "ship") {
    P([[300, 300], [300, 200], [440, 200], [440, 300]], "#8fa6c4"); P([[210, 390], [210, 300], [530, 300], [530, 390]], "#a9bcd6"); P([[560, 390], [560, 270], [620, 270], [620, 390]], "#8fa6c4"); P([[556, 296], [556, 250], [624, 250], [624, 296]], "#e0483a");
    P([[92, 390], [676, 390], [612, 520], [170, 520]], "#7d95b8"); P([[158, 488], [628, 488], [612, 520], [170, 520]], "#e0483a", false); x.fillStyle = "#fff4cf"; for (const a of [260, 340, 420, 500]) dot(x, a, 345, 20);
    x.strokeStyle = "#f3fbff"; x.lineWidth = 14; for (const [a, b] of [[60, 566], [260, 590], [470, 566]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 55, b - 34, a + 110, b); x.quadraticCurveTo(a + 165, b + 34, a + 220, b); x.stroke(); }
    x.beginPath(); x.moveTo(370, 200); x.lineTo(370, 110); x.strokeStyle = INK; x.lineWidth = 12; x.stroke();
  } else if (k === "cloud") {
    x.fillStyle = INK; for (const [a, b, r] of [[250, 420, 122], [390, 340, 162], [530, 420, 132], [390, 460, 132]]) dot(x, a, b, r); x.fillStyle = "#ffffff"; for (const [a, b, r] of [[250, 420, 110], [390, 340, 150], [530, 420, 120], [390, 460, 120]]) dot(x, a, b, r); x.fillStyle = "#d5dff2"; dot(x, 390, 545, 190, 26);
    x.fillStyle = INK; dot(x, 335, 400, 14, 20); dot(x, 445, 400, 14, 20); x.beginPath(); x.arc(390, 425, 38, 0.15 * Math.PI, 0.85 * Math.PI); x.stroke();
  } else {
    // the photograph of the general; his nose lies a little under the middle, where the bill hits
    x.fillStyle = "#f3e2bd"; x.fillRect(0, 0, 768, 768); x.fillStyle = "#e5cd9c"; for (let i = 0; i < 9; i++) x.fillRect(0, i * 96, 768, 6);
    P([[60, 780], [110, 660], [270, 610], [500, 610], [660, 660], [710, 780]], "#6f8748"); P([[300, 610], [468, 610], [384, 730]], "#c8402e"); x.fillStyle = "#ffd257"; for (const a of [170, 230, 540, 600]) { dot(x, a, 716, 22); }
    x.fillStyle = "#ffd0a4"; x.beginPath(); x.ellipse(384, 402, 218, 232, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = "#f3b487"; x.beginPath(); x.ellipse(384, 402, 206, 220, 0, -0.35, 1.7); x.ellipse(350, 380, 206, 220, 0, 1.7, -0.35, true); x.fill();
    P([[150, 270], [120, 140], [250, 66], [520, 66], [648, 140], [618, 270]], "#5c7040"); P([[158, 292], [150, 232], [618, 232], [610, 292]], "#3f4d2c"); x.fillStyle = "#ffd257"; dot(x, 384, 160, 40); x.stroke();
    x.strokeStyle = "#f1ece4"; x.lineWidth = 26; x.beginPath(); x.moveTo(232, 338); x.lineTo(338, 356); x.moveTo(536, 338); x.lineTo(430, 356); x.stroke(); x.fillStyle = INK; dot(x, 292, 392, 17, 24); dot(x, 476, 392, 17, 24);
    x.strokeStyle = INK; x.lineWidth = 11; x.fillStyle = "#f1ece4"; x.beginPath(); x.moveTo(384, 508); x.bezierCurveTo(300, 480, 210, 520, 196, 592); x.bezierCurveTo(270, 600, 340, 590, 384, 560); x.bezierCurveTo(428, 590, 498, 600, 572, 592); x.bezierCurveTo(558, 520, 468, 480, 384, 508); x.fill(); x.stroke();
    x.fillStyle = "#e2453a"; x.beginPath(); x.ellipse(384, 455, 66, 56, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = "#ff9c8a"; dot(x, 362, 434, 18, 13);
  }
  t = new THREE.CanvasTexture(c); t.anisotropy = 8; pic.set(k, t); return t;
};
/** a pane w x h round the origin, front to +Z. at({ on 0..1, off: where its picture stands (-1..1), hit: s since the last tap, k: how much of picture b shows }) */
export const pane = (w: number, h: number, a: Kind = "ship", b: Kind = "ship", o: { zoom?: number; aim?: boolean; /** how solid the glass is */ base?: number } = {}) => {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: picture(a) }, uB: { value: picture(b) }, uK: { value: 0 }, uOn: { value: 1 }, uOff: { value: new THREE.Vector2() }, uHit: { value: 9 }, uAt: { value: new THREE.Vector2(0, -0.185) }, uS: { value: new THREE.Vector2(w / Math.min(w, h), h / Math.min(w, h)) }, uZ: { value: o.zoom ?? 1 }, uAim: { value: o.aim === false ? 0 : 1 }, uBase: { value: o.base ?? 0.13 }, uPhoto: { value: new THREE.Vector2(a === "photo" ? 1 : 0, b === "photo" ? 1 : 0) } },
    vertexShader: "varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec2 v; uniform sampler2D uA, uB; uniform float uK, uOn, uHit, uZ, uAim, uBase; uniform vec2 uOff, uAt, uS, uPhoto;
  vec4 get(sampler2D s, vec2 p){ vec2 q = p * 0.5 + 0.5; return texture2D(s, q) * step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0); }
  float ink(vec3 c){ return 1.0 - smoothstep(0.22, 0.42, dot(c, vec3(0.34))); }
  void main(){ vec4 a = get(uA, (v * uS - uOff) / uZ), b = uPhoto.y > 0.5 ? get(uB, v * uS) : get(uB, (v * uS - uOff) / uZ); float d = length(v * uS - uAt);
    vec3 glass = mix(vec3(0.45, 0.80, 0.92), vec3(0.74, 0.95, 0.98), 0.5 + 0.5 * v.y); float ga = uBase * uOn + 0.07;
    float aim = uAim * uOn * max(max(step(abs(d - 0.24), 0.010), step(abs(v.x * uS.x - uAt.x), 0.010) * step(0.18, d) * step(d, 0.31)), step(abs(v.y * uS.y - uAt.y), 0.010) * step(0.18, d) * step(d, 0.31));
    float pa = a.a * mix(mix(0.40, 0.86, ink(a.rgb)), 0.62, uPhoto.x), pb = b.a * mix(mix(0.40, 0.86, ink(b.rgb)), max(mix(0.40, 0.55, step(0.3, b.r - b.g)), 0.88 * ink(b.rgb)), uPhoto.y), k = mix(pa, pb, uK) * uOn; vec3 c = mix(glass, mix(a.rgb, b.rgb, pb < 0.01 ? 0.0 : pa < 0.01 ? 1.0 : uK), max(k, 0.9 * uPhoto.y * uK * step(0.05, pb))); float al = max(ga, k);
    c = mix(c, vec3(0.90, 0.22, 0.16), aim); al = max(al, aim * 0.9); float r = uHit * 1.5, ring = uHit < 0.45 ? smoothstep(0.05, 0.0, abs(d - r)) * (1.0 - uHit / 0.45) : 0.0; c = mix(c, vec3(1.0, 0.97, 0.75), ring); al = max(al, ring);
    float gl = smoothstep(0.02, 0.0, abs(fract((v.x + v.y * 0.6) * 0.7 + 0.31) - 0.5) - 0.045); c = mix(c, vec3(1.0), 0.22 * gl); al = max(al, 0.16 * gl); gl_FragColor = vec4(c, al); }` });
  const g = quiet(new THREE.Mesh(new THREE.PlaneGeometry(w, h), m)); g.renderOrder = 4;
  return Object.assign(g, { at: (s: { on?: number; off?: [number, number]; hit?: number; k?: number; aim?: [number, number]; aimK?: number }) => { const u = m.uniforms; u.uOn.value = s.on ?? 1; u.uOff.value.set(...(s.off ?? [0, 0])); u.uHit.value = s.hit ?? 9; u.uK.value = s.k ?? 0; if (s.aim) u.uAt.value.set(...s.aim); if (s.aimK !== undefined) u.uAim.value = s.aimK; } });
};
/** seconds since the last of these moments */
export const since = (t: number, l: number[]) => l.reduce((m, h) => (t >= h ? Math.min(m, t - h) : m), 9);

// ---------- small things that fly ----------
const lump = new THREE.SphereGeometry(1, 10, 7), O = new THREE.Object3D();
/** n bits thrown from `from`: v0 = [sideways, up] m/s, floor = where they come to rest (y) or null = they are gone there. at(age) */
export const spill = (n: number, o: { from: V3; spread?: number; v?: [number, number]; size?: number; color: string; floor?: number | null; seed?: number; time?: number; glow?: number; drop?: boolean }) => {
  const r = rng(o.seed ?? 5), m = quiet(new THREE.InstancedMesh(lump, toon({ color: o.color, glow: o.glow ?? 0.25, spec: 0.5 }), n)), v = o.v ?? [0.5, 1], P = Array.from({ length: n }, () => { const a = r() * TAU, q = Math.sqrt(r()); return { x: Math.cos(a) * q, z: Math.sin(a) * q, u: 0.45 + 0.55 * r(), t: r(), s: 0.6 + 0.8 * r(), y: r() }; });
  return Object.assign(m, { at: (age: number) => { m.visible = age > 0 && age < 30; if (!m.visible) return; P.forEach((p, i) => {
    const t = Math.max(0, age - p.t * (o.time ?? 0)), sp = o.spread ?? 0.05, y = o.from[1] + v[1] * p.u * t - 4.9 * t * t, f = o.floor ?? null, land = f !== null && y < f, T = land ? (v[1] * p.u + Math.sqrt((v[1] * p.u) ** 2 + 19.6 * Math.max(0, o.from[1] - f!))) / 9.8 : t;
    O.position.set(o.from[0] + p.x * (sp + v[0] * T), land ? f! + (o.size ?? 0.02) * 0.7 * p.s : y, o.from[2] + p.z * (sp + v[0] * T)); const s = (o.size ?? 0.02) * p.s * (t <= 0 || (f === null && y < o.from[1] - 0.4) ? 0 : 1); O.scale.set(s, s * (o.drop ? 1.6 : 0.8), s); O.rotation.set(p.t * 6 + t * 5, p.s * 5, 0); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; } });
};
/** a column of water thrown up: white lumps that swell, hang and fall back. at(age) */
export const plume = (at: V3, H = 4, R = 1, n = 90, seed = 4) => {
  const w = noise({ seed, freq: 1.4 }), r = rng(seed), g = mergeVertices(new THREE.IcosahedronGeometry(1, 4).deleteAttribute("uv").deleteAttribute("normal")), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.12 * w(p.getX(i) * 1.7, p.getY(i) * 1.7, p.getZ(i) * 1.7); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals();
  const m = quiet(new THREE.InstancedMesh(g, toon({ color: "#e4f6ff", shade: "#7fc2e4", spec: 0.6, glow: 0.15 }), n)), P = Array.from({ length: n }, () => ({ a: r() * TAU, q: Math.sqrt(r()), u: r(), s: 0.5 + r() }));
  return Object.assign(m, { at: (t: number) => { m.visible = t > 0 && t < 2.2; if (!m.visible) return; P.forEach((c, i) => { const v = Math.sqrt(19.6 * H * (0.12 + 0.88 * c.u)), y = v * t - 9.8 * t * t * 0.5, up = Math.max(0, y), rad = R * (0.12 + 0.25 * c.q * (1.1 - c.u)) + (0.55 + 0.5 * (1 - c.u)) * t * c.q; O.position.set(at[0] + Math.cos(c.a) * rad, at[1] + y, at[2] + Math.sin(c.a) * rad); const s = y < -0.5 ? 0 : 0.26 * R * c.s * (1 - 0.65 * (up / H)) * Math.min(1, t * 7) * (1 - 0.35 * ease((t - 0.9) / 0.9)); O.scale.set(s, s * 1.25, s); O.rotation.set(c.a, c.a * 3 + t, 0); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; } });
};
/** one feather that comes down in swings from a to b between t0 and t1 */
export const feather = (color = "#cfd8e8") => {
  const s = new THREE.Shape(); s.moveTo(0, -0.09); s.quadraticCurveTo(0.035, -0.02, 0.012, 0.09); s.quadraticCurveTo(-0.03, 0.03, 0, -0.09); const m = quiet(new THREE.Mesh(new THREE.ShapeGeometry(s, 10), toon({ color, side: THREE.DoubleSide, glow: 0.3 })));
  return Object.assign(m, { fall: (t: number, a: V3, b: V3, t0: number, t1: number) => { const u = clamp((t - t0) / (t1 - t0)); m.visible = t > t0; const q = Math.sin(u * 13) * (1 - u) * 0.14; m.position.set(a[0] + (b[0] - a[0]) * u + q, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u); m.rotation.set(-1.2 * u, 0.4 * q * 8, 1.1 + q * 5); } });
};
/** paper with a drawing; stamp 0..1 lays DITOLAK over it */
export const paper = (w: number, h: number, draw: (x: Ctx, W: number, H: number) => void) => {
  const make = (f: (x: Ctx, W: number, H: number) => void, y: number, clear = false) => { const c = document.createElement("canvas"); c.width = 1024; c.height = Math.round((1024 * h) / w); const x = c.getContext("2d")!; if (!clear) { x.fillStyle = "#fbf3dd"; x.fillRect(0, 0, c.width, c.height); } f(x, c.width, c.height); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: clear, toneMapped: false })); m.position.y = y; m.userData.noInk = m.userData.noAO = true; return m; };
  const base = make(draw, 0), mark = make((x, W, H) => { x.translate(W / 2, H * 0.52); x.rotate(-0.2); x.strokeStyle = x.fillStyle = "#c9241c"; x.lineWidth = 26; x.strokeRect(-W * 0.41, -H * 0.17, W * 0.82, H * 0.34); x.font = `900 ${H * 0.235}px LibreFranklin, Montserrat, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("DITOLAK", 0, H * 0.012, W * 0.76); }, 0.004, true);
  return Object.assign(new THREE.Group().add(base, mark), { mark });
};
/** the proposal: three birds in the nose of a bomb */
export const usul = (x: Ctx, W: number, H: number) => {
  x.strokeStyle = x.fillStyle = "#2f5fa8"; x.lineWidth = 9; x.font = `900 ${H * 0.085}px LibreFranklin, Montserrat, sans-serif`; x.textAlign = "center"; x.fillText("BOM MERPATI", W / 2, H * 0.13);
  x.beginPath(); x.moveTo(W * 0.2, H * 0.36); x.lineTo(W * 0.62, H * 0.36); x.bezierCurveTo(W * 0.9, H * 0.38, W * 0.9, H * 0.7, W * 0.62, H * 0.72); x.lineTo(W * 0.2, H * 0.72); x.lineTo(W * 0.1, H * 0.86); x.lineTo(W * 0.1, H * 0.22); x.closePath(); x.stroke();
  for (let i = 0; i < 3; i++) { const a = W * (0.34 + 0.13 * i), b = H * 0.56; dot(x, a, b, 38, 26); dot(x, a + 34, b - 34, 17); x.beginPath(); x.moveTo(a + 48, b - 34); x.lineTo(a + 72, b - 30); x.moveTo(a - 6, b + 20); x.lineTo(a - 6, b + 52); x.moveTo(a + 12, b + 20); x.lineTo(a + 12, b + 52); x.stroke(); }
};
