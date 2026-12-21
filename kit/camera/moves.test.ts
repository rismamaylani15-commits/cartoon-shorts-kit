// kit/camera self-check:  npm run test:camera
import { cameraAt, cameraStats, sCurve, type Station } from "./moves";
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
console.log(`RESULT: ${fails ? "FAIL" : "PASS"} (${fails} failed)`); process.exit(fails ? 1 : 0);
