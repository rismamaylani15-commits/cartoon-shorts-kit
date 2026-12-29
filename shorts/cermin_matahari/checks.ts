// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the length of the voice, nobody pops in or out.
//   npx esbuild shorts/cermin_matahari/checks.ts --bundle --platform=node --outfile=out/cermin_matahari/checks.cjs --log-level=error && node out/cermin_matahari/checks.cjs
import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { FPS, camOf, poseOf, takeStats } from "../../kit/toon/player";
import { AWAY, END, FRAMES, SHOTS, START, T, cabinZ, lightAt } from "./film";
import { LEDGE, MIRRORS, PLAN, landY, ropeY } from "./sets";
let bad = 0;
const ok = (c: boolean, m: string) => { console.log(c ? "PASS" : "FAIL", m); if (!c) bad++; };
ok(!SHOTS.some((s) => s.cut), "no hard cut");
ok(FRAMES === Math.round(END * FPS), `${FRAMES} frames`);
// pathAt() hands out an aim at most 12 m away; over the valley the picture is 20 to 40 m deep, so its speed is measured at the land the lens really looks at
type C = ReturnType<typeof camOf>;
const deep = (i: number, c: C): C => { if (i !== 0 && i !== 4) return c; const v = c.target.map((x, j) => x - c.pos[j]), l = Math.hypot(...v), at = (d: number) => c.pos.map((x, j) => x + (v[j] / l) * d); let d = 1; while (d < 60 && at(d)[1] > landY(at(d)[0], at(d)[2])) d += 0.5; return { ...c, target: at(Math.max(d, 4)) as C["target"] }; };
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
const light = (t: number): P => { const q = lightAt(t).p; return [q[0], q[1], q[2]]; };
see("the man at his mirror", 0.6, 1.6, head(0)); see("grandpa looks up", 8.2, 9.3, head(3)); see("the cabin", 11.1, 12.3, (t) => [-4.4, ropeY(cabinZ(t)) - 1.8, cabinZ(t)]); see("the friend laughs", 14.3, 16.3, head(2)); see("he says nothing", 17.2, 17.9, head(1));
see("the mirrors arrive", 20.4, 21.2, on(13.5, LEDGE + 3.5, -36)); see("he turns the wheel", 22.2, 22.8, head(0)); see("the light lands", 25.0, 25.6, on(0.35, 0, -1)); see("they stand in it", 26.8, 28.0, head(4)); see("the light creeps away", 31.2, 32.9, light); see("the hat again", 34.3, 35.0, head(2)); see("the riddle", 35.8, 36.5, head(1));
see("the model", 37.8, 40.6, on(0.2, 0.86, -0.35)); see("the friend is dazzled", 41.6, 42.5, head(1)); see("the small mirror", 43.6, 46, on(-0.57, 1.59, -0.35)); see("he pokes it", 47.3, 47.9, on(-0.57, 1.59, -0.35)); see("the spot leaps", 48.7, 49.2, on(0.62, 2.28, -1.86)); see("the pupil", 50.2, 51.0, head(0)); see("the ceiling", 51.7, 52.3, on(0.35, 3.08, -0.6));
see("the old plan", 53.8, 55.4, on(PLAN[0], PLAN[1], PLAN[2])); see("the computer", 57.0, 57.4, on(-2.15, 1.16, -1.1)); see("three mirrors turn", 58.6, 59.2, on(...MIRRORS[1])); see("the light stays", 60.6, 62.8, on(0.35, 0, -2.8)); see("dark glasses", 64.2, 65.2, head(2)); see("the friend in front", 66.2, 70.2, head(0)); see("the hat on its plate", 66.2, 68.9, on(0.2, 0.7, 2.5));
// nobody pops in or out: a person walks, or moves house where the lens does not see it
SHOTS.forEach((s, i) => s.actors.forEach((a, k) => { let top = 0, when = 0; const seen: string[] = []; for (let f = 1; f < s.len * FPS; f++) { const t = f / FPS, p = poseOf(a, t - 1 / FPS), q = poseOf(a, t), d = Math.hypot(...p.hips.map((v, j) => (v - q.hips[j]) / 2)); if (d > 10) { for (const [w, v] of [[t - 1 / FPS, p], [t, q]] as const) { const c = camOf(SHOTS, i, w), K = new PerspectiveCamera(c.fov, 1080 / 1920, 0.01, 999); K.position.set(...c.pos); K.lookAt(...c.target); K.updateMatrixWorld(); const h: P = [v.hips[0] / 2, v.hips[1] / 2, v.hips[2] / 2], e = new Vector3(...h).applyMatrix4(K.matrixWorldInverse), n = e.clone().applyMatrix4(K.projectionMatrix); if (h[1] > AWAY / 2 && e.z < 0 && Math.abs(n.x) < 1.15 && Math.abs(n.y) < 1.1) seen.push(`${(START[i] + w).toFixed(1)} s, ${(-e.z).toFixed(0)} m away`); } } else if (d > top) { top = d; when = START[i] + t; } } const lim = i === 0 && k > 7 ? 0.5 : 0.27; ok(top < lim && !seen.length, `place ${i + 1}, person ${k + 1}: fastest ${top.toFixed(2)} m per frame at ${when.toFixed(1)} s ${seen.join(", ")}`); }));
const q = takeStats(SHOTS); ok(q.leaps >= 18 && q.leaps <= 32, `${q.leaps.toFixed(0)} leaps per minute, mean ${q.mean.toFixed(1)} px, move ${q.move.toFixed(2)} s, rest ${q.rest.toFixed(2)} s`);
process.exit(bad ? 1 : 0);
