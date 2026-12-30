// kit/camera self-check:  npm run test:camera
import { cameraAt, cameraStats, pathAt, sCurve, swoop, type Station } from "./moves";
let fails = 0; const ok = (c: boolean, m: string) => { console.log(`${c ? "PASS" : "FAIL"}  ${m}`); if (!c) fails++; };
const A: Station = { f: 0, pos: [0, 1.5, 5], target: [0, 1.4, 0], fov: 40, creep: 0.03 };
const B: Station = { f: 60, pos: [0, 1.5, 2], target: [0, 1.5, 0], fov: 36, travel: 30 };
const C: Station = { f: 120, pos: [2, 1.5, 0], target: [0, 1.5, 0], fov: 36, travel: 40, orbit: true };
const st = [A, B, C], d = (p: number[], q: number[]) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
ok(d(cameraAt(st, 60).pos, B.pos) < 1e-9, "lands exactly on the station's frame");
ok(cameraAt(st, 29).pos[2] < 5 && cameraAt(st, 29).pos[2] > 4.6, "rests with a slow creep in before the flight");
let jump = 0; for (let f = 1; f < 140; f++) jump = Math.max(jump, d(cameraAt(st, f).pos, cameraAt(st, f - 1).pos)); 
ok(jump < 0.3, `no pops along the path (largest step ${jump.toFixed(3)})`);
ok(Math.abs(sCurve(0)) + Math.abs(sCurve(1) - 1) < 1e-12 && Math.abs(sCurve(0.01) - 0) < 1e-4, "S-curve starts and lands softly");
ok(Math.abs(d(cameraAt(st, 100).pos, [0, 1.5, 0]) - 2) < 0.05, "orbit keeps the distance to the target (no cut across)");
const s = cameraStats((f) => cameraAt(st, f), 150, []);
ok(s.flights === 2 && Math.abs(s.first - 1) < 0.25 && s.longest > 1.1, `stats: ${s.flights} flights, first at ${s.first.toFixed(2)} s, longest ${s.longest.toFixed(2)} s`);
const cut = cameraStats((f) => cameraAt([A, { ...B, travel: 0 }], f), 100, [60]);
ok(cut.flights === 0, "a cut is not a flight");
const P = [A, B, C, { f: 200, pos: [40, 3, 0], target: [400, 3, 0], fov: 50 } as Station];
ok(P.every((x) => d(pathAt(P, x.f).pos, x.pos) < 1e-9), "one take: passes every station on its frame");
let pj = 0, still = 0; for (let f = 1; f <= 200; f++) { const st2 = d(pathAt(P, f).pos, pathAt(P, f - 1).pos); pj = Math.max(pj, st2); if (st2 < 1e-6) still++; }
ok(pj < 0.7 && still <= 4, `one take: no pops (largest step ${pj.toFixed(3)}), ${still} still frames`);
ok(d(pathAt(P, 200).target, P[3].pos) <= 12 + 1e-9, "one take: a far target is pulled in to the look distance");
{ const L = P[P.length - 1].f, g = Array.from({ length: L + 18 }, (_, f) => swoop(P, f, undefined, true)); // the gliding camera (kit/toon/glide.ts)
  ok(g.every((v, f) => !f || f > L + 13 || v > g[f - 1]) && Math.abs(g[g.length - 1] - L) < 1e-6, "glide: forward in every frame, there at the end"); }
{ const w = Array.from({ length: P[P.length - 1].f + 18 }, (_, f) => swoop(P, f)); // as the reference: always forward, no jump, there at the end
  ok(w.every((v, f) => !f || v >= w[f - 1] - 1e-9) && Math.abs(w[w.length - 1] - P[P.length - 1].f) < 1e-6, "swoop: never goes back and ends on the last station");
  const s2 = w.slice(0, C.f + 1).map((_, f) => (f ? d(pathAt(P, w[f]).pos, pathAt(P, w[f - 1]).pos) : 0)); ok(Math.max(...s2) < 1.4, `swoop: no pops (largest step ${Math.max(...s2).toFixed(3)})`); }
{ const V = P.map((x) => (x === B ? { ...x, via: true } : x)), v = (f: number) => swoop(V, f) - swoop(V, f - 1), slow = Math.min(...Array.from({ length: 41 }, (_, i) => v(C.f - 25 + i)));
  ok(slow > 0 && swoop(V, C.f + 17) > B.f, "swoop: a via station is passed without a stop"); }
console.log(`RESULT: ${fails ? "FAIL" : "PASS"} (${fails} failed)`); process.exit(fails ? 1 : 0);
