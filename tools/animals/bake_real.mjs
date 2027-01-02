// THE REALISTIC ANIMALS, all from procedural-animals: its own fur, skin and eyes instead of a painted skin. This writes the individual once (<name>.animal)
// and, per clip, only what its bones do in every frame (dual quaternions), so any frame of a film can be drawn by itself.
//   npm run animals:real [name …]   → public/animals/real; in a film: await loadReal(url), realAnimal("cow")   (kit/toon/real_animals.ts)
import fs from "node:fs";
import { createAnimal, writeBake } from "procedural-animals";
import "../../kit/toon/pigeon.mjs";
import toad from "./toad.mjs";
import camel from "./camel.mjs";

const LION = { variant: "tawny", sex: "male", age: "adult", seed: 3 };
/** clip: idle, a gear, stalk, or something it does on the spot (STILL) */
const STILL = ["rear", "eat", "sleep", "attack", "flap", "sit", "greet"];
const RECIPES = {
  cow: { species: "cow", opts: { seed: 3, quality: "high" }, clips: { idle: "idle", walk: "walk", run: "canter" } },
  cow_far: { species: "cow", opts: { seed: 3, quality: "crowd" }, clips: { idle: "idle" } }, // light, for a herd that fills a hill
  dog: { species: "dog", opts: { seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk", run: "canter" } },
  // a big, long-haired, dark water dog with hanging ears; greet: it wags all over; lunge: one push with the head, out of watch and back into it
  newfoundland: { species: "dog", opts: { variant: "retriever", sex: "male", age: "adult", seed: 3, quality: "medium", overrides: { colour: "chocolate", tailType: "brush", furK: 1.5, ruff: 0.8, headW: 1.2, muzzle: 0.84, muzzleDepth: 1.16, stop: 1, flews: 0.7, dome: 0.8, eyeK: 1.55, eyeRound: 0.7, boneK: 1.4, pawK: 1.3, tailBrush: 1.3 } }, clips: { idle: "idle", walk: "walk", run: "canter", sit: "sit", greet: "greet", eat: "eat", lunge: { how: "attack", look: [1.2, 0.6, 0], once: 30 }, watch: { how: "idle", look: [1.6, 0.8, 0] }, left: { how: "idle", look: [0.4, 0.8, -1.4] }, right: { how: "idle", look: [0.4, 0.8, 1.4] } } },
  cat: { species: "cat", opts: { seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk", run: "bound" } },
  horse: { species: "horse", opts: { seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk", run: "canter" } },
  horse_far: { species: "horse", opts: { seed: 3, quality: "crowd" }, clips: { idle: "idle", walk: "walk", run: "canter" } }, // light, for long teams
  goat: { species: "goat", opts: { seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk" } },
  chicken: { species: "chicken", opts: { variant: "red", sex: "female", age: "adult", seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk" } },
  rooster: { species: "chicken", opts: { variant: "red", sex: "male", age: "adult", seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk" } },
  // slow: a rat shown far bigger than life moves as a bigger animal does, and its steps last long enough for 30 pictures a second
  rat_giant: { species: "rat", slow: 0.5, opts: { variant: "agouti", sex: "male", age: "adult", seed: 5, quality: "high" }, clips: { idle: "idle", walk: "walk", run: "trot", rear: "rear", eat: "eat", sleep: "sleep" } },
  // watch, left, right, down: it keeps its eyes on a point [ahead, up, to its right] m; peck: one strike of the bill straight ahead, out of watch and back into it
  pigeon: { species: "pigeon", opts: { seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk", eat: "eat", watch: { how: "idle", look: [1, 0.3, 0] }, left: { how: "idle", look: [0.25, 0.3, -1] }, right: { how: "idle", look: [0.25, 0.3, 1] }, peck: { how: "attack", look: [1, 0.3, 0], once: 28 }, flap: { how: "flap", look: [1, 0.3, 0] } } },
  // it swims in the water of the bake; its middle stays at the origin. A sprint out of the water looks like a fish that flaps on a deck
  clownfish: { species: "fish", swims: 2, opts: { variant: "clownfish", seed: 3, quality: "medium" }, clips: { idle: "scull", swim: "cruise", flap: "sprint" } },
  // eat: it roots in the ground; watch: it keeps its snout to the lens [ahead, up, to its right] m
  sow: { species: "pig", opts: { variant: "landrace", sex: "female", age: "adult", seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk", run: "trot", eat: "eat", watch: { how: "idle", look: [1.6, 0.75, 0] }, left: { how: "idle", look: [0.5, 0.75, -1.4] }, right: { how: "idle", look: [0.5, 0.75, 1.4] } } },
  pig_far: { species: "pig", opts: { variant: "landrace", sex: "female", age: "adult", seed: 3, quality: "crowd" }, clips: { idle: "idle", walk: "walk", run: "trot" } }, // light, for the drove
  // a dromedary; reach: it holds its nose to something ahead of it, high up
  camel: { species: "deer", from: camel, opts: { seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk", eat: "eat", watch: { how: "idle", look: [1.6, 1.2, 0] }, left: { how: "idle", look: [0.5, 1.2, -1.4] }, right: { how: "idle", look: [0.5, 1.2, 1.4] }, reach: { how: "idle", look: [1.5, 2.3, 0] } } },
  toad: { species: "frog", from: toad, opts: { variant: "bullfrog-pale", sex: "female", age: "adult", seed: 3, quality: "medium", overrides: { plump: 1.32, headWidth: 1.16 } }, clips: { idle: "idle", hop: "hop" } },
  pig: { species: "pig", opts: { seed: 3, quality: "medium" }, clips: { idle: "idle", walk: "walk" } },
  // two more cats with a coat of their own; sit: upright, the tail round its paws; stalk: the crouched creep before the pounce
  cat_ginger: { species: "cat", opts: { variant: "ginger", seed: 5, quality: "medium" }, clips: { idle: "idle", walk: "walk", sit: "sit", stalk: "stalk" } },
  cat_tuxedo: { species: "cat", opts: { variant: "tuxedo", seed: 4, quality: "medium" }, clips: { idle: "idle", walk: "walk", sit: "sit" } },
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
  for (const [clip, c] of Object.entries(r.clips)) {
    const { how, look, once } = typeof c === "string" ? { how: c } : c;
    let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); // the same life every time
    const a = await createAnimal(r.from ?? r.species, { ...r.opts, worker: false, heading: Math.PI / 2, ...(r.swims && { water: () => 2 * r.swims, ground: () => -9, position: { x: 0, y: r.swims, z: 0 } }) }), D = a.render.dqs.data, n = D.length, take = 90 + K;
    if (!Object.keys(clips).length) fs.writeFileSync(`${DIR}/${name}.animal`, Buffer.from(writeBake(a.data)));
    if (look) { a.lookAt({ x: a.position.x + look[0], y: look[1], z: a.position.z + look[2] }); find(a).idleList = [["tailFlick", 1, 0.4]]; } // no preening while it looks
    if (STILL.includes(how)) once || a.play(how, how === "flap" ? { duration: 1e6 } : { loop: true }); // a looped flap ends in Infinity - Infinity on the ground
    else if (how !== "idle") a.move({ speed: how === "stalk" ? 0.45 : a.gears[how], heading: Math.PI / 2 });
    if (how === "stalk") a.play("attack");
    /** a stalking lion stays in the crouch of its attack and never charges */
    const live = () => { if (how === "stalk") for (const q of find(a).oneshots) if (q.name === "attack") q.tPhase = q.t - 1; a.update((r.slow ?? 1) / FPS); };
    for (let i = 0; i < ((how === "sleep" || how === "sit" ? 300 : 90) / (r.slow ?? 1)); i++) live(); // up to speed first
    const x0 = a.position.x, y0 = r.swims ? a.position.y : 0, z0 = a.position.z, all = new Float32Array(n * take);
    for (let f = 0; f < take; f++) { if (once && f === K) a.play(how); all.set(D, f * n); live(); }
    const goes = (a.position.x - x0) / take;
    // back on the spot: a shift (x, z) of a bone adds half of (shift · its rotation) to its dual part; and one sign for a bone all along
    for (let f = 0; f < take; f++) for (let o = f * n; o < (f + 1) * n; o += W) {
      const [x, y, z, w] = all.subarray(o, o + 4), tx = -x0 - goes * f, ty = -y0, tz = -z0;
      all[o + 4] += 0.5 * (w * tx + ty * z - tz * y); all[o + 5] += 0.5 * (w * ty + tz * x - tx * z); all[o + 6] += 0.5 * (w * tz + tx * y - ty * x); all[o + 7] -= 0.5 * (tx * x + ty * y + tz * z);
      if (f && all[o - n] * x + all[o - n + 1] * y + all[o - n + 2] * z + all[o - n + 3] * w < 0) for (let k = 0; k < 8; k++) all[o + k] *= -1;
    }
    // the length after which it looks most like its start, and the last K frames melt into those before the start
    const gap = (L) => { let m = 0; for (const q of [0, 3]) for (let i = 0; i < n; i += W) for (let k = 0; k < 8; k++) m += Math.abs(all[(K + q) * n + i + k] - all[(K + q + L) * n + i + k]); return m; };
    const len = once ? once : how === "idle" || STILL.includes(how) ? 90 : Array.from({ length: 74 }, (_, i) => i + 12).reduce((p, L) => (gap(L) < gap(p) * 0.97 ? L : p), 12), melt = once ? 5 : Math.min(K, len >> 1);
    for (let j = len - melt; j < len; j++) for (let i = 0, u = (j - len + melt + 1) / (melt + 1); i < n; i++) all[(K + j) * n + i] += (all[(K + j - len) * n + i] - all[(K + j) * n + i]) * u;
    if (!all.every(Number.isFinite)) throw new Error(`${name} ${clip}: a bone is lost`);
    fs.writeFileSync(`${DIR}/${name}_${clip}.dq`, Buffer.from(all.buffer, K * n * 4, len * n * 4));
    clips[clip] = { frames: len, speed: +goes.toFixed(5) };
    console.log(name, clip, a.data.nV, "vertices", n / W, "bones", len, "frames", (goes * FPS).toFixed(2), "m/s");
    a.dispose();
  }
  index[name] = { species: r.species, quality: r.opts.quality, clips };
}
fs.writeFileSync(`${DIR}/index.json`, JSON.stringify(index));
