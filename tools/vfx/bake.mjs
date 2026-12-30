// Lays the attack effects of rollshade (MIT, github.com/tsuyatt/rollshade) over a finished video of a short, seen by the same camera and on the clock of the film: nothing of the film is drawn again.
//   npm run vfx -- shorts/<name>/jurus.ts video.mp4 out.mp4 [from s] [to s]        JOBS=4
// jurus.ts exports: PLAN = { fps, frames, clock(t) = the second of the story (slow motion), lens(t) = { pos, target, fov, roll }, moves: [{ w = second of the STORY of the hit, move, el, from, to, scale, power, seed, params, color }], look? }.
// Lists of moves and elements: tools/vfx/node_modules/rollshade/README.md. Needs a Chrome (Playwright's), ffmpeg and Python with numpy. No graphics card needed.
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { execFileSync, spawn } from "node:child_process"; import { createRequire } from "node:module"; import { fileURLToPath, pathToFileURL } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), need = createRequire(import.meta.url), [entry, video, out, a0 = "0", b0] = process.argv.slice(2), JOBS = Number(process.env.JOBS ?? 4);
if (!out) throw new Error("npm run vfx -- shorts/<name>/jurus.ts video.mp4 out.mp4 [from] [to]");
if (!fs.existsSync(path.join(HERE, "node_modules/rollshade"))) execFileSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund"], { cwd: HERE, stdio: "inherit" });
const esbuild = need("esbuild"), { chromium } = need("playwright"), tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vfx-"));
await esbuild.build({ entryPoints: [entry], bundle: true, platform: "node", format: "cjs", outfile: path.join(tmp, "plan.cjs"), logLevel: "error" }); const { PLAN } = need(path.join(tmp, "plan.cjs")); void pathToFileURL;
const js = (await esbuild.build({ entryPoints: [path.join(HERE, "page.js")], bundle: true, write: false, format: "iife", logLevel: "error" })).outputFiles[0].text;
const [W, H, rate] = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height,r_frame_rate", "-of", "csv=p=0", video], { encoding: "utf8" }).trim().split(","), fps = rate.split("/").reduce((p, q) => p / q), w = +W, h = +H;
const open = async () => { const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 200, height: 200 } }), said = []; p.on("console", (m) => m.type() === "error" && said.push(m.text())); p.on("pageerror", (e) => said.push(e.message)); await p.setContent("<body style='margin:0'></body>"); await p.addScriptTag({ content: js }); await p.evaluate(([w, h, l]) => window.open_(w, h, l), [w, h, PLAN.look]); return { b, p, said }; };
try {
  const pages = await Promise.all(Array.from({ length: JOBS }, open)), hit = {}; for (const m of PLAN.moves) hit[m.move] ??= await pages[0].p.evaluate((n) => window.hitOf(n), m.move);
  // every frame with its story time; a move starts so early that its strongest hit falls on w, and lives LIFE seconds
  const N0 = Math.round(+a0 * fps), N1 = Math.round((b0 ? +b0 : PLAN.frames / PLAN.fps) * fps), T = (n) => PLAN.clock(n / fps), moves = PLAN.moves.map((m, i) => ({ ...m, id: `m${i}`, start: m.w - hit[m.move], end: m.w + (m.after ?? 1.9) })), live = (n) => { const t = T(n); return t !== null && moves.some((m) => t >= m.start && t < m.end); };
  const runs = []; for (let n = N0; n < N1; n++) if (live(n)) { const q = runs[runs.length - 1]; if (q && q.b === n) q.b++; else runs.push({ a: n, b: n + 1 }); }
  if (!runs.length) throw new Error("no move in this part of the film");
  console.log(`${moves.length} moves, ${runs.reduce((s, q) => s + q.b - q.a, 0)} of ${N1 - N0} frames, ${runs.length} runs`); const left = runs.map((q, i) => ({ ...q, i })).sort((p, q) => q.b - q.a - (p.b - p.a)); let done = 0; const t0 = Date.now();
  await Promise.all(pages.map(async ({ p, said }) => { for (let q; (q = left.shift()); ) {
    const enc = ["f", "w"].map((k) => spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(fps), "-i", "-", "-c:v", "libx264rgb", "-preset", "veryfast", "-crf", "8", path.join(tmp, `${q.i}${k}.mkv`)], { stdio: ["pipe", "inherit", "inherit"] })), end = enc.map((e) => new Promise((ok, no) => e.on("close", (c) => (c ? no(new Error("ffmpeg")) : ok()))));
    await p.evaluate((n) => window.begin(n), 11 + q.a); const begun = new Set();
    for (let n = q.a; n < q.b; n++) {
      const t = T(n), before = n > q.a ? T(n - 1) : t, plays = moves.filter((m) => !begun.has(m.id) && t >= m.start && t < m.end).map((m) => (begun.add(m.id), { ...m, late: Math.max(0, Math.min(t, before) - m.start) }));
      const L = await p.evaluate((f) => window.frame(f), { ...PLAN.lens(n / fps), plays, dt: Math.max(0, t - before) }); if (said.length) throw new Error(said[0].slice(0, 500));
      for (const k of [0, 1]) if (!enc[k].stdin.write(Buffer.from(L[k], "base64"))) await new Promise((ok) => enc[k].stdin.once("drain", ok));
      if (++done % 60 === 0) console.log(done, ((Date.now() - t0) / done).toFixed(0) + " ms a frame");
    }
    enc.forEach((e) => e.stdin.end()); await Promise.all(end);
  } }));
  await Promise.all(pages.map(({ b }) => b.close())); fs.writeFileSync(path.join(tmp, "runs.json"), JSON.stringify({ runs, w, h, fps, a: N0, b: N1 }));
  execFileSync("python3", [path.join(HERE, "lay.py"), tmp, video, out], { stdio: "inherit" });
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
process.exit(0);
