// Toraja · THE WORLD: lights + the valley (village, terraces, mountains) + the burial cliff + the old forest of the legend. Metres.
//   const W = mountWorld(scene, gl);  await W.load();             (inside delayRender: skies, textures, trees)
//   every frame:  const e = W.update(F, cam, { a: "afternoon" });  W.siteLight(W.chars, e);   W.chars: the characters (in D) at ground level
import * as THREE from "three";
import { staticFile } from "remotion";
import { inkOutline, INK } from "../../kit/ink";
import { texBase, texturesReady, pbrSet } from "../../kit/materials";
import { Builder } from "../../kit/builder";
import { paintedWood, flatPaint } from "../../kit/painted_wood";
import { applySiteLight } from "../../kit/character/paint";
import { noise, paintPixels } from "../../kit/noise";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mountLights, skyUrls, type Hour, type Lights } from "./lights";
import { D_SCALE, HOUSES, BARNS, TERRACE, terraceHill, CLIFF, cliffBulge, HOLES, BALCONY, COFFINS, PATH, FOREST, GRAVE, PLANTS, RITE } from "./layout";

export type HourMix = { a: Hour; b?: Hour; k?: number };
export type World = ReturnType<typeof mountWorld>;
type T3 = [number, number, number];

// ---------------------------------------------------------------- textures ----------------------------------------------------------------
/** a scanned PBR set from public/tex (Poly Haven, CC0; npm run fetch-assets) repeated `rep` times over the mesh UVs; vertex colours tint it */
const scanned = (name: string, rep: [number, number], o: { vc?: boolean; side?: THREE.Side; color?: string; desat?: number } = {}) => {
  const S = pbrSet(name); for (const t of [S.col, S.nor, S.rough]) t.repeat.set(...rep);
  const m = new THREE.MeshStandardMaterial({ map: S.col, normalMap: S.nor, roughnessMap: S.rough, roughness: 1, vertexColors: o.vc ?? false, side: o.side ?? THREE.FrontSide, color: o.color ?? "#ffffff" });
  // desat: take the colour out of the scan (0-1) before the vertex colours tint it (an orange sandstone scan → grey limestone)
  if (o.desat) m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>",
    `#include <map_fragment>\n{ float l = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l), ${o.desat.toFixed(2)}); }`); };
  return m;
};
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, c: HTMLCanvasElement) => void, repeat: [number, number] = [1, 1]) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, c);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8; return t;
};
/** carved and painted wall panels: a frame grid, each panel a geometric motif (sun disc with a spiral, chevrons, a lozenge, a cross)
 *  in red, black, ochre and white. Invented geometric ornament in the spirit of carved house walls, not a copy of a real panel. */
export const carvedTex = (seed = 1, bg = "#8a2a1a") => canvasTex(1024, 512, (g) => {
  const R = (i: number) => { const s = Math.sin(seed * 91.7 + i * 12.9898) * 43758.5453; return s - Math.floor(s); };
  g.fillStyle = bg; g.fillRect(0, 0, 1024, 512);
  const cols = 8, rows = 4, cw = 1024 / cols, ch = 512 / rows, INKC = "#1c1210", OCH = "#d9a23a", WH = "#f1e6cf";
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = c * cw, y = r * ch, cx = x + cw / 2, cy = y + ch / 2, k = Math.floor(R(r * 13 + c) * 4);
    g.fillStyle = INKC; g.fillRect(x, y, cw, 7); g.fillRect(x, y, 7, ch);          // the frame between panels
    g.lineWidth = 7; g.strokeStyle = INKC; g.fillStyle = (r + c) % 2 ? OCH : WH;
    if (k === 0) { // sun disc with a spiral
      g.beginPath(); g.arc(cx, cy, ch * 0.36, 0, 7); g.fill(); g.stroke();
      g.beginPath(); for (let a = 0; a < 12; a += 0.1) { const rr = ch * 0.03 * a; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.stroke();
    } else if (k === 1) { // chevrons
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 14, y + 22 + i * 30); g.lineTo(cx, y + 50 + i * 30); g.lineTo(x + cw - 14, y + 22 + i * 30); g.stroke(); }
      g.fillRect(cx - 10, y + ch - 30, 20, 16);
    } else if (k === 2) { // a lozenge in a lozenge
      for (const s of [0.42, 0.24]) { g.beginPath(); g.moveTo(cx, cy - ch * s); g.lineTo(cx + cw * s, cy); g.lineTo(cx, cy + ch * s); g.lineTo(cx - cw * s, cy); g.closePath(); if (s > 0.3) g.fill(); g.stroke(); }
    } else { // a cross of four leaves
      for (let i = 0; i < 4; i++) { g.save(); g.translate(cx, cy); g.rotate(i * Math.PI / 2 + Math.PI / 4); g.beginPath(); g.ellipse(0, -ch * 0.2, ch * 0.09, ch * 0.2, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
      g.fillStyle = INKC; g.beginPath(); g.arc(cx, cy, 8, 0, 7); g.fill();
    }
  }
});
/** the roof: layers of split bamboo (horizontal bands, dark brown), with moss and lichen patches */
const roofTex = (seed: number) => canvasTex(512, 512, (g, c) => {
  const n = noise({ seed, freq: 0.012, octaves: 4 }), m = noise({ seed: seed + 3, freq: 0.04, octaves: 2 });
  paintPixels(c, (x, y) => { const band = (y % 26) / 26, groove = band < 0.12 ? 0.55 : 1, streak = 0.92 + 0.08 * Math.sin(x * 0.9 + (y / 26 | 0) * 7);
    const moss = Math.max(0, n(x, y) * 1.6 - 0.15), base = [70, 52, 40].map((v) => v * groove * streak * (0.9 + 0.12 * m(x, y)));
    const col = [base[0] * (1 - moss) + 92 * moss, base[1] * (1 - moss) + 112 * moss, base[2] * (1 - moss) + 54 * moss];
    return [col[0], col[1], col[2], 255]; });
}, [3, 1]);

// ---------------------------------------------------------------- the ancestral house ----------------------------------------------------------------
/** the saddle roof: a ridge that sweeps up and out at both ends like a boat, eaves that narrow and lift towards the tips.
 *  L = ridge length, W = eave half-width, H = ridge height at the middle, sweep = how much the tips rise, drop = eave drop. */
export const saddleRoof = (L: number, W: number, H: number, sweep: number, drop: number) => {
  const nu = 56, nv = 10, pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (const sg of [-1, 1]) {
    const o = pos.length / 3;
    for (let i = 0; i <= nu; i++) { const u = -1 + (2 * i) / nu, a = Math.abs(u);
      const X = (u * L) / 2 * (1 + 0.3 * u * u), Y = H + sweep * Math.pow(a, 2.4), w = W * (1 - 0.55 * Math.pow(a, 3)), d = drop * (1 - 0.6 * Math.pow(a, 2.5));
      for (let j = 0; j <= nv; j++) { const v = j / nv; pos.push(X, Y - v * d - 0.25 * v * (1 - v) * d * 0.4, sg * v * w); uv.push(i / nu, v); } }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = o + i * (nv + 1) + j, b = a + nv + 1; if (sg > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
/** buffalo horns (stacked on the front post): a pair of curved horns as a half torus */
const hornGeo = (() => { let g: THREE.BufferGeometry | null = null; return () => g ??= new THREE.TorusGeometry(0.42, 0.06, 6, 16, Math.PI * 0.9).rotateZ(Math.PI * 0.05); })();

const woodDark = paintedWood({ base: "#4a3226", width: 0.22, grain: 0.8, metres: 2, seed: 5 });
const woodPost = paintedWood({ base: "#5a3c2a", width: 0.3, grain: 0.6, vertical: true, metres: 2, seed: 8 });
const hornMat = flatPaint("#e9e0cc", 0.6), skullMat = flatPaint("#f2ead8", 0.7);

/** a tongkonan: stilts, a carved body, a carved gable that leans forward, the saddle roof, the front post with buffalo horns. Faces +z. */
export const buildTongkonan = (seed: number, s = 1, barn = false) => {
  const A = new Builder(), g = new THREE.Group();
  const bodyL = barn ? 3.6 : 7.2, bodyW = barn ? 2.6 : 4.0, bodyH = barn ? 1.6 : 2.4, legH = barn ? 2.6 : 2.0, roofL = barn ? 8.5 : 15, roofW = barn ? 2.6 : 3.6;
  const carved = new THREE.MeshStandardMaterial({ map: carvedTex(seed), roughness: 0.75 }), carvedGable = new THREE.MeshStandardMaterial({ map: carvedTex(seed + 7, "#1f1612"), roughness: 0.75, side: THREE.DoubleSide });
  // stilts: a grid of posts (a barn stands on four smooth round posts)
  const xs = barn ? [-1.2, 1.2] : [-3.2, -1.6, 0, 1.6, 3.2], zs = barn ? [-0.9, 0.9] : [-1.6, 0, 1.6];
  for (const x of xs) for (const z of zs) A.cyl(barn ? 0.16 : 0.14, legH, woodPost, x, legH / 2, z, [0, 0, 0], 10);
  A.box(bodyL + 0.4, 0.25, bodyW + 0.4, woodDark, 0, legH + 0.12, 0, 0.03);   // the floor beam
  A.box(bodyL, bodyH, bodyW, carved, 0, legH + 0.25 + bodyH / 2, 0, 0.02);
  const top = legH + 0.25 + bodyH;
  // the gable ends: a carved triangle under each roof tip, leaning out
  const tri = new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-bodyW / 2 - 0.2, 0), new THREE.Vector2(bodyW / 2 + 0.2, 0), new THREE.Vector2(0, roofW * 0.95)]));
  for (const e of [-1, 1]) A.put(tri, carvedGable, [e * (bodyL / 2 + 0.05), top, 0], [0, e * Math.PI / 2, 0]).put(tri, carvedGable, [e * (bodyL / 2 + 0.06), top, 0], [0, -e * Math.PI / 2, 0]);
  const roof = new THREE.Mesh(saddleRoof(roofL, roofW, top + roofW * 0.95, barn ? 1.6 : 3.2, roofW * 0.9), new THREE.MeshStandardMaterial({ map: roofTex(seed), roughness: 0.9, side: THREE.DoubleSide }));
  roof.castShadow = roof.receiveShadow = true;
  // a second, lower roof shell: the thick bamboo stack seen from below
  const under = roof.clone(); under.geometry = saddleRoof(roofL * 0.98, roofW * 0.98, top + roofW * 0.95 - 0.45, barn ? 1.5 : 3.0, roofW * 0.82); under.material = woodDark;
  // the tall posts that hold the roof tips; the front one (towards the yard, +x end turned to face +z below) carries the horns
  const tipX = (roofL / 2) * 1.3 * 0.97, tipY = top + roofW * 0.95 + (barn ? 1.6 : 3.2) * 0.97;
  for (const e of [-1, 1]) A.cyl(0.16, tipY, woodPost, e * tipX * 0.94, tipY / 2, 0, [0, 0, 0], 10);
  if (!barn) for (let i = 0; i < 9; i++) A.put(hornGeo(), hornMat, [tipX * 0.94 + 0.05, 2.4 + i * 0.42, 0], [0, Math.PI / 2, 0], [1, 1, 1]);
  if (!barn) A.ball(0.32, skullMat, bodyL / 2 + 0.3, top + 1.0, 0, [1, 0.8, 0.7]);   // a carved buffalo head on the gable
  // a ladder to the door (the door is on the long side towards +z for the barn platform, on the gable for houses; here a ladder on the yard side)
  for (let i = 0; i < 5; i++) A.box(0.9, 0.06, 0.12, woodDark, 0, 0.3 + i * (legH / 5), bodyW / 2 + 0.6 + i * 0.12, 0);
  A.box(0.06, legH + 0.4, 0.08, woodDark, -0.45, legH / 2, bodyW / 2 + 0.9, 0, [-0.25, 0, 0]).box(0.06, legH + 0.4, 0.08, woodDark, 0.45, legH / 2, bodyW / 2 + 0.9, 0, [-0.25, 0, 0]);
  g.add(A.done(), roof, under);
  // built along x (the roof tips at ±x, the horned post at +x); mountWorld turns it
  g.scale.setScalar(s); return g;
};

// ---------------------------------------------------------------- the cliff ----------------------------------------------------------------
/** a wooden effigy (tau-tau): a carved standing figure in real clothes, white eyes, arms forward */
const buildTauTau = (A: Builder, x: number, y: number, z: number, cloth: THREE.Material, wood: THREE.Material, eye: THREE.Material, pupil: THREE.Material, h = 1.25) => {
  A.cyl(0.2, h * 0.55, cloth, x, y + h * 0.42, z, [0, 0, 0], 10, 0.16);         // clothed body
  A.cyl(0.11, h * 0.25, wood, x - 0.05, y + h * 0.12, z - 0.08).cyl(0.11, h * 0.25, wood, x - 0.05, y + h * 0.12, z + 0.08);
  A.ball(0.17, wood, x, y + h * 0.84, z, [0.9, 1.1, 1]);                            // head
  A.box(0.26, 0.08, 0.08, cloth, x + 0.16, y + h * 0.55, z - 0.16, 0).box(0.26, 0.08, 0.08, cloth, x + 0.16, y + h * 0.55, z + 0.16, 0);   // forearms held out
  A.ball(0.045, wood, x + 0.31, y + h * 0.55, z - 0.16).ball(0.045, wood, x + 0.31, y + h * 0.55, z + 0.16);
  for (const s of [-1, 1]) { A.ball(0.045, eye, x + 0.14, y + h * 0.87, z + s * 0.06, [0.5, 1, 1.2]); A.ball(0.022, pupil, x + 0.165, y + h * 0.87, z + s * 0.06); }
  A.box(0.3, 0.06, 0.36, cloth, x, y + h * 0.99, z, 0.02);   // a cloth head wrap / hat brim
};
/** an erong coffin: a long carved box with a gabled lid; returns the lid separately (it is opened in the film) */
export const buildCoffin = (seed: number) => {
  const A = new Builder(), mat = new THREE.MeshStandardMaterial({ map: carvedTex(seed + 20, "#5a2e1e"), roughness: 0.8 });
  A.box(2.1, 0.55, 0.62, mat, 0, 0.28, 0, 0.03).box(2.2, 0.06, 0.7, woodDark, 0, 0.03, 0, 0.01);
  const box = A.done();
  const L = new Builder(), lidShape = new THREE.Shape([new THREE.Vector2(-0.36, 0), new THREE.Vector2(0.36, 0), new THREE.Vector2(0, 0.32)]);
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, { depth: 2.2, bevelEnabled: false }).translate(0, 0, -1.1).rotateY(Math.PI / 2);
  L.put(lidGeo, mat, [0, 0, 0]).box(0.12, 0.42, 0.12, woodDark, 1.12, 0.2, 0, 0.02).box(0.12, 0.42, 0.12, woodDark, -1.12, 0.2, 0, 0.02);
  const lid = L.done(); lid.position.y = 0.56;
  const g = new THREE.Group(); g.add(box, lid); return { g, lid };
};

const cliffGeo = () => {
  const zL = CLIFF.z[1] - CLIFF.z[0], geo = new THREE.PlaneGeometry(zL, CLIFF.h, 210, 90), p = geo.attributes.position, col: number[] = [];
  const rough = noise({ seed: 41, freq: 0.12, octaves: 4, fractal: "ridged" }), tone = noise({ seed: 43, freq: 0.03, octaves: 3 }), streak = noise({ seed: 47, freq: 0.05, octaves: 2 });
  for (let i = 0; i < p.count; i++) {
    const z = -p.getX(i), y = p.getY(i) + CLIFF.h / 2,   // −x: the plane's front (+z) turns to face +x (east)
      edge = Math.min(1, (CLIFF.z[1] - Math.abs(z)) / 12), top = Math.min(1, (CLIFF.h - y) / 6);
    const d = cliffBulge(y, z) + 1.1 * rough(z, y) - (1 - edge) * 8 - (1 - top) * 5;   // the sides and the top fall back (a rounded massif)
    p.setXYZ(i, d, y, z);
    // limestone: cream-grey with darker rain streaks running down and a green-grey moss tinge low down
    const t = 1.0 + 0.14 * tone(z, y) - 0.38 * Math.max(0, streak(z * 3, y * 0.12)), moss = Math.max(0, 1 - y / 12) * 0.5 + 0.3 * Math.max(0, tone(z * 2 + 40, y * 2));
    col.push(t * (1.15 - 0.4 * moss), t * (1.15 - 0.15 * moss), t * (1.12 - 0.5 * moss));   // pale limestone, mossy low down
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo;
};
const buildCliff = () => {
  const g = new THREE.Group(), A = new Builder();
  const rock = new THREE.Mesh(cliffGeo(), scanned("cliff_side", [14, 6], { vc: true, side: THREE.DoubleSide, desat: 0.85 }));   // the scan, streaked and mossed by the vertex colours
  rock.position.set(CLIFF.x, 0, (CLIFF.z[0] + CLIFF.z[1]) / 2); rock.castShadow = false; rock.receiveShadow = false; rock.userData.noInk = true; g.add(rock);   // no shadows on the face: the shadow map covers ~40 m round the camera and blotched it
  // the massif behind the face (so nothing shows through from behind)
  const back = new THREE.Mesh(new THREE.BoxGeometry(60, CLIFF.h - 4, CLIFF.z[1] - CLIFF.z[0] - 16), new THREE.MeshStandardMaterial({ color: "#8e8a78", roughness: 1 }));
  back.position.set(CLIFF.x - 42, (CLIFF.h - 4) / 2, 0); back.userData.noInk = true; g.add(back);
  const black = flatPaint("#120c0a", 1), door = new THREE.MeshStandardMaterial({ map: carvedTex(77, "#4a2a1a"), roughness: 0.8 });
  const faceX = (y: number, z: number, w: number, h: number) => { let m = -9; for (const dy of [-h / 2, 0, h / 2]) for (const dz of [-w / 2, 0, w / 2]) m = Math.max(m, cliffBulge(y + dy, z + dz)); return CLIFF.x + m + 0.38; };
  HOLES.forEach(([y, z, w, h], i) => { const x = faceX(y, z, w + 0.5, h + 0.5);
    A.box(0.1, h, w, black, x, y, z, 0);                                               // the dark mouth of the tomb
    if (i % 3 !== 1) A.box(0.08, h * 0.92, w * 0.46, door, x + 0.06, y, z + w * 0.22, 0); // a small carved door half open
    A.box(0.22, 0.14, w + 0.4, woodDark, x + 0.05, y - h / 2 - 0.07, z, 0.01).box(0.22, 0.14, w + 0.4, woodDark, x + 0.05, y + h / 2 + 0.07, z, 0.01)
     .box(0.22, h + 0.28, 0.14, woodDark, x + 0.05, y, z - w / 2 - 0.13, 0.01).box(0.22, h + 0.28, 0.14, woodDark, x + 0.05, y, z + w / 2 + 0.13, 0.01); });
  // the balcony: a dark niche, a plank floor, a railing, two rows of tau-tau
  const B = BALCONY, bx = faceX(B.y + B.h / 2, B.z, B.w + 1, B.h + 1);
  A.box(B.depth, B.h, B.w, black, bx - B.depth / 2, B.y + B.h / 2, B.z, 0);
  A.box(B.depth + 0.9, 0.18, B.w + 0.6, woodDark, bx - B.depth / 2 + 0.45, B.y, B.z, 0.02);
  for (let i = 0; i <= 12; i++) A.box(0.08, 0.7, 0.08, woodDark, bx + 0.85, B.y + 0.35, B.z - B.w / 2 + (i * B.w) / 12, 0);
  A.box(0.12, 0.1, B.w + 0.2, woodDark, bx + 0.85, B.y + 0.72, B.z, 0.02);
  const wood = paintedWood({ base: "#b58a5e", width: 0.08, grain: 0.5, vertical: true, metres: 1, seed: 12 }), eye = flatPaint("#f4f0e6", 0.5), pupil = flatPaint("#141010", 0.5);
  const cloths = ["#d8cfbf", "#7a2a22", "#2c3a5a", "#e6dcc8", "#5a4a32", "#9a6a3a", "#2a2a2a", "#c9b896"].map((c) => flatPaint(c, 0.9));
  for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) buildTauTau(A, bx + 0.2 - r * 0.8, B.y + 0.1 + r * 0.25, B.z - B.w / 2 + 0.8 + i * ((B.w - 1.6) / 6) + r * 0.3, cloths[(i + r * 3) % cloths.length], wood, eye, pupil, 1.15 + 0.12 * ((i + r) % 2));
  g.add(A.done());
  return g;
};

// ---------------------------------------------------------------- terrain ----------------------------------------------------------------
/** the valley floor (900 m square): flat in the middle, rising into hills at the edges; painted greens with darker patches */
const valleyGeo = () => {
  const geo = new THREE.PlaneGeometry(1400, 1400, 220, 220).rotateX(-Math.PI / 2), p = geo.attributes.position, col: number[] = [];
  const n = noise({ seed: 5, freq: 0.006, octaves: 4 }), fine = noise({ seed: 6, freq: 0.15, octaves: 3 });
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x * 0.9, z), rise = Math.max(0, r - 210);
    const y = rise > 0 ? rise * 0.45 + 40 * n(x, z) * Math.min(1, rise / 120) : 0; p.setY(i, Math.max(0, y) - 0.02);
    const k = 0.85 + 0.15 * fine(x, z), far = Math.min(1, rise / 300);
    col.push((0.72 + 0.08 * n(x + 9, z)) * k * (1 - 0.25 * far), (1.0 + 0.05 * n(x, z + 9)) * k, (0.62 + 0.1 * far) * k); }   // a green tint over the scanned grass
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo;
};
/** the rice terraces: the hill's height snapped to steps of TERRACE.step, so each contour becomes a flat paddy with a short wall.
 *  Paddies: young green rice, some flooded (sky-grey water); walls: earth brown with grass. */
const terraceGeo = () => {
  const [x0, x1] = TERRACE.x, [z0, z1] = TERRACE.z, geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 300, 420).rotateX(-Math.PI / 2), p = geo.attributes.position;
  const wob = noise({ seed: 17, freq: 0.02, octaves: 3 }), wet = noise({ seed: 19, freq: 0.03, octaves: 2 }), S = TERRACE.step;
  const step = (x: number, z: number) => { const h = terraceHill(x, z) + 2.2 * wob(x, z), q = h / S, f = q - Math.floor(q), lip = Math.min(1, Math.max(0, (f - 0.86) / 0.14));
    return { y: (Math.floor(q) + lip * lip * (3 - 2 * lip)) * S, lip: f > 0.82 };   // a flat paddy, then a steep wall in the last 14 % of each step
  };
  const col: number[] = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2, s = step(x, z), edge = Math.min(1, (x - x0) / 4);
    p.setXYZ(i, x, s.y * edge, z);
    if (s.lip) col.push(0.42, 0.36, 0.22);
    else if (wet(x, z) > 0.35) col.push(0.5, 0.62, 0.6);
    else { const k = 0.9 + 0.1 * wob(x * 3, z * 3); col.push(0.78 * k, 1.1 * k, 0.5 * k); } }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals(); return geo;
};
/** a far mountain: a flattened ball with ridged noise (the shape of the Norton hills) */
const hillGeo = (sx: number, sy: number, sz: number, seed: number) => {
  const geo = new THREE.SphereGeometry(1, 64, 32), p = geo.attributes.position, n = noise({ seed: Math.round(seed) + 7, freq: 1.6, octaves: 4, fractal: "ridged", gain: 0.45 });
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.2 * n(x, y, z) * Math.max(0, y); p.setXYZ(i, x * sx * k, Math.max(y, -0.05) * sy * k, z * sz * k); }
  geo.computeVertexNormals(); return geo;
};
/** the dirt path: a ribbon over the ground through PATH (smooth curve), 1.6 m wide */
const pathGeo = () => {
  const c = new THREE.CatmullRomCurve3(PATH.map(([x, z]) => new THREE.Vector3(x, 0.03, z))), N = 160, pos: number[] = [], idx: number[] = [], uv: number[] = [], L = c.getLength();
  for (let i = 0; i <= N; i++) { const t = i / N, q = c.getPointAt(t), d = c.getTangentAt(t), sx = -d.z, sz = d.x, w = 0.8 + 0.15 * Math.sin(i * 0.7);
    pos.push(q.x + sx * w, 0.03, q.z + sz * w, q.x - sx * w, 0.03, q.z - sz * w); uv.push(0, (t * L) / 1.8, 1, (t * L) / 1.8); if (i < N) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
};

// ---------------------------------------------------------------- the forest ----------------------------------------------------------------
const buildForest = () => {
  const g = new THREE.Group();
  const ground = new THREE.Mesh(new THREE.CircleGeometry(FOREST.r * 1.6, 64).rotateX(-Math.PI / 2), scanned("forrest_ground_01", [72, 72]));
  ground.position.set(FOREST.x, 0, FOREST.z); ground.receiveShadow = true; ground.userData.noInk = true; g.add(ground);
  // the grave: a low mound of fresh earth beside the big tree (shown only in the burial beat: W.setGrave)
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.1, 0.35, 0.6), flatPaint("#5a3e26", 1));
  mound.position.set(GRAVE[0], 0, GRAVE[1]); mound.rotation.y = 0.4; mound.castShadow = mound.receiveShadow = true; g.add(mound);
  // mist: soft noise sheets drifting low between the trunks
  const mistTex = canvasTex(512, 256, (_, c) => { const n = noise({ seed: 70, freq: 0.01, octaves: 4 });
    paintPixels(c, (x, y) => { const ex = Math.min(1, Math.min(x, 512 - x) / 140) * Math.min(1, Math.min(y, 256 - y) / 90), a = Math.max(0, n(x, y) * 1.2 + 0.4) * ex; return [236, 240, 228, Math.round(200 * a * a)]; }); });
  const mists = Array.from({ length: 14 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 8), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, depthWrite: false, opacity: 0.55 }));
    const a = i * 2.399, r = 12 + (i * 7) % 50; m.position.set(FOREST.x + Math.cos(a) * r, 1.5 + (i % 4) * 1.2, FOREST.z + Math.sin(a) * r); m.userData = { noInk: true, x0: m.position.x, a }; g.add(m); return m; });
  // shafts of light through the canopy: tall soft additive cones, leaning with the sun
  const shaftTex = canvasTex(64, 256, (gc) => { const gr = gc.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,246,214,0)"); gr.addColorStop(0.35, "rgba(255,246,214,0.55)"); gr.addColorStop(1, "rgba(255,246,214,0)");
    gc.fillStyle = gr; gc.fillRect(0, 0, 64, 256); const h = gc.createLinearGradient(0, 0, 64, 0); h.addColorStop(0, "rgba(0,0,0,1)"); h.addColorStop(0.5, "rgba(0,0,0,0)"); h.addColorStop(1, "rgba(0,0,0,1)");
    gc.globalCompositeOperation = "destination-out"; gc.fillStyle = h; gc.fillRect(0, 0, 64, 256); });
  const shafts = [[-2, 6, 3.2], [6, -4, 2.4], [-12, -10, 2.8], [3, -14, 2.0], [14, 8, 2.2]].map(([dx, dz, w]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 26), new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, side: THREE.DoubleSide }));
    m.position.set(FOREST.x + dx, 12, FOREST.z + dz); m.rotation.set(0, 0, -0.25); m.userData.noInk = true; g.add(m); return m; });
  return { g, mists, shafts, mound };
};

/** where grass grows: the open valley round the village and the path, the cliff foot and the forest floor; not on the yard, the path or the rite ground.
 *  Deterministic (hashed), [x, z, scale, turn]. */
export const grassSpots = (): [number, number, number, number][] => {
  const h = (i: number, k: number) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, out: [number, number, number, number][] = [];
  const nearPath = (x: number, z: number) => PATH.some(([px, pz], i) => { const n = PATH[i + 1]; if (!n) return false; const dx = n[0] - px, dz = n[1] - pz, t = Math.max(0, Math.min(1, ((x - px) * dx + (z - pz) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - px - t * dx, z - pz - t * dz) < 1.6; });
  for (let i = 0; out.length < 18000 && i < 80000; i++) {   // denser near the centres (r ~ u, not sqrt u)
    const forest = i % 5 === 0, a = h(i, 1) * Math.PI * 2, r = h(i, 2) * (forest ? FOREST.r : 120);
    const x = (forest ? FOREST.x : -40) + Math.cos(a) * r * (forest ? 1 : 1.3), z = (forest ? FOREST.z : 0) + Math.sin(a) * r;
    if (!forest && (x > TERRACE.x[0] - 1 || x < CLIFF.x + 3 || (Math.abs(x) < 34 && z > -9 && z < 9) || Math.hypot(x - RITE.x, z - RITE.z) < 6 || nearPath(x, z))) continue;
    out.push([x, z, 0.8 + 0.7 * h(i, 3), h(i, 4) * Math.PI * 2]);
  }
  return out;
};

// ---------------------------------------------------------------- the world ----------------------------------------------------------------
export const mountWorld = (scene: THREE.Scene, gl: THREE.WebGLRenderer) => {
  texBase(staticFile("tex/"));
  gl.toneMapping = THREE.NeutralToneMapping; gl.toneMappingExposure = 1.0;
  const root = new THREE.Group(), L: Lights = mountLights(scene, gl);
  // ground, terraces, mountains, path
  const valley = new THREE.Mesh(valleyGeo(), scanned("aerial_grass_rock", [175, 175], { vc: true })); valley.receiveShadow = true;
  const terraces = new THREE.Mesh(terraceGeo(), scanned("aerial_grass_rock", [40, 56], { vc: true })); terraces.receiveShadow = terraces.castShadow = true;
  const path = new THREE.Mesh(pathGeo(), scanned("rocky_trail", [1, 1])); path.receiveShadow = true;
  const hills = new THREE.Group(), hillMat = new THREE.MeshStandardMaterial({ color: "#3f6a3a", roughness: 1 });
  [[-420, -500, 260, 190], [60, -620, 330, 240], [520, -420, 280, 200], [700, 150, 260, 170], [-650, 200, 300, 230], [-300, 640, 280, 160], [380, 650, 300, 180], [-80, -340, 160, 110]].forEach(([x, z, r, h], i) => {
    const m = new THREE.Mesh(hillGeo(r, h, r * 0.8, 30 + i), hillMat); m.position.set(x, -4, z); m.rotation.y = i; hills.add(m); });
  [valley, terraces, path, hills].forEach((o) => { o.userData.noInk = true; o.traverse((c) => { c.userData.noInk = true; }); });
  root.add(valley, terraces, path, hills);
  // the village
  const village = new THREE.Group();
  HOUSES.forEach((h, i) => { const o = buildTongkonan(3 + i, h.s); o.position.set(h.x, 0, h.z); o.rotation.y = -Math.PI / 2; village.add(o); });   // the roof tips point north-south; the horned front post towards the yard
  BARNS.forEach((b, i) => { const o = buildTongkonan(20 + i, 1, true); o.position.set(b.x, 0, b.z); o.rotation.y = Math.PI / 2; village.add(o); });
  root.add(village);
  // the cliff and the coffins at its foot
  const cliff = buildCliff(); root.add(cliff);
  const coffins = COFFINS.map(([x, z, r], i) => { const c = buildCoffin(i); c.g.position.set(x, 0, z); c.g.rotation.y = Math.PI / 2 + r; root.add(c.g); return c; });
  // the old forest
  const forest = buildForest(); root.add(forest.g);
  inkOutline(village, { width: 0.03, min: 4, max: 30 }); inkOutline(cliff, { width: 0.03, min: 4, max: 30 }); coffins.forEach((c) => inkOutline(c.g, { width: 0.02, min: 3, max: 20 }));
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh && o !== cliff.children[0]) (o as THREE.Mesh).receiveShadow = true; });   // not the cliff face (see buildCliff)
  // clouds: big soft billboards cut from fractal noise, drifting slowly
  const cloudTex = (seed: number) => canvasTex(512, 256, (_, c) => { const n = noise({ seed, freq: 0.012, octaves: 5, warp: 25 });
    paintPixels(c, (x, y) => { const ex = Math.min(1, Math.min(x, 512 - x) / 120) * Math.min(1, Math.min(y, 256 - y) / 70), d = Math.max(0, n(x, y) * 1.4 + 0.35) * ex, a = Math.min(1, d * 1.6);
      const shade = 236 + 19 * Math.min(1, (256 - y) / 256 + 0.2 * n(x + 50, y)); return [shade, shade, Math.min(255, shade + 6), Math.round(255 * a * a)]; }); });
  const clouds = [[-300, 260, -900, 520], [250, 300, -1000, 620], [-600, 240, 600, 600], [600, 280, -300, 560], [200, 320, 900, 700]].map(([x, y, z, w], i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.45), new THREE.MeshBasicMaterial({ map: cloudTex(60 + i), transparent: true, depthWrite: false, fog: false }));
    m.position.set(x, y, z); m.lookAt(0, y, 0); m.renderOrder = -1; m.userData.noInk = true; root.add(m); return { m, x }; });
  scene.add(root);
  // the characters' group: at ground level, 1 unit = 1 D
  const chars = new THREE.Group(); chars.scale.setScalar(D_SCALE); root.add(chars);
  const props = new THREE.Group(); root.add(props);
  return { root, L, village, cliff, coffins, forest, chars, props,
    load: async () => {
      await L.load(skyUrls(staticFile)); await texturesReady();
      const kinds = [...new Set(PLANTS.map((p) => p[0]))], loader = new GLTFLoader(), proto = new Map<string, THREE.Object3D>();
      await Promise.all(kinds.map(async (k) => { try { proto.set(k, (await loader.loadAsync(staticFile(`trees/${k}.glb`))).scene); } catch (e) { console.warn(`public/trees/${k}.glb missing (node tools/trees/build.mjs)`, e); } }));
      PLANTS.forEach(([k, x, z, s], i) => { const p = proto.get(k); if (!p) return; const o = p.clone(); o.scale.setScalar(s); o.rotation.y = (i * 2.399) % (2 * Math.PI); o.position.set(x, 0, z);
        o.traverse((m) => { if ((m as THREE.Mesh).isMesh) { (m as THREE.Mesh).castShadow = true; (m as THREE.Mesh).receiveShadow = true; } }); root.add(o); });
      // grass: cogon tufts (ProcThreeTree cards) scattered as instances where the ground is open
      const tuft = await loader.loadAsync(staticFile("trees/cogon.glb")).catch(() => null);
      if (tuft) { tuft.scene.updateMatrixWorld(true); const spots = grassSpots(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
        tuft.scene.traverse((m) => { const me = m as THREE.Mesh; if (!me.isMesh) return;
          const im = new THREE.InstancedMesh(me.geometry, me.material, spots.length);
          spots.forEach(([x, z, sc, r], i) => { q.setFromAxisAngle(up, r); M.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(sc, sc, sc)).multiply(me.matrixWorld); im.setMatrixAt(i, M); });
          im.castShadow = false; im.receiveShadow = true; im.userData.noInk = true; root.add(im); }); }
    },
    /** everything that depends on the frame, the camera and the light; returns the light mix (e.character for the characters) */
    update: (F: number, cam: THREE.PerspectiveCamera, h: HourMix) => {
      const t = F / 30, e = L.blend(h.a, h.b ?? h.a, h.k ?? 0), mist = (h.a === "mist" ? 1 - (h.k ?? 0) : 0) + (h.b === "mist" ? (h.k ?? 0) : 0);
      clouds.forEach((c, i) => { c.m.position.x = c.x + t * (1.2 + 0.4 * i); });
      forest.mists.forEach((m, i) => { m.position.x = m.userData.x0 + Math.sin(t * 0.15 + i) * 3; m.lookAt(cam.position.x, m.position.y, cam.position.z); });
      forest.shafts.forEach((m, i) => { (m.material as THREE.MeshBasicMaterial).opacity = (0.35 + 0.15 * Math.sin(t * 0.6 + i * 1.7)) * mist; m.rotation.y = Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z); });
      root.updateMatrixWorld(true);
      L.light.fit(cam, 40, 18); scene.userData.camera = cam;
      INK.color.set("#24120a");
      return { ...e, night: 0 };
    },
    /** site light on a group of characters (scaled by D_SCALE): colours of the lit and shaded sides */
    siteLight: (group: THREE.Object3D, e: { character: { color: string; ambient: string } }) => applySiteLight(group, { color: e.character.color, ambient: e.character.ambient, lamps: [] }),
  };
};
export type { T3 };
