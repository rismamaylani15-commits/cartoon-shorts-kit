// Topeng Hitam · THE MOVES of rollshade over the fight: wind and light for the young one, thunder and fire for the mask (dark hides both of them in a ball: only once, small, when the mask takes the young one); each with its strongest hit on the blow, and none while a face speaks. `npm run vfx -- shorts/topeng_hitam/jurus.ts <video> <out>`
import type { V3 } from "../../kit/toon/look";
import { film, FPS, FRAMES, SHOTS, TITIK } from "./film";
import { di, END, laju, W } from "./jam";
import { saatB, saatM, T, TERIAK, UCAP } from "./koreo";
interface Jurus { w: number; move: string; el: string; from: V3; to: V3; scale?: number; power?: number; seed?: number; after?: number }
const badan = (n: "M" | "B", w: number, up = 0.35): V3 => { const q = (n === "M" ? saatM : saatB)(w); return [q.hips[0] / 2, q.hips[1] / 2 + up, 0]; }, kaki = (n: "M" | "B", w: number): V3 => { const q = (n === "M" ? saatM : saatB)(w); return [q.hips[0] / 2, q.lantai + 0.05, 0]; };
const GERAK: Record<string, [string, number]> = { tebas_datar: ["slash", 0.6], tebas_turun: ["cleave", 0.6], tebas_naik: ["rising", 0.6], tebas_putar: ["spin", 0.75], tusuk: ["thrust", 0.6], kapak: ["cleave", 0.7], tinju: ["strike", 0.45], siku: ["strike", 0.45], uppercut: ["uppercut", 0.55], samping: ["kick", 0.55], terbang: ["kick", 0.7], kapak_kaki: ["heel", 0.6], sapu: ["swipe", 0.6], dua_kaki: ["kick", 0.85], lutut: ["strike", 0.5], lempar: ["projectile", 0.8], hantam: ["pound", 0.9] };
const L: Jurus[] = [], besar: Jurus[] = [], b = (j: Jurus) => { besar.push(j); };
// the great moments
b({ w: T.jembatan, move: "pound", el: "thunder", from: badan("B", T.jembatan), to: kaki("M", T.jembatan), scale: 1 });
b({ w: T.bangkit, move: "pillar", el: "water", from: kaki("B", T.bangkit), to: [badan("B", T.bangkit)[0], -4.3, 0], scale: 0.8 });
b({ w: T.atapB, move: "smash", el: "fire", from: badan("B", T.atapB, 0.8), to: kaki("B", T.atapB), scale: 0.7 });
b({ w: T.angin + 0.45, move: "tornado", el: "wind", from: kaki("M", T.angin), to: kaki("M", T.angin), scale: 0.6, after: 1.3 });
b({ w: T.petir, move: "nova", el: "thunder", from: badan("B", T.petir), to: badan("B", T.petir), scale: 0.75 });
{ const m = badan("M", T.adu + 0.8), k = badan("B", T.adu + 0.8), x: V3 = [(m[0] + k[0]) / 2, m[1], 0]; for (const [i, u] of [0.1, 1.15].entries()) { b({ w: T.adu + u, move: "beam", el: "wind", from: m, to: x, scale: 0.6, seed: 3 + i, after: 1.2 }); b({ w: T.adu + u + 0.05, move: "beam", el: "thunder", from: k, to: x, scale: 0.6, seed: 8 + i, after: 1.2 }); } b({ w: T.ledak, move: "explosion", el: "thunder", from: x, to: x, scale: 0.9 }); }
b({ w: T.jatuhSawah, move: "smash", el: "water", from: badan("M", T.jatuhSawah, 0.8), to: kaki("M", T.jatuhSawah), scale: 0.8 });
b({ w: T.turunB, move: "pound", el: "fire", from: badan("B", T.turunB, 0.8), to: kaki("B", T.turunB), scale: 0.8 });
b({ w: T.patah, move: "cross", el: "thunder", from: badan("B", T.patah), to: badan("M", T.patah), scale: 0.8 });
b({ w: T.retak, move: "pound", el: "thunder", from: badan("B", T.retak), to: kaki("M", T.retak), scale: 0.9 });
b({ w: T.pagar, move: "wave", el: "wind", from: badan("M", T.pagar), to: kaki("B", T.pagar), scale: 0.9 });
b({ w: T.guruh2, move: "nova", el: "thunder", from: badan("B", T.guruh2), to: badan("B", T.guruh2), scale: 0.75 });
b({ w: T.topeng, move: "nova", el: "wind", from: badan("M", T.topeng), to: badan("B", T.topeng, 0.75), scale: 0.55 }); b({ w: T.topeng, move: "uppercut", el: "wind", from: badan("M", T.topeng), to: badan("B", T.topeng, 0.75), scale: 0.6, seed: 4 });
b({ w: T.pasang, move: "nova", el: "dark", from: badan("M", T.pasang, 0.75), to: badan("M", T.pasang, 0.75), scale: 0.45 });
TERIAK.forEach((q, i) => { if (!besar.some((j) => Math.abs(j.w - q.w) < 0.8)) b({ w: q.w + 0.1, move: "nova", el: q.siapa === "M" ? "wind" : "fire", from: badan(q.siapa, q.w), to: badan(q.siapa, q.w), scale: 0.6, seed: 5 + i }); });
// every other blow leaves its trace, unless a great one is there already or the next line begins
TITIK.forEach((h, i) => { const g = GERAK[h.jurus]; if (!g || besar.some((j) => Math.abs(j.w - h.w) < 0.35) || UCAP.some((u) => h.w > u.a - 0.5 && h.w < u.b)) return; const s = h.siapa === "M" ? -1 : 1, p = h.p as V3, dari: V3 = h.jurus === "lempar" ? badan(h.siapa, h.w - 0.3) : [p[0] + s * 1.1, p[1], p[2]], topeng = h.siapa === "B" ? h.w < T.topeng : h.w > T.pasang; L.push({ w: h.w, move: g[0], el: topeng ? (i % 3 ? "thunder" : "fire") : i % 3 ? "wind" : "light", from: dari, to: p, scale: g[1] * (h.px > 40 ? 1.2 : 1), seed: 11 + i, after: 1.1 }); });
export const moves = [...besar, ...L].sort((p, q) => p.w - q.w);
/** the clock of the effects: in slow motion they go on at a third of their speed, or the flash of a blow would stand white for a second */
const DT = 1 / 240, E = [0]; for (let t = 0; t < END; t += DT) E.push(E[E.length - 1] + DT * Math.max(0.35, laju(W(t)))); const jam = (t: number) => E[Math.min(E.length - 1, Math.max(0, Math.round(t / DT)))];
export const PLAN = { fps: FPS, frames: FRAMES, moves: moves.map((m) => ({ ...m, w: jam(di(m.w)) })), look: { core: 0, hot: 0.05, limit: 0.85, smoke: 0.2, particles: 0.5 }, clock: (t: number) => jam(t), lens: (t: number) => film.lensOf(SHOTS[0], Math.min(t, END - 1e-3)) };
