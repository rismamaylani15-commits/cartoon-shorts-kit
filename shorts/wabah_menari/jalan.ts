// Wabah Menari · the way of the lens on the ground, for the crowd to keep clear of: writes jalan.json. Run it again after every change of the camera (checks.ts compares):
//   npx esbuild shorts/wabah_menari/jalan.ts --bundle --platform=node --outfile=out/wabah_menari/jalan.cjs && node out/wabah_menari/jalan.cjs
import { writeFileSync } from "node:fs";
import { lintasan } from "./film";
writeFileSync("shorts/wabah_menari/jalan.json", JSON.stringify([lintasan(18), lintasan(34)]) + "\n");
