// character · hats and hair: PAINTED volumes (2-3 tones with a brush edge and a light sheen patch) with a thick ink shell (sheet §7).
// Head coordinates: origin at its centre, +y up, +z the face, unit D. Built once and cloned.
import * as THREE from "three";
import { paintMat, inkMat, INK } from "./paint";
import type { V3 } from "./skeleton";

export type Hat =
  | { t: "straw"; color: string; band: string }
  | { t: "tricorn"; color: string; trim: string }
  | { t: "pirate"; color: string; trim: string; badge?: string }    // round crown with a wide brim that sweeps up at both sides; badge = small skull on the front
  | { t: "tophat"; color: string; band: string; feather?: string }   // tall stovepipe with a narrow curled brim; feather = a plume on the side
  | { t: "kepi"; color: string; band: string; badge?: string }      // police/army cap: flat top tilted forward, a short visor, a badge on the front
  | { t: "cap"; color: string }                                     // soft flat cap with a short peak
  | { t: "visor"; color: string };                                  // an editor's eyeshade: a band and a translucent green peak
/** Hair: a cap that reaches `theta` at the front (rad from the crown) with a spiky fringe and covers down to the nape at the back; `tufts` = spikes with volume; `fall` = long lock that drops over one eye. */
export interface Hair { color: string; theta: number; amp?: number; spikes?: number; tufts?: number; vol?: number; fall?: { phi: number; width: number; length: number };
  sides?: { width: number; length: number };   // hair grows lower over both ears (rad around, rad down): sideburns under a bandana or a hat
  back?: boolean }                            // false: no cap at all, only the two `sides` patches over the ears (hair peeking out under a bandana or hat)  // hair that hangs from the head down over the shoulders (length in D below the head centre), jagged ends

const cache = new Map<string, THREE.Object3D>();
type P2 = [number, number];
type Mod = (r: number, y: number, phi: number) => P2;

/** Solid of revolution from an (r, y) profile, from the top outwards; the seam is at the back (u = 0.5 at the front). `mod` deforms by angle. */
function lathe(profile: P2[], seg: number, mod?: Mod): THREE.BufferGeometry {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [], n = profile.length, W = seg + 1;
  for (let i = 0; i < n; i++) for (let j = 0; j <= seg; j++) {
    const phi = (j / seg) * Math.PI * 2 - Math.PI; let [r, y] = profile[i]; if (mod) [r, y] = mod(r, y, phi);
    pos.push(r * Math.sin(phi), y, r * Math.cos(phi)); uv.push(j / seg, 1 - i / (n - 1));
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * W + j, b = a + W, c = a + 1, d = b + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/** Profile inflated outwards by T: the ink shell. */
const inflate = (p: P2[], T: number): P2[] => p.map((q, i) => {
  const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
  return [Math.max(0, q[0] - ty * T), q[1] + tx * T] as P2;
});
const painted = (color: string, light: V3, shade: [number, number, number] = [0.74, 0.6, 0.62]) => paintMat({ color, shade, bright: 0.04, rim: 0.1, sheen: 0.5, paint: 1, light, side: THREE.DoubleSide });

const STRAW: P2[] = [[0, 0.4], [0.14, 0.395], [0.27, 0.365], [0.36, 0.3], [0.415, 0.2], [0.43, 0.08], [0.44, 0.045], [0.52, 0.03], [0.66, 0.022], [0.78, 0.034], [0.83, 0.03], [0.8, 0.005], [0.66, -0.008], [0.44, 0.0], [0, 0.0]];
const TRI: P2[] = [[0, 0.25], [0.2, 0.24], [0.33, 0.19], [0.4, 0.08], [0.42, 0.01], [0.5, 0.0], [0.65, 0.0], [0.8, 0.0], [0.85, -0.012], [0.8, -0.028], [0.6, -0.03], [0.42, -0.03], [0, -0.03]];
/** Tricorn: the brim turns up on three sides (front and ±120°) and leaves three points. */
const modTri: Mod = (r, y, phi) => { const b = Math.min(1, Math.max(0, (r - 0.42) / 0.43)), l = 0.5 + 0.5 * Math.cos(3 * phi); return [r <= 0.42 ? r : 0.42 + (r - 0.42) * (1 - 0.42 * l), y + 0.34 * Math.pow(b, 1.3) * l]; };

const PIR: P2[] = [[0, 0.3], [0.2, 0.29], [0.34, 0.23], [0.42, 0.1], [0.44, 0.01], [0.55, 0.0], [0.7, 0.0], [0.84, -0.005], [0.88, -0.02], [0.84, -0.034], [0.6, -0.034], [0.44, -0.034], [0, -0.034]];
/** Pirate brim: long at the sides and short at front and back, its tips sweep up (bicorne-like outline seen from the front). */
const modPir: Mod = (r, y, phi) => { if (r <= 0.44) return [r, y]; const side = Math.pow(Math.sin(phi), 2), b = (r - 0.44) / 0.44; return [0.44 + (r - 0.44) * (0.35 + 1.1 * side), y + 0.36 * Math.pow(b, 2) * side - 0.04 * b * (1 - side)]; };

const TOP: P2[] = [[0, 0.8], [0.36, 0.8], [0.4, 0.78], [0.39, 0.4], [0.37, 0.05], [0.5, 0.03], [0.62, 0.05], [0.64, 0.02], [0.6, -0.02], [0.37, -0.03], [0, -0.03]];
const KEPI: P2[] = [[0, 0.32], [0.4, 0.32], [0.43, 0.3], [0.48, 0.0], [0, 0.0]];
/** a half-disc peak at the front of the head (radius r at the forehead, reaching d forward), at height y */
function visorPeak(r: number, d: number, y: number, m: THREE.Material, inner: THREE.Material): THREE.Object3D {
  const s = new THREE.Shape(); s.moveTo(-r, 0); s.quadraticCurveTo(-r * 0.8, d, 0, d); s.quadraticCurveTo(r * 0.8, d, r, 0); s.lineTo(-r, 0);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false }).rotateX(Math.PI / 2).translate(0, y, r * 0.88), g = new THREE.Group();
  g.add(new THREE.Mesh(geo, m)); const sh = new THREE.Mesh(geo, inner); sh.scale.setScalar(1.04); g.add(sh); return g;
}

export function makeHat(o: Hat, light: V3): THREE.Object3D {
  const k = JSON.stringify([o, light]); const y = cache.get(k); if (y) return y.clone();
  const g = new THREE.Group(), inner = inkMat(INK, THREE.BackSide), ink = inkMat(INK);
  if (o.t === "straw") {
    g.add(new THREE.Mesh(lathe(STRAW, 56), painted(o.color, light, [0.8, 0.62, 0.5])), new THREE.Mesh(lathe(inflate(STRAW, 0.04), 56), inner));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.428, 0.445, 0.11, 48, 1, true), painted(o.band, light)); band.position.y = 0.13; g.add(band);
    for (const [yy, rr] of [[0.185, 0.426], [0.075, 0.448]]) { const a = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.012, 6, 56).rotateX(Math.PI / 2), ink); a.position.y = yy; g.add(a); }
    g.position.y = 0.235; g.rotation.x = -0.13;
  } else if (o.t === "pirate") {
    g.add(new THREE.Mesh(lathe(PIR, 96, modPir), painted(o.color, light, [0.66, 0.6, 0.78])), new THREE.Mesh(lathe(inflate(PIR, 0.04), 96, modPir), inner));
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 96; i++) { const phi = (i / 96) * Math.PI * 2, [r, yy] = modPir(0.875, -0.012, phi); pts.push(new THREE.Vector3(r * Math.sin(phi), yy, r * Math.cos(phi))); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 192, 0.024, 6, true), painted(o.trim, light, [0.8, 0.62, 0.45])));
    if (o.badge) { // small skull: white flattened ball with two dark eye dots, on the front of the crown
      const sk = new THREE.Group(); sk.position.set(0, 0.17, 0.4); sk.rotation.x = -0.35; g.add(sk);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16).scale(1, 0.9, 0.45), painted(o.badge, light, [0.85, 0.8, 0.85])), rim = new THREE.Mesh(new THREE.SphereGeometry(0.093, 24, 16).scale(1, 0.92, 0.4), inner);
      sk.add(ball, rim); for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), ink); e.position.set(sx * 0.03, 0.008, 0.03); sk.add(e); }
    }
    g.position.y = 0.215; g.rotation.x = -0.08;
  } else if (o.t === "tophat") {
    g.add(new THREE.Mesh(lathe(TOP, 64), painted(o.color, light, [0.6, 0.58, 0.76])), new THREE.Mesh(lathe(inflate(TOP, 0.04), 64), inner));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.392, 0.385, 0.13, 48, 1, true), painted(o.band, light)); band.position.y = 0.11; g.add(band);
    if (o.feather) { const fm = painted(o.feather, light, [0.6, 0.6, 0.8]);   // a plume: three long blades curving back over the brim
      for (let i = 0; i < 3; i++) { const f = new THREE.Group(); f.position.set(0.3, 0.2, 0.2); f.rotation.set(-0.35 - i * 0.2, 0, -0.45 - i * 0.12);   // tucked in the band at the front-left, sweeping up and back
        const blade = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 10).scale(1, 5.2 - i * 0.8, 0.35).translate(0, 0.3 - i * 0.04, 0), fm), shell = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 10).scale(1, 5.0 - i * 0.8, 0.34).translate(0, 0.3 - i * 0.04, 0), inner);
        f.add(blade, shell); g.add(f); } }
    g.position.y = 0.3; g.rotation.x = -0.06;
  } else if (o.t === "kepi") {
    g.add(new THREE.Mesh(lathe(KEPI, 56), painted(o.color, light, [0.6, 0.58, 0.76])), new THREE.Mesh(lathe(inflate(KEPI, 0.04), 56), inner));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.475, 0.1, 48, 1, true), painted(o.band, light)); band.position.y = 0.06; g.add(band);
    g.add(visorPeak(0.5, 0.28, 0.02, painted("#1c1c22", light, [0.7, 0.7, 0.8]), inner));
    if (o.badge) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.075, 5), painted(o.badge, light, [0.8, 0.62, 0.45])); b.position.set(0, 0.2, 0.47); b.rotation.x = -0.12; g.add(b); }
    g.position.y = 0.27; g.rotation.x = 0.16;   // tilted forward: the top slopes down to the visor
  } else if (o.t === "cap") {   // a soft cap that hugs the head down to the forehead (a dome over the skull, puffed a little), with a short peak
    const T = 1.12, m = painted(o.color, light, [0.66, 0.6, 0.76]);
    const dome = (r: number, ry: number) => new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, T).scale(r * 1.04, ry, r * 1.08);
    g.add(new THREE.Mesh(dome(0.53, 0.52), m), new THREE.Mesh(dome(0.57, 0.56), inner));
    const brimY = 0.52 * Math.cos(T);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.53 * Math.sin(T) * 1.06, 0.022, 6, 48).rotateX(Math.PI / 2), ink); ring.position.y = brimY; g.add(ring);
    g.add(visorPeak(0.5, 0.24, brimY, m, inner));
    g.position.y = 0.02; g.rotation.x = 0.12;   // sits on the head (origin = head centre), tipped forward
  } else if (o.t === "visor") {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.4, 0.07, 48, 1, true), painted("#2a3a2a", light)); g.add(band);   // hugs the head at this height
    const peak = visorPeak(0.39, 0.3, 0.0, new THREE.MeshBasicMaterial({ color: o.color, transparent: true, opacity: 0.75, side: THREE.DoubleSide }), inner); peak.rotation.x = 0.12; g.add(peak);
    g.position.y = 0.3; g.rotation.x = 0.05;   // on the forehead, the peak shading the eyes from above
  } else {
    g.add(new THREE.Mesh(lathe(TRI, 72, modTri), painted(o.color, light, [0.66, 0.6, 0.78])), new THREE.Mesh(lathe(inflate(TRI, 0.04), 72, modTri), inner));
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 72; i++) { const phi = (i / 72) * Math.PI * 2, [r, yy] = modTri(0.845, -0.006, phi); pts.push(new THREE.Vector3(r * Math.sin(phi), yy, r * Math.cos(phi))); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 144, 0.026, 6, true), painted(o.trim, light, [0.8, 0.62, 0.45])));
    g.position.y = 0.225; g.rotation.x = -0.1;
  }
  cache.set(k, g); return g.clone();
}

/** How much "behind" an angle is: 0 at the front and the sides (|phi| ≤ 90°), 1 from ~115° to the nape. Seen from the front nothing changes. */
export function backness(phi: number): number {
  const d = Math.abs(Math.atan2(Math.sin(phi), Math.cos(phi))), x = Math.min(1, Math.max(0, (d - 1.51) / 0.45)); // starts at 86.5°: seen from behind the drop line stays on the far side of the outline
  return 1 - (1 - x) * (1 - x); // starts sharply at 90° (seen from behind no thread of skin is left on the edge) and eases into the nape
}
/** Point on the head ellipsoid; `vol` only swells the crown (it fades towards the equator so the outline does not get fatter). */
function capPoint(R: number, RY: number, theta: number, phi: number, extra: number, vol: number, low?: [number, number, number]): [number, number, number] {
  // low = [t0, t1, e]: below t0-t1 the ink shell thins down to e, so the thin outline of the head does not get fatter
  let ex = extra; if (low) { const k = Math.min(1, Math.max(0, (theta - low[0]) / (low[1] - low[0]))); ex = extra + (low[2] - extra) * k * k * (3 - 2 * k); }
  const x = Math.min(1, Math.max(0, (theta - 1.1) / 0.4)), v = vol * (1 - x * x * (3 - 2 * x)) + ex;
  return [(R + v) * Math.sin(theta) * Math.sin(phi), (RY + v) * Math.cos(theta), (R + v) * Math.sin(theta) * Math.cos(phi)];
}
export interface CapOpts { extra?: number; more?: number; seg?: number; rows?: number; phi0?: number; vTot?: number; vol?: number; low?: [number, number, number] }
/** Cap over the head from the crown down to lim(phi) (rad): used for hair and the bandana, which drop down to the nape at the back.
 *  phi = u·2π + phi0 (0 = the face); v = 1 at the top and 0 at the edge, or 1 − theta/vTot if vTot is given. */
export function capGeo(R: number, RY: number, lim: (phi: number) => number, o: CapOpts = {}): THREE.BufferGeometry {
  const SEG = o.seg ?? 96, ROWS = o.rows ?? 28, W = SEG + 1, ex = o.extra ?? 0, vol = o.vol ?? 0, phi0 = o.phi0 ?? -Math.PI;
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= ROWS; i++) for (let j = 0; j <= SEG; j++) {
    const phi = (j / SEG) * Math.PI * 2 + phi0, t = ((lim(phi) + (o.more ?? 0)) * i) / ROWS, q = capPoint(R, RY, t, phi, ex, vol, o.low);
    const n = new THREE.Vector3(q[0] / (R * R), q[1] / (RY * RY), q[2] / (R * R)).normalize();
    pos.push(q[0], q[1], q[2]); nor.push(n.x, n.y, n.z); uv.push(j / SEG, o.vTot ? 1 - t / o.vTot : 1 - i / ROWS);
  }
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < SEG; j++) { const a = i * W + j, b = a + W, c = a + 1, d = b + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
/** Ink line of constant thickness along the edge lim(phi) (also where the edge drops almost vertically towards the nape). */
export function edgeGeo(R: number, RY: number, lim: (phi: number) => number, o: { extra?: number; radius: number; vol?: number; n?: number }): THREE.BufferGeometry {
  const n = o.n ?? 240, pts: THREE.Vector3[] = [];
  for (let i = 0; i < n; i++) { const phi = (i / n) * Math.PI * 2 - Math.PI; pts.push(new THREE.Vector3(...capPoint(R, RY, lim(phi), phi, o.extra ?? 0, o.vol ?? 0))); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), n * 2, o.radius, 6, true);
}

const HAIR_R = 0.513, HAIR_RY = 0.479, HAIR_NAPE = 2.9;
/** Hair: painted cap that leaves the face free at the front (hairline at `theta`, with spikes) and covers the whole head down to the nape at the back;
 *  at 90° half the head shows hair and, with a hat, it peeks out underneath at the back. */
export function makeHair(p: Hair, light: V3): THREE.Object3D {
  const k = JSON.stringify([p, light]); const y = cache.get(k); if (y) return y.clone();
  const vol = p.vol ?? 0, g = new THREE.Group();
  if (p.back === false) { g.add(sideburns(p, light)); cache.set(k, g); return g.clone(); }
  const lim = (phi: number) => {
    const s = backness(phi), u = ((((phi / (2 * Math.PI)) * (p.spikes ?? 0)) % 1) + 1) % 1, zig = Math.abs(u * 2 - 1) * 2 - 1;
    let t = p.theta + (p.amp ?? 0) * zig * (1 - s);
    if (p.sides) { const d = Math.abs(Math.abs(phi) - Math.PI / 2); if (d < p.sides.width) t += p.sides.length * (0.5 + 0.5 * Math.cos((Math.PI * d) / p.sides.width)); }
    if (p.fall) { let d = Math.abs(phi - p.fall.phi); if (d > Math.PI) d = 2 * Math.PI - d; if (d < p.fall.width) t += p.fall.length * (0.5 + 0.5 * Math.cos((Math.PI * d) / p.fall.width)); }
    return t + (HAIR_NAPE - p.theta) * s * (p.back === false ? 0 : 1);
  };
  // sheenBack: seen from behind, the cap's sheen is the same soft narrow patch that shows from the front (not a huge light patch on the nape)
  const mat = paintMat({ color: p.color, shade: [0.62, 0.64, 0.74], bright: 0.05, rim: 0.1, sheen: 0.45, sheenBack: 1, paint: 1, light, side: THREE.DoubleSide }), inner = inkMat(INK, THREE.BackSide);
  const spikeMat = (phi: number) => paintMat({ color: p.color, shade: [0.62, 0.64, 0.74], bright: 0.05, rim: 0.1, sheen: 0.45 * (1 - 0.6 * backness(phi)), paint: 1, light, side: THREE.DoubleSide }); // the cones do not carry the cap's u
  g.add(new THREE.Mesh(capGeo(HAIR_R, HAIR_RY, lim, { seg: 176, vol }), mat), new THREE.Mesh(capGeo(HAIR_R, HAIR_RY, lim, { seg: 176, vol, extra: 0.04, more: 0.05, low: [1.05, 1.4, 0.008] }), inner));
  g.add(new THREE.Mesh(edgeGeo(HAIR_R, HAIR_RY, (phi) => lim(phi) + 0.023, { extra: 0.004, radius: 0.0145, vol, n: 352 }), inkMat(INK))); // ink line along the hairline
  // short spikes only on the crown (top silhouette), same material as the cap
  const n = p.tufts ?? 0, cone = new THREE.ConeGeometry(0.085, 0.17, 20), coneInk = new THREE.ConeGeometry(0.12, 0.245, 20), Y = new THREE.Vector3(0, 1, 0), R = HAIR_R + vol, RY = HAIR_RY + vol;
  for (let i = 0; i < n; i++) {
    const phi = i === 0 ? 0.5 : -Math.PI + ((i - 0.5) * 2 * Math.PI) / (n - 1) + 0.25 * Math.sin(i * 2.1), theta = i === 0 ? 0.04 : 0.34;
    const q = capPoint(HAIR_R, HAIR_RY, theta, phi, 0, vol), nor = new THREE.Vector3(q[0] / R, q[1] / RY, q[2] / R).normalize(), dir = nor.clone().add(new THREE.Vector3(0, 0.4, 0)).normalize();
    const m = new THREE.Group(); m.position.set(q[0], q[1], q[2]).addScaledVector(dir, 0.045); m.quaternion.setFromUnitVectors(Y, dir); m.scale.setScalar(0.85 + (0.3 * ((i * 5) % 4)) / 3);
    const h = new THREE.Mesh(coneInk, inner); h.position.y = 0.012; m.add(new THREE.Mesh(cone, spikeMat(phi)), h); g.add(m);
  }
  cache.set(k, g); return g.clone();
}

/** Two hair patches over the ears, from just under the bandana edge down the side of the head (no cap over the crown). */
function sideburns(p: Hair, light: V3): THREE.Object3D {
  const w = p.sides?.width ?? 0.35, t0 = 1.25, t1 = p.theta + (p.sides?.length ?? 1.3), g = new THREE.Group(), SEG = 24, ROWS = 12;
  const geo = (R: number, RY: number, grow: number, sg: number) => {
    const pos: number[] = [], idx: number[] = [], W = SEG + 1;
    for (let i = 0; i <= ROWS; i++) for (let j = 0; j <= SEG; j++) {
      const a = (j / SEG) * 2 - 1, phi = sg * (Math.PI / 2 + 0.22) + a * (w + grow), bot = t1 + grow - 0.25 * a * a * (t1 - t0); // rounded bottom
      const t = t0 + ((bot - t0) * i) / ROWS; pos.push(R * Math.sin(t) * Math.sin(phi), RY * Math.cos(t), R * Math.sin(t) * Math.cos(phi));
    }
    for (let i = 0; i < ROWS; i++) for (let j = 0; j < SEG; j++) { const a = i * W + j, b = a + W, c = a + 1, d = b + 1; idx.push(a, b, c, b, d, c); }
    const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); q.setIndex(idx); q.computeVertexNormals(); return q;
  };
  const at = (a: number, v: number, sg: number) => { // point on the patch edge: a = −1..1 across, v = 0..1 down
    const phi = sg * (Math.PI / 2 + 0.22) + a * w, bot = t1 - 0.25 * a * a * (t1 - t0), t = t0 + (bot - t0) * v, R = 0.509, RY = 0.475;
    return new THREE.Vector3(R * Math.sin(t) * Math.sin(phi), RY * Math.cos(t), R * Math.sin(t) * Math.cos(phi));
  };
  for (const sg of [-1, 1]) {
    g.add(new THREE.Mesh(geo(0.506, 0.472, 0, sg), painted(p.color, light, [0.62, 0.64, 0.74])), new THREE.Mesh(geo(0.512, 0.478, 0.05, sg), inkMat(INK, THREE.BackSide)));
    const edge: THREE.Vector3[] = []; // ink line down one side, across the bottom and up the other (the top is under the bandana)
    for (let i = 0; i <= 8; i++) edge.push(at(-1, i / 8, sg));
    for (let j = 1; j < 16; j++) edge.push(at(-1 + (2 * j) / 16, 1, sg));
    for (let i = 8; i >= 0; i--) edge.push(at(1, i / 8, sg));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge), 64, 0.013, 6, false), inkMat(INK)));
  }
  return g;
}
