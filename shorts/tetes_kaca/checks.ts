// Tetes kaca · checks of the owner's rules (RULES.md): npx esbuild shorts/tetes_kaca/checks.ts --bundle --platform=node --outfile=out/checks_tk.cjs --log-level=error && node out/checks_tk.cjs
import { camOf, FPS, takeStats } from "../../kit/toon/player";
import { FLY_TOP } from "../../kit/camera/moves";
import { CAPTIONS, SHOTS, SOUND, film } from "./film";
import words from "./voice/words_id.json";

let bad = 0;
const ok = (c: boolean, m: string) => {
  console.log(`${c ? "PASS" : "FAIL"}  ${m}`);
  if (!c) bad++;
};
const end = words[words.length - 1].b,
  pace = words.length / end;
ok(pace <= 2.6, `rule 1, narration pace: ${pace.toFixed(2)} words/s (at most 2.6)`);

const s = takeStats(SHOTS),
  short = SHOTS.slice(0, -1).map((q, i) => {
    const c = camOf(SHOTS, i, q.len - 1 / FPS);
    return Math.hypot(...c.pos.map((v, j) => v - q.gate!.at[j])) - (q.gate!.near ?? 0.3);
  });
ok(s.cuts === 0 && SHOTS.slice(0, -1).every((q) => q.gate), `rule 2, one flying take: ${s.cuts} cuts, ${short.length} openings`);
ok(s.top.px <= 1.15 * FLY_TOP, `rule 2, picture speed: at most ${s.top.px.toFixed(0)} px per frame (limit ${FLY_TOP}), shot ${s.top.shot} at ${s.top.t.toFixed(2)} s`);
ok(Math.max(...short) < 0.08, `rule 2, every flight reaches its opening: ${Math.max(...short).toFixed(3)} m short`);

ok(
  s.mean >= 14 && s.mean <= 22 && s.fast >= 0.25,
  `rule 3, a quick camera like the references: mean ${s.mean.toFixed(1)} px per frame (14 to 22), over 16 px in ${(100 * s.fast).toFixed(0)} % of the frames (at least 25)`,
);

const tail = s.seconds - end,
  hits = [...SOUND.cues.map(([q, t]) => film.starts[q] + t), s.seconds].sort((a, b) => a - b),
  gap = Math.max(...hits.slice(1).map((t, i) => t - hits[i]));
ok(tail >= 0 && tail <= 0.45, `kit, the film ends ${tail.toFixed(2)} s after the last word`);
ok(hits[0] === 0 && gap <= 4, `kit, sound on frame 0 and no gap over 4 s without an effect (longest ${gap.toFixed(1)} s)`);
ok(
  CAPTIONS.map((c) => c.t).join(" ") === words.map((q) => q.w.replace(/^"|"$/g, "")).join(" ") &&
    CAPTIONS.every((c, i) => c.f1 > c.f0 && (!i || c.f0 >= CAPTIONS[i - 1].f1)),
  `kit, all ${words.length} words are on screen in order (${CAPTIONS.length} captions, longest "${CAPTIONS.reduce((a, b) => (b.t.length > a.t.length ? b : a)).t}")`,
);
if (bad) process.exitCode = 1;
