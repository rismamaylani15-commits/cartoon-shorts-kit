// Duel Candi · THE MOVES of rollshade over the fight: fire for the pupil, water for the teacher, each with its strongest hit on the blow. `npm run vfx -- shorts/duel_candi/jurus.ts <video> <out>`
import type { V3 } from "../../kit/toon/look";
import { akarB, akarM, di, film, FRAMES, laju, POTONG, PUKULAN, pada, SHOTS, T, W } from "./film";
import { REBAH, SAPU, SAPUAN, TUMBANG } from "./koreo2";
interface Jurus { w: number; move: string; el: string; from: V3; to: V3; scale?: number; power?: number; seed?: number; after?: number }
const FPS = 30, [, , , , A, , B] = film.starts, at = (w: number): V3 => { const p = PUKULAN.reduce((a, b) => (Math.abs(b.w - w) < Math.abs(a.w - w) ? b : a)); return p.at(); }, tanah = (p: V3): V3 => [p[0], 0.05, p[2]];
/** a blow of the pupil (from the left) or of the teacher (from the right) that lands at its own place */
const M = (w: number, move: string, scale = 0.8, o: Partial<Jurus> = {}): Jurus => { const p = at(w); return { w, move, el: "fire", from: [p[0] - 1.3, p[1], p[2]], to: p, scale, ...o }; }, G = (w: number, move: string, scale = 0.8, o: Partial<Jurus> = {}): Jurus => { const p = at(w); return { w, move, el: "water", from: [p[0] + 1.3, p[1], p[2]], to: p, scale, ...o }; };
const hantam = pada(T.hantam), pecah = pada(T.pecah), besar = pada(T.besar), dada = (p: V3): V3 => [p[0], p[1] + 0.8, p[2]];
const moves: Jurus[] = [
  M(0.75, "cross", 0.75), G(0.75, "cross", 0.75, { seed: 4 }),
  M(2.26, "kick", 0.6), M(2.8, "heel", 0.7), M(3.37, "kick", 0.9, { seed: 5 }),
  G(4.5, "palm", 0.9), M(5.27, "slash", 0.6), G(5.52, "thrust", 0.7), G(5.96, "uppercut", 0.9),
  // the great exchange: the lance into the ground, the stones burst, fire falls from the sky on the water
  { w: hantam, move: "smash", el: "water", from: [1.9, 0.9, 0.1], to: [0.62, 0.05, 0.12], scale: 0.9 },
  { w: pecah, move: "explosion", el: "earth", from: [0.6, 0.5, 0], to: [-3.4, 0.6, -0.3], scale: 0.7 },
  { w: besar - 0.55, move: "buff", el: "fire", from: dada(akarM(besar - 0.6)), to: dada(akarM(besar - 0.6)), scale: 0.8, after: 1.2 },
  { w: besar, move: "explosion", el: "fire", from: [-0.6, 2.4, 0], to: at(besar), scale: 0.8 }, { w: besar + 0.05, move: "nova", el: "water", from: dada(akarB(besar)), to: [0.4, 0.8, 0], scale: 0.8 },
  M(14.44, "slash", 0.7, { seed: 7 }), G(15.08, "thrust", 0.7, { seed: 3 }), M(15.78, "spin", 0.8), G(16.33, "cross", 0.75, { seed: 9 }), G(16.9, "kick", 1.05), { w: REBAH, move: "pound", el: "water", from: dada(akarM(REBAH)), to: tanah(akarM(REBAH)), scale: 0.8 },
  ...SAPU.map((w, i): Jurus => ({ w: w + 0.03, move: "pillar", el: "water", from: dada(akarB(w)), to: [-2.9, 0.05, i % 2 ? -0.05 : 0.05], scale: 0.45, seed: 2 + i, after: 1.1 })),
  // the last blow is a sweep: all his fire in one arc
  { w: SAPUAN - 1.1, move: "buff", el: "fire", from: dada(akarM(SAPUAN - 1.1)), to: dada(akarM(SAPUAN - 1.1)), scale: 0.9, after: 1.3 }, M(SAPUAN, "spin", 1.3, { seed: 6 }), M(SAPUAN, "rising", 1.1, { el: "fire" }),
  { w: TUMBANG, move: "smash", el: "water", from: [1.2, 0.9, 0.1], to: tanah(akarB(TUMBANG)), scale: 0.8 },
];
const tempat = (t: number): [number, number] | null => (t >= A && t < A + POTONG ? [4, t - A] : t >= B ? [6, t - B] : null); // the two parts of the fight in the film
/** the clock of the effects: in slow motion they go on at a third of their speed, or the flash of a blow would stand white for a second */
const DT = 1 / 240, E = [0]; for (let t = 0; t < di(39); t += DT) E.push(E[E.length - 1] + DT * Math.max(0.35, laju(W(t)))); const jam = (t: number) => E[Math.min(E.length - 1, Math.max(0, Math.round(t / DT)))];
export const PLAN = { fps: FPS, frames: FRAMES, moves: moves.map((m) => ({ ...m, w: jam(di(m.w)) })), look: { core: 0, hot: 0.05, limit: 0.9, smoke: 0.2, particles: 0.5 }, clock: (t: number) => { const q = tempat(t); return q ? jam(q[1] + (q[0] === 6 ? POTONG : 0)) : null; }, lens: (t: number) => { const q = tempat(t) ?? [4, 0]; return film.lensOf(SHOTS[q[0]], q[1]); } };
