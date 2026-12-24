// npm run render:parts -- <entry> <composition> <out.mp4> [parts=12]     a full render without a graphics card, about 3 times as fast
//   JOBS=4 npm run render:parts -- shorts/kodok_tebu/index.tsx KodokTebuNoCaptions out/kodok_tebu/silent.mp4
// The tabs of one browser share one GPU process, so with --gl=swangle they use one core. Here every worker has a browser of its own and draws a part of the film; then the parts are joined.
// JOBS = browsers at once: at most the cores of the computer, 1.5 GB of memory each. No sound.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const [entry, id, out, parts = "12"] = process.argv.slice(2);
if (!entry || !id || !out) throw new Error("npm run render:parts -- <entry> <composition> <out.mp4> [parts]");
const chromiumOptions = { gl: process.env.GL ?? "swangle" }, browserExecutable = process.env.BROWSER, timeoutInMilliseconds = 240000, dir = `${out}.parts`,
  serveUrl = await bundle({ entryPoint: entry }), composition = await selectComposition({ serveUrl, id, chromiumOptions, browserExecutable, timeoutInMilliseconds }),
  n = composition.durationInFrames, k = Math.min(n, Number(parts)), at = (i) => Math.floor((i * n) / k), file = (i) => resolve(dir, `${String(i).padStart(3, "0")}.mp4`), todo = Array.from({ length: k }, (_, i) => i);
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
await Promise.all(Array.from({ length: Number(process.env.JOBS ?? 4) }, async () => {
  for (let i = todo.shift(); i !== undefined; i = todo.shift()) {
    await renderMedia({ serveUrl, composition, chromiumOptions, browserExecutable, timeoutInMilliseconds, codec: "h264", crf: Number(process.env.CRF ?? 14), muted: true, concurrency: 1, frameRange: [at(i), at(i + 1) - 1], outputLocation: file(i) });
    console.log(`part ${i + 1} of ${k}: frames ${at(i)} to ${at(i + 1) - 1}`);
  }
}));
writeFileSync(`${dir}/list.txt`, Array.from({ length: k }, (_, i) => `file '${file(i)}'`).join("\n"));
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${dir}/list.txt`, "-c", "copy", out], { stdio: "inherit" });
const got = Number(execFileSync("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", out], { encoding: "utf8" }).trim().replace(/,$/, ""));
if (got !== n) throw new Error(`${out} has ${got} frames, not ${n}`);
rmSync(dir, { recursive: true, force: true });
console.log(`${out}: ${n} frames`);
