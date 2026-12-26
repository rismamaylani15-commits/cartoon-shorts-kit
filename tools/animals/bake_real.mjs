// THE REALISTIC ANIMALS, all from procedural-animals: its own fur, skin and eyes instead of a painted skin. This writes the individual once (<name>.animal)
// and, per clip, only what its bones do in every frame (dual quaternions), so any frame of a film can be drawn by itself.
//   npm run animals:real [name …]   → public/animals/real; in a film: await loadReal(url), realAnimal("cow")   (kit/toon/real_animals.ts)
import fs from "node:fs";
import { createAnimal, writeBake } from "procedural-animals";
import toad from "./toad.mjs";

const LION = { variant: "tawny", sex: "male", age: "adult", seed: 3 };
/** clip: [idle] or [a gear] or [stalk] */
const RECIPES = {
  cow: { species: "cow", opts: { seed: 3, quality: "high" }, clips: { idle: "idle", walk: "walk", run: "canter" } },
  cow_far: { species: "cow", opts: { seed: 3, quality: "crowd" }, clips: { idle: "idle" } }, // light, for a herd that fills a hill
  dog: { species: "dog", opts: { seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk", run: "canter" } },
  cat: { species: "cat", opts: { seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk", run: "bound" } },
  horse: { species: "horse", opts: { seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk", run: "canter" } },
  horse_far: { species: "horse", opts: { seed: 3, quality: "crowd" }, clips: { idle: "idle", walk: "walk", run: "canter" } }, // light, for long teams
  goat: { species: "goat", opts: { seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk" } },
  chicken: { species: "chicken", opts: { variant: "red", sex: "female", age: "adult", seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk" } },
  rooster: { species: "chicken", opts: { variant: "red", sex: "male", age: "adult", seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk" } },
  toad: { species: "frog", from: toad, opts: { variant: "bullfrog-pale", sex: "female", age: "adult", seed: 3, quality: "medium", overrides: { plump: 1.32, headWidth: 1.16 } }, clips: { idle: "idle", hop: "hop" } },
  pig: { species: "pig", opts: { seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk" } },
  rat: { species: "rat", opts: { variant: "wild", seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk", run: "gallop" } },
  lion: { species: "lion", opts: { ...LION, quality: "high" }, clips: { idle: "idle", walk: "walk", run: "gallop", stalk: "stalk" } },
};
const DIR = "public/animals/real", FPS = 30, K = 20, W = 20; // W floats a bone
fs.mkdirSync(DIR, { recursive: true });
const index = fs.existsSync(`${DIR}/index.json`) ? JSON.parse(fs.readFileSync(`${DIR}/index.json`, "utf8")) : {};
const find = (o, d = 0) => (!o || typeof o !== "object" || d > 3 ? null : o.oneshots ? o : Object.values(o).filter((x) => x && typeof x === "object" && !x.isObject3D && !ArrayBuffer.isView(x)).reduce((p, x) => p ?? find(x, d + 1), null));
for (const name of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(RECIPES)) {
  const r = RECIPES[name];
  if (!r) throw new Error(`no recipe "${name}", there are: ${Object.keys(RECIPES).join(", ")}`);
  const clips = {};
  for (const [clip, how] of Object.entries(r.clips)) {
    let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); // the same life every time
    const a = await createAnimal(r.from ?? r.species, { ...r.opts, worker: false, heading: Math.PI / 2 }), D = a.render.dqs.data, n = D.length, take = 90 + K;
    if (!Object.keys(clips).length) fs.writeFileSync(`${DIR}/${name}.animal`, Buffer.from(writeBake(a.data)));
    if (how !== "idle") a.move({ speed: how === "stalk" ? 0.45 : a.gears[how], heading: Math.PI / 2 });
    if (how === "stalk") a.play("attack");
    /** a stalking lion stays in the crouch of its attack and never charges */
    const live = () => { if (how === "stalk") for (const q of find(a).oneshots) if (q.name === "attack") q.tPhase = q.t - 1; a.update(1 / FPS); };
    for (let i = 0; i < 90; i++) live(); // up to speed first
    const x0 = a.position.x, z0 = a.position.z, all = new Float32Array(n * take);
    for (let f = 0; f < take; f++) { all.set(D, f * n); live(); }
    const goes = (a.position.x - x0) / take;
    // back on the spot: a shift (x, z) of a bone adds half of (shift · its rotation) to its dual part; and one sign for a bone all along
    for (let f = 0; f < take; f++) for (let o = f * n; o < (f + 1) * n; o += W) {
      const [x, y, z, w] = all.subarray(o, o + 4), tx = -x0 - goes * f, tz = -z0;
      all[o + 4] += 0.5 * (w * tx - tz * y); all[o + 5] += 0.5 * (tz * x - tx * z); all[o + 6] += 0.5 * (w * tz + tx * y); all[o + 7] -= 0.5 * (tx * x + tz * z);
      if (f && all[o - n] * x + all[o - n + 1] * y + all[o - n + 2] * z + all[o - n + 3] * w < 0) for (let k = 0; k < 8; k++) all[o + k] *= -1;
    }
    // the length after which it looks most like its start, and the last K frames melt into those before the start
    const gap = (L) => { let m = 0; for (const q of [0, 3]) for (let i = 0; i < n; i += W) for (let k = 0; k < 8; k++) m += Math.abs(all[(K + q) * n + i + k] - all[(K + q + L) * n + i + k]); return m; };
    const len = how === "idle" ? 90 : Array.from({ length: 74 }, (_, i) => i + 12).reduce((p, L) => (gap(L) < gap(p) * 0.97 ? L : p), 12), melt = Math.min(K, len >> 1);
    for (let j = len - melt; j < len; j++) for (let i = 0, u = (j - len + melt + 1) / (melt + 1); i < n; i++) all[(K + j) * n + i] += (all[(K + j - len) * n + i] - all[(K + j) * n + i]) * u;
    fs.writeFileSync(`${DIR}/${name}_${clip}.dq`, Buffer.from(all.buffer, K * n * 4, len * n * 4));
    clips[clip] = { frames: len, speed: +goes.toFixed(5) };
    console.log(name, clip, a.data.nV, "vertices", n / W, "bones", len, "frames", (goes * FPS).toFixed(2), "m/s");
    a.dispose();
  }
  index[name] = { species: r.species, quality: r.opts.quality, clips };
}
fs.writeFileSync(`${DIR}/index.json`, JSON.stringify(index));
