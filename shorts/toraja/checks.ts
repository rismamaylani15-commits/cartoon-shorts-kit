// Toraja · CHECKS WITHOUT RENDERING: the camera path (one take, cuts only under the white flashes) and the user's rules that can be measured.
//   npx esbuild shorts/toraja/checks.ts --bundle --platform=node --outfile=out/checks_toraja.cjs --log-level=error --loader:.json=json && node out/checks_toraja.cjs
import { checkCamera } from "../../checkers/camera_check";
import { SHOTS, SCENES, camAt, FLASH_CUTS } from "./shots";
import { FRAMES, HEIGHT, WIDTH, WORDS_F, FPS, D_SCALE } from "./layout";
import KEYWORDS from "./keywords.json";

let fails = 0; const line = (name: string, ok: boolean, info: string) => { if (!ok) fails++; console.log(`${name}: ${info} → ${ok ? "PASS" : "FAIL"}`); };
// one shot per storyboard row at least (13 rows; the montage of row 7 is three)
line("STORYBOARD", SHOTS.length >= 13, `${SHOTS.length} shots`);
// the camera never stands still for long: a flash, a ≥15° turn or a 1.5 m dolly at least every 4 s
const dir = (f: number) => { const c = camAt(f); const d = c.target.map((v, i) => v - c.pos[i]); const l = Math.hypot(...d); return d.map((v) => v / l); };
let last = 0, worst = 0, at = 0;
for (let f = 1; f < FRAMES; f++) { const cut = FLASH_CUTS.includes(f) || Math.hypot(...camAt(f).pos.map((v, i) => v - camAt(last).pos[i])) >= 1.5, a = dir(last), b = dir(f),
    turn = (Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * 180) / Math.PI;
  if (cut || turn >= 15) { if (f - last > worst) { worst = f - last; at = last; } last = f; } }
worst = Math.max(worst, FRAMES - last);
line("CAMERA alive", worst <= 4 * FPS, `longest stretch without a flash, a ≥15° turn or a 1.5 m dolly: ${(worst / FPS).toFixed(1)} s from f${at} (≤ 4.0 s)`);
// every keyword is spoken (so it can be coloured)
const spoken = new Set(WORDS_F.map((w) => w.t.toLowerCase().replace(/[^a-z'-]/g, "")));
const missing = [...KEYWORDS.yellow, ...KEYWORDS.red].filter((k) => !spoken.has(k));
line("KEYWORDS", missing.length === 0, `${KEYWORDS.yellow.length + KEYWORDS.red.length} keywords; not spoken: ${missing.join(", ") || "none"}`);
// nobody pops in or out: where the cast changes without a flash, the old cast (frame b−1) and the new one (frame b) are off screen
const onScreen = (f: number, p: number[]) => { const c = camAt(f), d = c.target.map((v, i) => v - c.pos[i]), l = Math.hypot(...d), fw = d.map((v) => v / l);
  const rt = [fw[2], 0, -fw[0]].map((v) => v / Math.hypot(fw[2], fw[0])), up = [fw[1] * rt[2] - fw[2] * rt[1], fw[2] * rt[0] - fw[0] * rt[2], fw[0] * rt[1] - fw[1] * rt[0]];
  const q = p.map((v, i) => v - c.pos[i]), z = q[0] * fw[0] + q[1] * fw[1] + q[2] * fw[2]; if (z <= 0.05) return false;
  const tv = Math.tan((c.fov * Math.PI) / 360) * 1.1, th = tv * (WIDTH / HEIGHT);   // 10 % margin round the frame
  return Math.abs((q[0] * rt[0] + q[1] * rt[1] + q[2] * rt[2]) / z) < th && Math.abs((q[0] * up[0] + q[1] * up[1] + q[2] * up[2]) / z) < tv; };
const where = (a: (typeof SCENES)[number]["actors"][number], f: number) => { const L = a.lie?.(f), h = L ? L.pos : a.pose(f).hips; return [h[0] * D_SCALE, h[1] * D_SCALE + 0.3, h[2] * D_SCALE]; };
const pops: string[] = [];
for (let i = 1; i < SCENES.length; i++) { const b = SCENES[i].from; if (FLASH_CUTS.includes(b)) continue;
  for (const a of SCENES[i - 1].actors) if (onScreen(b - 1, where(a, b - 1))) pops.push(`${a.id} leaves at f${b}`);
  for (const a of SCENES[i].actors) if (onScreen(b, where(a, b))) pops.push(`${a.id} appears at f${b}`); }
line("NO POPS", pops.length === 0, pops.join(", ") || `${SCENES.length - 1} cast changes, all off screen or under a flash`);
const cam = checkCamera({ frames: FRAMES, height: HEIGHT, shot: (f) => { const c = camAt(f); return { pos: c.pos, target: c.target, fov: c.fov, roll: c.roll }; }, cuts: FLASH_CUTS, limits: { maxCuts: FLASH_CUTS.length } });
cam.lines.forEach((l) => console.log(l));
console.log(`\nRESULT: ${fails || !cam.pass ? "FAIL" : "PASS"}`);
if (fails || !cam.pass) process.exit(1);
