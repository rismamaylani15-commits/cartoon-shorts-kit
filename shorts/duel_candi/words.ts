// Duel Candi · CAPTIONS: the words of the voice (words_id.json), one or two at a time, never across a full stop or a breath.
import all from "./words_id.json";
import type { Caption } from "../../kit/toon/ToonFilm";

/** the parts of the recording that are heard, each at its second of the film (film.ts, SUARA) */
export const captions = (S: { a: number; b: number; d: number }[]) => {
const words = S.flatMap((q) => all.filter((o) => o.a >= q.a && o.b <= q.b).map((o) => ({ w: o.w, a: o.a + q.d, b: o.b + q.d })));
const CAPTIONS: Caption[] = [];
for (let i = 0; i < words.length; ) {
  const a = words[i], b = words[i + 1],
    two = b && !/[.,?!]$/.test(a.w) && b.a - a.b < 0.3 && (a.w + b.w).length <= 15 && b.b - a.a < 1.1,
    last = two ? b : a, next = words[i + (two ? 2 : 1)],
    end = next ? Math.min(next.a, last.b + 0.45) : last.b + 0.3;
  CAPTIONS.push({ t: two ? `${a.w} ${b.w}` : a.w, f0: Math.round(a.a * 30), f1: Math.round(end * 30) });
  i += two ? 2 : 1;
}
return CAPTIONS;
};
