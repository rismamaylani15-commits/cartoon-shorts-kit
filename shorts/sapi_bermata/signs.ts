// Sapi bermata · SIGNS AND PICTURES: what the lion sees, the sign that turns, the board of the researchers.
import * as THREE from "three";
import { toon } from "../../kit/toon/look";
import { inkAll } from "../../kit/toon/ink";
import { paintTex, type Tex } from "../../kit/toon/tex";
import { mesh } from "../../kit/toon/props";

type Ctx = CanvasRenderingContext2D;
const TAU = 2 * Math.PI, INK = "#2b1a20", dot = (x: Ctx, cx: number, cy: number, rx: number, ry = rx) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, TAU); x.fill(); };
/** a cow from behind on the plain, seen through the lion's eyes: plain, or with two eyes that look back */
const view = (eyes: boolean) =>
  paintTex("lion_view_" + eyes, 768, 768, [1, 1], (x) => {
    const s = x.createLinearGradient(0, 0, 0, 430); s.addColorStop(0, "#69c4ea"); s.addColorStop(1, "#ffe9b8"); x.fillStyle = s; x.fillRect(0, 0, 768, 768);
    x.fillStyle = "#e4b45c"; x.fillRect(0, 410, 768, 358);
    x.strokeStyle = INK; x.lineWidth = 12;
    if (!eyes) {
      x.fillStyle = "#fffaf0"; x.beginPath(); x.roundRect(262, 230, 244, 270, 100); x.fill(); x.stroke();
      for (const q of [282, 420]) { x.beginPath(); x.roundRect(q, 450, 66, 190, 20); x.fill(); x.stroke(); }
      x.fillStyle = INK; dot(x, 315, 300, 44, 56); dot(x, 452, 420, 46, 60);
      x.lineWidth = 20; x.beginPath(); x.moveTo(384, 250); x.quadraticCurveTo(376, 420, 392, 500); x.stroke(); dot(x, 392, 520, 20, 36);
    } else {
      x.fillStyle = "#fffaf0"; x.beginPath(); x.roundRect(40, 60, 688, 700, 260); x.fill(); x.stroke();
      for (const s of [-1, 1]) { const cx = 384 + s * 160; x.fillStyle = INK; dot(x, cx, 380, 156, 168); x.fillStyle = "#ffffff"; dot(x, cx, 380, 128, 140); x.fillStyle = INK; dot(x, cx, 380, 74, 86); x.fillStyle = "#ffffff"; dot(x, cx - 24, 344, 24); }
    }
    x.strokeStyle = "#c18a34"; x.lineWidth = 9; for (let i = 0; i < 40; i++) { const u = (i * 137) % 768; x.beginPath(); x.moveTo(u, 768); x.quadraticCurveTo(u + 6, 700, u + 22 * Math.sin(i), 640 + (i % 5) * 12); x.stroke(); }
  });
const text = (key: string, W: number, H: number, back: string, draw: (x: Ctx) => void) => paintTex("sapi_" + key, W, H, [1, H / W], (x) => { x.fillStyle = back; x.fillRect(0, 0, W, H); draw(x); });
const line = (x: Ctx, s: string, cx: number, cy: number, size: number, color: string, max = 1e9) => { x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `900 ${size}px "Libre Franklin", "Arial Black", Arial, sans-serif`; const w = x.measureText(s).width; if (w > max) x.font = x.font.replace(/\d+px/, `${Math.floor((size * max) / w)}px`); x.fillText(s, cx, cy); };
export const plane = (t: Tex, w: number, h: number, o: { glow?: number } = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toon({ map: t.map, glow: o.glow ?? 0.9, relief: 0 })); m.userData.noInk = m.userData.noAO = true; return m; };
export const screen = (eyes: boolean, r: number) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), toon({ map: view(eyes).map, glow: 0.92, relief: 0 })); m.userData.noInk = m.userData.noAO = true; return m; };
/** the sign over the windows: SERGAP on one face, KETAHUAN on the other; turn it round its long axis */
export const flipSign = () => {
  const g = new THREE.Group(), w = 1.9, h = 0.52, box = mesh(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.12), toon({ color: "#4a2f2a" })); inkAll(box, { px: 3 });
  const a = plane(text("sergap", 1024, 280, "#d8301f", (x) => line(x, "SERGAP!", 512, 148, 210, "#fff3d8")), w, h), b = plane(text("ketahuan", 1024, 280, "#ffd23a", (x) => line(x, "KETAHUAN", 512, 148, 210, "#2b1a20", 940)), w, h);
  a.position.z = 0.066; b.position.z = -0.066; b.rotation.x = Math.PI; g.add(box, a, b);
  return g;
};
/** the big red button with its word round the foot */
export const button = () => {
  const g = new THREE.Group(), cap = mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.1, 40), toon({ color: "#e5281c", spec: 1 }), [0, 0.09, 0]), foot = mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.07, 40), toon({ color: "#f2c13f" }), [0, 0.035, 0]);
  g.add(foot, cap); inkAll(g, { px: 2.8, edges: false });
  return Object.assign(g, { press: (k: number, lit: number) => { cap.position.y = 0.09 - 0.05 * k; ((cap as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uGlow.value = 0.75 * lit; } });
};
/** the board: how many cows, how many eaten. eaten(k) flips through the digits */
export const tally = (w: number, h: number) => {
  const g = new THREE.Group(), back = plane(text("tally", 1024, 660, "#fbf1dc", (x) => { line(x, "SAPI BERMATA", 330, 90, 78, INK, 470); line(x, "683", 330, 290, 250, "#2f6fb0"); line(x, "4 TAHUN · BOTSWANA", 512, 588, 74, "#8a5a36", 900); line(x, "DIMANGSA", 790, 90, 78, INK, 360); x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.moveTo(585, 40); x.lineTo(585, 500); x.moveTo(50, 510); x.lineTo(974, 510); x.stroke(); }), w, h, { glow: 0.25 }); g.add(back);
  const digits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => { const m = plane(text("digit" + d, 256, 256, "#fbf1dc", (x) => line(x, String(d), 128, 140, 250, d ? "#b9a68c" : "#d8301f")), w * 0.29, w * 0.29, { glow: 0.25 }); m.position.set(w * 0.27, h * 0.06, 0.01); g.add(m); return m; });
  return Object.assign(g, { eaten: (d: number, big = 1) => digits.forEach((m, i) => { m.visible = i === d; m.scale.setScalar(big); }) });
};
