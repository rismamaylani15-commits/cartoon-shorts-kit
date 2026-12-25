// The vehicles and heavy machines of the toon look, from threejs-worldgen (package threejs-vehicles, github.com/AskAlice/threejs-worldgen, Apache-2.0)
// → public/vehicles/<name>.glb + index.json. kit/toon/models.ts loads them next to the Sculta things; they keep their own clean paint, without a Material Maker coat.
//   node tools/vehicles/build.mjs [name ...]      no names = all
// The source is fetched at one fixed commit (the npm release has no tractor yet). +Z is the front, the ground is y = 0, metres.
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { helicopter } from "./helicopter.mjs";
import { warship } from "./warship.mjs";

/** type, params and seed go to buildVehicle(); color = the body paint (left out: the first of the model's own palette) */
const VEHICLES = [
  { name: "tractor", type: "tractor", params: { cab: "rops", family: "red" }, seed: 3 },
  { name: "farm_tractor", type: "tractor", params: { cab: "cab", family: "green", implement: "plough" }, seed: 5 },
  { name: "tank_truck", type: "truck", params: { body: "tractor", trailer: "tanker", sleeper: false }, seed: 4, color: "#d8482c" },
  { name: "machine_truck", type: "truck", params: { trailer: "flatbed", load: "machinery" }, seed: 6, color: "#e0a32a" },
  { name: "pipe_truck", type: "truck", params: { trailer: "flatbed", load: "pipes" }, seed: 8, color: "#3f7fa8" },
  { name: "box_truck", type: "truck", params: { body: "rigid", trailer: "box" }, seed: 2, color: "#3f8f7c" },
  { name: "pickup", type: "pickup", params: { style: "fullSize", cab: "regular", bed: "long", painted: true }, seed: 7, color: "#3f8f7c" },
  { name: "car", type: "car", params: { style: "vintage" }, seed: 1, color: "#c8452e" },
  { name: "van", type: "car", params: { style: "van" }, seed: 3, color: "#e9dfc8" },
  { name: "bus", type: "car", params: { style: "bus" }, seed: 2, color: "#e0a32a" },
  { name: "diesel_loco", type: "train", params: { car: "locomotive", traction: "diesel" }, seed: 2, color: "#c8452e" },
  /** our own, from worldgen's mesh builder: helicopter.mjs */
  { name: "helicopter", type: "helicopter", params: {}, seed: 1 },
  /** our own as well: warship.mjs */
  { name: "warship", type: "warship", params: {}, seed: 1 },
  { name: "fishing_boat", type: "fishing-boat", params: { outriggers: true }, seed: 2, color: "#3f7fa8" },
];
const COMMIT = "625146f", ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "../.."), SRC = path.join(ROOT, "out/worldgen"), OUT = path.join(ROOT, "public/vehicles");
const git = (...a) => execFileSync("git", ["-C", SRC, ...a], { stdio: ["ignore", "pipe", "inherit"] });
if (!fs.existsSync(path.join(SRC, "packages/vehicles/src/models.ts"))) {
  fs.mkdirSync(path.dirname(SRC), { recursive: true });
  execFileSync("git", ["clone", "-q", "--filter=blob:none", "--no-checkout", "https://github.com/AskAlice/threejs-worldgen.git", SRC], { stdio: "inherit" });
  git("sparse-checkout", "set", "packages/vehicles/src", "packages/biomes/src");
  git("checkout", "-q", COMMIT);
}
await build({
  stdin: { contents: `export { buildVehicle } from "./models.ts"; export { MeshBuilder, paint } from "./mesh.ts"; export * as kit from "./kit.ts";`, resolveDir: path.join(SRC, "packages/vehicles/src") }, outfile: path.join(ROOT, "out/worldgen_vehicles.mjs"), bundle: true, format: "esm", platform: "node", logLevel: "error",
  external: ["three"], alias: { "threejs-biomes": path.join(SRC, "packages/biomes/src/noise.ts"), "three/webgpu": "three" },
});
const W = await import(pathToFileURL(path.join(ROOT, "out/worldgen_vehicles.mjs")));

const buildVehicle = (type, params, seed) => (type === "helicopter" ? helicopter(W) : type === "warship" ? warship(W) : W.buildVehicle(type, params, seed));

globalThis.FileReader ??= class { readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onloadend(); }); } }; // the exporter wants the browser's
const hex = (c) => "#" + c.getHexString();
/** painted steel, bare metal, rubber, glass */
const material = (kind, c) => Object.assign(new THREE.MeshStandardMaterial({ color: c, metalness: kind === "chrome_metal" ? 1 : 0, roughness: kind === "glass" ? 0.15 : kind === "chrome_metal" ? 0.35 : 0.8 }), { name: kind });
/** one mesh for each colour and finish of a part */
const split = ({ position, normal, color, style, index }, body) => {
  const sets = new Map(), c = new THREE.Color();
  for (let t = 0; t < index.length; t += 3) {
    const v = index[t], own = style[3 * v] < 0.5, f = Math.round(style[3 * v + 2]);
    c.setRGB(color[3 * v], color[3 * v + 1], color[3 * v + 2]);
    if (!own) c.multiply(body);
    const kind = f === 1 ? "glass" : f === 2 || f === 3 ? "chrome_metal" : f === 4 ? "rubber" : "truck_paint", k = kind + hex(c);
    if (!sets.has(k)) sets.set(k, { kind, c: c.clone(), p: [], n: [] });
    const s = sets.get(k);
    for (let j = 0; j < 3; j++) { const i = 3 * index[t + j]; s.p.push(position[i], position[i + 1], position[i + 2]); s.n.push(normal[i], normal[i + 1], normal[i + 2]); }
  }
  return [...sets.values()].map(({ kind, c: col, p, n }) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
    return new THREE.Mesh(mergeVertices(g), material(kind, col));
  });
};
const want = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
for (const { name, type, params, seed, color } of VEHICLES) {
  if (want.length && !want.includes(name)) continue;
  const m = buildVehicle(type, params, seed), g = new THREE.Group(), body = new THREE.Color(color ?? m.palette[0]), list = m.parts.map((part) => ({ part, z: 0, pre: "" }));
  if (params.trailer && params.body !== "rigid") {
    const t = buildVehicle(type, { ...params, piece: "trailer", slot: 0, trailers: 1 }, seed); // hangs with its kingpin on the fifth wheel
    list.push(...t.parts.map((part) => ({ part, z: m.hitch.coupling - t.hitch.kingpin, pre: "trailer_" })));
  }
  let tris = 0;
  for (const { part, z, pre } of list) {
    const meshes = split(part.mesh, body); tris += part.mesh.index.length / 3;
    part.mounts.forEach((q, i) => {
      // the mount steers, the part inside it rolls: drive() in models.ts turns both
      const mount = new THREE.Group(), roll = new THREE.Group(); mount.name = `${pre}${part.name}_mount_${i}`; roll.name = `${pre}${part.name}_${i}`;
      mount.position.set(q.position[0], q.position[1], q.position[2] + z); mount.rotation.set(...(q.rotation ?? [0, 0, 0]), "YXZ");
      if (q.steer) mount.userData.steer = q.steer;
      if (q.spin) roll.userData.spin = q.spin;
      meshes.forEach((me) => roll.add(me.clone()));
      g.add(mount.add(roll));
    });
  }
  const glb = Buffer.from(await new GLTFExporter().parseAsync(g, { binary: true }));
  fs.writeFileSync(path.join(OUT, name + ".glb"), glb);
  console.log(`${name}: ${new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()).toArray().map((v) => v.toFixed(2)).join(" x ")} m, ${tris} triangles, ${(glb.length / 1e6).toFixed(2)} MB`);
}
fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify(VEHICLES.map((v) => v.name)) + "\n");
