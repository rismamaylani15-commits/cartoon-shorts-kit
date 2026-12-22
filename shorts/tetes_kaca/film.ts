// Tetes kaca · THE FILM (Prince Rupert's drop). One flying take: the throne hall → through the broken goblet → the glass workshop → through the drop in the bucket → the hall
// → into the drop → the cut drop under water → through the keyhole at its tail → the hall again, and the last picture runs into the first one.
import { FPS, toonFilm, type Sound } from "../../kit/toon/player";
import type { Caption } from "../../kit/toon/ToonFilm";
import { deep, hall, workshop } from "./sets";
import { blows, burst, contest } from "./hall";
import { workshopShot } from "./shop";
import { inside } from "./deep";
import { WORDS } from "./tools";

export { FPS };
export const WIDTH = 1080,
  HEIGHT = 1920,
  SHOTS = [contest, workshopShot, blows, inside, burst].map((s) => ({ ...s, swoop: false /* made for dash and drift */ })),
  film = toonFilm({ hall, shop: workshop, deep }, SHOTS),
  { init, draw, drawShot } = film,
  FRAMES = film.frames;
/** every word of the voice on its frame; a word too short to read shares the screen with the next one */
export const CAPTIONS: Caption[] = (() => {
  const out: (Caption & { end: boolean })[] = [];
  for (const q of WORDS) {
    const w = q.w.replace(/^"|"$/g, ""),
      last = out[out.length - 1],
      f0 = Math.round(q.a * FPS),
      f1 = Math.round(q.b * FPS);
    if (last && !last.end && !last.t.includes(" ") && last.f1 - last.f0 < 9 && last.t.length + w.length <= 14)
      Object.assign(last, { t: `${last.t} ${w}`, f1, end: /[.,!?:]$/.test(w) });
    else out.push({ t: w, f0, f1, end: /[.,!?:]"?$/.test(w) });
  }
  return out.map((c, i) => ({ t: c.t, f0: c.f0, f1: i + 1 < out.length && out[i + 1].f0 - c.f1 < 10 ? out[i + 1].f0 : c.f1 }));
})();

const [A, S, B, I, C] = [0, 1, 2, 3, 4], // the five shots
  steps = (shot: number, times: number[], id: string, level: number, pan = 0): Sound["cues"] => times.map((t, i) => [shot, t, id, level, pan, i % 2]);
/** every effect on the second of its movement. Nothing here sounds like a voice, and the hush after the snap (72.2 to 73.4 s) has no cue at all */
export const SOUND: Sound = {
  beds: [
    [A, "room_tone/quiet", -18],
    [S, "fire/camp", -10],
    [B, "room_tone/quiet", -18],
    [I, "underwater/deep", -7],
    [C, "room_tone/quiet", -20],
  ],
  cues: [
    [A, 0, "note/metal_ping", -13, -0.3],
    [A, 0.12, "whoosh/heavy", -7, -0.3],
    [A, 0.5, "anvil/strike", 2],
    [A, 0.5, "impact/deep", -4],
    [A, 0.52, "note/wine_glass", -10, 0.1, 5],
    [A, 0.86, "tick/glass", -9, 0.1],
    [A, 2.3, "whoosh/stick", -12, -0.2],
    [A, 2.88, "note/metal_ping", -9, -0.2, -5],
    [A, 5.0, "cloth/rustle", -13, 0.3],
    [A, 5.4, "swish/soft", -13, 0.4],
    ...steps(A, [7.0, 7.35, 7.7], "step/tile", -13, 0.3),
    [A, 9.2, "coins/handful", -5, 0.3],
    [A, 9.6, "coins/floor", -9, 0.4],
    ...steps(A, [10.0, 10.35, 10.7, 11.05], "step/tile", -12),
    [A, 11.7, "heavy_drop/floor", -4],
    [A, 11.74, "glass/clink", -8],
    [A, 12.75, "cloth/rustle", -13, -0.2],
    [A, 13.86, "glass/knock", 0, 0.1],
    [A, 13.88, "note/wine_glass", -7, 0.1],
    [A, 14.6, "glass/break", 2],
    [S, 0.9, "whoosh/stick", -13, -0.2],
    [S, 2.0, "fire/small", -10],
    [S, 2.9, "pop/bubble", -11, 0, -5],
    [S, 4.45, "cloth/rustle", -10, 0.4],
    [S, 5.75, "person/fall", -2, 0.4],
    ...[6.15, 6.75, 7.35].map((t, i): Sound["cues"][number] => [S, t, "bed/creak", -10, 0.5 - 0.3 * (i % 2), i]),
    [S, 8.1, "cloth/rustle", -11, 0.4],
    ...[8.9, 9.2, 9.5].map((t): Sound["cues"][number] => [S, t, "swish/soft", -14, 0.3]),
    [S, 10.45, "water/plop", -3],
    [S, 10.5, "water/sizzle", -7],
    [S, 10.72, "bulb/burst", 2],
    [S, 10.72, "splash/big", -5],
    [S, 12.19, "water/plop", -3, 0, 1],
    [S, 12.24, "water/sizzle", -7, 0, 1],
    [S, 12.6, "bulb/burst", 3, 0, -2],
    [S, 12.6, "splash/big", -4, 0, -1],
    [S, 14.47, "water/plop", -1, 0, -1],
    [S, 14.55, "water/sizzle", -5],
    [S, 15.3, "whoosh/stick", -12, -0.3],
    [S, 16.0, "drip/plink", -9],
    [S, 16.4, "step/wood", -11, -0.3],
    [S, 16.55, "step/wood", -11, 0.3, 1],
    [S, 17.35, "glass/clink", -9, 0, 3],
    [B, 0.95, "whoosh/soft", -12, 0.2],
    [B, 1.35, "gate/metal", -5, -0.5],
    [B, 1.8, "chain/rattle", -8, -0.5],
    [B, 2.6, "step/tile", -12, -0.4],
    [B, 3.0, "step/tile", -12, -0.3, 1],
    [B, 3.7, "whoosh/stick", -10, 0.1],
    [B, 4.0, "hit/wood", -12],
    [B, 4.6, "whoosh/heavy", -7, -0.3],
    [B, 5.06, "anvil/strike", 3],
    [B, 5.06, "note/wine_glass", -5, 0, 7],
    [B, 5.96, "swish/fast", -10, 0.1],
    [B, 6.6, "whoosh/heavy", -6, 0.3],
    [B, 6.98, "anvil/strike", 3, 0.1, -3],
    [B, 6.98, "impact/deep", -3],
    [B, 7.5, "whoosh/pass", -9, -0.4],
    [B, 7.98, "clash/sword", 2, -0.1],
    [B, 8.05, "note/metal_ping", -5, -0.3, -7],
    ...[8.35, 8.75, 9.15].map((t, i): Sound["cues"][number] => [B, t, "land/concrete", -5, 0.6 - 0.15 * i, -2]),
    [B, 9.82, "anvil/strike", 3, 0, -6],
    [B, 9.82, "impact/deep", -1],
    [B, 10.4, "gem/sparkle", -9],
    [B, 11.2, "cloth/rustle", -13],
    [I, 0.05, "splash/plunge", -3],
    [I, 0.95, "water/sizzle", -6],
    [I, 1.75, "impact/deep", -5],
    [I, 2.4, "ice/crack", -2],
    [I, 2.95, "ice/crack", -4, 0.2, 4],
    [I, 3.85, "fire/whoosh", -9],
    [I, 5.2, "bubble/rise", -8],
    [I, 6.5, "swing/creak", -5],
    [I, 7.75, "swing/creak", -4, 0, -4],
    [I, 8.8, "whoosh/soft", -10],
    [I, 9.6, "hit/wood", -4, 0, -5],
    [I, 10.8, "bubble/rise", -10, 0.2],
    [I, 11.75, "ice/crack", 0, 0.3, 2],
    [I, 12.6, "sfx:thock_01", 0, 0.3],
    [I, 13.05, "ice/crack", -2, 0.3, 5],
    [I, 13.55, "sfx:thock_01", 0, 0.3, 2],
    [I, 14.4, "bubble/rise", -8, -0.2],
    [I, 15.6, "lock/latch", 2],
    [I, 15.65, "gem/sparkle", -8],
    [I, 17.0, "lock/key", -3],
    [C, 0.7, "swish/soft", -13, 0.2],
    [C, 1.35, "swish/soft", -13, 0.2],
    [C, 2.75, "whoosh/stick", -9, 0.1],
    [C, 3.05, "glass/tap", -4],
    [C, 3.75, "glass/tap", -10, 0.2, 3],
    [C, 4.6, "swing/creak", -12, 0.2, 6],
    [C, 5.8, "tick/glass", 1, 0.3],
    [C, 5.8, "twigs/snap", -4, 0.3, 4],
    ...[7.45, 7.9, 8.35, 8.8, 9.2, 9.55, 9.85, 10.1].map((t, i): Sound["cues"][number] => [C, t, "ice/crack", -5 + 0.6 * i, 0.4 - 0.07 * i, i * 0.7]),
    [C, 7.5, "whoosh/pass", -5, 0.4],
    [C, 10.52, "explosion/near", 5],
    [C, 10.52, "glass/break", 4],
    [C, 10.6, "boom/heavy", 0],
    [C, 11.0, "glass/break", -8, 0.4, 4],
    [C, 11.5, "chain/rattle", -10],
    [C, 12.4, "drip/plink", -12, 0.3, 5],
    [C, 13.3, "hit/wood", -3, 0.3, -3],
    [C, 13.36, "splash/small", -8, 0.3],
    [C, 14.6, "step/tile", -12, -0.1],
    [C, 15.5, "hit/wood", -11, -0.2],
    [C, 15.75, "whoosh/stick", -11, -0.3],
    [C, 16.5, "note/metal_ping", -7, -0.3, -5],
    [C, 18.0, "cloth/rustle", -14, -0.2],
  ],
};
