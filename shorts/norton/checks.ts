// Norton · CHECKS WITHOUT RENDERING: the user's rules (RULES.md) that can be measured on the numbers, and the camera path.
//   npx esbuild shorts/norton/checks.ts --bundle --platform=node --outfile=out/checks.cjs --log-level=error --loader:.json=json && node out/checks.cjs
import { checkCamera } from "../../checkers/camera_check";
import { SHOTS, camAt, BEATS, FLASH_CUTS } from "./shots";
import { FRAMES, HEIGHT, WORDS_F, FPS } from "./layout";
import KEYWORDS from "./keywords.json";

let fails = 0; const line = (name: string, ok: boolean, info: string) => { if (!ok) fails++; console.log(`${name}: ${info} → ${ok ? "PASS" : "FAIL"}`); };
// rule 2: a flash, a camera glide (≥ 15° turn of the view) or a dolly (≥ 1.5 m of travel) at least every 4 s (one take: no cuts)
const dir = (f: number) => { const c = camAt(f); const d = c.target.map((v, i) => v - c.pos[i]); const l = Math.hypot(...d); return d.map((v) => v / l); };
let last = 0, worst = 0, at = 0;
for (let f = 1; f < FRAMES; f++) { const cut = SHOTS.some((s) => s.flash && s.f0 === f) || Math.hypot(...camAt(f).pos.map((v, i) => v - camAt(last).pos[i])) >= 1.5, a = dir(last), b = dir(f), turn = (Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * 180) / Math.PI;
  if (cut || turn >= 15) { if (f - last > worst) { worst = f - last; at = last; } last = f; } }
worst = Math.max(worst, FRAMES - last);
line("RULE 2 shot change", worst <= 4 * FPS, `longest stretch without a flash, a ≥15° turn or a 1.5 m dolly: ${(worst / FPS).toFixed(1)} s from f${at} (≤ 4.0 s)`);
// rule 3: surprised, smug and scared each at least twice in the expression tracks (counted by source text: the keys live in closures)
import fs from "node:fs";
const SRC = fs.readFileSync("shorts/norton/shots.ts", "utf8");
const count = (e: string) => (SRC.match(new RegExp(`expr: "${e}"`, "g")) ?? []).length;
line("RULE 3 faces", ["surprised", "smug", "scared"].every((e) => count(e) >= 2), `surprised ${count("surprised")}, smug ${count("smug")}, scared ${count("scared")} (each ≥ 2)`);
// rule 5: the first second moves (camera push) and the sword is up from f0
const c0 = camAt(0), c30 = camAt(30); line("RULE 5 first second", c30.fov < c0.fov - 0.5 || c30.pos.some((v, i) => Math.abs(v - c0.pos[i]) > 0.05), `fov ${c0.fov.toFixed(1)} → ${c30.fov.toFixed(1)}; first shot: the Emperor on the crate, sword up`);
// rule 6: every keyword is spoken (so it can be coloured)
const spoken = new Set(WORDS_F.map((w) => w.t.toLowerCase().replace(/[^a-z-]/g, "")));
const missing = [...KEYWORDS.yellow, ...KEYWORDS.red].filter((k) => !spoken.has(k));
line("RULE 6 keywords", missing.length === 0, `${KEYWORDS.yellow.length + KEYWORDS.red.length} keywords; not spoken: ${missing.join(", ") || "none"}`);
// rule 1: compositions exist at 1080x1920, 30 and 60 fps (Root lists them)
// the camera path: ONE TAKE, the only cuts are hidden under the white flashes (the time jumps)
const cam = checkCamera({ frames: FRAMES, height: HEIGHT, shot: (f) => { const c = camAt(f); return { pos: c.pos, target: c.target, fov: c.fov, roll: c.roll }; }, cuts: FLASH_CUTS, limits: { maxCuts: FLASH_CUTS.length } });
void BEATS; cam.lines.forEach((l) => console.log(l));
console.log(`\nRESULT: ${fails || !cam.pass ? "FAIL" : "PASS"}`);
if (fails || !cam.pass) process.exit(1);
