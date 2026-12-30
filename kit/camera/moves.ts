// kit/camera · CAMERA STATIONS: fly, land, rest. The camera rests on a station (with a slow creep in), then flies to the next one and
// LANDS on its frame (the word). Flights are S-curves; `orbit` swings round the target instead of cutting across; travel 0 = a cut.
// Pure functions of the frame (no state), so any frame renders on its own and the path can be measured without rendering.
export type V3 = [number, number, number];
export type Cam = { pos: V3; target: V3; fov: number; roll: number };
export type Station = {
  f: number; // the frame the camera LANDS here (a word, a beat)
  pos: V3;
  target: V3;
  fov: number;
  roll?: number;
  travel?: number; // frames of flight INTO this station (0 or missing = a cut on f)
  creep?: number; // while resting here: fraction of the distance to the target covered per second (0.03-0.06 = a slow creep in)
  /** on a flight of more than 6 m to this station: how far away what fills the picture lies (7 m). Over an open field 15 to 25, or the flight looks slow */
  deep?: number;
  whip?: 1 | -1; // kit/toon/player.ts: the camera does not fly here, it whips to the side (1 = left, -1 = right) and on this frame the place is another one: into a room, out of it, into the night
  via?: boolean; // only a bend of a long flight: swoop() and dash() do not slow down here
  look?: number; // m: what it looks at is farther than 12 m (a view from the air, a hill): a long flight then counts by what is seen, not by a point close to the lens
  orbit?: boolean; // fly round the target (yaw, pitch and distance interpolated) instead of in a straight line
};
const FPS = 30;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** smootherstep: zero speed AND zero acceleration at both ends (lands softly, no jolt) */
export const sCurve = (t: number) => {
  const u = Math.min(1, Math.max(0, t));
  return u * u * u * (u * (6 * u - 15) + 10);
};

/** a station's pose after resting `dt` frames on it: the creep dollies toward the target (at most a quarter of the way) */
function rested(s: Station, dt: number): Cam {
  const k = Math.min(0.25, ((s.creep ?? 0) * Math.max(0, dt)) / FPS);
  return { pos: lerp3(s.pos, s.target, k), target: s.target, fov: s.fov, roll: s.roll ?? 0 };
}
function orbitPos(a: Cam, b: Station, u: number): V3 {
  const t = lerp3(a.target, b.target, u),
    oa = a.pos.map((v, i) => v - a.target[i]),
    ob = b.pos.map((v, i) => v - b.target[i]);
  const ra = Math.hypot(...oa),
    rb = Math.hypot(...ob),
    ya = Math.atan2(oa[0], oa[2]);
  let yb = Math.atan2(ob[0], ob[2]);
  if (yb - ya > Math.PI) yb -= 2 * Math.PI;
  else if (ya - yb > Math.PI) yb += 2 * Math.PI; // the short way round
  const pa = Math.asin(oa[1] / ra),
    pb = Math.asin(ob[1] / rb),
    r = lerp(ra, rb, u),
    y = lerp(ya, yb, u),
    p = lerp(pa, pb, u);
  return [t[0] + r * Math.cos(p) * Math.sin(y), t[1] + r * Math.sin(p), t[2] + r * Math.cos(p) * Math.cos(y)];
}

/** the camera at frame f on a list of stations (sorted by f) */
export function cameraAt(st: Station[], f: number): Cam {
  let i = 0;
  while (i + 1 < st.length && f >= st[i + 1].f) i++;
  const cur = st[i],
    next = st[i + 1];
  if (next && (next.travel ?? 0) > 0) {
    const start = Math.max(cur.f, next.f - next.travel!);
    if (f > start) {
      const from = rested(cur, start - cur.f),
        u = sCurve((f - start) / (next.f - start));
      return {
        pos: next.orbit ? orbitPos(from, next, u) : lerp3(from.pos, next.pos, u),
        target: lerp3(from.target, next.target, u),
        fov: lerp(from.fov, next.fov, u),
        roll: lerp(from.roll, next.roll ?? 0, u),
      };
    }
  }
  return rested(cur, f - cur.f);
}

/** ONE TAKE: a smooth path through every station (no rests, no cuts). Monotone cubic Hermite on the frame
 *  axis, so the camera passes each station exactly on its frame and only slows (never jumps) between them. The view is
 *  interpolated as a direction (yaw, pitch, the short way round) and a look distance capped at `look` m, so it never flips
 *  when a target crosses the camera, and a far target (a bridge across the bay) does not swing the path. */
export function pathAt(st: Station[], f: number, look = 12): Cam {
  const n = st.length,
    T = st.map((s) => s.f);
  const V = st.map((s) => {
    const d = s.target.map((v, i) => v - s.pos[i]),
      l = Math.hypot(...d);
    return [Math.atan2(d[0], d[2]), Math.asin(d[1] / l), Math.min(l, s.look ?? look)];
  });
  for (let j = 1; j < n; j++) {
    while (V[j][0] - V[j - 1][0] > Math.PI) V[j][0] -= 2 * Math.PI;
    while (V[j - 1][0] - V[j][0] > Math.PI) V[j][0] += 2 * Math.PI;
  }
  const aim = (p: number[], v: number[]): V3 => [
    p[0] + v[2] * Math.cos(v[1]) * Math.sin(v[0]),
    p[1] + v[2] * Math.sin(v[1]),
    p[2] + v[2] * Math.cos(v[1]) * Math.cos(v[0]),
  ];
  const tgt = st.map((s, j) => aim(s.pos, V[j]));
  const P = st.map((s) => s.pos),
    F = st.map((s) => [s.fov, s.roll ?? 0]);
  let i = 0;
  while (i + 2 < n && f >= T[i + 1]) i++;
  if (n === 1 || f <= T[0]) return { pos: [...st[0].pos] as V3, target: tgt[0], fov: st[0].fov, roll: st[0].roll ?? 0 };
  if (f >= T[n - 1]) {
    const s = st[n - 1];
    return { pos: [...s.pos] as V3, target: tgt[n - 1], fov: s.fov, roll: s.roll ?? 0 };
  }
  const h = T[i + 1] - T[i],
    u = (f - T[i]) / h,
    u2 = u * u,
    u3 = u2 * u;
  // tangents (Fritsch-Carlson): the harmonic mean of the two slopes, 0 where they turn back. The slow side sets the speed at a
  // station, so a whip into a shot settles on its framing instead of carrying the whip's speed through it (and nothing overshoots)
  const tan = (A: number[][], j: number) =>
    A[j].map((_, c) => {
      const d0 = j > 0 ? (A[j][c] - A[j - 1][c]) / (T[j] - T[j - 1]) : NaN,
        d1 = j < n - 1 ? (A[j + 1][c] - A[j][c]) / (T[j + 1] - T[j]) : NaN;
      if (Number.isNaN(d0)) return d1;
      if (Number.isNaN(d1)) return d0;
      return d0 * d1 <= 0 ? 0 : 2 / (1 / d0 + 1 / d1);
    });
  const herm = (A: number[][]) => {
    const m0 = tan(A, i),
      m1 = tan(A, i + 1);
    return A[i].map((p0, c) => (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * h * m0[c] + (-2 * u3 + 3 * u2) * A[i + 1][c] + (u3 - u2) * h * m1[c]);
  };
  const fr = herm(F),
    pos = herm(P);
  return { pos: pos as V3, target: aim(pos, herm(V)), fov: Math.min(80, Math.max(20, fr[0])), roll: fr[1] };
}

/** DASH AND DRIFT, the rhythm of the references: most of the way to a station is flown in one move of about 0.8 s that lands on its frame, the rest is a
 *  slow drift before it. Gives the frame to ask pathAt for: pathAt(st, dash(st, f)). `travel` on a station = the frames of its move (default 24, more for a
 *  far one, so the picture stays readable). A `via` station bends a long flight: the camera passes it without slowing down */
export function dash(st: Station[], f: number, drift = 0.22): number {
  let a = -1,
    b = 0;
  while (b < st.length && (st[b].f <= f || (st[b].via && b < st.length - 1))) {
    if (!st[b].via && st[b].f <= f) a = b;
    b++;
  }
  if (a < 0 || b >= st.length) return f;
  const h = st[b].f - st[a].f,
    u = (f - st[a].f) / h,
    far = st.slice(a, b).reduce((q, s, i) => q + motionPx(s, st[a + i + 1]), 0),
    n = Math.min(1, (st[b].travel ?? Math.max(24, far / 75)) / h);
  return st[a].f + h * (drift * u + (1 - drift) * smooth((u - 1 + n) / n));
}

/** FLY, the speed of a flight at each of its frames, as a share of its fastest one: measured frame by frame on the user's reference (32 flights in 64 s). A far flight takes
 *  no longer than a near one, about 15 frames: it goes faster (up to 417 px a frame at 1920 tall), so every picture of it stays sharp. Then a creep, never a dead stop */
export const FLY = [0.06, 0.08, 0.09, 0.13, 0.18, 0.24, 0.32, 0.53, 0.65, 0.86, 1, 0.94, 0.78, 0.62, 0.42, 0.28, 0.21, 0.16, 0.11, 0.09, 0.08, 0.07, 0.06, 0.05, 0.04, 0.03, 0.02, 0.01, 0], FLY_PEAK = 10, FLY_TOP = 417; // in the middle of the picture; its corners go up to 15 % faster
const LAND = 14, // the frame of FLY that falls on the station's own frame: the fastest frame comes 4 before the word, as in the reference
  CREEP = 6, // px a frame between two flights
  /** the swell of the gliding camera (kit/toon/glide.ts), the mean of its moves of 50 to 100 px over the pace it always keeps */ GLIDE = [0.1, 0.12, 0.14, 0.2, 0.27, 0.3, 0.34, 0.5, 0.67, 0.86, 1, 0.93, 0.8, 0.62, 0.45, 0.41, 0.37, 0.33, 0.3, 0.26, 0.22, 0.16, 0.1, 0.09, 0.08, 0.07, 0.06, 0.03, 0],
  GFULL = GLIDE.reduce((a, b) => a + b), ON = 0.45, // the share of the way that is covered between the swells
  FULL = FLY.reduce((a, b) => a + b),
  fly = (x: number, C = FLY) => { const k = Math.floor(x); return k < 0 || k >= C.length - 1 ? 0 : C[k] + (C[k + 1] - C[k]) * (x - k); };
/** px between two pictures of a flight. While the camera travels, what fills the picture lies farther than the face it left: at least `far` m away */
export const seenPx = (a: Omit<Cam, "roll">, b: Omit<Cam, "roll">, travels = false, far = 7): number => {
  if (!travels && Math.hypot(...a.pos.map((v, i) => v - b.pos[i])) < 0.2) return motionPx(a, b);
  const deep = (c: Omit<Cam, "roll">) => { const d = c.target.map((v, i) => v - c.pos[i]), k = Math.max(1, far / Math.hypot(...d)); return { ...c, target: c.pos.map((v, i) => v + d[i] * k) as V3 }; };
  return Math.min(motionPx(a, b), motionPx(deep(a), deep(b)));
};
type Leg = { from: number; wide: number; way: number[] };
const LEGS = [0, 1].map(() => new WeakMap<Station[], { st: Station[]; legs: Leg[] }>());
const legsOf = (path: Station[], glide: boolean) => {
  const M = LEGS[+glide]; let L = M.get(path);
  if (!L) {
    const st = path.filter((s, i) => !s.via || i === path.length - 1);
    M.set(path, (L = { st, legs: st.map((s, j) => {
      if (!j) return { from: st[0].f - 1e6, wide: 1, way: [0] };
      // the way is measured on the picture, so a turn on the spot does not whip
      const p = st[j - 1], far = Math.hypot(...s.pos.map((v, i) => v - p.pos[i])) > 6, N = far ? 72 : 24, at = (k: number) => pathAt(path, p.f + ((s.f - p.f) * k) / N), way = [0];
      // from one place of a world to another
      for (let k = 1; k <= N; k++) way.push(way[k - 1] + (far ? seenPx(at(k - 1), at(k), true, s.deep) : motionPx(at(k - 1), at(k))));
      const W = way[N], wide = glide ? Math.min(1.7, Math.max(0.8, ((1 - ON) * W) / GFULL / Math.min(240, 18 + 0.055 * W))) : Math.max(s.deep ? 0.75 : 1 /* the shortest flights of the reference: 11 frames */, Math.min(1.8, 1 + (W - 350) / 375, 1.8 - (W - 1400) / 600), W / (FLY_TOP * FULL)); // from 650 to 1400 px the reference walks (half as fast, twice as long); a shorter hop is quick, from 1900 on it flies
      return { from: j === 1 ? p.f /* no dead start */ : Math.max(s.f - LAND * wide, (p.f + s.f) / 2 - 4), wide, way };
    }) }));
  }
  return L;
};
/** SWOOP: gives the frame to ask pathAt for, like dash(): the camera flies to each station with FLY and lands on its frame.
 *  pace = how fast a measured camera went at each frame: the way is then covered when that camera moved, still most of it by the station's own frame */
export function swoop(path: Station[], f: number, pace?: (f: number) => number, /** the gliding camera: slower swells on a pace that never lets go */ glide = false): number {
  const { st, legs } = legsOf(path, glide), n = st.length, end = st[n - 1].f + FLY.length - 1 - LAND; // the last flight runs out as long as the others
  let j = n - 1;
  while (j > 0 && f < legs[j].from) j--;
  if (j === 0) return st[0].f;
  const { from: a, wide, way } = legs[j], N = way.length - 1, len = Math.max(j < n - 1 ? legs[j + 1].from : end, st[j].f) - a, v0 = way[N] / (FULL * wide), creep = glide ? ((ON / (1 - ON)) * GFULL * wide) / len : Math.min(CREEP, (0.4 * way[N]) / len) / Math.max(v0, 1e-9),
    shape = (x: number) => fly((a + x - st[j].f) / wide + LAND, glide ? GLIDE : FLY), speed = pace ? (x: number) => Math.sqrt(shape(x) + 0.02) * pace(a + x) : (x: number) => shape(x) + creep;
  let all = 0, done = 0;
  for (let x = 0; x < len; x += 0.5) { const v = speed(x) * Math.min(0.5, len - x); all += v; done += v * Math.min(1, Math.max(0, (f - a - x) / Math.min(0.5, len - x))); }
  const w = (way[N] * done) / all;
  let k = 1;
  while (k < N && way[k] < w) k++;
  const q = way[N] < 1e-6 ? done / all : (k - 1 + (w - way[k - 1]) / Math.max(1e-9, way[k] - way[k - 1])) / N;
  return st[j - 1].f + (st[j].f - st[j - 1].f) * q;
}

/** impact kick: the picture jumps on the hit itself, then swings out in every direction and turns a little; a hard hit lasts longer (measured on the boat reference: 0.17 to 0.7 s). px = size on a 1920-px-tall frame */
export function kick(c: Cam, f: number, hits: { f: number; px: number; n?: number }[]): Cam {
  const t = [...c.target] as V3,
    dist = Math.hypot(c.pos[0] - t[0], c.pos[1] - t[1], c.pos[2] - t[2]),
    rad = (c.fov * Math.PI) / 180 / 1920,
    l = Math.hypot(c.pos[0] - t[0], c.pos[2] - t[2]) || 1,
    side = [(c.pos[2] - t[2]) / l, -(c.pos[0] - t[0]) / l]; // to the right of the picture
  let roll = c.roll ?? 0;
  for (const h of hits) {
    const n = h.n ?? Math.min(22, Math.round(6 + 0.5 * h.px)),
      d = f - h.f;
    if (d < 0 || d >= n) continue;
    const a = h.px * (1 - d / n) ** 1.4,
      x = a * rad * dist * Math.cos(2.35 * d + h.f),
      y = a * rad * dist * Math.cos(2.9 * d);
    t[0] += x * side[0];
    t[2] += x * side[1];
    t[1] -= y;
    roll += 0.045 * a * Math.sin(2.1 * d + h.f);
  }
  return { ...c, target: t, roll };
}

/** how the camera moves over a film: share of time flying, flights (median, longest, ≥ 3 s), first flight, cuts per minute.
 *  A frame "flies" when the picture moves faster than `px` per frame on a 1920-px-tall frame (default 2: a resting creep stays under it).
 *  Flights shorter than 6 f (0.2 s) are ignored, like the optical-flow measure of a reference video (tools/camera_ref/measure.py). */
export function cameraStats(camAt: (f: number) => Cam, frames: number, cuts: number[], fps = FPS, px = 2) {
  const cutSet = new Set(cuts),
    dir = (c: Cam) => {
      const d = c.target.map((v, i) => v - c.pos[i]),
        l = Math.hypot(...d);
      return d.map((x) => x / l);
    };
  const fly: boolean[] = [];
  for (let f = 1; f < frames; f++) {
    if (cutSet.has(f)) {
      fly.push(false);
      continue;
    }
    const a = camAt(f - 1),
      b = camAt(f),
      u = dir(a),
      v = dir(b),
      dist = Math.hypot(...b.target.map((x, i) => x - b.pos[i]));
    const turn = (Math.acos(Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2])) * 180) / Math.PI;
    const move = (Math.hypot(...b.pos.map((x, i) => x - a.pos[i])) / dist) * 57.3;
    fly.push((turn + 0.5 * move) * (1920 / b.fov) + 960 * Math.abs(Math.log(b.fov / a.fov)) > px);
  }
  let flights: { f0: number; n: number }[] = [];
  let run = 0;
  fly.forEach((x, i) => {
    if (x) run++;
    else {
      if (run) flights.push({ f0: i - run + 1, n: run });
      run = 0;
    }
  });
  if (run) flights.push({ f0: fly.length - run + 1, n: run });
  flights = flights.filter((x) => x.n >= 6);
  const ns = flights.map((x) => x.n).sort((a, b) => a - b),
    median = ns.length ? ns[ns.length >> 1] / fps : 0;
  return {
    flying: ns.reduce((a, b) => a + b, 0) / fly.length,
    flights: flights.length,
    median,
    longest: (ns[ns.length - 1] ?? 0) / fps,
    long3: ns.filter((n) => n >= 3 * fps).length,
    first: flights.length ? flights[0].f0 / fps : Infinity,
    cutsPerMin: cuts.filter((c) => c > 0).length / (frames / fps / 60),
    list: flights,
  };
}

const unit = (v: number[]): V3 => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const smooth = (t: number) => {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
};
/** ONE FLYING TAKE, the way out: from where the camera is into an opening of a story object (a hole, a window, a fire), u = 0..1.
 *  It swings round to face the opening, and the distance shrinks by the same share on every frame, so the opening grows evenly until it fills the lens. */
export function flyInto(c: Cam, g: { at: V3; face?: V3; near?: number }, u: number): Cam {
  const q = Math.min(1, Math.max(0, u)),
    e = q < 0.5 ? (q * q) / 0.75 : (q - 0.25) / 0.75; // starts from rest, then a steady speed to the end
  const from = c.pos.map((v, i) => v - g.at[i]),
    D = Math.hypot(...from),
    r = D ** (1 - e) * (g.near ?? 0.3) ** e;
  const dir = unit(lerp3(unit(from), unit(g.face ?? [0, 0, 1]), smooth(q))),
    pos = g.at.map((v, i) => v + dir[i] * r) as V3;
  const look = unit(lerp3(unit(c.target.map((v, i) => v - c.pos[i])), unit(g.at.map((v, i) => v - pos[i])), smooth(q / 0.9)));
  return { ...c, pos, target: pos.map((v, i) => v + look[i] * r) as V3 };
}
/** the way in: the camera comes on from `push` m further back with a wider lens and settles on its path at u = 1 */
export function flyOut(c: Cam, u: number, push = 0.6): Cam {
  const k = (1 - Math.min(1, Math.max(0, u))) ** 2,
    b = unit(c.pos.map((v, i) => v - c.target[i]));
  return { ...c, pos: c.pos.map((v, i) => v + b[i] * push * k) as V3, fov: c.fov * (1 + 0.16 * k) };
}
/** how far the picture moves from one frame to the next, in pixels of a 1920-px-tall frame: where the point looked at goes, plus the zoom and the
 *  travel towards it at the middle of the frame's radius (560 px) */
export function motionPx(a: Omit<Cam, "roll">, b: Omit<Cam, "roll">): number {
  const see = unit(b.target.map((v, i) => v - b.pos[i])),
    to = a.target.map((v, i) => v - b.pos[i]),
    was = unit(to);
  const off = Math.acos(Math.min(1, see[0] * was[0] + see[1] * was[1] + see[2] * was[2])) * 57.3,
    D0 = Math.hypot(...a.target.map((v, i) => v - a.pos[i]));
  return off * (1920 / b.fov) + 560 * (Math.abs(Math.log(Math.hypot(...to) / D0)) + Math.abs(Math.log(b.fov / a.fov)));
}
