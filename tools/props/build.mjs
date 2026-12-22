// The things of the toon look, modelled in Sculta (*.sculta, a small CAD language: github.com/wrong-nebula/sculta, npm sculta-3d) → public/props/<name>.glb.
//   node tools/props/build.mjs [name ...]      no names = all;  PREVIEW=dir also writes a picture of each
// Rules of a source: metres, Z up, the front to -Y (it becomes +Z here), the origin on the floor. A material's name picks its paint (kit/toon/models.ts).
import fs from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, "../../public/props");
const all = fs.readdirSync(HERE).filter((f) => f.endsWith(".sculta")).map((f) => f.slice(0, -7)).sort();
const names = process.argv.slice(2).length ? process.argv.slice(2) : all, view = process.env.PREVIEW;
fs.mkdirSync(OUT, { recursive: true });
const todo = [...names], sculta = promisify(execFile);
const work = async () => {
  for (let n; (n = todo.shift()); ) {
    const { stdout } = await sculta("npx", ["--yes", "sculta-3d@0.4.7", "eval", "--scene", "-o", path.join(OUT, n + ".glb"), ...(view ? ["--render", path.join(view, n + ".png"), "--view", "iso"] : []), path.join(HERE, n + ".sculta")]);
    if (!stdout.startsWith("OK")) throw new Error(`${n}: ${stdout}`);
  }
};
await Promise.all([work(), work(), work(), work()]);
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(all) + "\n");
console.log(`${names.length} props in public/props`);
