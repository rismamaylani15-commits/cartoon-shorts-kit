// Suara Krakatau · CHECKS. npx esbuild shorts/krakatau/checks.ts --bundle --platform=node --outfile=out/krakatau_checks.cjs --log-level=error && node out/krakatau_checks.cjs
import { readFileSync } from "node:fs";
let bad = 0;
const say = (name: string, ok: boolean, more = "") => { if (!ok) bad++; console.log(`${ok ? "PASS" : "FAIL"}  ${name}${more ? `  ${more}` : ""}`); };

// rule 2: ships only from threejs-worldgen
const src = ["sets", "film"].map((f) => readFileSync(`shorts/krakatau/${f}.ts`, "utf8")).join("\n"), baked = JSON.stringify(JSON.parse(readFileSync("public/vehicles/index.json", "utf8"))), SHIPS = ["gunboat", "mail_ship", "perahu", "sloop"];
for (const s of SHIPS) say(`${s} is baked from worldgen`, baked.includes(`"${s}"`));
const sculta = /(farShip|"dinghy"|"ship"|"rowboat"|props\/ship)/.exec(src);
say("no ship from Sculta or from the kit's own code", !sculta, sculta?.[0]);
say("the film loads the worldgen ships", src.includes(`SHIPS = ${JSON.stringify(SHIPS).replace(/,/g, ", ")}`));
console.log(bad ? `RESULT: FAIL (${bad})` : "RESULT: PASS"); process.exit(bad ? 1 : 0);
