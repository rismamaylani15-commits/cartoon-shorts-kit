// Babi Ngepet · THE THINGS that move with the story: the dressed pig (procedural-animals), the label, the cards of the phone, the candle in the mirrors. Everything solid is Sculta (tools/props/ngepet_*.sculta).
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { mesh } from "../../kit/toon/props";
import { candles, halo } from "../../kit/toon/fx";
import { realAnimal } from "../../kit/toon/real_animals";
import { paintTex } from "../../kit/toon/tex";
import { shine } from "../../kit/toon/lamps";

const PI = Math.PI, PX = { px: 2.4, line: 1.1, angle: 36 };
export const benda = (name: string, k = 1, px: Parameters<typeof model>[1] = PX) => { const m = model("ngepet_" + name, px); m.scale.setScalar(k); return m; };

/** the pig, and what it wears: kalung (beads) and ikat (red head band) sit on its bones, on(k) = how far they are on, 0 = held where `lepas` puts them */
export const babi = (size = 0.72, wear = true) => {
  const a = realAnimal("sow", { size, shells: 10, tint: [1, 0.9, 0.88] }), kalung = benda("kalung", 1.22), ikat = benda("ikat", 1.2);
  const basis = (at: V3, n: V3, up: V3, o = 1) => { const Y = new THREE.Vector3(...n).normalize().multiplyScalar(-o), Z = new THREE.Vector3(...up); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); return new THREE.Matrix4().makeBasis(Y.clone().cross(Z), Y, Z).setPosition(...at); };
  const DI: Record<"kalung" | "ikat", [THREE.Object3D, string, THREE.Matrix4, number]> = { kalung: [kalung, "neck1", basis([0, 0.56, 0.4], [0, 0.25, 1], [0, -1, 0.1]), 1.22], ikat: [ikat, "head", basis([0, 0.575, 0.525], [0, -0.5, 0.86], [0, -1, -0.3], -1), 1.2] };
  a.add(kalung, ikat); kalung.visible = ikat.visible = wear;
  /** after at(): puts them on. A film that holds one in a hand gives its world matrix and k */
  const pakai = (held: { kalung?: [THREE.Matrix4, number]; ikat?: [THREE.Matrix4, number] } = {}) => {
    a.updateWorldMatrix(true, false); const back = a.matrixWorld.clone().invert();
    for (const n of ["kalung", "ikat"] as const) { const [o, bone, rest, s] = DI[n]; const M = a.bone(bone).multiply(rest), P = new THREE.Vector3(), Q = new THREE.Quaternion(), Z = new THREE.Vector3(); M.decompose(P, Q, Z); const h = held[n];
      if (h && h[1] < 1) { const p = new THREE.Vector3(), q = new THREE.Quaternion(), z = new THREE.Vector3(); back.clone().multiply(h[0]).decompose(p, q, z); P.lerpVectors(p, P, h[1]); Q.copy(q.slerp(Q, h[1])); }
      o.position.copy(P); o.quaternion.copy(Q); o.scale.setScalar(s); }
  };
  /** the tip of its snout, in the world */
  const moncong = (): V3 => { a.updateWorldMatrix(true, false); return new THREE.Vector3(0, 0.47, 0.78).applyMatrix4(a.bone("head")).applyMatrix4(a.matrixWorld).toArray() as V3; };
  return Object.assign(a, { pakai, moncong });
};

type Ctx = CanvasRenderingContext2D;
const huruf = (x: Ctx, s: string, cx: number, cy: number, h: number, color: string, w = 900, f = "LibreFranklin, Montserrat, sans-serif") => { x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `${w} ${h}px ${f}`; x.fillText(s, cx, cy); };
const kotak = (x: Ctx, a: number, b: number, w: number, h: number, r: number, c: string) => { x.fillStyle = c; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); };
/** a pig's face, r px wide to each side */
export const muka = (x: Ctx, cx: number, cy: number, r: number, band = false) => {
  const E = (a: number, b: number, p: number, q: number, c: string, t = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx + a * r, cy + b * r, p * r, q * r, t, 0, 7); x.fill(); };
  E(-0.72, -0.66, 0.34, 0.42, "#e8888e", -0.6); E(0.72, -0.66, 0.34, 0.42, "#e8888e", 0.6); E(0, 0, 1, 0.92, "#f7aeb0"); if (band) { x.save(); x.beginPath(); x.ellipse(cx, cy, r, 0.92 * r, 0, 0, 7); x.clip(); x.fillStyle = "#d8232b"; x.fillRect(cx - r, cy - 0.66 * r, 2 * r, 0.26 * r); x.restore(); }
  E(0, 0.26, 0.46, 0.34, "#e8787f"); E(-0.17, 0.27, 0.08, 0.13, "#7c2f38"); E(0.17, 0.27, 0.08, 0.13, "#7c2f38"); E(-0.42, -0.2, 0.11, 0.15, "#2a1c26"); E(0.42, -0.2, 0.11, 0.15, "#2a1c26"); E(-0.39, -0.25, 0.04, 0.05, "#ffffff"); E(0.45, -0.25, 0.04, 0.05, "#ffffff");
};
const lembar = (key: string, w: number, h: number, fn: (x: Ctx, W: number, H: number) => void, glow = 0, tebal = 0.008) => { const W = 1024, H = Math.round((W * h) / w), t = paintTex("ngepet_" + key, W, H, [w, h], (x) => fn(x as unknown as Ctx, W, H)), g = new THREE.Group(), f = mesh(new THREE.PlaneGeometry(w, h), toon({ map: t.map, glow }), [0, 0, tebal / 2 + 0.001]), b = mesh(new THREE.BoxGeometry(w, h, tebal), toon({ color: glow ? "#dfeaff" : "#e8dcc0", flat: true, glow }), [0, 0, 0]); f.userData.noInk = b.userData.noInk = true; g.add(b, f); if (glow) f.castShadow = b.castShadow = false; return g; };
/** the shipping label on the crate */
export const label = () => lembar("label", 0.62, 0.31, (x, W, H) => { x.fillStyle = "#fffdf4"; x.fillRect(0, 0, W, H); x.fillStyle = "#e8452e"; x.fillRect(0, 0, W, H * 0.4); huruf(x, "ONGKOS KIRIM", W / 2, H * 0.215, H * 0.225, "#ffffff"); huruf(x, "Rp200.000", W / 2, H * 0.7, H * 0.36, "#241a24"); });
const layar = (key: string, judul: string, isi: (x: Ctx, W: number, H: number) => void, warna = "#2f6fe0") => () => lembar(key, 0.6, 0.78, (x, W, H) => { kotak(x, 0, 0, W, H, 70, "#ffffff"); x.fillStyle = warna; x.beginPath(); x.roundRect(0, 0, W, H * 0.2, [70, 70, 0, 0]); x.fill(); huruf(x, judul, W / 2, H * 0.108, H * 0.12, "#ffffff"); isi(x, W, H); }, 0.72, 0.012);
/** what the phone shows: search, choose, pay, the bill */
export const KARTU = [
  layar("cari", "CARI", (x, W, H) => { kotak(x, W * 0.07, H * 0.26, W * 0.86, H * 0.14, 80, "#e9eef8"); huruf(x, "babi hidup", W * 0.43, H * 0.333, H * 0.085, "#2a2c40", 800); x.strokeStyle = "#2f6fe0"; x.lineWidth = 20; x.beginPath(); x.arc(W * 0.82, H * 0.322, 32, 0, 7); x.moveTo(W * 0.845, H * 0.344); x.lineTo(W * 0.885, H * 0.375); x.stroke(); muka(x, W / 2, H * 0.71, W * 0.27); }),
  layar("pilih", "PILIH", (x, W, H) => { ([[0.27, 0.41], [0.73, 0.41], [0.27, 0.79], [0.73, 0.79]] as const).forEach(([a, b], i) => { kotak(x, W * (a - 0.2), H * (b - 0.17), W * 0.4, H * 0.34, 40, i === 1 ? "#ffd94a" : "#e9eef8"); muka(x, W * a, H * b, W * 0.135); }); x.fillStyle = "#1fa85a"; x.beginPath(); x.arc(W * 0.9, H * 0.275, 62, 0, 7); x.fill(); x.strokeStyle = "#ffffff"; x.lineWidth = 22; x.lineCap = "round"; x.beginPath(); x.moveTo(W * 0.87, H * 0.277); x.lineTo(W * 0.893, H * 0.297); x.lineTo(W * 0.933, H * 0.253); x.stroke(); }),
  layar("bayar", "BAYAR", (x, W, H) => { muka(x, W / 2, H * 0.43, W * 0.2); kotak(x, W * 0.1, H * 0.68, W * 0.8, H * 0.2, 90, "#1fa85a"); huruf(x, "BAYAR", W / 2, H * 0.785, H * 0.12, "#ffffff"); }),
  layar("nota", "1 BABI", (x, W, H) => { huruf(x, "Rp900.000", W / 2, H * 0.36, H * 0.135, "#241a24"); x.fillStyle = "#c9d2e6"; x.fillRect(W * 0.08, H * 0.49, W * 0.84, 10); }, "#1fa85a"),
];
export const ongkir = () => lembar("ongkir", 0.52, 0.27, (x, W, H) => { kotak(x, 0, 0, W, H, 60, "#e8452e"); huruf(x, "+ ONGKIR", W / 2, H * 0.3, H * 0.27, "#ffe9a8"); huruf(x, "Rp200.000", W / 2, H * 0.7, H * 0.33, "#ffffff"); }, 0.72, 0.012);
/** the screen of the phone, and the light it throws */
export const ponsel = () => { const g = benda("ponsel", 1.35), s = lembar("layar", 0.074, 0.155, (x, W, H) => { x.fillStyle = "#cfe4ff"; x.fillRect(0, 0, W, H); muka(x, W / 2, H * 0.4, W * 0.32); kotak(x, W * 0.15, H * 0.72, W * 0.7, H * 0.12, 60, "#1fa85a"); }, 1, 0.0005); s.position.z = 0.0053; g.add(s); return g; };
/** a short film of the pig as it flies from phone to phone */
export const video = (i: number) => lembar("video" + (i % 2), 0.5, 0.72, (x, W, H) => { kotak(x, 0, 0, W, H, 80, "#2a3350"); kotak(x, W * 0.06, H * 0.05, W * 0.88, H * 0.72, 50, i % 2 ? "#ffcf5a" : "#7fd0f5"); muka(x, W / 2, H * 0.43, W * 0.3, true); x.fillStyle = "#ffffff"; x.beginPath(); x.moveTo(W * 0.14, H * 0.82); x.lineTo(W * 0.14, H * 0.93); x.lineTo(W * 0.27, H * 0.875); x.fill(); x.fillStyle = "#ff5a5a"; x.fillRect(W * 0.32, H * 0.862, W * 0.55, H * 0.028); }, 0.75, 0.014);
/** a phone that films: its lit side to the one who holds it */
export const rekam = () => benda("ponsel", 1.35);

/** the candle on its saucer, with a living flame */
export const lilin = (k = 1) => { const c = candles(benda("lilin", k), 2.1); shine(c, { color: "#ffb45a", strength: 1, reach: 4, at: [0, 0.45, 0], flame: true }); return c; };
/** a mirror; what it shows is one candle, burning as the real one burns */
export const cermin = () => {
  const g = new THREE.Group(), m = benda("cermin"), c = candles(benda("lilin", 0.92), 2.1), h = halo("#ffc870", 1.0, 0.45), sinar = mesh(new THREE.CircleGeometry(0.4, 40), toon({ color: "#ffe6a8", glow: 1, flat: true }), [0, 1.2, 0.012]); sinar.userData.noInk = sinar.userData.noAO = true; sinar.castShadow = false;
  c.scale.z *= 0.08; c.position.set(0, 0.8, 0.03); h.position.set(0, 1.2, 0.05); m.traverse((o) => { if (o.userData.paint === "pane_dark") (o as THREE.Mesh).material = toon({ color: "#2b3070", spec: 0.5 }); }); g.add(m, c, h, sinar); sinar.visible = false;
  return Object.assign(g, { at: (t: number, k: number) => { c.visible = k > 0.02; c.burn(t, k); h.visible = k > 0.02; h.scale.setScalar(Math.max(0.01, 1.0 * k)); } });
};
export { PI };
