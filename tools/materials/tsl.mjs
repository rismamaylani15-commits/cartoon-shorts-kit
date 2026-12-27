// Paints the materials of the kit with tsl-textures (TSL node graphs in tsl.page.js) and packs them:
// public/mat/<name>.webp (the paint), public/mat/<name>_n.webp (its normal map) and public/mat/index.json (metres per repeat).
//   node tools/materials/tsl.mjs [name ...]      no names = all. SIZE=2048 JOBS=3 OUT=<folder>
// Needs a Chrome (BROWSER=path, or the one of Playwright) and Python with Pillow and numpy. No graphics card needed: WebGL2 in software.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { createRequire } from "node:module";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, "../.."), OUT = process.env.OUT ?? path.join(ROOT, "public/mat"), need = createRequire(import.meta.url), run = promisify(execFile);
const esbuild = need("esbuild"), { chromium } = need("playwright"), recipe = JSON.parse(fs.readFileSync(path.join(HERE, "tsl.json"))), names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(recipe), SIZE = Number(process.env.SIZE ?? 2048), JOBS = Number(process.env.JOBS ?? 3);
const three = path.join(ROOT, "node_modules/three/build/three.webgpu.js"), tsl = path.join(ROOT, "node_modules/three/build/three.tsl.js");
const js = (await esbuild.build({ entryPoints: [path.join(HERE, "tsl.page.js")], bundle: true, write: false, format: "iife", nodePaths: (process.env.NODE_PATH ?? "").split(":").filter(Boolean), alias: { "three/webgpu": three, "three/tsl": tsl, three }, logLevel: "error" })).outputFiles[0].text;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "tsl-")); fs.mkdirSync(OUT, { recursive: true });
const pack = `
import sys, json, numpy as np
from PIL import Image
tmp, out, name, px, rec = sys.argv[1:]; px = int(px); r = json.loads(rec)
def raw(n): return np.fromfile(f"{tmp}/{name}.{n}", np.uint8).reshape(px, px, 4)[::-1].astype(np.float32)
a = raw("a"); t = a[..., 0] / 255; h = ((a[..., 1] * 256 + a[..., 2]) / 65535 - 0.25) / 2
if t.std() < 0.004: sys.exit(f"{name}: a blank map")
lo, hi = np.percentile(t, 3), np.percentile(t, 97); t = np.clip((t - lo) / max(hi - lo, 1e-3), 0, 1.15)
c = np.array([[int(x[i:i+2], 16) for i in (1, 3, 5)] for x in r["ramp"]], np.float32); at = [0, .45, .72, 1]
rgb = np.stack([np.interp(t, at, c[:, i]) for i in range(3)], -1) * np.clip(1 + (t[..., None] - 1) * 0.4, 1, 1.1)
if r.get("mask"): m = raw("a")[..., 3:] * 0 + a[..., 3:] / 255; k = np.array([int(r["mask"][i:i+2], 16) for i in (1, 3, 5)], np.float32); rgb = rgb * (1 - m) + k * (0.55 + 0.6 * t[..., None]) * m
rgb = rgb - (rgb.reshape(-1, 3).mean(0) - (c[1] + c[2]) / 2) * 0.7   # its middle stays the colour the sets were painted with
sx, sy = r["size"]; dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * px / (2 * sx); dy = (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * px / (2 * sy)
def even(x, y, want):   # every map as deep as asked, its cliffs softened
    k = want / max(np.hypot(x, y).mean(), 1e-6); return x * k, y * k
try:
    b = raw("b") / 127.5 - 1; ex, ey = even(b[..., 0] - b[..., 0].mean(), b[..., 1] - b[..., 1].mean(), r["bump"] * 0.45); nx, ny = even(-dx, -dy, r["bump"] * 0.8); nx += ex; ny += ey
except FileNotFoundError: nx, ny = even(-dx, -dy, r["bump"])
l = np.hypot(nx, ny); s = np.tanh(l / 1.2) * 1.2 / np.maximum(l, 1e-6); nx *= s; ny *= s; q = 1 / np.sqrt(1 + nx * nx + ny * ny); n = np.stack([nx * q, ny * q, q], -1) * 127.5 + 127.5
Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(f"{out}/{name}.webp", quality=88, method=4)
Image.fromarray(np.clip(n, 0, 255).astype(np.uint8)).resize((min(px, 2048 if r.get("coat") else 1024),) * 2, Image.LANCZOS).save(f"{out}/{name}_n.webp", quality=88, method=4)
`;
const open = () => chromium.launch({ executablePath: process.env.BROWSER, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), left = [...names], all = [];   // a browser for each job: one alone draws on one core
try {
  await Promise.all(Array.from({ length: Math.min(JOBS, names.length) }, async () => {
    const br = await open(); all.push(br);
    for (let n; (n = left.shift()); ) {
      if (!recipe[n]) throw new Error(`no material "${n}"`);
      // a page for each: a function of tsl-textures keeps the uniform names of the first program that used it
      const pg = await br.newPage(), said = []; pg.on("console", (m) => m.type() === "error" && said.push(m.text().slice(0, 600))); pg.on("pageerror", (e) => said.push(e.message.slice(0, 600))); await pg.setContent("<body></body>"); await pg.addScriptTag({ content: js });
      const t0 = Date.now(), [a, b] = await pg.evaluate(([n, s, p]) => window.draw(n, s, p), [n, recipe[n].size, SIZE]).catch((e) => { throw new Error(`${n}: ${e.message}\n${said.join("\n")}`); });
      if (said.length) throw new Error(`${n}: ${said[0]}`); await pg.close();
      fs.writeFileSync(path.join(tmp, n + ".a"), Buffer.from(a, "base64")); if (b) fs.writeFileSync(path.join(tmp, n + ".b"), Buffer.from(b, "base64"));
      await run("python3", ["-I", "-c", pack, tmp, OUT, n, String(SIZE), JSON.stringify(recipe[n])]).catch((e) => { throw new Error(`${n}: ${e.stderr}\n${said.join("\n")}`); }); for (const x of ["a", "b"]) fs.rmSync(path.join(tmp, `${n}.${x}`), { force: true });
      console.log(n, ((Date.now() - t0) / 1000).toFixed(1) + "s");
    }
  }));
} finally { await Promise.all(all.map((b) => b.close())); fs.rmSync(tmp, { recursive: true }); }
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(Object.fromEntries(Object.entries(recipe).map(([k, { ramp, bump, mask, ...v }]) => [k, v])), null, 1));
