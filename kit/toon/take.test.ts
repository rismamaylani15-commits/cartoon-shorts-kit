// kit/toon self-check:  npm run test:take   the examples are one flying take: no hard cut, no jump inside a shot, flights slow enough to follow
import { camOf, FPS, takeStats } from "./player";
import { SHOTS as cannonballs } from "../../examples/cannonballs/film";
import { SHOTS as acting } from "../../examples/acting/film";
import { SHOTS as cellAndField } from "../../examples/cell_and_field/film";
let fails = 0;
const ok = (c: boolean, m: string) => {
  console.log(`${c ? "PASS" : "FAIL"}  ${m}`);
  if (!c) fails++;
};
for (const [name, shots] of [
  ["cannonballs", cannonballs],
  ["cell_and_field", cellAndField],
  ["acting", acting],
] as const) {
  const s = takeStats(shots as never),
    { shot, t, px } = s.top;
  ok(s.cuts === 0, `${name}: ${s.cuts} hard cuts in ${s.seconds.toFixed(1)} s`);
  ok(px <= 60, `${name}: the picture never moves faster than 60 px per frame (top ${px.toFixed(0)} at shot ${shot}, ${t.toFixed(2)} s)`);
  let far = 0;
  shots.forEach((q, i) => {
    if (!q.gate) return;
    const c = camOf(shots as never, i, q.len - 1 / FPS);
    far = Math.max(far, Math.hypot(...c.pos.map((v, j) => v - q.gate!.at[j])) - (q.gate.near ?? 0.3));
  });
  ok(far < 0.08, `${name}: every flight ends at its opening (${far.toFixed(3)} m short)`);
}
console.log(`RESULT: ${fails ? "FAIL" : "PASS"} (${fails} failed)`);
process.exit(fails ? 1 : 0);
