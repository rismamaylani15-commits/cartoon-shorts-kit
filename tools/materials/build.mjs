// Exports the painted materials (ptex/*.ptex, made by graphs.py) with Material Maker, headless, and packs them for the kit:
// public/mat/<name>.webp (the paint), public/mat/<name>_n.webp (its normal map) and public/mat/index.json (metres per repeat).
//   node tools/materials/build.mjs [name ...]      no names = all
// Needs Godot 4.7 (GODOT=path), the Material Maker source (MM=path, github.com/RodZill4/material-maker, imported once with
// `godot --headless --editor --import --path <MM>`), Xvfb, a Vulkan driver (without a graphics card: apt-get install mesa-vulkan-drivers), Python with Pillow and numpy.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile, execFileSync } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const run = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url)), PTEX = path.join(HERE, "ptex"), OUT = path.join(HERE, "../../public/mat");
const GODOT = process.env.GODOT ?? "GODOT", MM = process.env.MM ?? "MM";
for (const [k, p] of Object.entries({ GODOT, MM })) if (!fs.existsSync(p)) throw new Error(`${p} not found: set ${k} (see the top of this file)`);
const index = JSON.parse(fs.readFileSync(path.join(PTEX, "index.json"))), names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(index);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mm-"));
fs.mkdirSync(OUT, { recursive: true });

// Material Maker renders on the processor here: three exports side by side keep four cores busy
const JOBS = Number(process.env.JOBS ?? 3), lvp = "/usr/share/vulkan/icd.d/lvp_icd.json";
const env = { ...process.env, ...(fs.existsSync(lvp) && !process.env.VK_ICD_FILENAMES ? { VK_ICD_FILENAMES: lvp } : {}) };
await Promise.all(
  Array.from({ length: JOBS }, async (_, k) => {
    const mine = names.filter((_n, i) => i % JOBS === k).map((n) => path.join(PTEX, n + ".ptex"));
    if (mine.length)
      await run("xvfb-run", ["-a", "-s", "-screen 0 1280x720x24", GODOT, "--rendering-driver", "vulkan", "--path", MM, "--export-material", "-o", tmp, "--size", "2048", ...mine], { env, timeout: 1800e3, maxBuffer: 1 << 26 });
  }),
);
const pack = `
import sys, numpy as np
from PIL import Image
src, out, name, px = sys.argv[1:]
a = Image.open(f"{src}/{name}_albedo.png").convert("RGB")
if np.asarray(a).std() < 0.5: sys.exit(f"{name}: a blank map (Material Maker had no working Vulkan driver)")
a.resize((int(px),) * 2, Image.LANCZOS).save(f"{out}/{name}.webp", quality=88, method=6)
Image.open(f"{src}/{name}_normal.png").convert("RGB").resize((1024, 1024), Image.LANCZOS).save(f"{out}/{name}_n.webp", quality=88, method=6)
`;
for (const n of names) {
  if (!fs.existsSync(path.join(tmp, n + "_albedo.png"))) throw new Error(`${n}: Material Maker wrote no map`);
  execFileSync("python3", ["-I", "-c", pack, tmp, OUT, n, index[n].coat ? "1024" : "2048"], { stdio: "inherit" });
}
fs.copyFileSync(path.join(PTEX, "index.json"), path.join(OUT, "index.json"));
fs.rmSync(tmp, { recursive: true });
console.log(`${names.length} materials in public/mat`);
