// kit/face · THE EYES: natural blinks, saccades and gaze tracking as pure functions of the frame (seeded hash, no Math.random).
import { hash01, smooth01 } from "./rig";

/** lid closure over the frames after a blink starts: fast close, short hold, slower open */
const BLINK = [0, 0.55, 1, 1, 0.72, 0.42, 0.16, 0];
export const blinkCurve = (t: number) => {
  if (t <= 0 || t >= BLINK.length - 1) return 0;
  const i = Math.floor(t), u = t - i; return BLINK[i] + (BLINK[i + 1] - BLINK[i]) * u;
};

export type BlinkOpts = { seed: number; /** mean frames between blinks (30 fps: ~110 = 3.7 s) */ every?: number; /** extra blinks at these frames */ at?: number[] };
/** blink starts: a seeded irregular rhythm (0.6–1.4 × every), sometimes a double blink */
export function blinkStarts(o: BlinkOpts, upTo: number): number[] {
  const every = o.every ?? 110, out: number[] = [];
  let t = 12 + hash01(o.seed, 0) * every * 0.6;
  for (let k = 1; t <= upTo && k < 10000; k++) {
    out.push(t);
    if (hash01(o.seed, k + 500) > 0.86) out.push(t + 9);   // double blink
    t += every * (0.6 + 0.8 * hash01(o.seed, k));
  }
  return [...out, ...(o.at ?? [])].filter((s) => s <= upTo).sort((a, b) => a - b);
}
/** both lids at frame f: the right eye trails by 0.7 f and about one blink in five is lopsided (one eye only half closes) */
export function blinkAt(f: number, o: BlinkOpts): { L: number; R: number } {
  let L = 0, R = 0;
  for (const s of blinkStarts(o, f)) {
    if (f - s > BLINK.length) continue;
    const lop = hash01(o.seed, Math.round(s) + 900), half = lop > 0.8 ? 0.55 : 1;
    L = Math.max(L, blinkCurve(f - s) * (lop > 0.9 ? half : 1)); R = Math.max(R, blinkCurve(f - s - 0.7) * (lop > 0.8 && lop <= 0.9 ? half : 1));
  }
  return { L, R };
}

/** small involuntary fixation jumps: a new fixation every 14–54 f, each jump done in 3 f (saccade) */
export function saccade(f: number, seed: number, amp = 1): [number, number] {
  let t = 0, k = 0, prev: [number, number] = [0, 0], cur: [number, number] = [0, 0];
  while (k < 100000) {
    const next = t + 14 + 40 * hash01(seed, k + 2000);
    const tgt: [number, number] = [(hash01(seed, k + 3000) - 0.5) * 0.36 * amp, (hash01(seed, k + 4000) - 0.5) * 0.22 * amp];
    if (f < next) { const q = smooth01((f - t) / 3); return [prev[0] + (cur[0] - prev[0]) * q, prev[1] + (cur[1] - prev[1]) * q]; }
    prev = cur; cur = tgt; t = next; k++;
  }
  return cur;
}

/** where the character looks: keys {f, x, y, near?}; between keys the eyes travel with a smoothstep over `ease` frames (default 5: quick, like a real gaze shift) */
export type LookKey = { f: number; x: number; y: number; near?: number; ease?: number };
export function gazeAt(f: number, keys: LookKey[]): { x: number; y: number; near: number } {
  let x = 0, y = 0, near = 0;
  for (const k of [...keys].sort((a, b) => a.f - b.f)) {
    if (k.f > f) break;
    const q = smooth01((f - k.f) / (k.ease ?? 5)); x += (k.x - x) * q; y += (k.y - y) * q; near += ((k.near ?? 0) - near) * q;
  }
  return { x, y, near };
}
