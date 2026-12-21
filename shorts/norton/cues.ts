// Norton · SOUND CUES from the animation (frames at 30 fps): one effect on every action, a soft whoosh on every cut,
// and the music sections. audio: python -I shorts/norton/sound_norton.py (reads out/norton_cues.json)
//   npx esbuild shorts/norton/cues.ts --bundle --platform=node --outfile=out/cues.cjs --log-level=error --loader:.json=json && node out/cues.cjs > out/norton_cues.json
import { SHOTS, BEATS as B } from "./shots";
import { FRAMES, FPS } from "./layout";

const A: [number, string][] = [
  [0, "sword_ring"], [0, "whoosh_big"], [B.bangkrut, "coins_rattle"], [B.bangkrut + 6, "moth"], [B.kaisar, "fanfare"], [B.kaisar, "cymbal"], [B.kota, "bow_swish"],
  [B.san, "gulls"], [B.san + 4, "hooves"], [B.beras - 30, "coins"], [B.tiba, "ship_bell"], [B.tiba + 6, "ship_horn"], [B.anjlok, "thud"], [B.anjlok + 2, "slide_down"],
  [B.segalanya, "sad_sting"], [B.surat - 30, "quill"], [B.surat, "stamp"], [B.kaisar2, "fanfare"], [B.koran2 + 4, "press"], [B.tertawa, "drum_roll"], [B.serius, "scratch"],
  [B.berkeliling, "march_steps"], [B.pedang, "sword_ring"], [B.kongres - 18, "slap"], [B.kongres, "hammer2"], [B.frisco + 2, "swish"], [B.frisco + 6, "sting"],
  [B.jembatan, "chime"], [B.uangnya, "stamp"], [B.menerimanya, "till_bell"], [B.menangkapnya - 6, "police_whistle"], [B.menangkapnya, "grab"], [B.warga, "stomp"],
  [B.membebaskannya, "keys"], [B.membebaskannya + 8, "door_creak"], [B.hormat - 6, "salute"], [B.hormat - 2, "salute"], [B.jatuh, "fall"], [B.meninggal, "bell_soft"],
  [B.pemakamannya, "slow_drum"], [B.jembatan2, "gulls"], [B.dibangun, "fanfare"], [B.dibangun, "cymbal"],
];
for (const s of SHOTS.slice(1)) A.push([s.f0, s.flash ? "flash_chime" : "cut_whoosh"]);
/** music sections: light (rows 1-7), mystery (8-12), march (13-18), tension rising (19-24), stop on the death, fanfare ending */
const M = [{ f: 0, part: "light" }, { f: B.beberapa, part: "mystery" }, { f: B.berkeliling - 6, part: "march" }, { f: B.suatu, part: "tension" }, { f: B.meninggal, part: "stop" },
  { f: B.puluhan - 2, part: "requiem" }, { f: B.jembatan2 - 3, part: "finale" }];
console.log(JSON.stringify({ fps: FPS, frames: FRAMES, cues: A.sort((a, b) => a[0] - b[0]).map(([f, name]) => ({ f, t: f / FPS, name })), music: M.map((m) => ({ ...m, t: m.f / FPS })) }, null, 0));
