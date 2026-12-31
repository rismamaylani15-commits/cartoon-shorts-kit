// Semut Egrang · THE THINGS that move with the story: the ant, bone by bone (two bones a leg, three feet always on the ground), its stilts, the taxi meter on its back. Everything solid is Sculta (tools/props/semut_*.sculta). Metres, y up.
import * as THREE from "three";
import { CAST_LAYER } from "../../kit/toon/glide";
import type { V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { plat } from "../kaca_tegang/things";

export const PI = Math.PI, PX = { px: 2.4, line: 1.1, angle: 36 }, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const benda = (name: string, k = 1, px: Parameters<typeof model>[1] = PX) => { const m = model("semut_" + name, px); m.scale.setScalar(k); return m; };

/** the ant is drawn fifty times too big, or nobody would see its feet: UPLOAD.md says so. K = metres of one unit of the model */
export const K = 0.55, EGRANG = 0.42, /** how high its middle is over its feet (model units) */ TINGGI = 0.27;
/** metres of one cycle of its six legs (two steps), without and with stilts: 1 to 1.5, as 10 m to 15 m */
export const LANGKAH = 0.4, LANGKAH_EGRANG = 0.6;
/** where a leg sits on the chest and where its foot stands (model units); three and three move together */
export const KAKI: { hip: V3; foot: [number, number]; ph: number }[] = ([[1, 0.12, 0.4, 0.33, 0], [1, 0.0, 0.02, 0.43, 1], [1, -0.12, -0.4, 0.36, 0], [-1, 0.12, 0.4, 0.33, 1], [-1, 0.0, 0.02, 0.43, 0], [-1, -0.12, -0.4, 0.36, 1]] as const).map(([s, hz, fz, fx, ph]) => ({ hip: [s * 0.085, -0.02, hz], foot: [s * fx, fz], ph }));
export interface Semut {
  p: V3; yaw: number; /** metres it has walked */ jalan?: number; /** 0..1: does it lift its feet */ langkah?: number;
  /** stilts: how many of the six it wears, or none */ egrang?: number;
  /** its head: to the side, up (+), tilted */ kepala?: V3; /** where the pupils look, −1..1 */ mata?: [number, number]; /** 0 open … 1 shut */ lid?: number; /** < 0 worried, > 0 fierce */ alis?: number;
  /** the body rolls and pitches (rad), rises (model units) */ oleng?: [number, number]; naik?: number; /** the legs hang: it sits on a block */ duduk?: number;
}
/** where the ankles hang while it sits on its block at p (m) */
export const TUMIT_DUDUK = (p: V3, yaw: number, naik: number): V3[] => KAKI.map(({ foot: [x, z] }) => { const a = x * 0.92 * K, c = z * 0.95 * K; return [p[0] + a * Math.cos(yaw) + c * Math.sin(yaw), p[1] + (TINGGI + naik - 0.2) * K, p[2] - a * Math.sin(yaw) + c * Math.cos(yaw)]; });
const Y = new THREE.Vector3(0, 1, 0), a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), q4 = new THREE.Quaternion();
const tulang = (m: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) => { m.position.copy(a); b3.subVectors(b, a); const l = b3.length(); m.quaternion.setFromUnitVectors(Y, b3.divideScalar(l || 1)); m.scale.set(1, l, 1); };
export const semut = (o: { /** which way the meter on its back looks: rad, 0 = to the front */ argo?: number; k?: number } = {}) => {
  const g = new THREE.Group(), dalam = new THREE.Group(), badan = new THREE.Group(), kepala = new THREE.Group(), leher = new THREE.Vector3(0, 0.03, 0.2); dalam.scale.setScalar(o.k ?? K); g.add(dalam); dalam.add(badan); badan.add(benda("badan"), kepala); kepala.position.copy(leher); kepala.add(benda("kepala"));
  const mata = [1, -1].map((s) => { const pupil = benda("pupil"), lubang = new THREE.Group(), lid = benda("kelopak"), alis = benda("alis"); lubang.position.set(0.083 * s, 0.1, 0.3); lubang.scale.set(0.95, 1.18, 0.55); lubang.add(lid); kepala.add(pupil, lubang, alis); return { s, pupil, lid, alis }; });
  const kaki = KAKI.map((c) => { const paha = benda("paha"), betis = benda("betis"), lutut = benda("lutut"), telapak = benda("lutut", 0.8), egrang = benda("egrang"); dalam.add(paha, betis, lutut, telapak, egrang); return { ...c, paha, betis, lutut, telapak, egrang }; });
  const argo = o.argo !== undefined ? argometer() : null; if (argo) { argo.position.set(0, 0.11, -0.1); argo.rotation.y = o.argo!; argo.scale.setScalar(0.92); badan.add(argo); }
  g.traverse((m) => m.layers.enable(CAST_LAYER));
  const at = (q: Semut) => {
    const e = q.egrang ?? 0, ada = e > 0 && !q.duduk, h = TINGGI + (ada ? EGRANG : 0) + (q.naik ?? 0), [roll, pitch] = q.oleng ?? [0, 0], S = (ada ? LANGKAH_EGRANG : LANGKAH) / (o.k ?? K), u = ((q.jalan ?? 0) * 1) / ((o.k ?? K) * S), w = q.langkah ?? 0;
    g.position.set(...q.p); g.rotation.y = q.yaw; badan.position.set(0, h + 0.012 * w * Math.sin(4 * PI * u), 0); badan.rotation.set(-pitch, 0, roll); badan.updateMatrix();
    kepala.rotation.set(-(q.kepala?.[1] ?? 0), q.kepala?.[0] ?? 0, q.kepala?.[2] ?? 0, "YXZ");
    for (const m of mata) { const [x, y] = q.mata ?? [0, 0]; m.pupil.position.set(0.083 * m.s + 0.034 * x, 0.1 + 0.042 * y, 0.352 - 0.018 * (x * x + y * y)); m.lid.rotation.x = mix(-0.85, 1.35, q.lid ?? 0); m.alis.position.set(0.09 * m.s, 0.235 + 0.02 * Math.abs(q.alis ?? 0), 0.325); m.alis.rotation.z = m.s * ((q.alis ?? 0) * 0.55 - 0.08); }
    kaki.forEach((c, i) => {
      // a cycle: half of it the foot stands and slides back under the body, half of it it swings to the front
      const f = (((u + 0.5 * c.ph) % 1) + 1) % 1, diri = f < 0.5, z = w * S * (diri ? 0.25 - f : -0.25 + (f - 0.5)), y = diri ? 0 : w * (ada ? 0.13 : 0.1) * Math.sin(PI * (f - 0.5) * 2), hip = a3.set(...c.hip).applyMatrix4(badan.matrix).clone(), pakai = i < e || (ada && e >= 6);
      const foot = new THREE.Vector3(c.foot[0], y, c.foot[1] + z), tumit = q.duduk ? new THREE.Vector3(c.foot[0] * 0.92, h - 0.2 + 0.012 * Math.sin(5 * (q.jalan ?? 0) + i), c.foot[1] * 0.95) : ada ? new THREE.Vector3(c.foot[0] * 0.9, y + EGRANG * 0.985, c.foot[1] + 0.45 * z) : foot;
      if (ada) { const d = tumit.clone().sub(foot).normalize(); tumit.copy(foot).addScaledVector(d, EGRANG); }
      const L1 = 0.31, L2 = 0.36, d = tumit.clone().sub(hip), l = d.length(), t = Math.min(l, (L1 + L2) * 0.995), x = (L1 * L1 - L2 * L2 + t * t) / (2 * t), r = Math.sqrt(Math.max(0, L1 * L1 - x * x)), luar = new THREE.Vector3(Math.sign(c.hip[0]) * 0.55, 1, 0.12 * Math.sign(c.foot[1])), arah = d.clone().divideScalar(l); luar.addScaledVector(arah, -luar.dot(arah)).normalize();
      const lutut = hip.clone().addScaledVector(arah, x * (l / t)).addScaledVector(luar, r); tulang(c.paha, hip, lutut); tulang(c.betis, lutut, tumit); c.lutut.position.copy(lutut); c.telapak.position.copy(tumit);
      c.egrang.visible = pakai; if (pakai) { const bawah = q.duduk ? tumit.clone().add(new THREE.Vector3(0.02 * Math.sin(2.2 * (q.jalan ?? 0) + i), -EGRANG, 0)) : foot; c.egrang.position.copy(bawah); c.egrang.quaternion.setFromUnitVectors(Y, b3.subVectors(tumit, bawah).normalize()); }
    });
    g.updateMatrixWorld(true);
  };
  return Object.assign(g, { at, argo });
};
/** the meter: a number of steps, or the word when it is there. Its digits roll */
export const argometer = () => {
  const g = benda("argo"), angka = [0, 1, 2].map((i) => Array.from({ length: 10 }, (_, d) => { const p = plat(String(d), 0.115, 0.14, { ink: "#ffd83a", bg: "#2a1420", glow: 0.6 }); p.position.set(-0.13 + 0.13 * i, 0.21, 0.137); g.add(p); return p; })), kata = plat("SAMPAI!", 0.39, 0.14, { ink: "#ffffff", bg: "#1f9a5a", glow: 0.8 }); kata.position.set(0, 0.21, 0.138); g.add(kata);
  return Object.assign(g, { tulis: (n: number, sampai = false) => { kata.visible = sampai; const s = String(Math.max(0, Math.floor(n)) % 1000).padStart(3, "0"); angka.forEach((L, i) => L.forEach((p, d) => { p.visible = !sampai && Number(s[i]) === d; })); } });
};
