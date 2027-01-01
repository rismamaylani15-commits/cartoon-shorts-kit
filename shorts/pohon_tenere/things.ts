// Pohon Ténéré · THE THINGS that move with the story: the tree with a face (ProcThreeTree) and its limb, the metal tree, the camels (procedural-animals) with their salt, the trucks (threejs-worldgen) with glass one can see through, sand in the air.
// The rest is Sculta (tools/props/ten_*.sculta). Metres, y up.
import * as THREE from "three";
import { CAST_LAYER } from "../../kit/toon/glide";
import { toon, type V3 } from "../../kit/toon/look";
import { drive, model } from "../../kit/toon/models";
import { plant, plants } from "../../kit/toon/plants";
import { realAnimal, type Mood } from "../../kit/toon/real_animals";
import { paintTex, rng } from "../../kit/toon/tex";
import { puff } from "../../kit/toon/world";

export const PI = Math.PI, PX = { px: 2.4, line: 1.1, angle: 36 }, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const benda = (name: string, k = 1, px: Parameters<typeof model>[1] = PX) => { const m = model("ten_" + name, px); m.scale.setScalar(k); return m; };
const diam = (m: THREE.Mesh) => { m.castShadow = m.receiveShadow = false; m.userData.noInk = true; m.userData.noEdges = true; return m; };
const ikut = <T extends THREE.Object3D>(o: T) => { o.traverse((m) => m.layers.enable(CAST_LAYER)); return o; };

// ---------- faces ----------
export type Rasa = "datar" | "senang" | "bangga" | "kaget" | "tahan" | "siul" | "sedih" | "tidur" | "teguk" | "curiga";
/** white eyes with dark pupils: they are read on brown bark and on steel */
const rupa = (k: Rasa, kelopak = "#8a5a38") => paintTex("ten_muka_" + k + kelopak, 512, 512, [1, 1], (x) => {
  const INK = "#24151a"; x.clearRect(0, 0, 512, 512); x.lineCap = x.lineJoin = "round"; x.strokeStyle = INK;
  const L = (p: number[][], w = 26) => { x.lineWidth = w; x.strokeStyle = INK; x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); }, arc = (cx: number, cy: number, r: number, a: number, b: number, w = 26) => { x.lineWidth = w; x.strokeStyle = INK; x.beginPath(); x.arc(cx, cy, r, a, b); x.stroke(); };
  /** r: the white, p: the pupil, dx dy: where it looks, lid: how much of the eye the lid covers */
  const mata = (r: number, p: number, dx = 0, dy = 0, lid = 0) => { for (const c of [150, 362]) { x.save(); x.fillStyle = "#fffdf6"; x.strokeStyle = INK; x.lineWidth = 18; x.beginPath(); x.ellipse(c, 205, r, r * 1.12, 0, 0, 7); x.fill(); x.stroke(); x.clip(); x.fillStyle = INK; x.beginPath(); x.ellipse(c + dx, 205 + dy, p, p * 1.15, 0, 0, 7); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(c + dx - p * 0.3, 205 + dy - p * 0.45, p * 0.3, 0, 7); x.fill(); if (lid) { x.fillStyle = kelopak; x.fillRect(c - r - 12, 205 - r * 1.3, 2 * r + 24, r * 1.3 - r * 1.12 + 2.24 * r * lid); } x.restore(); if (lid) L([[c - r, 205 - r * 1.12 + 2.24 * r * lid], [c + r, 205 - r * 1.12 + 2.24 * r * lid]], 20); } };
  const mulut = (f: () => void) => { x.fillStyle = "#7a2230"; x.strokeStyle = INK; x.lineWidth = 20; x.beginPath(); f(); x.closePath(); x.fill(); x.stroke(); }, gigi = (y: number, w: number, h: number) => { x.fillStyle = "#fffaf0"; x.strokeStyle = INK; x.lineWidth = 18; x.beginPath(); x.roundRect(256 - w / 2, y, w, h, 24); x.fill(); x.stroke(); L([[256 - w / 2, y + h / 2], [256 + w / 2, y + h / 2]], 12); for (const d of [-0.25, 0, 0.25]) L([[256 + d * w, y + 3], [256 + d * w, y + h - 3]], 12); };
  if (k === "datar") { mata(62, 30); L([[92, 108], [205, 104]]); L([[420, 108], [307, 104]]); arc(256, 300, 74, 0.35, PI - 0.35); }
  if (k === "senang") { arc(150, 232, 56, PI + 0.1, -0.1); arc(362, 232, 56, PI + 0.1, -0.1); mulut(() => { x.moveTo(150, 318); x.lineTo(362, 318); x.arc(256, 318, 106, 0, PI); }); }
  if (k === "bangga") { mata(62, 30, 8, 14, 0.45); L([[86, 122], [208, 84]]); L([[426, 96], [304, 110]]); L([[168, 362], [250, 382], [340, 340]]); }
  if (k === "kaget") { mata(76, 20); L([[80, 92], [190, 48]]); L([[432, 92], [322, 48]]); mulut(() => x.ellipse(256, 392, 52, 66, 0, 0, 7)); }
  if (k === "tahan") { mata(58, 28, 0, 6, 0.2); L([[84, 92], [214, 140]], 32); L([[428, 92], [298, 140]], 32); gigi(330, 200, 84); }
  if (k === "siul") { mata(62, 28, -24, -30); L([[92, 92], [205, 72]]); L([[420, 92], [307, 72]]); mulut(() => x.ellipse(300, 368, 24, 30, 0, 0, 7)); }
  if (k === "sedih") { mata(64, 34, 0, 16); L([[82, 130], [200, 78]]); L([[430, 130], [312, 78]]); arc(256, 432, 74, PI + 0.4, -0.4); }
  if (k === "tidur") { arc(150, 196, 54, 0.15, PI - 0.15); arc(362, 196, 54, 0.15, PI - 0.15); arc(256, 300, 66, 0.45, PI - 0.45); }
  if (k === "teguk") { arc(150, 232, 56, PI + 0.1, -0.1); arc(362, 232, 56, PI + 0.1, -0.1); x.fillStyle = "#f2978a"; for (const c of [92, 420]) { x.beginPath(); x.ellipse(c, 300, 36, 24, 0, 0, 7); x.fill(); } L([[196, 352], [226, 372], [256, 352], [286, 372], [316, 352]], 24); }
  if (k === "curiga") { mata(62, 28, -26, 0, 0.34); L([[86, 98], [212, 116]], 30); L([[426, 76], [304, 104]], 30); L([[190, 364], [322, 364]]); }
});
/** a face on a thing: set(mood) */
export const muka = (w: number, L: Rasa[], kelopak?: string) => {
  const g = new THREE.Group(), P = L.map((k) => { const m = diam(new THREE.Mesh(new THREE.PlaneGeometry(w, w), toon({ map: rupa(k, kelopak).map, glow: 1, relief: 0, fog: 0, opacity: 0.999 }))); m.renderOrder = 2; g.add(m); return m; });
  return Object.assign(g, { set: (k: Rasa) => P.forEach((m, i) => (m.visible = L[i] === k)) });
};
const SEMUA: Rasa[] = ["datar", "senang", "bangga", "kaget", "tahan", "siul", "sedih", "tidur", "teguk", "curiga"];

// ---------- the tree ----------
export const TINGGI = 3.6, /** the middle of its face */ MUKA: V3 = [0, 1.24, 0.66], SENDI = 0.3;
const daun = { dark: "#4f7a34", light: "#a9c04a" };
/** lean: rad it bends over to [+x, +z]; puntir: about itself; gepeng: squashed (1 = not); rebah: 0 stands .. 1 lies broken to +x; dahan: 0 the limb is on, over 0 = seconds since it broke off */
export interface Pohon { lean?: [number, number]; puntir?: number; gepeng?: number; rebah?: number; dahan?: number; rasa: Rasa; kacamata?: number }
export const pohon = (o: { dahan?: boolean } = {}) => {
  const g = new THREE.Group(), badan = new THREE.Group(), isi = new THREE.Group(), wajah = muka(0.86, SEMUA), tunggul = benda("tunggul", 1.15), kaca = benda("kacamata", 0.96);
  isi.position.y = -SENDI; badan.position.y = SENDI; badan.rotation.order = "YXZ"; isi.add(plants(["acacia"], 1, 3, () => ({ p: [0, 0, 0], h: TINGGI, k: 0.5, turn: PI / 2 }), daun), wajah, kaca); wajah.position.set(...MUKA); badan.add(isi); g.add(badan, tunggul); tunggul.visible = false;
  const cabang = new THREE.Group(), ranting = plants(["acacia"], 1, 5, () => ({ p: [0, -0.16, 0], h: 1.75, k: 0.62, turn: 1 }), daun), KENA: V3 = [0.02, 1.5, 0.16]; cabang.add(ranting); cabang.rotation.order = "YXZ"; if (o.dahan !== false) g.add(cabang); ikut(g);
  const q = new THREE.Vector3(), e = new THREE.Quaternion();
  return Object.assign(g, { at: ({ lean = [0, 0], puntir = 0, gepeng = 1, rebah = 0, dahan = 0, rasa, kacamata = 0 }: Pohon) => {
    badan.rotation.set(lean[1], puntir, -lean[0] - rebah * 1.36); badan.position.set(0.35 * rebah, SENDI + 0.02 * rebah, 0); isi.scale.set(1 / Math.sqrt(gepeng), gepeng, 1 / Math.sqrt(gepeng)); wajah.set(rasa); tunggul.visible = rebah > 0.02; kaca.visible = kacamata > 0.01; kaca.position.set(MUKA[0] + 8 * (1 - kacamata), MUKA[1] + 0.07 + 2.6 * (1 - kacamata), MUKA[2] + 0.07); kaca.rotation.z = -7 * (1 - kacamata);
    g.updateMatrixWorld(true);
    // the limb: it rides on the trunk; broken off it falls, hits the sand, rolls over and lies
    if (dahan <= 0) { q.set(...KENA); isi.localToWorld(q); g.worldToLocal(q); cabang.position.copy(q); badan.getWorldQuaternion(e); cabang.rotation.set(0, 0.72, -1.02); cabang.quaternion.premultiply(e); }
    else { const u = Math.min(1, dahan / 0.62), v = clamp((dahan - 0.62) / 0.5); cabang.position.set(KENA[0] + 1.35 * u + 0.25 * sm(0, 1, v), Math.max(0.16, KENA[1] + 0.9 * u - 2.25 * u * u) + 0.14 * Math.sin(PI * v), KENA[2] + 0.95 * u); cabang.rotation.set(0.3 * u, 0.72 - 1.5 * u, mix(-1.02, -1.62, u)); }
  } });
};
/** the tree of metal */
export const logam = () => { const g = new THREE.Group(), b = benda("logam"), f = muka(0.62, SEMUA, "#a9b4c2"); f.position.set(-0.1, 1.13, 0.235); g.add(b, f); ikut(g); return Object.assign(g, { rasa: f.set, goyang: (k: number) => (b.rotation.z = f.rotation.z = k) }); };

// ---------- the camels ----------
export interface Unta { p: V3; /** 0 = to +Z (the lens), PI/2 = to +X */ yaw: number; clip: string; f: number; mood?: Mood; pitch?: number }
export const BESAR = 1.72;
/** a camel with its load of salt; its bones carry the load */
export const unta = (beban = true, warna?: [number, number, number]) => {
  const a = realAnimal("camel", { size: BESAR, shells: 10, ...(warna ? { tint: warna } : {}) }), g = new THREE.Group(), L = benda("garam"), v = new THREE.Vector3(); g.rotation.order = "YZX"; g.add(a); a.add(L); L.matrixAutoUpdate = false; L.visible = beban;
  const letak = new THREE.Matrix4().compose(new THREE.Vector3(-0.08, 1.0, 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, PI / 2, 0)), new THREE.Vector3(1, 1, 1)); ikut(a);
  return Object.assign(g, { speed: (c: string) => a.speed(c) * BESAR,
    at: (q: Unta) => { g.position.set(...q.p); g.rotation.set(0, q.yaw - PI / 2, q.pitch ?? 0); a.at(q.clip, q.f, { eye: 1.35, pupil: 1.05, ...q.mood }); if (beban) { L.matrix.multiplyMatrices(a.bone("spine2"), letak); L.matrixWorldNeedsUpdate = true; } g.updateMatrixWorld(true); },
    /** its lips, in the world (after at) */ bibir: (): V3 => a.localToWorld(v.set(0.84, 1.17, 0).applyMatrix4(a.bone("head"))).toArray() as V3 });
};

// ---------- the trucks ----------
export const KTRUK = 0.9, /** from its middle to its bumper */ HIDUNG = 4.64 * KTRUK, HIDUNG_TANGKI = 3.57 * KTRUK, /** the head of the driver over the road, and how far before the middle he sits */ KABIN: V3 = [-0.42, 2.44, 1.62 * KTRUK];
const kaca = () => Object.assign(toon({ color: "#d8f0f6", glow: 0.5, spec: 1, opacity: 0.16, fog: 0 }), { depthWrite: false }); // or the driver behind it is not drawn
export interface Truk { p: V3; /** 0 = to +Z */ yaw: number; jalan: number; steer?: number; pitch?: number; roll?: number; penyok?: number }
/** penyok 0..1: its nose folds round a post in the middle */
export const truk = (nama: "cargo_truck" | "yellow_truck" | "tank_truck", lunak = false) => {
  const g = new THREE.Group(), m = model(nama, { ...PX, mats: { glass: kaca() } }), L: { P: THREE.BufferAttribute; a: Float32Array; b: Float32Array }[] = []; m.scale.setScalar(KTRUK); g.rotation.order = "YXZ"; g.add(m);
  if (lunak) { m.updateMatrixWorld(true); const inv = new THREE.Matrix4(), v = new THREE.Vector3(), Z = HIDUNG / KTRUK; inv.copy(m.matrixWorld).invert(); m.traverse((o) => { const k = o as THREE.Mesh; if (!k.isMesh) return; let roda = false; for (let q: THREE.Object3D | null = k; q && q !== m; q = q.parent) roda ||= !!q.userData.spin; if (roda) return; const M = inv.clone().multiply(k.matrixWorld), I = M.clone().invert(); k.geometry = k.geometry.clone(); const P = k.geometry.attributes.position as THREE.BufferAttribute, a = new Float32Array(P.count * 3), b = new Float32Array(P.count * 3); let kena = false;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).toArray(a, 3 * i); v.applyMatrix4(M); const u = sm(Z - 2.1, Z, v.z); if (u > 0) { kena = true; const t = Math.exp(-((v.x / 0.62) ** 2)), w = v.x, y = v.y; v.z -= u * (0.34 + 1.05 * t) + 0.05 * Math.sin(9 * w + 5 * y) * u; v.x += u * 0.14 * Math.sign(w) * (1 - t); v.y += u * (0.16 * Math.sin(3.2 * w + 1) + 0.1 * Math.sin(7 * y)); } v.applyMatrix4(I).toArray(b, 3 * i); } if (kena) L.push({ P, a, b }); }); }
  let kini = 0; ikut(g);
  return Object.assign(g, { at: (q: Truk) => { g.position.set(...q.p); g.rotation.set(q.pitch ?? 0, q.yaw, q.roll ?? 0); drive(m, q.jalan, q.steer ?? 0, 0); const k = q.penyok ?? 0; if (k !== kini) { kini = k; for (const { P, a, b } of L) { const A = P.array as Float32Array; for (let i = 0; i < A.length; i++) A[i] = a[i] + (b[i] - a[i]) * k; P.needsUpdate = true; } } } });
};

// ---------- sand in the air ----------
const PASIR = { top: "#ffe9c4", low: "#dba76c" }, alfa = (m: THREE.Mesh, a: number) => { (m.material as THREE.ShaderMaterial).uniforms.uA.value = a; m.visible = a > 0.01; };
/** a trail of dust behind a thing that runs: from = where it is raised by the second, kuat = how thick. hidup s each */
export const jejakDebu = (n: number, seed: number, hidup = 2.2, besar = 1) => {
  const g = new THREE.Group(), r = rng(seed), P = Array.from({ length: n }, (_, i) => { const m = puff({ seed: 1 + (i % 4), ...PASIR }); g.add(m); return { m, a: r(), b: r(), c: r() }; });
  return Object.assign(g, { at: (s: number, dari: (t: number) => V3, kuat: (t: number) => number) => P.forEach(({ m, a, b, c }, i) => { const u = (((s / hidup + i / n) % 1) + 1) % 1, t = s - u * hidup, [x, y, z] = dari(t), k = besar * mix(0.7, 2.6, Math.sqrt(u)) * (0.75 + 0.5 * a); alfa(m, 0.85 * kuat(t) * sm(0, 0.06, u) * (1 - sm(0.45, 1, u))); m.position.set(x + (b - 0.5) * 1.2 * besar, y + 0.3 * k + 0.7 * u * (0.4 + c), z + (c - 0.5) * 2.2 * besar); m.scale.set(k * 1.35, k, 1); }) });
};
/** a burst of dust: at(seconds since) */
export const ledakDebu = (n: number, seed: number, R = 2.4, hidup = 2.4) => {
  const g = new THREE.Group(), r = rng(seed), P = Array.from({ length: n }, (_, i) => { const m = puff({ seed: 1 + (i % 4), ...PASIR }), q = 2 * PI * (i / n) + r(), h = r(); g.add(m); return { m, d: [Math.cos(q), 0.15 + 0.8 * h, 0.75 * Math.sin(q)], k: 0.8 + 0.7 * r() }; });
  return Object.assign(g, { at: (t: number) => P.forEach(({ m, d, k }) => { const u = t / hidup, e = 1 - Math.exp(-4.5 * Math.max(0, u)), q = k * mix(0.5, 2.1, e); alfa(m, t <= 0 || u >= 1 ? 0 : 0.92 * sm(0, 0.03, u) * (1 - sm(0.35, 1, u))); m.position.set(R * e * d[0], 0.2 + R * 0.36 * e * d[1], R * e * d[2]); m.scale.set(1.3 * q, q, 1); }) });
};
/** a wall of sand before the lens: it stands between cam and where it looks, k 0..1 */
export const tirai = (cam: V3, arah: V3) => {
  const g = new THREE.Group(), d = new THREE.Vector3(...arah).sub(new THREE.Vector3(...cam)).normalize(), x = new THREE.Vector3(0, 1, 0).cross(d).normalize(), y = d.clone().cross(x), r = rng(8), P = Array.from({ length: 16 }, (_, i) => { const m = puff({ seed: 1 + (i % 4), ...PASIR }), a = (i % 3) - 1 + 0.3 * (r() - 0.5), b = (i < 13 ? Math.floor(i / 3) - 2 : -3) + 0.3 * (r() - 0.5); (m.material as THREE.Material).depthTest = false; /* the ground would cut its foot off in a straight line */ g.add(m); return { m, a, b, k: 2.3 + 0.5 * r(), j: 1.75 + 0.06 * i }; });
  return Object.assign(g, { at: (k: number, geser = 0) => P.forEach(({ m, a, b, k: s, j }) => { alfa(m, sm(0, 0.1, k)); m.position.set(...cam).addScaledVector(d, j).addScaledVector(x, 0.62 * a * (1 + geser) + 0.5 * geser * Math.sign(a)).addScaledVector(y, 0.72 * b - 3.4 * (1 - k) * (0.8 + 0.06 * (b + 3))); const q = s * mix(0.95, 1, k); m.scale.set(q, q, 1); m.renderOrder = 9; }) });
};
/** a sandstorm that blows along +X past the tree: streaks of sand in the air, clouds that roll over the ground behind */
export const badai = () => {
  const g = new THREE.Group(), r = rng(31), P = Array.from({ length: 16 }, (_, i) => { const m = puff({ seed: 1 + (i % 4), ...PASIR }); g.add(m); return { m, a: r(), y: r(), z: r(), v: 0.8 + 0.4 * r() }; }), S = benda("semak", 1.15), T = benda("semak", 0.8); g.add(S, T);
  const N = 150, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), toon({ color: "#fff3d4", glow: 0.8, opacity: 0.55, fog: 0, bare: true }), N), q = new THREE.Object3D(), G = Array.from({ length: N }, () => [r(), r(), r(), r()]); im.frustumCulled = false; im.userData.noInk = true; im.renderOrder = 5; g.add(im);
  return Object.assign(g, { at: (s: number, k: number, kena: number) => { g.visible = k > 0.01; P.forEach(({ m, a, y, z, v }) => { const u = (((a + s * 0.8 * v) % 1) + 1) % 1, w = 1.6 + 1.6 * y; alfa(m, sm(0, 0.12, u) * (1 - sm(0.88, 1, u)) * sm(0.05, 0.5, k)); m.position.set(mix(-13, 13, u), 0.25 * w - 0.6 * (1 - k) * w, mix(-7.5, -3, z)); m.scale.set(1.7 * w, w, 1); });
    G.forEach(([a, b, c, d], i) => { const u = (((a + s * (1.3 + 0.9 * d)) % 1) + 1) % 1, L = 0.7 + 1.7 * d; q.position.set(mix(-9, 9, u), 0.1 + 4.6 * b + 0.12 * Math.sin(9 * u + 6 * c), mix(-3, 2.4, c)); q.scale.set(L * k, (0.012 + 0.02 * c) * k, 1); q.rotation.z = 0.05 * Math.sin(5 * u + 9 * b); q.updateMatrix(); im.setMatrixAt(i, q.matrix); }); im.instanceMatrix.needsUpdate = true;
    // one tumbleweed rolls by behind, one flies into its face, sits there a moment, and is blown off
    const u = clamp((s - kena + 0.55) / 0.55), w = clamp((s - kena - 0.35) / 0.55); S.visible = u > 0 && w < 1; S.position.set(mix(-7, -0.08, u) + 8 * w * w, mix(0.6, 1.2, u) + 0.9 * Math.abs(Math.sin(PI * 1.5 * u)) * (1 - u) + 1.4 * w, mix(1.5, 1.02, u) + 0.5 * w); S.rotation.set(0.4, 0.3, -9 * u - 9 * w); const b = (s - kena + 1.1) / 1.5; T.visible = b > 0 && b < 1; T.position.set(mix(-8, 9, b), 0.25 + 0.5 * Math.abs(Math.sin(9 * b)), -1.9); T.rotation.z = -16 * b; } });
};
void plant;
