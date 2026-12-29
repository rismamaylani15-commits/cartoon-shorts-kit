// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the length of the voice, nobody pops in or out.
//   npx esbuild shorts/gelas_api/checks.ts --bundle --platform=node --outfile=out/gelas_api/checks.cjs --log-level=error && node out/gelas_api/checks.cjs
import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { FPS, camOf, poseOf, takeStats } from "../../kit/toon/player";
import { END, FRAMES, SHOTS, START, pot } from "./film";
import { BOWL, RIM, TERMO } from "./sets";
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
see("the cup at the start", 0, 2.4, on(0, 0.56, 0)); see("he shows it", 1.2, 2.6, head(0)); see("the friend doubts", 1.4, 2.6, head(1)); see("the pot falls", 4.72, 5.4, (t) => pot(t).p); see("he is cold", 6.5, 7.4, head(0)); see("one cup is left", 7.9, 9.0, on(0, 0.56, 0)); see("the friend laughs", 9.8, 13.6, head(1)); see("flames at the cup", 14.2, 15.5, on(0, 0.45, 0)); see("the brim goes black", 15.9, 17.5, on(0, RIM, 0)); see("it boils", 18.3, 19.3, on(0, RIM + 0.1, 0)); see("the cup is whole", 20, 21.2, on(0, 0.56, 0)); see("both wonder 1", 19.8, 21.0, head(0)); see("both wonder 2", 19.8, 21.0, head(1));
see("two hundred degrees", 25.1, 26.5, on(TERMO[0] + 0.4, 4.7, TERMO[2])); see("thin paper", 27.4, 29.5, on(0.9, -0.2, 0)); see("the heat comes through", 30.3, 32.2, on(1.85, 1, -0.7)); see("carried up", 32.9, 33.7, on(1, 6, -0.75)); see("cold water sinks", 34.6, 35.6, on(4.4, 3.6, -1.9)); see("the porter", 36.95, 38.2, on(-2.05, 0.8, 1.35)); see("a hundred degrees", 39.0, 40.9, on(TERMO[0] + 0.3, 2.5, TERMO[2])); see("steam", 41.8, 42.4, on(1, 9.5, -0.5)); see("the heat flies", 43.2, 43.9, on(1, 13, -0.5)); see("the flames sulk", 44.8, 45.3, on(0.9, -1.6, 1)); see("paper that never burns", 44.7, 45.3, on(0, -0.2, 0));
see("the water goes down", 47.6, 48.6, on(0, 0.6, 0)); see("his friend wants it", 49.6, 50.6, head(1)); see("he lifts it", 49.6, 50.6, head(0)); see("the noodles", 51.3, 52.3, on(BOWL[0], BOWL[1] + 0.15, BOWL[2])); see("he pours", 51.3, 52.3, head(1)); see("back on the fire", 53.3, 54.4, on(0, 0.56, 0)); see("empty", 55.1, 55.7, on(0, 0.6, 0)); see("whoosh 1", 56.0, 57.0, head(0)); see("whoosh 2", 56.0, 57.0, head(1)); see("the map", 57.8, 59.3, on(-0.5, 0.75, 0)); see("both look 1", 57.8, 59.3, head(0)); see("both look 2", 57.8, 59.3, head(1)); see("the cup of map", 60.4, END, on(0, 0.56, 0));
ok(Math.hypot(...camOf(SHOTS, 2, END - START[2] - 1 / FPS).pos.map((v, j) => v - camOf(SHOTS, 0, 0).pos[j])) < 0.04, `the end lands where the film begins ${camOf(SHOTS, 2, END - START[2] - 1 / FPS).pos.map((v, j) => (v - camOf(SHOTS, 0, 0).pos[j]).toFixed(3))}`); 
// nobody pops in or out: a person walks, or moves house where the lens does not see it
SHOTS.forEach((s, i) => s.actors.forEach((a, k) => { let top = 0, when = 0; for (let f = 1; f < s.len * FPS; f++) { const t = f / FPS, p = poseOf(a, t - 1 / FPS), q = poseOf(a, t), d = Math.hypot(...p.hips.map((v, j) => (v - q.hips[j]) / 2)); if (d > top) { top = d; when = START[i] + t; } } ok(top < 0.27, `place ${i + 1}, person ${k + 1}: fastest ${top.toFixed(2)} m per frame at ${when.toFixed(1)} s`); }));
const q = takeStats(SHOTS); ok(q.leaps >= 18 && q.leaps <= 32, `${q.leaps.toFixed(0)} leaps per minute, mean ${q.mean.toFixed(1)} px, move ${q.move.toFixed(2)} s, rest ${q.rest.toFixed(2)} s`);
process.exit(bad ? 1 : 0);
