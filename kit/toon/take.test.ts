// kit/toon self-check:  npm run test:take   the examples are one flying take: no hard cut, no jump inside a shot, no hole that opens on the next place
import { FLY_TOP, motionPx } from "../camera/moves";
import { camOf, FPS, takeStats, talksOf } from "./player";
import { STYLE } from "./look";
import { SHOTS as cannonballs } from "../../examples/cannonballs/film";
import { SHOTS as acting } from "../../examples/acting/film";
import { SHOTS as cellAndField } from "../../examples/cell_and_field/film";
import { SHOTS as town } from "../../examples/town/film";
import { SHOTS as petir } from "../../shorts/batu_petir/film";
let fails = 0;
const ok = (c: boolean, m: string) => {
  console.log(`${c ? "PASS" : "FAIL"}  ${m}`);
  if (!c) fails++;
};
for (const [name, shots] of [
  ["cannonballs", cannonballs],
  ["cell_and_field", cellAndField],
  ["acting", acting],
  ["town", town],
] as const) {
  const s = takeStats(shots as never),
    { shot, t, px } = s.top;
  ok(s.cuts === 0, `${name}: ${s.cuts} hard cuts in ${s.seconds.toFixed(1)} s`);
  ok(px <= 1.15 * FLY_TOP, `${name}: the picture never moves faster than the fastest flight of the reference, ${FLY_TOP} px per frame (top ${px.toFixed(0)} at shot ${shot}, ${t.toFixed(2)} s)`);
  ok(
    s.mean >= 11 && s.mean <= 32 && s.fast >= 0.2,
    `${name}: a quick camera like the references: mean ${s.mean.toFixed(1)} px per frame (11 to 32), over 16 px in ${(100 * s.fast).toFixed(0)} % of the frames (at least 20)`,
  );
  const holes = shots.filter((q) => q.gate).length, joins = shots.slice(0, -1).map((q, i) => [motionPx(camOf(shots as never, i, q.len - 2 / FPS), camOf(shots as never, i, q.len - 1 / FPS)), motionPx(camOf(shots as never, i + 1, 0), camOf(shots as never, i + 1, 1 / FPS))]);
  ok(holes === 0 && joins.every(([p, q]) => p > 75 && q > 75), `${name}: no place opens in a hole of another; the camera whips over (${joins.map(([p, q]) => `${p.toFixed(0)}/${q.toFixed(0)}`).join(" ")} px before and after)`);
}
{ // the defaults the user asked for
  ok(petir.every((s) => s.glide), "the short that new ones are copied from has the gliding camera on every shot");
  const talk = (acting as never as Parameters<typeof talksOf>[0][]).map(talksOf).flat(); ok(STYLE.toy && talk.length > 0, `a new short has the painted model look, and the camera pushes in on whoever speaks (${talk.length} line in acting)`);
}
console.log(`RESULT: ${fails ? "FAIL" : "PASS"} (${fails} failed)`);
process.exit(fails ? 1 : 0);
