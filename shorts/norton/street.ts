// Norton · PLACES A and C: Montgomery Street on the waterfront, 1850s-1880. One connected set:
//   the quay the town stands on (stone wall to the bay), a muddy road with ruts, a raised boardwalk with posts and porch roofs,
//   a row of false-front wooden storefronts (siding, cornice, sign board, shop windows, door, upper windows with shutters),
//   THE BULLETIN open at the front (desk, letter, quill, candle, printing press inside), gas lamps, hitching rails, barrels,
//   crates, a hand cart, Norton's crate, and hills with houses behind. Metres, y = up; see layout.ts.
import * as THREE from "three";
import { Builder } from "../../kit/builder";
import { paintedWood, paintedStone, flatPaint, paintedMetal } from "../../kit/painted_wood";
import { worldMat } from "../../kit/light";
import { noise, tileable, paintPixels } from "../../kit/noise";
import { deckBarrel, lantern, type Lantern } from "./props";
import { SHOPS, STREET_X, STREET_Y, FRONT_Z, BOARDWALK_Z, ROAD_Z, QUAY_Z, CRATE_AT } from "./layout";

/** a painted sign: text on a coloured board with a darker border (English, like the period) */
export const signTex = (text: string, o: { bg?: string; fg?: string; w?: number; h?: number; font?: string } = {}) => {
  const W = o.w ?? 1024, H = o.h ?? 192, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  g.fillStyle = o.bg ?? "#2b3a2a"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = H * 0.08; g.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H - H * 0.12);
  g.fillStyle = o.fg ?? "#f2d98a"; g.textAlign = "center"; g.textBaseline = "middle";
  let size = H * 0.62; g.font = `900 ${size}px ${o.font ?? "Georgia, 'Times New Roman', serif"}`;
  while (g.measureText(text).width > W * 0.86 && size > 10) { size -= 4; g.font = `900 ${size}px ${o.font ?? "Georgia, serif"}`; }
  g.fillText(text, W / 2, H * 0.54);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};
const signMat = (text: string, o: Parameters<typeof signTex>[1] = {}) => new THREE.MeshStandardMaterial({ map: signTex(text, o), roughness: 0.7 });

/** a hill: a flattened ball whose surface rises and falls with ridged noise (gullies, shoulders), flat underneath */
export const hillGeo = (sx: number, sy: number, sz: number, seed: number) => {
  const geo = new THREE.SphereGeometry(1, 64, 32), p = geo.attributes.position, n = noise({ seed: Math.round(seed) + 7, freq: 1.6, octaves: 4, fractal: "ridged", gain: 0.45 });
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.18 * n(x, y, z) * Math.max(0, y);   // the top gets rougher, the base stays round
    p.setXYZ(i, x * sx * k, Math.max(y, -0.05) * sy * k, z * sz * k); }
  geo.computeVertexNormals(); return geo;
};
export type Street = { g: THREE.Group; lamps: Lantern[]; crate: THREE.Object3D; flags: THREE.Mesh[]; bulletin: { desk: THREE.Vector3; press: THREE.Object3D; letter: THREE.Mesh } };

export const buildStreet = (): Street => {
  const g = new THREE.Group(), A = new Builder(), Y = STREET_Y;
  // --- materials (one per look: the builder merges everything that shares one)
  const stoneM = paintedStone({ base: "#9a8f80", metres: 3, cracks: 10, seed: 4 });
  // packed muddy earth: a painted texture with wheel tracks, hoof marks and darker wet patches (no geometry: thin boxes would get ink lines)
  // packed muddy earth, painted (no geometry: thin boxes would get ink lines). One repeat = 24 m of road × its full width;
  // canvas top = the boardwalk side, bottom = the quay side.
  const mudM = (() => { const W = 2048, H = 512, c = document.createElement("canvas"); c.width = W; c.height = H; const q = c.getContext("2d")!;
    let s = 7; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const wrap = (fn: (dx: number) => void) => { for (const dx of [-W, 0, W]) fn(dx); };   // draw across the seam so the repeat tiles
    // crown of the road: lighter and drier in the middle, darker and wetter along both edges
    // wet and dry earth from noise (FastNoiseLite, tileable along the road): dark wet patches where the field is low, pale dry crust where it is high
    const wet = tileable(noise({ seed: 41, freq: 0.006, octaves: 4, warp: 30 }), W, H), grit = tileable(noise({ seed: 42, freq: 0.09, octaves: 2 }), W, H);
    const A0 = [126, 96, 64], A1 = [184, 148, 106];
    paintPixels(c, (x, y) => { const crown = 1 - Math.abs(y / H - 0.5) * 2, k = Math.min(1, Math.max(0, 0.15 + 0.75 * crown + 0.35 * wet(x, y))), g = 1 + 0.06 * grit(x, y);
      const wetk = Math.max(0, -wet(x, y) - 0.25) * 1.6;   // the wettest hollows go darker and a little cooler
      return [(A0[0] + (A1[0] - A0[0]) * k) * g * (1 - 0.25 * wetk), (A0[1] + (A1[1] - A0[1]) * k) * g * (1 - 0.22 * wetk), (A0[2] + (A1[2] - A0[2]) * k) * g * (1 - 0.12 * wetk), 255]; });
    // two pairs of deep wheel ruts: a dark wet groove, a light lip of pushed-up earth on the outer side
    for (const y0 of [150, 205, 312, 367]) { const path = (dy: number) => { q.beginPath(); for (let x = -40; x <= W + 40; x += 32) { const y = y0 + dy + 7 * Math.sin((x / W) * 6.283 * 3 + y0); x < 0 ? q.moveTo(x, y) : q.lineTo(x, y); } };
      q.lineCap = "round"; q.strokeStyle = "rgba(232,206,160,0.55)"; q.lineWidth = 6; path(-11); q.stroke();
      q.strokeStyle = "rgba(70,48,28,0.7)"; q.lineWidth = 15; path(0); q.stroke();
      q.strokeStyle = "rgba(120,140,160,0.35)"; q.lineWidth = 4; path(1); q.stroke(); }   // a thin line of water in the groove
    // horseshoe prints down the middle: small Us in a loose walking line
    q.strokeStyle = "rgba(72,50,30,0.32)"; q.lineWidth = 2.5;
    for (let i = 0; i < 48; i++) { const x = (i / 70) * W + 10 * R(), y = 245 + (i % 2 ? 18 : -18) + 8 * R(), a = R() * 0.6 - 0.3;
      wrap((dx) => { q.beginPath(); q.arc(x + dx, y, 5, a + 0.5, a + Math.PI * 2 - 0.5); q.stroke(); }); }
    // pebbles: small rounded stones with an ink edge and a light top (the cartoon look of the set)
    for (let i = 0; i < 300; i++) { const x = R() * W, y = R() * H, r = 1.8 + 3.6 * R() * R(), tone = 130 + 60 * R();
      wrap((dx) => { q.beginPath(); q.ellipse(x + dx, y, r * 1.3, r, R() * 3, 0, 7); q.fillStyle = `rgb(${tone},${tone - 12},${tone - 30})`; q.fill();
        q.lineWidth = 1.1; q.strokeStyle = "rgba(46,26,16,0.55)"; q.stroke(); q.fillStyle = "rgba(255,240,210,0.5)"; q.beginPath(); q.ellipse(x + dx - r * 0.3, y - r * 0.35, r * 0.45, r * 0.3, 0, 0, 7); q.fill(); }); }
    // straw blown off the carts: short yellow strokes in clusters
    q.lineWidth = 2.2; q.lineCap = "round";
    for (let k = 0; k < 26; k++) { const cx = R() * W, cy = R() * H; for (let i = 0; i < 9; i++) { const x = cx + 30 * (R() - 0.5), y = cy + 14 * (R() - 0.5), a = R() * 3.14, L = 8 + 10 * R();
      q.strokeStyle = R() < 0.5 ? "rgba(232,200,110,0.85)" : "rgba(196,160,80,0.85)"; wrap((dx) => { q.beginPath(); q.moveTo(x + dx, y); q.lineTo(x + dx + L * Math.cos(a), y + L * 0.5 * Math.sin(a)); q.stroke(); }); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(6, 1); t.anisotropy = 16;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); })();
  const boardM = paintedWood({ base: "#a47648", width: 0.2, len: 2.4, metres: 2.4, grain: 1, nails: true, knots: 3, seed: 2 });
  const postM = paintedWood({ base: "#7a5232", width: 0.12, metres: 1, grain: 1, vertical: true, seed: 5 });
  const trimM = flatPaint("#efe6d2"), darkM = flatPaint("#3a2a20"), glassM = new THREE.MeshStandardMaterial({ color: "#2c3e5a", roughness: 0.12, metalness: 0.2, emissive: new THREE.Color("#0c1420") });
  const roofM = flatPaint("#5a3a2e", 0.85), ironM = paintedMetal("#2e3236"), brassM = paintedMetal("#c99a3a", { rough: 0.35, metal: 0.4 });
  // --- the quay: the town's ground, a stone wall down to the bay, the muddy road with ruts and puddles
  const X0 = STREET_X[0] - 40, X1 = STREET_X[1] + 40;
  A.box(X1 - X0, Y, 120, stoneM, (X0 + X1) / 2, Y / 2, QUAY_Z - 60, 0);
  const mud = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, ROAD_Z[1] - ROAD_Z[0]), mudM); mud.rotation.x = -Math.PI / 2; mud.position.set((X0 + X1) / 2, Y + 0.004, (ROAD_Z[0] + ROAD_Z[1]) / 2); g.add(mud);
  // puddles reflect the sky: a dark wet rim (painted ring) around a glassy middle
  const puddleM = new THREE.MeshStandardMaterial({ color: "#8fa8c0", roughness: 0.06, metalness: 0.35 }), rimM = new THREE.MeshStandardMaterial({ color: "#8a6a48", roughness: 0.9 });
  for (const [x, z, r, ry] of [[-9, 0.4, 0.8, 0.2], [3, -1.8, 0.6, -0.4], [12, 1.5, 1.0, 0.1], [-22, -0.6, 0.7, 0.5], [-0.8, 0.2, 0.4, 0.7], [-4.6, 1.6, 0.35, -0.3]] as const) {
    const rim = new THREE.Mesh(new THREE.CircleGeometry(r * 1.08, 28), rimM), p = new THREE.Mesh(new THREE.CircleGeometry(r, 28), puddleM);
    for (const [m, h] of [[rim, 0.01], [p, 0.014]] as const) { m.rotation.set(-Math.PI / 2, 0, ry); m.scale.set(1.7, 1, 1); m.position.set(x, Y + h, z); g.add(m); } }
  // a plank crossing over the mud in front of THE BULLETIN (planks across, two runners under them)
  { const B0 = SHOPS.find((q) => q.kind === "bulletin")!, cx = B0.x + 1.2;
    for (let z = ROAD_Z[0] + 0.1; z < ROAD_Z[1] - 0.1; z += 0.3) A.box(1.5, 0.05, 0.26, boardM, cx + 0.04 * Math.sin(z * 7), Y + 0.04, z, 0.01, [0, 0.03 * Math.sin(z * 5), 0.01 * Math.sin(z * 3)]);
    for (const sx of [-1, 1]) A.box(0.12, 0.04, ROAD_Z[1] - ROAD_Z[0], postM, cx + sx * 0.6, Y + 0.012, (ROAD_Z[0] + ROAD_Z[1]) / 2, 0); }
  // quay edge: stone coping and bollards
  A.box(X1 - X0, 0.18, 0.6, stoneM, (X0 + X1) / 2, Y + 0.09, QUAY_Z - 0.3, 0.03);
  for (let x = STREET_X[0]; x <= STREET_X[1]; x += 7) A.cyl(0.16, 0.5, ironM, x, Y + 0.25, QUAY_Z - 0.4, [0, 0, 0], 12, 0.12);
  // --- boardwalk in front of the shops: planks on joists, a step down to the road, posts holding the porch roofs
  const bz0 = FRONT_Z, bz1 = BOARDWALK_Z + 1.2, bH = 0.22;
  A.box(STREET_X[1] - STREET_X[0], bH, bz1 - bz0, boardM, (STREET_X[0] + STREET_X[1]) / 2, Y + bH / 2, (bz0 + bz1) / 2, 0.02);
  // --- the storefronts
  for (const s of SHOPS) {
    const fx = s.x, w = s.w, h = s.h, z = FRONT_Z, sideM = paintedWood({ base: s.color, width: 0.18, metres: 2, grain: 0.4, vertical: true, variation: 0.05, seed: Math.round(fx * 7) & 255 });
    const open = s.kind === "bulletin";
    // body of the building (12 m deep) and the false front (taller, square top)
    const back = open ? 4.7 : 0;   // the open office keeps its front 4.7 m free for the room inside
    A.box(w - 0.1, h - 1.4, 12 - back, sideM, fx, Y + bH + (h - 1.4) / 2, z - 6.05 - back / 2, 0);
    if (open) { A.box(w - 0.1, h - 1.4 - 3.4, back, sideM, fx, Y + bH + 3.4 + (h - 4.8) / 2, z - back / 2 - 0.05, 0); for (const sx of [-1, 1]) A.box(0.12, 3.4, back, sideM, fx + sx * (w / 2 - 0.11), Y + bH + 1.7, z - back / 2 - 0.05, 0); }
    if (!open) A.box(w, h, 0.22, sideM, fx, Y + bH + h / 2, z, 0);
    else { A.box(w, h - 3.4, 0.22, sideM, fx, Y + bH + 3.4 + (h - 3.4) / 2, z, 0); A.box(0.5, 3.4, 0.22, sideM, fx - w / 2 + 0.25, Y + bH + 1.7, z, 0); A.box(0.5, 3.4, 0.22, sideM, fx + w / 2 - 0.25, Y + bH + 1.7, z, 0); }
    // cornice and corner boards
    A.box(w + 0.4, 0.32, 0.5, trimM, fx, Y + bH + h + 0.06, z + 0.1, 0.03); A.box(w + 0.2, 0.14, 0.35, trimM, fx, Y + bH + h - 0.3, z + 0.08, 0.02);
    for (const sx of [-1, 1]) A.box(0.2, h, 0.3, trimM, fx + sx * (w / 2 - 0.1), Y + bH + h / 2, z + 0.06, 0.02);
    // sign board under the cornice
    const sb = new THREE.Mesh(new THREE.BoxGeometry(w - 1.0, 0.9, 0.1), [darkM, darkM, darkM, darkM, signMat(s.sign, { bg: s.kind === "bulletin" ? "#1e2a3a" : "#2b2a26" }), darkM]);
    sb.position.set(fx, Y + bH + h - 1.25, z + 0.18); g.add(sb);
    // upper floor: two or three windows with frames and shutters
    const n = w > 6.3 ? 3 : 2;
    for (let i = 0; i < n; i++) { const wx = fx + (i - (n - 1) / 2) * (w / n), wy = Y + bH + h - 3.0;
      A.box(0.9, 1.3, 0.06, glassM, wx, wy, z + 0.13, 0); A.box(1.1, 0.1, 0.16, trimM, wx, wy + 0.7, z + 0.16, 0); A.box(1.1, 0.1, 0.2, trimM, wx, wy - 0.7, z + 0.18, 0);
      A.box(0.06, 1.3, 0.1, trimM, wx, wy, z + 0.16, 0); A.box(0.9, 0.06, 0.1, trimM, wx, wy, z + 0.16, 0);
      for (const sx of [-1, 1]) A.box(0.42, 1.4, 0.06, flatPaint(s.kind === "bank" ? "#3a4a3a" : "#2e4a3a"), wx + sx * 0.72, wy, z + 0.15, 0.01); }
    if (!open) {   // ground floor: two shop windows and a door
      for (const sx of [-1, 1]) { const wx = fx + sx * (w * 0.29); A.box(w * 0.32, 1.9, 0.06, glassM, wx, Y + bH + 1.65, z + 0.13, 0); A.box(w * 0.34, 0.12, 0.3, trimM, wx, Y + bH + 0.66, z + 0.2, 0.02); A.box(w * 0.34, 0.1, 0.16, trimM, wx, Y + bH + 2.62, z + 0.16, 0);
        A.box(0.06, 1.9, 0.1, trimM, wx, Y + bH + 1.65, z + 0.16, 0); }
      A.box(1.1, 2.4, 0.08, flatPaint(s.kind === "police" ? "#22324a" : "#4a2e1e"), fx, Y + bH + 1.2, z + 0.13, 0.01); A.box(1.3, 0.12, 0.2, trimM, fx, Y + bH + 2.46, z + 0.16, 0);
      A.ball(0.05, brassM, fx + 0.38, Y + bH + 1.15, z + 0.2);
    }
    // porch roof on posts over the boardwalk
    A.box(w, 0.1, bz1 - z + 0.4, roofM, fx, Y + bH + 3.25, (z + bz1) / 2 + 0.2, 0.02, [-0.08, 0, 0]);
    A.box(0.16, 3.2, 0.16, postM, fx - w / 2 + 0.3, Y + bH + 1.6, bz1 - 0.15, 0.02); A.box(0.16, 3.2, 0.16, postM, fx + w / 2 - 0.3, Y + bH + 1.6, bz1 - 0.15, 0.02);
  }
  // flags on poles over the false fronts (stars and stripes, simplified), the wind from the bay
  const flagTex = (() => { const c = document.createElement("canvas"); c.width = 380; c.height = 200; const q = c.getContext("2d")!;
    for (let i = 0; i < 13; i++) { q.fillStyle = i % 2 ? "#f4efe4" : "#c23a32"; q.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); }
    q.fillStyle = "#2a3a7a"; q.fillRect(0, 0, 160, 108); q.fillStyle = "#f4efe4"; for (let i = 0; i < 20; i++) q.fillRect(14 + (i % 5) * 30, 12 + Math.floor(i / 5) * 24, 7, 7);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const flags: THREE.Mesh[] = [];
  for (const s of SHOPS.filter((_, i) => i % 2 === 1)) { A.cyl(0.04, 2.6, ironM, s.x, Y + bH + s.h + 1.3, FRONT_Z - 0.3, [0, 0, 0], 8);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.8, 16, 6), new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.8, side: THREE.DoubleSide }));
    const p = fl.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * Math.sin(p.getX(i) * 4)); fl.geometry.computeVertexNormals();
    fl.position.set(s.x + 0.75, Y + bH + s.h + 2.2, FRONT_Z - 0.3); g.add(fl); flags.push(fl); }
  // --- THE BULLETIN inside (place C): floor, back wall with a window, the editor's desk with the letter, quill and candle, the printing press
  const B = SHOPS.find((s) => s.kind === "bulletin")!, bx = B.x, iz = FRONT_Z - 1.5;   // the desk stands well forward: the letter reads from the street
  A.box(B.w - 1.0, 0.05, 4.6, boardM, bx, Y + bH + 0.025, FRONT_Z - 2.3, 0);
  A.box(B.w - 1.0, 3.4, 0.1, flatPaint("#d8cdb4"), bx, Y + bH + 1.7, FRONT_Z - 4.6, 0);
  A.box(2.2, 1.5, 0.05, glassM, bx - 1.2, Y + bH + 1.95, FRONT_Z - 4.53, 0); A.box(2.4, 0.12, 0.16, trimM, bx - 1.2, Y + bH + 1.16, FRONT_Z - 4.5, 0); A.box(0.08, 1.5, 0.1, trimM, bx - 1.2, Y + bH + 1.95, FRONT_Z - 4.5, 0);
  { const wl = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.4), new THREE.MeshBasicMaterial({ map: signTex("THE BULLETIN", { bg: "#000000", fg: "#f2d98a" }), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    wl.scale.x = -1; wl.position.set(bx - 1.2, Y + bH + 2.45, FRONT_Z - 4.49); g.add(wl); }   // the window lettering, seen from inside (reversed)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) A.box(0.42, 0.26, 0.3, postM, bx + 2.3 - j * 0.44, Y + bH + 0.5 + i * 0.28, FRONT_Z - 4.35, 0.01);   // type cases
  for (let i = 0; i < 5; i++) { const pr = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.46), new THREE.MeshStandardMaterial({ color: i % 2 ? "#f2ecd8" : "#e8dfc6", roughness: 0.9, side: THREE.DoubleSide }));
    pr.position.set(bx + 0.2 + i * 0.42, Y + bH + 2.75, FRONT_Z - 3.6); pr.rotation.y = 0.15 * Math.sin(i); g.add(pr); }   // proofs hanging on a line
  A.cyl(0.008, 2.4, darkM, bx + 1.0, Y + bH + 3.0, FRONT_Z - 3.6, [0, 0, Math.PI / 2], 6);
  A.cyl(0.28, 0.06, trimM, bx - 2.6, Y + bH + 2.6, FRONT_Z - 4.5, [Math.PI / 2, 0, 0], 24); A.cyl(0.31, 0.04, brassM, bx - 2.6, Y + bH + 2.6, FRONT_Z - 4.52, [Math.PI / 2, 0, 0], 24);   // clock
  A.box(2.0, 0.05, 0.42, postM, bx + 1.0, Y + bH + 0.97, FRONT_Z - 4.3, 0.01);   // shelf under the paper stacks
  for (let i = 0; i < 5; i++) A.box(0.5 + 0.1 * (i % 3), 0.04, 0.35, flatPaint(i % 2 ? "#f2ecd8" : "#e6dcc0"), bx + 1.6 - i * 0.3, Y + bH + 1.0 + i * 0.03, FRONT_Z - 4.3, 0);   // paper stacks on a shelf
  A.box(2.2, 0.08, 1.0, postM, bx - 1.0, Y + bH + 0.86, iz, 0.02);   // desk top
  for (const [dx, dz] of [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]]) A.box(0.08, 0.82, 0.08, postM, bx - 1.0 + dx, Y + bH + 0.41, iz + dz, 0.01);
  const deskTop = new THREE.Vector3(bx - 1.0, Y + bH + 0.9, iz);
  A.cyl(0.04, 0.1, brassM, bx - 0.25, Y + bH + 0.95, iz - 0.2); A.cyl(0.025, 0.16, trimM, bx - 0.25, Y + bH + 1.08, iz - 0.2);   // candle
  A.cyl(0.08, 0.1, darkM, bx - 1.75, Y + bH + 0.95, iz - 0.25);   // ink pot
  const letter = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.8), new THREE.MeshStandardMaterial({ color: "#f4ecd6", roughness: 0.9 }));
  letter.rotation.x = -Math.PI / 2; letter.rotation.z = 0.15; letter.position.set(bx - 1.1, Y + bH + 0.905, iz); g.add(letter);
  const press = new THREE.Group(); { const P = new Builder();
    P.box(1.4, 0.15, 0.9, ironM, 0, 0.85, 0, 0.02); for (const sx of [-1, 1]) P.box(0.14, 1.9, 0.14, ironM, sx * 0.6, 0.95, 0, 0.02);
    P.box(1.4, 0.2, 0.3, ironM, 0, 1.9, 0, 0.02); P.cyl(0.06, 0.6, brassM, 0, 1.55, 0); P.box(0.9, 0.1, 0.7, ironM, 0, 1.2, 0, 0.02);
    P.cyl(0.03, 1.1, brassM, 0, 1.75, 0, [0, 0, Math.PI / 2]); press.add(P.done()); }
  press.scale.setScalar(1.35); press.position.set(bx + 1.5, Y + bH, FRONT_Z - 3.0); g.add(press);
  { const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.6), new THREE.MeshStandardMaterial({ color: "#f4eedc", roughness: 0.9, side: THREE.DoubleSide }));
    sh.rotation.x = -1.2; sh.position.set(bx + 1.5, Y + bH + 1.25, FRONT_Z - 2.45); g.add(sh); }   // a fresh sheet coming out of the press
  // --- gas lamps along the boardwalk edge, hitching rails, barrels, crates, a hand cart
  const lamps: Lantern[] = [];
  for (let x = STREET_X[0] + 3; x <= STREET_X[1] - 2; x += 8.5) {
    A.cyl(0.06, 3.0, ironM, x, Y + 1.5, BOARDWALK_Z + 1.5, [0, 0, 0], 10); A.cyl(0.12, 0.25, ironM, x, Y + 0.12, BOARDWALK_Z + 1.5, [0, 0, 0], 10);
    const l = lantern(lamps.length < 3); l.scale.setScalar(1.4); l.position.set(x, Y + 3.05, BOARDWALK_Z + 1.5); g.add(l); lamps.push(l);
  }
  for (const x of [-17, -3.8, 10, 23]) { A.box(2.2, 0.08, 0.08, postM, x, Y + 0.95, ROAD_Z[0] + 0.35, 0.01); for (const sx of [-1, 1]) A.box(0.1, 1.0, 0.1, postM, x + sx * 1.0, Y + 0.5, ROAD_Z[0] + 0.35, 0.01); }
  for (const [x, z, s] of [[-24.4, -4.9, 0.9], [-23.6, -5.2, 0.75], [9.5, -5.0, 0.9], [16.4, -4.95, 0.85]] as const) { const b = deckBarrel(s, "#b07a40"); b.position.set(x, Y + bH, z); b.rotation.y = x; g.add(b); }
  const crateM = paintedWood({ base: "#b8894e", width: 0.14, metres: 0.7, grain: 1, seed: 11 });
  for (const [x, z, s, r] of [[18.2, -5.0, 0.7, 0.3], [18.9, -4.95, 0.55, -0.2], [-10.6, -5.1, 0.6, 0.1]] as const) A.box(s, s, s, crateM, x, Y + bH + s / 2, z, 0.02, [0, r, 0]);
  // Norton's crate: the soapbox of the hook, in the road
  const crate = new THREE.Group(); { const C = new Builder(); C.box(0.9, 0.55, 0.7, crateM, 0, 0.275, 0, 0.02); for (const y of [0.12, 0.42]) C.box(0.92, 0.06, 0.72, postM, 0, y, 0, 0.01); crate.add(C.done()); }
  crate.position.set(...CRATE_AT); crate.rotation.y = 0.2; g.add(crate);
  // hand cart with sacks
  A.at([9.5, Y, -1.0], [0, 0.6, 0], 1, () => { A.box(1.6, 0.08, 0.9, postM, 0, 0.62, 0, 0.02); for (const sz of [-1, 1]) { A.cyl(0.42, 0.06, darkM, 0.2, 0.42, sz * 0.5, [Math.PI / 2, 0, 0], 16); A.box(0.05, 0.3, 0.9, postM, -0.78, 0.75, 0, 0.01); }
    A.box(1.3, 0.06, 0.06, postM, -1.4, 0.7, -0.3, 0.01); A.box(1.3, 0.06, 0.06, postM, -1.4, 0.7, 0.3, 0.01);
    for (const [dx, dy] of [[-0.3, 0.86], [0.3, 0.86], [0, 1.08]]) A.box(0.55, 0.32, 0.45, worldMat("#d8c49a"), dx, dy, 0, 0.12); });
  // --- the town on the hills behind: rounded hills, rows of small houses with roofs
  const hillM = worldMat("#8fae72"), houseCols = ["#e8dcc4", "#c9a37a", "#9fb4c8", "#d4b48a", "#b88a6a"];
  for (const [x, z, sx, sy] of [[-60, -110, 90, 38], [30, -120, 110, 46], [110, -100, 70, 30], [-140, -90, 70, 26]] as const) A.put(hillGeo(sx, sy, 40, x), hillM, [x, Y - 4, z]);
  for (let i = 0; i < 70; i++) { const x = -120 + (i * 37) % 240, z = -36 - ((i * 53) % 70), yy = Y - 1 + Math.max(0, (-z - 30)) * 0.32, s = 2.4 + (i % 4) * 0.6;
    A.box(s * 1.6, s, s * 1.4, worldMat(houseCols[i % 5]), x, yy + s / 2, z, 0); A.box(s * 1.7, 0.2, s * 1.5, roofM, x, yy + s + 0.1, z, 0); }
  g.add(A.done());
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).receiveShadow = true; });
  return { g, lamps, crate, flags, bulletin: { desk: deskTop, press, letter } };
};
