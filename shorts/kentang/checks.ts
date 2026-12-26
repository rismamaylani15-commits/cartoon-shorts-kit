// Kentang · CHECKS of RULES.md that can be measured (the take itself joins them with the full film).
//   npx esbuild shorts/kentang/checks.ts --bundle --platform=node --outfile=out/kentang/checks.cjs --log-level=error && node out/kentang/checks.cjs
import { readFileSync } from "node:fs";
import { BEDS } from "./sets";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
const S = 0.6, OFF = 0.6, plan = JSON.parse(readFileSync("public/city/index.json", "utf8")).countryside as { houses: number; streets: { width: number; pts: [number, number][] }[]; yards: number[][] };
ok(plan.houses >= 100, `${plan.houses} houses in the hamlet`);
/** metres from x, z to the edge of the nearest lane */
const lane = (x: number, z: number) => Math.min(...plan.streets.flatMap((s) => s.pts.slice(1).map((b, i) => { const a = s.pts[i], [ax, az, bx, bz] = [a[0] * S + OFF, a[1] * S, b[0] * S + OFF, b[1] * S], l = (bx - ax) ** 2 + (bz - az) ** 2 || 1, k = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); return Math.hypot(ax + (bx - ax) * k - x, az + (bz - az) * k - z) - (s.width * S) / 2; })));
const all = [...BEDS.map(([x, z, w, d]) => [x, z, 0, w, d]), ...plan.yards.map(([x, z, a, w, d]) => [x * S + OFF, z * S, a, w * S, d * S])];
let least = 99; for (const [x, z, a, w, d] of all) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const u = (w / 8) * i, v = (d / 8) * j; least = Math.min(least, lane(x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a))); }
ok(least > 0, `${all.length} potato beds, the nearest ends ${least.toFixed(2)} m from a lane`);
process.exit(bad ? 1 : 0);
