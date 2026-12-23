// The realistic animals load, move without a jump and keep their eyes in their head: npm run test:animals:real
import assert from "node:assert/strict";
import fs from "node:fs";
import * as THREE from "three";
import { loadReal, realAnimal } from "./real_animals";

globalThis.fetch = (async (p: string) => (fs.existsSync(p) ? new Response(fs.readFileSync(p)) : new Response(null, { status: 404 }))) as never;
const index = JSON.parse(fs.readFileSync("public/animals/real/index.json", "utf8")) as Record<string, { clips: Record<string, { frames: number }> }>;
(async () => {
  await loadReal((p) => `public/${p}`);
  for (const [name, { clips }] of Object.entries(index)) {
    const a = realAnimal(name), D: Float32Array = a.render.dqs.data, one = new THREE.Vector3(), two = new THREE.Vector3();
    for (const [clip, { frames }] of Object.entries(clips)) {
      let last: Float32Array | undefined;
      const most = new Float32Array(D.length / 20); // the quickest step of each bone inside the clip
      for (let f = 0; f <= frames; f++) { // the last step goes over the seam
        a.at(clip, f);
        assert(D.every(Number.isFinite), `${name} ${clip} ${f}: a bone is lost`);
        if (last) for (let b = 0; b < most.length; b++) {
          const d = Math.hypot(...[0, 1, 2, 3].map((j) => D[b * 20 + j] - last![b * 20 + j]));
          assert(d < (name === "rat" ? 0.85 : 0.7), `${name} ${clip} ${f}: bone ${b} jumps by ${d.toFixed(2)}`); // the paw of a bounding cat and the toes of a hen flick by up to 0.63, the front foot of a running rat (6 steps a second) by 0.82
          if (f === frames) assert(d < most[b] + 0.05, `${name} ${clip}: bone ${b} jumps by ${d.toFixed(2)} where the clip starts again (${most[b].toFixed(2)} inside it)`);
          most[b] = Math.max(most[b], d);
        }
        last = Float32Array.from(D);
      }
    }
    for (let k = 0; k <= 4; k++) { a.at("idle", 0, { tail: 1.5, from: [Object.keys(clips).at(-1)!, 3, k / 4] }); assert(D.every(Number.isFinite), `${name}: the way between two clips`); }
    a.at("idle", 0);
    if (a.eyes.length) { a.updateMatrixWorld(true); one.setFromMatrixPosition(a.eyes[0].matrixWorld); two.setFromMatrixPosition(a.eyes[1].matrixWorld); const pos: Float32Array = a.render.base.geometry.attributes.position.array; let front = 0; for (let i = 2; i < pos.length; i += 3) front = Math.max(front, pos[i]); // it looks along +Z at rest
      assert((one.x + two.x) / 2 > front * 0.45 /* a toad's sit far back: 0.48 */ && one.distanceTo(two) < front * 0.35 && Math.abs(one.z + two.z) / 2 < front * 0.3 /* a head may be turned */, `${name}: its eyes are not in its head`); console.log(name, "eyes at", one.toArray().map((x) => +x.toFixed(3)), two.toArray().map((x) => +x.toFixed(3))); }
  }
  console.log(`realistic animals: PASS (${Object.keys(index).join(", ")})`);
})().catch((e) => { console.error(e); process.exit(1); });
