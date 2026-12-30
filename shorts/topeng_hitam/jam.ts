// Topeng Hitam · THE CLOCK. The fight is written in seconds of the story (w); the film (t) runs slower where a great blow lands, and with it every spark and every falling plank. While somebody speaks it always runs at full speed.
import { KENA, T, TERIAK, UCAP } from "./koreo";
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (a: number, b: number, v: number) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** from, to, how fast, how long it takes to come back to speed */
const LAMBAT: [number, number, number, number][] = [...KENA.map((h) => [h.w, h.w + (h.besar ? 0.02 : h.px > 38 ? 0.009 : 0.005), h.besar ? 0.06 : 0.09, h.besar ? 0.1 : 0.02] as [number, number, number, number]),
  [4.55, 4.86, 0.45, 0.02], [T.jembatan - 0.3, T.jembatan - 0.06, 0.4, 0.03], [T.runtuh - 0.1, T.runtuh + 0.35, 0.42, 0.15], [T.lompat - 0.25, T.lompat - 0.05, 0.5, 0.03], [T.lompat + 0.35, T.lompat + 0.85, 0.5, 0.15], [T.bangkit, T.bangkit + 0.35, 0.5, 0.12], [68.0, 68.72, 0.55, 0.05], [T.ledak, T.ledak + 0.25, 0.3, 0.1], [T.dinding - 0.12, T.dinding + 0.12, 0.35, 0.1], [T.patah - 0.2, T.patah - 0.05, 0.4, 0.03], [T.lariAkhir + 0.95, T.topeng - 0.04, 0.42, 0.03], [T.topeng, T.topeng + 0.35, 0.22, 0.35], [T.terbangTopeng + 0.2, T.pasang, 0.5, 0.1], [T.lewat - 0.75, T.lewat - 0.35, 0.5, 0.1]];
export const laju = (w: number) => { let v = 1; for (const [a, b, r, o] of LAMBAT) if (w >= a && w < b + o) v = Math.min(v, w < b ? r : mix(r, 1, sm(b, b + o, w))); return v; };
const dw = 1 / 2000, JAM: number[] = [0]; for (let w = 0; w < T.akhir; w += dw) JAM.push(JAM[JAM.length - 1] + dw / laju(w + dw / 2));
/** the second of the film at which the story has come to w; and back */
export const di = (w: number) => { if (w <= 0) return w; const i = Math.min(w / dw, JAM.length - 1.001), k = Math.floor(i); return mix(JAM[k], JAM[k + 1], i - k) + Math.max(0, w - T.akhir); };
export const W = (t: number) => { let a = 0, b = JAM.length - 1; if (t <= 0) return t; if (t >= JAM[b]) return T.akhir + t - JAM[b]; while (b - a > 1) { const m = (a + b) >> 1; if (JAM[m] <= t) a = m; else b = m; } return (a + (t - JAM[a]) / (JAM[b] - JAM[a])) * dw; };
export const END = Math.round(di(T.akhir) * 30) / 30;
/** a shout: file (voice/teriak_<who>_<name>.wav), when its loudest moment falls (w) */
export interface Teriak { w: number; siapa: "M" | "B"; suara: "adik" | "topeng"; nama: string; kuat: number }
export const SUARA_TERIAK: Teriak[] = (() => { const L: Teriak[] = [], M = ["pendek1", "pendek2", "pendek3"]; let last = { M: -9, B: -9 }, n = 0; const kakak = (w: number) => w > T.topeng;
  TERIAK.forEach((q, i) => L.push({ w: q.w, siapa: q.siapa, suara: q.siapa === "M" ? "adik" : "topeng", nama: q.siapa === "M" ? (i === TERIAK.length - 1 ? "puncak" : "marah") : i === 0 ? "marah" : i === 2 ? "tawa" : "serang1", kuat: 1 }));
  L.push({ w: T.adu + 0.05, siapa: "M", suara: "adik", nama: "adu", kuat: 0.9 }, { w: T.adu + 0.45, siapa: "B", suara: "topeng", nama: "adu", kuat: 0.8 }, { w: T.topeng + 0.06, siapa: "B", suara: "topeng", nama: "jerit", kuat: 1 }, { w: T.jembatan - 0.25, siapa: "B", suara: "topeng", nama: "pendek2", kuat: 1 }, { w: T.patah - 0.35, siapa: "B", suara: "topeng", nama: "serang1", kuat: 1 }, { w: 4.35, siapa: "B", suara: "topeng", nama: "pendek3", kuat: 0.9 }, { w: T.pasang + 0.05, siapa: "M", suara: "adik", nama: "kena2", kuat: 0.8 });
  const bebas = (w: number, d: number) => L.every((q) => Math.abs(q.w - w) > d) && UCAP.every((u) => w < u.a - 0.35 || w > u.b + 0.15);
  for (const h of KENA) { const v = h.siapa === "M" ? "B" : "M"; if (h.w > T.pasang) { if (h.siapa === "M" && h.px > 40 && bebas(h.w, 0.7)) L.push({ w: h.w - 0.14, siapa: "M", suara: "topeng", nama: M[n++ % 3], kuat: 0.8 }); continue; } if (kakak(h.w)) continue;
    if ((h.px >= 44 || h.logam && h.px >= 34) && bebas(h.w - 0.14, 0.55) && h.w - last[h.siapa] > 0.9) { L.push({ w: h.w - 0.14, siapa: h.siapa, suara: h.siapa === "M" ? "adik" : "topeng", nama: M[n++ % 3], kuat: 0.85 }); last[h.siapa] = h.w; }
    else if (!h.logam && h.limb && h.px >= 40 && bebas(h.w + 0.04, 0.5) && h.w - last[v] > 0.9) { L.push({ w: h.w + 0.04, siapa: v, suara: v === "M" ? "adik" : "topeng", nama: "kena1", kuat: 0.7 }); last[v] = h.w; } }
  return L.sort((a, b) => a.w - b.w); })();
