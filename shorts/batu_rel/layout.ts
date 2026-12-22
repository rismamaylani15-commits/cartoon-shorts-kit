// Batu rel · THE NUMBERS: where each place lies on the one long line (x, metres), when things happen (s, from the voice), how the track moves, and the camera.
import type { V3 } from "../../kit/toon/look";
import { st } from "../../kit/toon/player";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
/** a soft window: 1 between a and b, `s` metres of slope on both sides */
export const win = (x: number, a: number, b: number, s = 2) => ease((x - a + s) / s) * ease((b + s - x) / s);
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const LEN = 63;
/** places: station, mud, round stones, cut face, heat, held track, machine, station again */
export const X = { station: 0, mud: 14, round: 28, cut: 44, heat: 63.4, snake: 73, held: 84, machine: 95.6, home: 116 };
/** the slab of ground that sinks to open the cut */
export const SLAB: [number, number] = [34, 44];
export const CORR = 3.2; // half width of the strip of ground the slab is cut from
/** seconds, on the words of the voice */
export const T = {
  snap: 7.64, press: 10.18, rain: 11.9, mud: 12.8, sink: 14.1,
  pour: 15.7, roll: 19.2, shift: 21.35,
  open: 22.5, push: 25.75, lock: 27.2, load: 28.1, water: 29.6, weed: 31.55, close: 33.0,
  sun: 35.7, warm: 39.45, grow: 42.5, bend: 46.35, hold: 48.3, tamp: 51.2, salute: 57.25, ask: 58.86, doubt: 60.2,
};

// ---------- the train: one train, a run for every time it comes. front(t) = x of its nose
export const TRAIN = 23.2;
export interface Run { t0: number; t1: number; front: (t: number) => number; dir: 1 | -1 }
export const RUNS: Run[] = [
  { t0: 2.6, t1: 12.6, dir: 1, front: (t) => (t - 5.3) * 14 },
  { t0: 8.35, t1: 16.45, dir: 1, front: (t) => X.mud + (t - 10) * 11 },
  // it rolls over the round stones, stops with its tail on the edge of the cut, leans on the sharp ones, and leaves for the sunrise
  { t0: 16.5, t1: 42, dir: 1, front: (t) => (t < 20.6 ? X.round + (t - 18.5) * 12 : t < 22.9 ? 67.3 - 2.62 * (22.9 - t) ** 2 : t < 33.3 ? 67.3 : 67.3 + 4.2 * (t - 33.3) ** 2) },
  { t0: 54.95, t1: 63.1, dir: 1, front: (t) => X.home + (t - 56.3) * 17 },
];
/** 0..1: how much train stands on x (soft ends) */
export const loadAt = (x: number, t: number) => {
  let k = 0;
  for (const r of RUNS) if (t >= r.t0 && t < r.t1) { const f = r.front(t); k = Math.max(k, win(x, f - TRAIN, f, 1.5)); }
  return k;
};

// ---------- the ground under the track
export const slabY = (t: number) => -1.75 * ease((t - T.open) / 1.0) * (1 - ease((t - T.close) / 0.75));
export const inSlab = (x: number) => x > SLAB[0] && x < SLAB[1];
/** second at which the stones of x are gone after the snap (Infinity: they stay) */
export const goneAt = (x: number) => (x < 22 ? T.snap + 0.05 + 0.035 * Math.abs(x) : Infinity);
export const machineX = (t: number) => X.machine + 3.9 - 1.0 * Math.max(0, t - T.tamp);
const BARE = 0.17;
/** how far the track lies below its place on the stones. side −1 / 1 = the rail at −z / +z */
export const sinkAt = (x: number, t: number, side = 0) => {
  let y = 0;
  if (x < 22) {
    y -= BARE * ease((t - goneAt(x) - 0.05) / 0.22);
    const w = win(x, X.mud - 1.6, X.mud + 1.8, 3.4);
    y -= w * (0.05 * ease((t - T.press) / 0.9) + ease((t - T.sink) / 1.1) * (0.2 + 0.05 * Math.sin(x * 1.7) + 0.09 * side * Math.sin(x * 0.8 + 0.6)));
  } else if (x < SLAB[0]) {
    y -= BARE * (1 - ease((t - T.pour - 0.5) / 0.9)) * (1 - ease((x - 32.5) / 1.5));
    y -= win(x, X.round - 1.5, X.round + 1.5, 3) * 0.13 * ease((t - T.roll) / 2.4);
  } else if (inSlab(x)) y += slabY(t);
  else if (x < 50) y -= 0.025 * pushAt(t) * ease((49 - x) / 3);
  y -= BARE * win(x, 58, 78, 1.6);
  if (x > 86 && x < 104) y -= win(x, 91.5, 98, 1.4) * (0.13 + 0.05 * Math.sin(x * 2.1)) * (1 - ease((x - machineX(t) + 0.3) / 1.4));
  return y - 0.012 * loadAt(x, t) * (0.5 + 0.5 * Math.sin(t * 34 + x * 2)) * (x < SLAB[0] || x > 100 ? 1 : 0);
};
/** the track pushed sideways */
export const latAt = (x: number, t: number) => {
  let z = 0;
  if (x > 22 && x < 34) z += win(x, X.round - 0.8, X.round + 0.8, 3.6) * (0.46 * ease((t - T.shift) / 0.55) + 0.03 * Math.sin(t * 21) * loadAt(x, t));
  if (x > 60 && x < 80) {
    const a = t - T.bend, k = a < 0 ? 0 : 1 - Math.exp(-4.2 * a) * Math.cos(8 * a);
    z += win(x, 69.4, 76.2, 2.4) * (0.62 * k * Math.sin(((x - 68.2) * 2 * Math.PI) / 5.2) + 0.012 * Math.sin(t * 50 + x) * ease((t - 45) / 1) * (a < 0 ? 1 : 0));
  }
  if (x > 80 && x < 89) z += win(x, 82, 87, 1.4) * 0.011 * Math.sin(t * 57 + x * 1.3) * strainAt(t);
  return z;
};
export const strainAt = (t: number) => ease((t - T.hold) / 0.5) * (1 - ease((t - 50.3) / 0.6));
/** the weight coming down on the cut face */
export const pushAt = (t: number) => ease((t - T.push) / 0.35) * (1 - ease((t - 33.8) / 0.6));

// ---------- the sky
export const rainAt = (t: number) => ease((t - 11.0) / 1.2) * (1 - ease((t - 15.2) / 1.3));
export const heatAt = (t: number) => ease((t - 35.3) / 1.6) * (1 - ease((t - 48.6) / 2.6));
export const sunY = (t: number) => -150 + 300 * ease((t - T.sun) / 1.5) + 420 * ease((t - 48) / 4.5);

// ---------- the one flying take
const c = (t: number, pos: V3, target: V3, fov = 62) => st(t, pos, target, fov);
export const CAM = [
  c(0, [-1.35, 0.66, 1.75], [0.05, 1.2, -2.0]),
  c(2.5, [-1.95, 0.98, 1.3], [0.05, 1.3, -2.0]),
  c(4.6, [-3.6, 2.2, -1.9], [0.2, 1.25, -1.6]),
  c(7.3, [-3.2, 2.1, -1.8], [0.2, 1.25, -1.95]),
  c(8.25, [-2.7, 2.25, -1.75], [1.2, 1.05, -1.4]),
  c(9.1, [2.4, 2.75, -1.6], [9, 0.9, -0.2]),
  c(10.4, [9.6, 1.75, -3.7], [13.6, 0.75, 0.2]),
  c(12.2, [10.0, 1.65, -3.3], [13.8, 0.65, 0.5]),
  c(14.7, [11.0, 1.5, -2.5], [14.2, 0.5, 0.6]),
  c(17.3, [24.2, 1.75, -2.75], [28, 0.6, 0.5]),
  c(19.6, [24.6, 1.55, -2.7], [28, 0.55, 0.5]),
  c(21.9, [25.1, 1.5, -2.5], [28.4, 0.5, 0.5]),
  c(23.2, [33.6, 1.7, -1.1], [42, 0.1, 0]),
  c(24.4, [40.2, 0.05, -0.2], [44, 0.1, 0]),
  c(25.7, [40.7, -0.05, 0.15], [44, -0.02, 0]),
  c(27.9, [41.6, -0.15, 0.35], [44, -0.18, 0.05]),
  c(29.5, [40.9, 0.0, 0.0], [44, -0.12, 0]),
  c(31.2, [41.9, -0.12, -0.75], [44, -0.12, -1.05]),
  c(32.6, [42.3, 0.05, -1.0], [44, 0.0, -1.3]),
  c(34.6, [40.2, 4.5, -0.3], [56, 3.2, 0]),
  c(37.2, [43.6, 4.7, -0.2], [60, 4.9, 0], 54),
  c(39.2, [59.7, 1.8, 0.9], [63.4, 1.5, -2.0]),
  c(40.9, [60.3, 1.8, 1.0], [63.4, 1.55, -2.0]),
  c(42.9, [67.3, 1.6, 6.3], [67.5, 0.62, 1.7]),
  c(44.7, [67.6, 1.5, 5.9], [67.62, 0.62, 1.7]),
  c(46.4, [66.2, 2.9, 0.5], [73.5, 0.45, 0]),
  c(47.7, [66.9, 3.1, -0.3], [74.5, 0.45, 0]),
  c(49.7, [81.5, 0.95, -3.0], [84.0, 0.18, -1.0]),
  c(50.2, [82.0, 0.9, -2.9], [84.3, 0.18, -1.0]),
  c(52.2, [91.0, 1.9, -3.1], [95.4, 0.85, -0.5]),
  c(53.7, [91.7, 1.8, -3.0], [95.6, 0.85, -0.5]),
  c(55.2, [100, 3.9, -2.2], [108, 2.0, -1.4]),
  c(56.4, [112.5, 2.2, -1.95], [116.2, 1.25, -1.75]),
  c(58.5, [113.0, 2.1, -2.0], [116.2, 1.35, -2.1]),
  c(60.2, [113.6, 2.0, -2.0], [116.7, 1.35, -2.8]),
  c(61.4, [114.3, 1.95, -2.0], [117.1, 1.2, -3.0]),
  c(63, [115.2, 1.8, -2.25], [117.35, 1.1, -3.15], 60),
];
