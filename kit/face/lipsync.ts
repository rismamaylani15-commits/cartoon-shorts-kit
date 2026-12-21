// kit/face · SPEECH: viseme lip sync from word timings (whisper words in frames), with coarticulation between visemes and M/B/P lip closures.
import { syllables } from "../character/motion";
import { smooth01, type RigDelta } from "./rig";

export type Word = { t: string; f0: number; f1: number };
export const VISEMES: Record<string, RigDelta> = {
  rest: {},
  A: { jaw: 0.75, wide: 0.1, teeth: 0.55, tongue: 0.35 },
  E: { jaw: 0.4, wide: 0.6, teeth: 0.8, smileL: 0.1, smileR: 0.1 },
  I: { jaw: 0.22, wide: 0.8, teeth: 0.9, smileL: 0.15, smileR: 0.15 },
  O: { jaw: 0.5, round: 0.85, wide: -0.15 },
  U: { jaw: 0.25, round: 1, wide: -0.45, press: 0.15 },
  M: { jaw: 0, press: 0.85 },                        // lips closed (m b p)
  F: { jaw: 0.08, teeth: 1, lowerLip: 0.0, press: 0.3, upperLip: 0.25 },   // upper teeth on the lower lip (f v)
  L: { jaw: 0.45, tongue: 1, teeth: 0.4 },
};

/** viseme keys of one word: each syllable = an optional closing consonant snap (2 f) then its vowel; a loud word (! or CAPS) opens 20 % more */
function wordKeys(w: Word): { f: number; v: string; gain: number }[] {
  const sy = syllables(w.t), n = sy.length, span = Math.max(2, w.f1 - w.f0), gain = /!$/.test(w.t) || (w.t.length > 2 && w.t === w.t.toUpperCase()) ? 1.2 : 1;
  const out: { f: number; v: string; gain: number }[] = [];
  sy.forEach((s, i) => {
    const t0 = w.f0 + (span * i) / n;
    if (s.close) out.push({ f: t0, v: s.close, gain });
    out.push({ f: t0 + (s.close ? Math.min(2, span / n / 2) : 0), v: /l/i.test(w.t[0] ?? "") && i === 0 ? "L" : s.vowel, gain });
  });
  const end = w.t.toLowerCase().replace(/[^a-z]/g, "").slice(-1);   // a closing consonant at the end of the word (map, love) closes the lips too
  if (/[mbp]/.test(end)) out.push({ f: w.f1 - 1, v: "M", gain }); else if (/[fv]/.test(end)) out.push({ f: w.f1 - 1, v: "F", gain });
  return out;
}

/** mouth delta at frame f: blend of the two neighbouring viseme keys (coarticulation); the mouth rests in pauses longer than 3 f */
export function lipSyncAt(f: number, words: Word[]): { d: RigDelta; talking: boolean; syllableStart: boolean } {
  const ws = [...words].sort((a, b) => a.f0 - b.f0), keys: { f: number; v: string; gain: number }[] = [];
  ws.forEach((w, i) => { keys.push(...wordKeys(w)); const n = ws[i + 1]; if (!n || n.f0 - w.f1 > 3) keys.push({ f: w.f1 + 1, v: "rest", gain: 1 }); });
  keys.sort((a, b) => a.f - b.f);
  if (!keys.length || f < keys[0].f - 2 || f > keys[keys.length - 1].f + 4) return { d: {}, talking: false, syllableStart: false };
  let i = keys.findIndex((k) => k.f > f); if (i < 0) i = keys.length; const a = keys[Math.max(0, i - 1)], b = keys[Math.min(keys.length - 1, i)];
  const dur = Math.max(1, Math.min(4, b.f - a.f)), q = a === b ? 0 : smooth01((f - b.f + dur) / dur);   // hold the shape, then move into the next one over the last <= 4 f before it
  const pre = f < keys[0].f ? smooth01((f - keys[0].f + 2) / 2) : 1;   // opens just before the sound
  const da = VISEMES[a.v] ?? {}, db = VISEMES[b.v] ?? {}, d: RigDelta = {};
  for (const k of new Set([...Object.keys(da), ...Object.keys(db)]) as Set<keyof RigDelta>) d[k] = pre * ((da[k] ?? 0) * a.gain * (1 - q) + (db[k] ?? 0) * b.gain * q);
  return { d, talking: ws.some((w) => f >= w.f0 && f <= w.f1), syllableStart: keys.some((k) => k.v !== "M" && k.v !== "F" && k.v !== "rest" && f >= k.f && f < k.f + 1) };
}
