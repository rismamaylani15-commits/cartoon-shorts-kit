// KIT · QUAKE: whatever hits hard in the sound shakes the camera, on the same moment and as strong as it is loud. One list of cues feeds the film (shakes) and the mix, so they cannot drift apart.
//   const Q = jolts(CUES, [3.8, 21.5]);  toonFilm(sets, shots, { shakes: Q })   and in sound.ts:  [...CUES, ...rattle(Q)]
// Measured on the boat reference: 15 shakes in 77 s, 0.17 to 0.7 s long, 4 to 37 px on a picture 1080 wide.
export interface Heavy { t: number; s: string; db: number }
/** px at −10 dB */
const PX: Record<string, number> = { "boom/heavy": 20, "impact/deep": 15, "splash/big": 15, "explosion/near": 18, "explosion/far": 9, "break/crate": 15, "knock/table": 13, "impact/metal": 10, "gavel/strike": 9, "note/church_bell": 9, "land/wood": 5, "land/dirt": 7, "slapstick/crack": 6, "splash/plunge": 8 };
/** the shakes of a film: hits closer than `gap` s are one shake, as strong as the strongest of them */
export const quakes = (cues: Heavy[], gap = 0.3): { t: number; px: number }[] => {
  const out: { t: number; px: number; end: number }[] = [];
  for (const c of [...cues].sort((a, b) => a.t - b.t)) {
    const px = Math.min(37, (PX[c.s] ?? 0) * 10 ** ((c.db + 10) / 20)), last = out[out.length - 1];
    if (px < 4) continue;
    if (last && c.t - last.end < gap) { last.end = c.t; if (px > last.px * 1.3) { last.px = px; last.t = c.t; } } else out.push({ t: c.t, px, end: c.t });
  }
  return out.map(({ t, px }) => ({ t, px }));
};
/** only the shakes at these seconds of the film: the moments when something in the picture is hit, falls or breaks. The camera is calm everywhere else (the user) */
export const jolts = (cues: Heavy[], at: number[]) => quakes(cues).filter((q) => at.some((t) => Math.abs(t - q.t) < 0.3));
/** what a shake sounds like: a low thump under it, and loose things that rattle after it */
export const rattle = (q: { t: number; px: number }[]) => q.filter((h) => h.px >= 7).flatMap((h) => { const db = -16 + 20 * Math.log10(Math.min(24, h.px) / 14); return [{ t: h.t, s: "boom/heavy", db: db + 2, rate: 0.75, max: 0.9 }, { t: h.t + 0.07, s: "chain/rattle", db: db - 4, rate: 1.3, max: 0.45 }, { t: h.t + 0.16, s: "land/wood", db: db - 3, rate: 1.4, max: 0.2 }]; });
