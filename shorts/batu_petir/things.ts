// Batu Petir · THE THINGS that move with the story: the big glass, the sparks of a thing that is praised, the drawings on the wall of the class. Everything solid is Sculta (tools/props/petir_*.sculta and older ones). Metres, y up.
import * as THREE from "three";
import { toon } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { board } from "../../kit/toon/props";
import { paintTex, rng } from "../../kit/toon/tex";
import { balls } from "../api_dinamit/sets";
import { cipratan, gelas as gelasAir } from "../air_berkah/things";

export const PX = { px: 2.4, line: 1.1, angle: 36 }, clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, k: number) => a + (b - a) * k, sm = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const benda = (name: string, k = 1) => { const m = model(name, PX); m.scale.setScalar(k); return m; };
/** the glass a fist goes into: 0.19 m tall, 0.06 m to its edge */
export const KG = 1.1, gelas = () => { const g = gelasAir(KG); /* clear water: the fist and the stone in it are the first picture */ g.traverse((o) => { if (o.userData.paint === "water") { const m = (o as THREE.Mesh).material as THREE.ShaderMaterial; if (m.uniforms?.uOpacity) m.uniforms.uOpacity.value = 0.3; else m.opacity = 0.3; } }); return g; };
export { cipratan };
/** the sparks round a thing that is praised: n small stars that come and go on a ring round (0, 0, 0). at(t, k) */
export const kilau = (n: number, R: number, seed = 4) => { const r = rng(seed), b = balls(n, toon({ color: "#fff3b0", glow: 1 })), L = Array.from({ length: n }, (_, i) => ({ a: (i / n) * 6.283 + 0.4 * r(), d: R * (0.8 + 0.6 * r()), p: r(), s: 0.7 + 0.6 * r() })); b.g.userData.noInk = true; b.g.frustumCulled = false; return Object.assign(b.g, { at: (t: number, k: number) => { b.g.visible = k > 0.01; if (b.g.visible) L.forEach((q, i) => { const u = (((t * 0.9 + q.p) % 1) + 1) % 1; b.set(i, [q.d * Math.cos(q.a + 0.3 * t), q.d * Math.sin(q.a + 0.3 * t) * 0.85, 0.02], 0.017 * q.s * k * Math.sin(Math.PI * u), 1, 0); }); } }); };

/** three drawings by children: a house under a sun, "Kelas 3", a tree with a kite */
export const gambar = (i: number, w: number, h: number) => {
  const W = 512, H = Math.round((512 * h) / w), t = paintTex(`petir_gambar${i}`, W, H, [w, h], (x) => {
    x.fillStyle = ["#fdf6e0", "#fff3c9", "#eaf6fb"][i]; x.fillRect(0, 0, W, H); x.lineWidth = 9; x.lineJoin = x.lineCap = "round"; const garis = (c: string, f: () => void, isi?: string) => { x.beginPath(); f(); if (isi) { x.fillStyle = isi; x.fill(); } x.strokeStyle = c; x.stroke(); };
    if (i === 0) { garis("#e88a1c", () => x.arc(410, 86, 44, 0, 7), "#ffcf3a"); for (let k = 0; k < 8; k++) { const a = k * 0.785; garis("#e88a1c", () => { x.moveTo(410 + 58 * Math.cos(a), 86 + 58 * Math.sin(a)); x.lineTo(410 + 80 * Math.cos(a), 86 + 80 * Math.sin(a)); }); } garis("#3b8f3e", () => { x.moveTo(0, H - 60); x.quadraticCurveTo(256, H - 110, W, H - 60); }); garis("#8a4a26", () => x.rect(110, H - 220, 170, 140), "#f6d9a6"); garis("#b2352a", () => { x.moveTo(84, H - 216); x.lineTo(195, H - 318); x.lineTo(306, H - 216); x.closePath(); }, "#e2574a"); garis("#8a4a26", () => x.rect(172, H - 150, 48, 70), "#b9783f"); }
    if (i === 1) { x.fillStyle = "#c8352c"; x.textAlign = "center"; x.font = "bold 118px 'Libre Franklin', sans-serif"; x.fillText("Kelas", W / 2, 170); x.font = "bold 330px 'Libre Franklin', sans-serif"; x.fillText("3", W / 2, H - 90); }
    if (i === 2) { garis("#7a4a26", () => x.rect(110, H - 190, 40, 150), "#a86b3a"); garis("#2f7d3a", () => x.arc(130, H - 230, 88, 0, 7), "#5cbf5a"); garis("#c8352c", () => { x.moveTo(370, 60); x.lineTo(430, 130); x.lineTo(370, 220); x.lineTo(310, 130); x.closePath(); }, "#ff7d6a"); garis("#3a5fa8", () => { x.moveTo(370, 220); x.bezierCurveTo(330, 280, 410, 300, 350, H - 40); }); }
  }), g = new THREE.Group(), kertas = board(w, h, 0.012, toon({ map: t.map }), { ...t, level: true }), tepi = board(w + 0.05, h + 0.05, 0.01, toon({ color: "#c98f4e" }), null, [0, 0, -0.008]); g.add(tepi, kertas); return g;
};
/** the bubble at the nose of a sleeper: at(p, k) */
export const gelembung = () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), toon({ color: "#c9ecfb", shade: "#8fcdf0", spec: 1, glow: 0.3, opacity: 0.55 })); m.castShadow = false; m.renderOrder = 62; m.userData.noAO = true; return Object.assign(m, { at: (p: [number, number, number], k: number) => { m.visible = k > 0.02; m.scale.setScalar(Math.max(0.001, 0.06 * k)); m.position.set(p[0] + 0.05 * k, p[1] - 0.02 * k, p[2] + 0.03); } }); };
