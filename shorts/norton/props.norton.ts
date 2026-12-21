// Norton · small props: papers with print (letter, newspaper, bank note, decree), bread, a bag of gold, the coffin.
// Canvas textures (browser), cached; sizes in metres unless noted.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, flatPaint } from "../../kit/painted_wood";

const cache = new Map<string, THREE.Texture>();
const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const t0 = cache.get(key); if (t0) return t0;
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; cache.set(key, t); return t;
};
const lines = (g: CanvasRenderingContext2D, x0: number, y0: number, w: number, n: number, gap: number) => { g.fillStyle = "rgba(40,30,24,0.55)"; for (let i = 0; i < n; i++) g.fillRect(x0, y0 + i * gap, w * (0.7 + 0.3 * ((i * 37) % 10) / 10), gap * 0.35); };
export const PAPER = {
  letter: () => tex("letter", 512, 700, (g) => { g.fillStyle = "#f4ecd6"; g.fillRect(0, 0, 512, 700); g.fillStyle = "#2a1e16"; g.font = "italic 700 44px Georgia, serif"; g.fillText("To the Editor,", 40, 80);
    lines(g, 40, 120, 420, 9, 34); g.font = "italic 900 52px Georgia, serif"; g.fillText("NORTON I", 160, 560); g.font = "italic 700 30px Georgia, serif"; g.fillText("Emperor of the U.S.", 130, 610); }),
  news: () => tex("news", 700, 900, (g) => { g.fillStyle = "#efe8d6"; g.fillRect(0, 0, 700, 900); g.fillStyle = "#1e1a16"; g.textAlign = "center";
    g.font = "900 70px Georgia, serif"; g.fillText("THE BULLETIN", 350, 90); g.fillRect(30, 115, 640, 6); g.font = "700 26px Georgia, serif"; g.fillText("SAN FRANCISCO · SEPTEMBER 17, 1859", 350, 155);
    g.font = "900 92px Georgia, serif"; g.fillText("EMPEROR", 350, 285); g.fillText("NORTON I", 350, 385); g.textAlign = "left"; lines(g, 40, 440, 290, 12, 32); lines(g, 370, 440, 290, 12, 32); }),
  note: () => tex("note", 900, 420, (g) => { g.fillStyle = "#cfe3c4"; g.fillRect(0, 0, 900, 420); g.strokeStyle = "#2e5a3a"; g.lineWidth = 16; g.strokeRect(14, 14, 872, 392);
    g.fillStyle = "#2e5a3a"; g.textAlign = "center"; g.font = "900 54px Georgia, serif"; g.fillText("EMPIRE OF NORTON I", 450, 90); g.font = "900 150px Georgia, serif"; g.fillText("50¢", 600, 300);
    g.beginPath(); g.arc(220, 250, 110, 0, 7); g.fillStyle = "#eef4e6"; g.fill(); g.strokeStyle = "#2e5a3a"; g.lineWidth = 8; g.stroke();
    g.fillStyle = "#2e5a3a"; g.beginPath(); g.arc(220, 235, 55, 0, 7); g.fill(); g.fillRect(185, 140, 70, 55); g.fillRect(160, 190, 120, 10); }),   // his portrait in a medallion
  decree: () => tex("decree", 512, 700, (g) => { g.fillStyle = "#f2ead2"; g.fillRect(0, 0, 512, 700); g.fillStyle = "#1e1a16"; g.textAlign = "center"; g.font = "900 60px Georgia, serif"; g.fillText("DECREE", 256, 90);
    g.font = "900 54px Georgia, serif"; g.fillText("CONGRESS", 256, 230); g.fillText("IS HEREBY", 256, 300); g.fillText("DISSOLVED", 256, 370); g.textAlign = "left"; lines(g, 50, 430, 410, 4, 34);
    g.textAlign = "center"; g.font = "italic 900 44px Georgia, serif"; g.fillText("— NORTON I", 256, 640); }),
};
export const paperMesh = (kind: keyof typeof PAPER, w: number, h: number) =>
  new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: PAPER[kind](), roughness: 0.9, side: THREE.DoubleSide }));
/** the coffin with a wreath on it (m), on the road */
export const coffin = () => { const A = new Builder(), wood = paintedWood({ base: "#3a2418", width: 0.2, metres: 1, grain: 1, seed: 31 });
  A.box(2.0, 0.55, 0.7, wood, 0, 0.42, 0, 0.04); A.box(2.1, 0.08, 0.8, wood, 0, 0.73, 0, 0.02); for (const x of [-0.75, 0.75]) A.box(0.2, 0.15, 0.6, flatPaint("#2a1a12"), x, 0.08, 0, 0.02);
  const g = A.done(); const w = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 20), new THREE.MeshStandardMaterial({ color: "#3a7a3a", roughness: 0.8 })); w.rotation.x = -Math.PI / 2; w.position.set(0, 0.8, 0); g.add(w);
  for (let i = 0; i < 8; i++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: i % 2 ? "#e85a5a" : "#f4e6a0" })); fl.position.set(0.22 * Math.cos(i * 0.8), 0.86, 0.22 * Math.sin(i * 0.8)); g.add(fl); }
  return g; };
