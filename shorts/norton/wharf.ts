// Norton · PLACE B: the wharf. A plank pier on piles into the bay, Norton's warehouse at its root (NORTON & CO.), the
// mountain of rice sacks (the hero object: 2-4 × Norton), a price board on a post (row 6 crosses the price out), bollards,
// coiled ropes and crates. The ships are built in world.ts (ship.ts) and moored along the pier.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, flatPaint, paintedMetal } from "../../kit/painted_wood";
import { worldMat } from "../../kit/light";
import { Ropes, ropeMat } from "../../kit/rope";
import { signTex } from "./street";
import { noise, tileable, paintPixels } from "../../kit/noise";
import { PIER, RICE_AT, STREET_Y } from "./layout";

export type Wharf = { g: THREE.Group; sacks: THREE.Group; priceBoard: THREE.Mesh; setPrice: (crossed: number) => void };

/** the price board: RICE $36 a sack; `crossed` 0-1 draws a red stroke through it and the new price $3 */
const priceCanvas = () => { const c = document.createElement("canvas"); c.width = 512; c.height = 384; return c; };
const drawPrice = (c: HTMLCanvasElement, k: number) => {
  const g = c.getContext("2d")!; g.fillStyle = "#1f2a22"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "#8a6a3a"; g.lineWidth = 18; g.strokeRect(9, 9, 494, 366);
  g.fillStyle = "#f2ecd8"; g.textAlign = "center"; g.font = "900 78px Georgia, serif"; g.fillText("RICE", 256, 110);
  g.font = "900 120px Georgia, serif"; g.fillText("$36", 256, 250); g.font = "700 40px Georgia, serif"; g.fillText("a sack", 256, 330);
  if (k > 0) { g.strokeStyle = "#e0402e"; g.lineWidth = 22; g.lineCap = "round"; g.beginPath(); g.moveTo(120, 280); g.lineTo(120 + 280 * Math.min(1, k * 1.6), 280 - 120 * Math.min(1, k * 1.6)); g.stroke();
    if (k > 0.6) { g.save(); g.translate(400, 150); g.rotate(-0.25); g.fillStyle = "#e0402e"; g.font = "900 96px Georgia, serif"; g.globalAlpha = Math.min(1, (k - 0.6) / 0.3); g.fillText("$3", 0, 0); g.restore(); } }
};

export const buildWharf = (): Wharf => {
  const g = new THREE.Group(), A = new Builder(), Y = PIER.y, [x0, x1] = PIER.x, [z0, z1] = PIER.z;
  const deckM = paintedWood({ base: "#9c7450", width: 0.24, len: 3, metres: 3, grain: 1, nails: true, knots: 4, seed: 21 });
  const pileM = paintedWood({ base: "#5e4430", width: 0.3, metres: 1.5, grain: 1, vertical: true, seed: 22 });
  const ironM = paintedMetal("#2e3236"), trimM = flatPaint("#efe6d2");
  // pier deck and piles down into the sea
  A.box(x1 - x0, 0.3, z1 - z0, deckM, (x0 + x1) / 2, Y - 0.15, (z0 + z1) / 2, 0.02);
  for (let z = z0 + 1; z <= z1; z += 2.5) for (const x of [x0 + 0.3, (x0 + x1) / 2, x1 - 0.3]) A.cyl(0.18, Y + 3, pileM, x, (Y - 3) / 2, z, [0, 0, 0], 10);
  for (let z = z0 + 2; z <= z1; z += 5) for (const x of [x0 + 0.4, x1 - 0.4]) A.cyl(0.14, 0.45, ironM, x, Y + 0.22, z, [0, 0, 0], 12, 0.1);
  // NORTON & CO. warehouse at the root of the pier
  const whM = paintedWood({ base: "#8a6a52", width: 0.2, metres: 2, grain: 0.5, vertical: true, seed: 23 });
  A.box(8, 5.5, 7, whM, (x0 + x1) / 2 - 7.5, Y + 2.75, z0 - 4, 0); A.box(8.6, 0.3, 7.6, flatPaint("#5a3a2e"), (x0 + x1) / 2 - 7.5, Y + 5.6, z0 - 4, 0.02);
  A.box(2.6, 3.0, 0.1, flatPaint("#3a2a20"), (x0 + x1) / 2 - 7.5, Y + 1.5, z0 - 0.45, 0);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1.0), new THREE.MeshStandardMaterial({ map: signTex("NORTON & CO.", { bg: "#2a2520", fg: "#f2d98a" }), roughness: 0.7 }));
  ws.position.set((x0 + x1) / 2 - 7.5, Y + 4.2, z0 - 0.44); g.add(ws);   // faces the bay (+z)
  // the mountain of rice: sacks in layers (each 0.75 × 0.4 × 0.5 m), a pyramid about 3.6 m high
  // burlap: a basket weave (threads over and under) with noise for slubs and dirt, as a grey map the sack colours tint
  const burlap = (() => { const c = document.createElement("canvas"); c.width = c.height = 256; const slub = tileable(noise({ seed: 51, freq: 0.08, octaves: 2 }), 256, 256), dirt = tileable(noise({ seed: 52, freq: 0.02, octaves: 3 }), 256, 256);
    paintPixels(c, (x, y) => { const wx = Math.sin((x * Math.PI) / 4), wy = Math.sin((y * Math.PI) / 4), over = ((Math.floor(x / 8) + Math.floor(y / 8)) & 1) ? wx : wy;
      const v = 205 + 32 * over * over + 18 * slub(x, y) - 30 * Math.max(0, dirt(x, y)); return [v, v, v, 255]; });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })();
  const sacks = new THREE.Group(), S = new Builder(), sackM = worldMat("#d6b47c", { map: burlap }), sackDark = worldMat("#c4a26a", { map: burlap }), sackLite = worldMat("#e2c088", { map: burlap }), tie = worldMat("#8a6a3e");   // burlap tan, ±5 % value
  const stampTex = signTex("RICE", { bg: "#c9a56e", fg: "#7a2a1a", w: 512, h: 256, font: "Arial Black, Arial, sans-serif" });
  const stamp = new THREE.MeshStandardMaterial({ map: stampTex, roughness: 0.95 });
  for (let L = 0; L < 9; L++) { const n = 9 - L; for (let i = 0; i < n; i++) for (let j = 0; j < Math.max(1, n - 2); j++) {
    const x = (i - (n - 1) / 2) * 0.78 + 0.07 * Math.sin(i * 3 + L), z = (j - (Math.max(1, n - 2) - 1) / 2) * 0.55, rot = 0.12 * Math.sin(i * 1.7 + j + L);
    if (L > 1 && (i * 7 + j * 3 + L) % 11 === 0) continue;   // gaps: a lumpy outline, not a pyramid
    const k = (i * 5 + j * 3 + L) % 3, sz = 1 + 0.08 * Math.sin(i * 2.3 + j + L * 1.7);
    S.box(0.76 * sz, 0.4, 0.52 * sz, k === 0 ? sackDark : k === 1 ? sackM : sackLite, x, 0.2 + L * 0.4, z, 0.15, [0, rot, 0.05 * Math.sin(i + L)]);
    S.cyl(0.07, 0.12, tie, x + 0.36 * Math.cos(rot), 0.22 + L * 0.4, z - 0.36 * Math.sin(rot), [0, rot, Math.PI / 2], 8, 0.04);   // tied end
    S.box(0.02, 0.41, 0.53, sackDark, x + 0.1, 0.2 + L * 0.4, z, 0, [0, rot, 0]); } }   // stitch seam
  sacks.add(S.done());
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), stamp); m.position.set((i - 2.5) * 0.78, 0.22 + (i % 2) * 0.4, 1.93); sacks.add(m); }   // on the front face of the bottom layers
  sacks.position.set(...RICE_AT); g.add(sacks);
  // price board on a post beside the rice (row 6 crosses it out)
  const pc = priceCanvas(); drawPrice(pc, 0); const pt = new THREE.CanvasTexture(pc); pt.colorSpace = THREE.SRGBColorSpace;
  const priceBoard = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 0.08), [trimM, trimM, trimM, trimM, new THREE.MeshStandardMaterial({ map: pt, roughness: 0.75 }), trimM]);
  priceBoard.position.set(RICE_AT[0] + 3.2, Y + 1.9, RICE_AT[2] + 1.2); priceBoard.rotation.y = Math.PI - 0.5; g.add(priceBoard);   // its painted face (+z of the box) turned to the street
  A.box(0.12, 1.5, 0.12, pileM, RICE_AT[0] + 3.2, Y + 0.75, RICE_AT[2] + 1.15, 0.01);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), new THREE.MeshStandardMaterial({ map: signTex("RICE", { bg: "#3a2a1e" }), roughness: 0.7 }));
  sg.position.set(RICE_AT[0], Y + 4.4, RICE_AT[2] - 1.97); sg.rotation.y = Math.PI; g.add(sg);   // faces the street A.box(0.1, 4.6, 0.1, pileM, RICE_AT[0] - 1.25, Y + 2.3, RICE_AT[2] - 1.92, 0.01); A.box(0.1, 4.6, 0.1, pileM, RICE_AT[0] + 1.25, Y + 2.3, RICE_AT[2] - 1.92, 0.01);
  // ropes and crates on the pier
  const R = new Ropes(); R.coil([x1 - 1.0, Y, z0 + 7], 0.42, 7, 0.022); R.coil([x0 + 1.2, Y, z0 + 16], 0.36, 6, 0.02); g.add(R.mesh(ropeMat("#c9a46a")));
  const crateM = paintedWood({ base: "#b8894e", width: 0.14, metres: 0.7, grain: 1, seed: 24 });
  for (const [x, z, s] of [[x1 - 1.4, z0 + 3, 0.8], [x1 - 1.0, z0 + 3.9, 0.6], [x0 + 1.2, z0 + 21, 0.7]] as const) A.box(s, s, s, crateM, x, Y + s / 2, z, 0.02, [0, x * 0.3, 0]);
  g.add(A.done()); g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { (o as THREE.Mesh).receiveShadow = true; (o as THREE.Mesh).castShadow = true; } });
  return { g, sacks, priceBoard, setPrice: (k: number) => { drawPrice(pc, k); pt.needsUpdate = true; } };
};
