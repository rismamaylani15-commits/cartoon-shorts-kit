// npm run holes -- <entry> <composition> [step=6]     is the world of a film closed? (toon look, before the full render)
//   npm run holes -- shorts/tetes_kaca/index.tsx TetesKacaNoCaptions
// Draws every 6th frame small, with every hole in magenta: a crack in a set, and sky where ground should be. Then world_holes.py counts them. Exit 1 = holes.
import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";

const [entry, id, step = "6"] = process.argv.slice(2);
if (!entry || !id) throw new Error("npm run holes -- <entry> <composition> [step]");
const envVariables = { REMOTION_HOLES: "1" }, chromiumOptions = { gl: process.env.GL ?? "swangle" }, dir = `out/holes/${id}`,
  browserExecutable = process.env.BROWSER, timeoutInMilliseconds = 240000,
  serveUrl = await bundle({ entryPoint: entry }),
  composition = await selectComposition({ serveUrl, id, envVariables, chromiumOptions, browserExecutable, timeoutInMilliseconds });
rmSync(dir, { recursive: true, force: true });
// The tabs of one browser share one GPU process, so they draw one after the other: every worker gets a browser of its own.
const n = Math.ceil(composition.durationInFrames / Number(step)), jobs = Math.min(n, Number(process.env.JOBS ?? 2)), at = (j) => Math.floor((j * n) / jobs);
await Promise.all(Array.from({ length: jobs }, (_, j) => {
  const outputDir = `${dir}/${String(j).padStart(2, "0")}`;
  mkdirSync(outputDir, { recursive: true });
  return renderFrames({
    serveUrl, composition, envVariables, chromiumOptions, browserExecutable, timeoutInMilliseconds, inputProps: {}, outputDir, imageFormat: "png", scale: 0.2, everyNthFrame: Number(step), muted: true,
    frameRange: [at(j) * Number(step), Math.min(at(j + 1) * Number(step), composition.durationInFrames) - 1], concurrency: 1, onStart: () => {}, onFrameUpdate: () => {},
  });
}));
const run = (cmd, args) => { const r = spawnSync(cmd, args, { stdio: "inherit" }); if (r.error) throw r.error; return r.status ?? 1; },
  film = `${dir}/holes.mkv`; // frame N of it = frame N x step of the film
if (run("ffmpeg", ["-v", "error", "-y", "-pattern_type", "glob", "-i", `${dir}/*/*.png`, "-c:v", "ffv1", "-pix_fmt", "bgr0", film])) process.exit(1);
console.log(`every ${step}th frame of ${id}:`);
process.exit(run(process.platform === "win32" ? "python" : "python3", ["checkers/world_holes.py", film, "--min", "2"]));
