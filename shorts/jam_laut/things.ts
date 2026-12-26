// Jam laut · THE THINGS that move: the watch, clocks, snow, the chest, coins.
// Models: tools/props/jam_*.sculta. Motion of nature: FastNoiseLite. Metres, y up.
import * as THREE from "three";
import { toon, type V3 } from "../../kit/toon/look";
import { model } from "../../kit/toon/models";
import { rng } from "../../kit/toon/tex";
import { noise } from "../../kit/noise";
import { balls } from "../api_dinamit/sets";
import { plate } from "../pulpen/sets";

export const thing = (n: string, p: V3 = [0, 0, 0], ry = 0, s = 1, px = 2.6, mats?: Record<string, THREE.Material>) => { const m = model("jam_" + n, { px, line: 1.6, mats }); m.position.set(...p); m.rotation.y = ry; m.scale.setScalar(s); return m; };
const TAU = 2 * Math.PI, frac = (v: number) => v - Math.floor(v);
type Hands = { hour: THREE.Object3D; minute: THREE.Object3D; second?: THREE.Object3D };
const turn = (h: Hands, hours: number, sec = 0) => { h.hour.rotation.z = (-hours / 12) * TAU; h.minute.rotation.z = -hours * TAU; if (h.second) h.second.rotation.z = (-sec / 60) * TAU; };
/** a second hand that jumps and trembles: seconds for the time t */
export const tick = (t: number) => { const f = Math.floor(t), u = t - f; return f - 0.35 * Math.exp(-u * 16) * Math.cos(u * 60); };
/** the sea watch, 0.32 m wide; set(hours, seconds). Its dial has the same light in every place, so the end of the film meets its beginning */
export const saku = (px = 3) => {
  const g = thing("saku", [0, 0, 0], 0, 1, px, { dial_white: toon({ color: "#fff8e6", glow: 0.9, fog: 0 }) }), h = { hour: g.getObjectByName("hour")!, minute: g.getObjectByName("minute")!, second: g.getObjectByName("second")! };
  return Object.assign(g, { set: (hours: number, sec: number) => turn(h, hours, sec) });
};
/** a plain clock without a second hand, radius 0.24 */
export const jam = (px = 2.6) => { const g = model("ship_clock", { px, line: 1.4, mats: { dial: toon({ color: "#fff6df", glow: 0.55 }) } }), h = { hour: g.getObjectByName("hour")!, minute: g.getObjectByName("minute")! }; return Object.assign(g, { set: (hours: number) => turn(h, hours) }); };
/** snow round a point: at(t, power) */
export const salju = (c: V3, R: V3, n = 260) => {
  const b = balls(n, toon({ color: "#ffffff", glow: 0.6 }), "#8fa9cc"), r = rng(12), w = noise({ seed: 9, freq: 0.5 }), P = Array.from({ length: n }, () => [r(), r(), r(), 0.5 + 0.8 * r()]);
  return Object.assign(b.g, { at: (t: number, k: number) => { b.g.visible = k > 0.01; if (b.g.visible) P.forEach(([x, y, z, s], i) => b.set(i, [c[0] + R[0] * (2 * frac(x + 0.03 * t) - 1) + 0.25 * w(i * 0.7, t), c[1] + R[1] * (1 - 2 * frac(y + t * 0.16 * s)), c[2] + R[2] * (2 * z - 1)], i / n < k ? 0.006 + 0.008 * s : 0, 1, 0.003)); } });
};
/** the open chest with its lid: open 0..1 */
export const peti = () => { const g = new THREE.Group(), lid = thing("tutup", [0, 0.36, -0.24], 0, 1, 2.8); g.add(thing("peti", [0, 0, 0], 0, 1, 2.8), lid); return Object.assign(g, { open: (k: number) => { lid.rotation.x = -1.95 * k; } }); };

type Ctx = CanvasRenderingContext2D;
/** the painting over the table: a ship on a gold sea */
export const lukisan = () => plate("jam_lukisan", 1.48, 1.08, (q, W, H) => {
  const x = q as unknown as Ctx, s = x.createLinearGradient(0, 0, 0, H * 0.62); s.addColorStop(0, "#3f7fb8"); s.addColorStop(0.6, "#a8d4e6"); s.addColorStop(1, "#ffe6b0"); x.fillStyle = s; x.fillRect(0, 0, W, H); const w = x.createLinearGradient(0, H * 0.6, 0, H); w.addColorStop(0, "#5fb4c4"); w.addColorStop(1, "#14566e"); x.fillStyle = w; x.fillRect(0, H * 0.6, W, H);
  x.fillStyle = "#fffaf0"; for (const [a, b, r] of [[180, 150, 60], [250, 170, 80], [330, 160, 56], [770, 110, 60], [850, 130, 76]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
  x.fillStyle = "#5a2f22"; x.beginPath(); x.moveTo(300, 470); x.lineTo(740, 470); x.lineTo(690, 560); x.lineTo(360, 560); x.closePath(); x.fill(); x.fillStyle = "#d99a2e"; x.fillRect(312, 484, 416, 16); x.fillStyle = "#5a2f22"; for (const a of [400, 520, 640]) x.fillRect(a - 6, 150, 12, 330); x.fillStyle = "#fff3da"; for (const a of [400, 520, 640]) for (let i = 0; i < 3; i++) { const b = 44 - 8 * i, y = 370 - 88 * i; x.beginPath(); x.moveTo(a - b, y); x.quadraticCurveTo(a + 34, y - 36, a - b + 8, y - 78); x.lineTo(a + b - 8, y - 78); x.quadraticCurveTo(a + b + 34, y - 36, a + b, y); x.closePath(); x.fill(); }
  x.strokeStyle = "#eaf8fa"; x.lineWidth = 9; x.lineCap = "round"; for (const [a, b, l] of [[90, 600, 150], [330, 585, 380], [760, 640, 170], [200, 690, 200], [560, 700, 260]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + l / 2, b - 22, a + l, b); x.stroke(); }
}, 0.25);
/** what the window of the committee looks out on: the stars, or the harbour by day */
export const luar = (night: boolean) => plate(night ? "jam_bintang" : "jam_pelabuhan", 3.6, 3.6, (q, W, H) => {
  const x = q as unknown as Ctx, r = rng(6), s = x.createLinearGradient(0, 0, 0, H); if (night) { s.addColorStop(0, "#182058"); s.addColorStop(1, "#5a5fae"); } else { s.addColorStop(0, "#7fbfe8"); s.addColorStop(1, "#fff0cf"); } x.fillStyle = s; x.fillRect(0, 0, W, H);
  if (night) { for (let i = 0; i < 130; i++) { x.fillStyle = i % 5 ? "#ffffff" : "#ffe08a"; x.beginPath(); x.arc(W * r(), H * 0.75 * r(), 1.5 + 4 * r() * r(), 0, 7); x.fill(); } x.fillStyle = "#fff3c4"; x.beginPath(); x.arc(W * 0.6, H * 0.4, 58, 0, 7); x.fill(); }
  else { x.fillStyle = "#ffffff"; for (const [a, b, c] of [[380, 400, 60], [460, 420, 80], [640, 330, 60]]) { x.beginPath(); x.arc(a, b, c, 0, 7); x.fill(); } x.fillStyle = "#4fa6be"; x.fillRect(0, H * 0.66, W, H); x.fillStyle = "#6a3a28"; for (const a of [420, 600]) { x.fillRect(a - 5, H * 0.42, 10, H * 0.26); x.fillStyle = "#fff3da"; x.fillRect(a - 44, H * 0.45, 88, 70); x.fillRect(a - 54, H * 0.54, 108, 80); x.fillStyle = "#6a3a28"; x.beginPath(); x.moveTo(a - 90, H * 0.655); x.lineTo(a + 90, H * 0.655); x.lineTo(a + 62, H * 0.7); x.lineTo(a - 62, H * 0.7); x.fill(); } }
  x.fillStyle = night ? "#232450" : "#c9835a"; for (let i = 0, a = 0; a < W; i++) { const b = 60 + 60 * r(), h = 60 + 110 * r(); x.fillRect(a, H - h - 100, b, h + 110); if (!night) { x.fillStyle = "#a8492f"; } x.beginPath(); x.moveTo(a - 6, H - h - 100); x.lineTo(a + b / 2, H - h - 150); x.lineTo(a + b + 6, H - h - 100); x.fill(); if (night) { x.fillStyle = "#ffd46a"; x.fillRect(a + b * 0.3, H - h - 60, 16, 22); } x.fillStyle = night ? "#232450" : ["#c9835a", "#e2b07a", "#d99a8a"][i % 3]; a += b + 4; }
}, 0.85);
/** the sea chart of the lost sailors */
export const peta = () => plate("jam_peta", 0.92, 0.62, (q, W, H) => {
  const x = q as unknown as Ctx; x.fillStyle = "#f3dca4"; x.fillRect(0, 0, W, H); x.strokeStyle = "#b98a4a"; x.lineWidth = 18; x.strokeRect(20, 20, W - 40, H - 40); x.fillStyle = "#8fb86a"; x.strokeStyle = "#5a3a22"; x.lineWidth = 8;
  for (const [a, b, c, d] of [[210, 230, 120, 90], [790, 470, 130, 100], [820, 150, 70, 50]]) { x.beginPath(); for (let i = 0; i <= 24; i++) { const k = (i / 24) * TAU, e = 1 + 0.2 * Math.sin(3 * k + a); x.lineTo(a + c * e * Math.cos(k), b + d * e * Math.sin(k)); } x.closePath(); x.fill(); x.stroke(); }
  x.strokeStyle = "#c0392b"; x.lineWidth = 12; x.setLineDash([34, 24]); x.beginPath(); x.moveTo(300, 330); x.bezierCurveTo(420, 640, 520, 60, 640, 400); x.stroke(); x.setLineDash([]); x.fillStyle = "#c0392b"; x.textAlign = "center"; x.font = "900 250px LibreFranklin, sans-serif"; x.fillText("?", W / 2, H * 0.86);
}, 0.15);
