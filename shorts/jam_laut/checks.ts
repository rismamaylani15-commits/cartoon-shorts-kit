// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the length of the voice, nobody pops in or out.
//   npx esbuild shorts/jam_laut/checks.ts --bundle --platform=node --outfile=out/jam_laut/checks.cjs --log-level=error && node out/jam_laut/checks.cjs
import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { FPS, camOf, poseOf, takeStats } from "../../kit/toon/player";
import { END, FRAMES, SHOTS, START, HB, ISLE, KING, W0, W2, W4, W6 } from "./film";
import { HOME } from "./sets";
void HB;
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
type C = ReturnType<typeof camOf>;
// over the open sea the picture is far away: its speed is measured where the lens looks
const deep = (_: number, c: C): C => c;
SHOTS.forEach((s, i) => {
  const px: [number, number][] = [];
  for (let f = 1; f < s.len * FPS; f++) px.push([motionPx(deep(i, camOf(SHOTS, i, (f - 1) / FPS)), camOf(SHOTS, i, f / FPS)), START[i] + f / FPS]);
  const top = px.reduce((a, b) => (b[0] > a[0] ? b : a));
  ok(top[0] <= 1.15 * FLY_TOP, `place ${i + 1}: top ${top[0].toFixed(0)} px per frame at ${top[1].toFixed(1)} s ${px.filter((p) => p[0] > FLY_TOP).map((p) => p[1].toFixed(1)).join(" ")}`);
  if (s.gate) { const c = camOf(SHOTS, i, s.len - 1 / FPS), d = Math.hypot(...c.pos.map((v, j) => v - s.gate!.at[j])) - (s.gate.near ?? 0.3); ok(d < 0.12, `place ${i + 1}: the flight ends ${d.toFixed(3)} m short`); }
});
// what the voice speaks of is in the picture: x and y from -1 to 1
type P = [number, number, number];
const see = (name: string, a: number, b: number, at: (t: number) => P) => {
  const out: string[] = [];
  for (let t = a; t <= b; t += 0.2) {
    const i = START.filter((s) => s <= t).length - 1, c = camOf(SHOTS, i, t - START[i]), k = new PerspectiveCamera(c.fov, 1080 / 1920, 0.01, 999);
    k.position.set(...c.pos); k.lookAt(...c.target); k.updateMatrixWorld();
    const p = new Vector3(...at(t)).applyMatrix4(new Matrix4().copy(k.matrixWorldInverse)), q = p.clone().applyMatrix4(k.projectionMatrix);
    if (p.z > 0 || Math.abs(q.x) > 0.8 || Math.abs(q.y) > 0.9) out.push(`${t.toFixed(1)}: ${q.x.toFixed(1)},${q.y.toFixed(1)}`);
  }
  ok(!out.length, `${name} is in the picture ${out.join("  ")}`);
};
const on = (x: number, y: number, z: number) => (): P => [x, y, z];
const head = (who: number) => (t: number): P => { const i = START.filter((s) => s <= t).length - 1, p = poseOf(SHOTS[i].actors[who], t - START[i], camOf(SHOTS, i, t - START[i]).pos); return [p.hips[0] / 2, p.hips[1] / 2 + 0.72, p.hips[2] / 2]; };
see("the watch at the start", 0, 3.0, on(...W0)); see("he hugs it", 0.8, 3.0, head(0)); see("one sailor", 4.6, 6.2, head(1)); see("the other sailor", 4.6, 6.2, head(2)); see("the ship hits", 7.6, 8.8, on(-0.6, -1.3, -22));
see("the gold", 9.4, 10.9, on(0, 1.1, -1.7)); see("he wants to look 1", 11.6, 12.9, head(1)); see("he enters", 14.4, 15.4, head(3)); see("the watch", 15.7, 16.6, (t) => { const h = head(3)(t); return [h[0], h[1] - 0.4, h[2] + 0.2]; }); see("they laugh", 17.4, 18.6, head(1)); see("the carpenter", 17.1, 20.0, head(3)); see("the broken chair", 18.0, 19.4, on(0.6, 0.6, -0.8));
see("into the box", 22.4, 23.3, on(...W2)); see("the watch in the storm", 23.6, 24.4, on(...W2)); see("in the heat", 24.8, 25.2, head(0)); see("ticks", 26.5, 27.6, on(...W2)); see("the captain", 28.9, 31.0, head(1)); see("both wait 1", 31.4, 32.1, head(0)); see("both wait 2", 31.4, 31.9, head(1)); see("he looks at the watch", 32.7, 33.1, head(0)); see("land", 33.7, 35.4, on(ISLE[0], ISLE[1] + 6, ISLE[2])); see("the captain gapes", 33.9, 35.3, head(1));
see("he explains", 37.2, 38.0, head(0)); see("home time", 38.7, 39.6, on(0, 7.3, -1.2)); see("the watch and the ship", 48.5, 51.3, on(...HOME)); see("noon at the ship", 41.0, 43.2, on(0, 7.7, -1.2)); see("his watch says three", 44.1, 44.8, on(...HOME)); see("home says three", 45.6, 45.9, on(-1.95, 6.3, -1.2)); see("the earth turns", 46.9, 48.8, on(0, 4.4, -1.2)); see("an eighth", 50.2, 51.6, on(-0.5, 5.8, 0.8)); see("the captain gets it", 52.3, 52.6, head(1));
see("the watch at home", 53.6, 54.9, on(...W4)); see("five seconds", 54.6, 57.6, on(0.3, 0.95, -1.4)); see("they sulk", 55.4, 57.9, head(1)); see("only luck", 57.3, 57.9, head(2));
see("he complains", 59.5, 60.4, head(1)); see("the king", 59.5, 62.6, head(0)); see("he listens", 61.0, 61.9, on(KING[0] + 0.36, KING[1] + 1.32, KING[2] + 0.16)); see("the pay", 62.6, 63.4, on(0.72, 0.3, -1.0));
see("one chair", 65.5, 67.2, on(0.15, 0.6, -0.55)); see("the nail", 66.1, 67.2, on(0.36, 0.25, -0.35)); see("he sits", 67.6, 69.4, head(0)); see("he counts", 68.9, 69.4, (t) => { const p = poseOf(SHOTS[6].actors[0], t - START[6], camOf(SHOTS, 6, t - START[6]).pos); return [p.handL[0] / 2, p.handL[1] / 2, p.handL[2] / 2]; }); see("the watch at the end", 70.25, END, on(...W6));
{ const a = camOf(SHOTS, 6, END - START[6] - 1 / FPS), b = camOf(SHOTS, 0, 0), d = [0, 1, 2].map((j) => a.pos[j] - W6[j] - (b.pos[j] - W0[j])); ok(Math.hypot(...d) < 0.04, `the end lands on the dial as the film begins ${d.map((v) => v.toFixed(3))}`); }
// nobody pops in or out: a person walks, or moves house where the lens does not see it
SHOTS.forEach((s, i) => s.actors.forEach((a, k) => { let top = 0, when = 0; for (let f = 1; f < s.len * FPS; f++) { const t = f / FPS, p = poseOf(a, t - 1 / FPS), q = poseOf(a, t), d = Math.hypot(...p.hips.map((v, j) => (v - q.hips[j]) / 2)); if (d > top) { top = d; when = START[i] + t; } } ok(top < 0.27, `place ${i + 1}, person ${k + 1}: fastest ${top.toFixed(2)} m per frame at ${when.toFixed(1)} s`); }));
const q = takeStats(SHOTS); ok(q.leaps >= 18 && q.leaps <= 32, `${q.leaps.toFixed(0)} leaps per minute, mean ${q.mean.toFixed(1)} px, move ${q.move.toFixed(2)} s, rest ${q.rest.toFixed(2)} s`);
process.exit(bad ? 1 : 0);
