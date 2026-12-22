// Toraja · SOUND CUES from the animation (frames at 30 fps): one effect on every action, a soft whoosh on every camera whip, a chime
// on every white flash, and the music sections. audio: python -I shorts/toraja/sound_toraja.py (reads out/toraja_cues.json)
//   npx esbuild shorts/toraja/cues.ts --bundle --platform=node --outfile=out/cues_toraja.cjs --log-level=error --loader:.json=json && node out/cues_toraja.cjs > out/toraja_cues.json
import { SHOTS, BEATS as B, PHOTO } from "./shots";
import { FRAMES, FPS } from "./layout";

const A: [number, string][] = [
  [0, "cloth"], [B.kamu, "chime_soft"], [B.tana, "whoosh_big"], [B.tana + 10, "birds"], [B.keluarga, "steps_dirt"], [B.tebing - 10, "wind"],
  [B.membuka, "wood_creak"], [B.membuka + 8, "dust"], [B.jenazah, "chime_soft"], [B.pelan + 14, "brush"], [B.pelan + 34, "brush"], [B.pelan + 54, "brush"],
  [B.diganti, "cloth"], [B.baju, "pop"], [B.kacamata, "pop"], [B.topi, "pop"], [B.rokok, "pop"], [B.rokok + 3, "lighter"],
  [PHOTO.f, "shutter"], [B.manene, "gong"], [B.konon, "forest"], [B.menemukan, "sting_soft"], [B.bajunya3, "cloth"], [B.menguburkannya, "dig"], [B.menguburkannya + 14, "dig"],
  [B.hidupnya, "hooves"], [B.hidupnya + 2, "pop"], [B.hidupnya + 14, "pop"], [B.beruntung - 2, "pop"], [B.beruntung, "sparkle"], [B.bagi, "wind"], [B.pulang, "bell_soft"],
];
for (const s of SHOTS.slice(1)) A.push([s.f0, s.flash ? "flash_chime" : "cut_whoosh"]);
/** music sections: tender (the hook), bright (the valley), mystery (the coffins), playful (the dressing and the photo), the old legend, luck, tender ending */
const M = [{ f: 0, part: "tender" }, { f: B.tana, part: "bright" }, { f: B.mereka, part: "mystery" }, { f: B.bajunya2, part: "playful" }, { f: B.konon, part: "legend" },
  { f: B.sejak, part: "bright" }, { f: B.bagi, part: "tender" }];
console.log(JSON.stringify({ fps: FPS, frames: FRAMES, cues: A.sort((a, b) => a[0] - b[0]).map(([f, name]) => ({ f, t: f / FPS, name })), music: M.map((m) => ({ ...m, t: m.f / FPS })) }, null, 0));
