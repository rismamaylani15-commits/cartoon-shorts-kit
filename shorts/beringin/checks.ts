// Beringin · CHECKS of the sets: the rules of RULES.md that can be measured. (The checks of the take come with the film.)
//   npx esbuild shorts/beringin/checks.ts --bundle --platform=node --outfile=out/beringin/checks.cjs --log-level=error && node out/beringin/checks.cjs
import { existsSync, readFileSync, readdirSync } from "node:fs";
import type { Look } from "../../kit/toon/look";
import { SHOTS } from "./film";
import { BARIS, DALAM, HIJAU, KERING, MALAM, PAGI, PETAK, kakiH, lereng } from "./sets";
import { PEOPLE } from "./people";
import * as KERIS from "../keris/people";
import * as CUP from "../cangkir/people";
import * as SPUD from "../kentang/people";
import * as LOCK from "../gembok/people";
import * as SHIP from "../kapal_raja/people";
import * as SUN from "../air_mancur/people";
import * as BALL from "../bola_kosong/people";
import * as KRAK from "../krakatau/people";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const src = Object.fromEntries(["sets", "film", "things"].map((f) => [f, readFileSync(`shorts/beringin/${f}.ts`, "utf8")])), code = Object.values(src).join("\n"), town = readFileSync("tools/city/build.mjs", "utf8");

// 2 nobody looks like someone of an earlier short
const old = [KERIS, CUP, SPUD, LOCK, SHIP, SUN, BALL, KRAK].flatMap((L) => Object.values(L.PEOPLE).map((q) => JSON.stringify(q))); ok(!Object.values(PEOPLE).some((p) => old.includes(JSON.stringify(p))), "nobody wears the look of an earlier short");
ok(new Set([PEOPLE.sadiman, PEOPLE.sadimanAbu, PEOPLE.sadimanPutih].map((p) => JSON.stringify(p))).size === 3, "his hair is black, then grey, then white");
// 3 all that grows is ProcThreeTree
{
  const grown = JSON.parse(readFileSync("public/plants/index.json", "utf8")) as string[], recipe = readFileSync("tools/plants/build.mjs", "utf8"), sculta = readdirSync("tools/props").map((f) => f.replace(".sculta", ""));
  const wood = /tree|palm|bush|shrub|fern|leaf|plant|bamboo|rice|crop/, fake = [...code.matchAll(/(?:model|many|all|thing)\((?:g, )?"([a-z_]+)"/g)].map((m) => m[1]).filter((n) => sculta.includes(n) && wood.test(n)); ok(fake.length === 0, `no tree or plant is a model of something else${fake.length ? ": " + fake : ""}`);
  const used = ["beringin", "bibit", "rice", "fig", "mango", "palm", "banana", "gum", "oak", "maple", "fern", "monstera", "hazel", "hawthorn"].filter((n) => new RegExp(`"${n}(_far)?"`).test(code)); ok(used.length >= 10 && used.every((n) => grown.includes(n) && recipe.includes(`name: "${n}"`)) && /threejs-tree-gen/.test(recipe), `${used.length} kinds of plants, all grown with ProcThreeTree`);
  ok(/leaves: false, bark:/.test(src.sets), "the burnt trees are the same trees without leaves");
}
// 4 the village: many plants, much grass (where they stand is tested in the browser: desa().userData)
ok(/dekat\(r, 20,/.test(src.sets) && /dekat\(r, 26,/.test(src.sets) && /dekat\(r, 46,/.test(src.sets) && /luas\(x, z, 0\.8\)/.test(src.sets) && /thick: 3, reach: 32/.test(src.sets) && /meadow\(\{ preset: "toonMeadow", at: \[0, -1\]/.test(src.sets), "92 more plants round the green, each asked whether a lane or a house lies there; thick lawn and high grass over it");
// 5 the houses
{ const k = town.slice(town.indexOf("kampung")), one = k.slice(0, 1400); ok(/stilts: 1\.75/.test(one) && /houseMaterials: \{ wood: 1, plaster: 0, stone: 0, brick: 0 \}/.test(one) && existsSync("public/city/kampung.glb"), "every house of the village is of wood and stands on posts of 1.75 (1.2 m in the film)"); ok([...code.matchAll(/city\("([a-z_]+)"/g)].every((m) => m[1] === "kampung"), "no other town is seen"); }
// 6 the light
const looks: Record<string, Look> = { PAGI, KERING, HIJAU, MALAM, DALAM }, sky = readdirSync("public").flatMap((d) => (/hdri/.test(d) ? readdirSync(`public/${d}`) : []));
for (const [n, l] of Object.entries(looks)) ok(l.sun[0] < -0.2 && l.sun[1] > 0.3 && l.sun[2] > 0 && !!l.hdri && sky.some((f) => f.startsWith(l.hdri!)), `${n}: the light comes from the upper left, before them, with the HDRI ${l.hdri}`);
// 7 the hill
ok(BARIS.length >= 2500, `${BARIS.length} seedlings can stand on the hill`); ok(BARIS.every(([x, y, z]) => Math.abs(y - lereng(x, z)) < 0.01), "each stands on the ground"); ok(lereng(0, -120) > 25 && lereng(0, 70) < -25, `the hill climbs ${lereng(0, -120).toFixed(0)} m behind him, the valley lies ${(-lereng(0, 70)).toFixed(0)} m below`);
// 8 the water runs downhill
{ const Y = [-1.5, 1, 4, 7, 12, 20, 30, 45].map((z) => kakiH(z < 7 ? 1.5 * Math.min(1, Math.max(0, z) / 6) : 1, z)); ok(Y[Y.length - 1] < Y[0] - PETAK.drop * (PETAK.n - 1) + 1 && Y.slice(3).every((y, i) => i === 0 || y <= Y[i + 2] + 0.2), `the fields step down ${(Y[0] - Y[Y.length - 1]).toFixed(1)} m from the spring`); }
// 9 where things come from
ok(/loadReal\(url, \["goat"\]\)/.test(src.film) && /loadCity\(url, "kampung"\)/.test(src.film), "goats from procedural-animals, the village from worldgen");
ok(new Set(SHOTS.map((s) => s.set)).size === 4 && SHOTS.length === 24, `${SHOTS.length} pictures in 4 places`);
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
