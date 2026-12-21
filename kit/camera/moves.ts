// kit/camera · CAMERA STATIONS: fly, land, rest. The camera rests on a station (with a slow creep in), then flies to the next one and
// LANDS on its frame (the word). Flights are S-curves; `orbit` swings round the target instead of cutting across; travel 0 = a cut.
// Pure functions of the frame (no state), so any frame renders on its own and the path can be measured without rendering.
export type V3 = [number, number, number];
export type Cam = { pos: V3; target: V3; fov: number; roll: number };
export type Station = {
  f: number;            // the frame the camera LANDS here (a word, a beat)
  pos: V3; target: V3; fov: number; roll?: number;
  travel?: number;      // frames of flight INTO this station (0 or missing = a cut on f)
  creep?: number;       // while resting here: fraction of the distance to the target covered per second (0.03-0.06 = a slow creep in)
  orbit?: boolean;      // fly round the target (yaw, pitch and distance interpolated) instead of in a straight line
};
const FPS = 30;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** smootherstep: zero speed AND zero acceleration at both ends (lands softly, no jolt) */
export const sCurve = (t: number) => { const u = Math.min(1, Math.max(0, t)); return u * u * u * (u * (6 * u - 15) + 10); };

/** a station's pose after resting `dt` frames on it: the creep dollies toward the target (at most a quarter of the way) */
function rested(s: Station, dt: number): Cam {
  const k = Math.min(0.25, (s.creep ?? 0) * Math.max(0, dt) / FPS);
  return { pos: lerp3(s.pos, s.target, k), target: s.target, fov: s.fov, roll: s.roll ?? 0 };
}
function orbitPos(a: Cam, b: Station, u: number): V3 {
  const t = lerp3(a.target, b.target, u), oa = a.pos.map((v, i) => v - a.target[i]), ob = b.pos.map((v, i) => v - b.target[i]);
  const ra = Math.hypot(...oa), rb = Math.hypot(...ob), ya = Math.atan2(oa[0], oa[2]); let yb = Math.atan2(ob[0], ob[2]);
  if (yb - ya > Math.PI) yb -= 2 * Math.PI; else if (ya - yb > Math.PI) yb += 2 * Math.PI;   // the short way round
  const pa = Math.asin(oa[1] / ra), pb = Math.asin(ob[1] / rb), r = lerp(ra, rb, u), y = lerp(ya, yb, u), p = lerp(pa, pb, u);
  return [t[0] + r * Math.cos(p) * Math.sin(y), t[1] + r * Math.sin(p), t[2] + r * Math.cos(p) * Math.cos(y)];
}

/** the camera at frame f on a list of stations (sorted by f) */
export function cameraAt(st: Station[], f: number): Cam {
  let i = 0; while (i + 1 < st.length && f >= st[i + 1].f) i++;
  const cur = st[i], next = st[i + 1];
  if (next && (next.travel ?? 0) > 0) {
    const start = Math.max(cur.f, next.f - next.travel!);
    if (f > start) {
      const from = rested(cur, start - cur.f), u = sCurve((f - start) / (next.f - start));
      return { pos: next.orbit ? orbitPos(from, next, u) : lerp3(from.pos, next.pos, u), target: lerp3(from.target, next.target, u),
        fov: lerp(from.fov, next.fov, u), roll: lerp(from.roll, next.roll ?? 0, u) };
    }
  }
  return rested(cur, f - cur.f);
}

/** impact kick: a short shake on a hit, decaying over `n` frames (px = size on a 1920-px-tall frame) */
export function kick(c: Cam, f: number, hits: { f: number; px: number; n?: number }[]): Cam {
  const t = [...c.target] as V3, dist = Math.hypot(c.pos[0] - t[0], c.pos[1] - t[1], c.pos[2] - t[2]), rad = (c.fov * Math.PI / 180) / 1920;
  for (const h of hits) { const n = h.n ?? 7, d = f - h.f; if (d >= 0 && d < n) { const a = h.px * rad * dist * (1 - d / n) * (Math.floor(d) % 2 ? -1 : 1); t[0] += a; t[1] += 0.5 * a; } }
  return { ...c, target: t };
}

/** how the camera moves over a film: share of time flying, flights (median, longest, ≥ 3 s), first flight, cuts per minute.
 *  A frame "flies" when the picture moves faster than `px` per frame on a 1920-px-tall frame (default 2: a resting creep stays under it).
 *  Flights shorter than 6 f (0.2 s) are ignored, like the optical-flow measure of a reference video (tools/camera_ref/measure.py). */
export function cameraStats(camAt: (f: number) => Cam, frames: number, cuts: number[], fps = FPS, px = 2) {
  const cutSet = new Set(cuts), dir = (c: Cam) => { const d = c.target.map((v, i) => v - c.pos[i]), l = Math.hypot(...d); return d.map((x) => x / l); };
  const fly: boolean[] = [];
  for (let f = 1; f < frames; f++) {
    if (cutSet.has(f)) { fly.push(false); continue; }
    const a = camAt(f - 1), b = camAt(f), u = dir(a), v = dir(b), dist = Math.hypot(...b.target.map((x, i) => x - b.pos[i]));
    const turn = Math.acos(Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2])) * 180 / Math.PI;
    const move = (Math.hypot(...b.pos.map((x, i) => x - a.pos[i])) / dist) * 57.3;
    fly.push((turn + 0.5 * move) * (1920 / b.fov) + 960 * Math.abs(Math.log(b.fov / a.fov)) > px);
  }
  let flights: { f0: number; n: number }[] = []; let run = 0;
  fly.forEach((x, i) => { if (x) run++; else { if (run) flights.push({ f0: i - run + 1, n: run }); run = 0; } }); if (run) flights.push({ f0: fly.length - run + 1, n: run });
  flights = flights.filter((x) => x.n >= 6);
  const ns = flights.map((x) => x.n).sort((a, b) => a - b), median = ns.length ? ns[ns.length >> 1] / fps : 0;
  return { flying: ns.reduce((a, b) => a + b, 0) / fly.length, flights: flights.length, median, longest: (ns[ns.length - 1] ?? 0) / fps,
    long3: ns.filter((n) => n >= 3 * fps).length, first: flights.length ? flights[0].f0 / fps : Infinity, cutsPerMin: cuts.filter((c) => c > 0).length / (frames / fps / 60), list: flights };
}
