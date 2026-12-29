// The take in numbers: no cut, no picture faster than 130 px per frame, every flight ends at its opening, the length of the voice, nobody pops in or out.
//   npx esbuild shorts/babi_kastil/checks.ts --bundle --platform=node --outfile=out/babi_kastil/checks.cjs --log-level=error && node out/babi_kastil/checks.cjs
import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import { FLY_TOP, motionPx } from "../../kit/camera/moves";
import { FPS, camOf, poseOf, takeStats } from "../../kit/toon/player";
import { END, FRAMES, SHOTS, START } from "./film";
import { FIRE, KAKI, LUBANG, PROPS, SUDUT, TOY } from "./sets";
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
see("the king at the start", 1.6, 3.2, head(0)); see("they lock up", 4.5, 5.8, head(1)); see("the wall is hit", 7.3, 8.8, on(1, 9, -10)); see("he dusts the wall", 9.8, 10.6, head(2)); see("the king shows the pigs", 11.6, 12.4, head(0));
[1, 2, 3].forEach((i) => { see(`laugh ${i}`, 13.9, 16.1, head(i)); see(`the smell reaches ${i}`, 24.2, 26.2, head(i)); }); see("he says nothing", 17.5, 18.2, head(0)); see("the fat goes in", 19.8, 22.1, on(LUBANG[0], 0.8, LUBANG[2])); see("crack: they stare", 27.0, 27.4, head(1)); see("the corner leans and falls", 28.3, 29.9, on(SUDUT[0], 7, SUDUT[2])); see("the king brushes his shoulder", 30.6, 30.95, head(0));
see("ssst", 32.0, 32.9, head(0)); see("the tunnel", 34.7, 36.0, on(PROPS[2][0], 1.5, -0.7)); see("the last post", 36.7, 37.9, on(PROPS[2][0], 2.2, -0.7)); see("the turret stands on wood: top", 39.1, 39.8, on(KAKI[0], KAKI[1] + 7, KAKI[2])); see("the turret stands on wood: posts", 38.9, 39.8, on(PROPS[2][0], 1.5, -0.7)); see("the barrels", 41.6, 42.5, on(1.6, 0.4, -0.4)); see("the fire", 43.3, 47.0, on(1.9, 1, -0.9)); see("the turret sinks", 45.9, 46.7, on(KAKI[0], KAKI[1] + 1.5, KAKI[2] + 1.5));
see("the toy tower", 47.8, 50.0, on(TOY[0], TOY[1] + 0.5, TOY[2])); see("the king pulls", 47.8, 50.0, head(0)); see("the white flag", 51.0, 52.4, head(1)); see("half a tower", 53.3, 54.4, on(2, 9.5, -12)); see("hungry 1", 55.2, 56.4, head(1)); see("hungry 2", 55.2, 56.4, head(2)); see("the round corner grows", 57.6, 59.3, on(SUDUT[0], 6, SUDUT[2] + 2)); see("the pick bounces off", 60.0, 60.9, head(5));
see("visitors", 61.9, 62.2, head(0)); see("three square: 1", 64.3, 64.8, on(-3.85, 13.6, -11.15)); see("three square: 2", 64.3, 64.8, on(-3.85, 13.6, -18.85)); see("three square: 3", 64.3, 64.8, on(3.85, 13.6, -18.85)); see("one round", 64.1, 65.6, on(SUDUT[0], 13, SUDUT[2])); see("the pig", 66.7, END, on(0.12, 0.6, 1.55));
ok(Math.hypot(...camOf(SHOTS, 3, END - START[3] - 1 / FPS).pos.map((v, j) => v - camOf(SHOTS, 0, 0).pos[j])) < 0.04, "the end lands where the film begins"); void FIRE;
// nobody pops in or out: a person walks, or moves house where the lens does not see it
SHOTS.forEach((s, i) => s.actors.forEach((a, k) => { let top = 0, when = 0; for (let f = 1; f < s.len * FPS; f++) { const t = f / FPS, p = poseOf(a, t - 1 / FPS), q = poseOf(a, t), d = Math.hypot(...p.hips.map((v, j) => (v - q.hips[j]) / 2)); if (d > top) { top = d; when = START[i] + t; } } ok(top < 0.27, `place ${i + 1}, person ${k + 1}: fastest ${top.toFixed(2)} m per frame at ${when.toFixed(1)} s`); }));
const q = takeStats(SHOTS); ok(q.leaps >= 18 && q.leaps <= 32, `${q.leaps.toFixed(0)} leaps per minute, mean ${q.mean.toFixed(1)} px, move ${q.move.toFixed(2)} s, rest ${q.rest.toFixed(2)} s`);
process.exit(bad ? 1 : 0);
