// npm run test:hdri: every look of the kit names a photographed place that is baked, and its brightest light stands over the look's sun.
import { existsSync, readFileSync } from "node:fs";
import * as LOOKS from "./look";
import type { Look, V3 } from "./look";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const index = JSON.parse(readFileSync("public/hdri/index.json", "utf8")) as Record<string, { sh: V3[]; key: V3 }>;
for (const n of ["DAY", "DUSK", "CABIN", "EMBER", "NIGHT", "ROOM", "SUNSET"] as const) {
  const l: Look = LOOKS[n], e = index[l.hdri ?? ""];
  if (!e) { ok(false, `${n}: no baked HDRI "${l.hdri}"`); continue; }
  // the shader turns a direction of the world into the picture: the sun must land on the picture's key
  const a = LOOKS.envTurn(e.key, l.sun), c = Math.cos(a), s = Math.sin(a), [x, z] = [l.sun[0] * c - l.sun[2] * s, l.sun[0] * s + l.sun[2] * c], off = Math.abs(Math.atan2(z * e.key[0] - x * e.key[2], x * e.key[0] + z * e.key[2]));
  ok(existsSync(`public/hdri/${l.hdri}.jpg`) && e.sh.length === 9 && off < 1e-6, `${n}: ${l.hdri}, its light ${((off * 180) / Math.PI).toFixed(1)} degrees from the sun`);
}
const mid = LOOKS.mixLook(LOOKS.DAY, LOOKS.NIGHT, 0.5);
ok(mid.hdriK === 0, "one place fades out before the next fades in");
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
