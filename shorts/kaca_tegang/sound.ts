// Kaca Tegang · SOUND: every effect on the second of its movement (film.ts), and a bed for every place. Makes the effects with earshot, writes cues.json, mixes with the voice (audio/sound.py).
//   npx esbuild shorts/kaca_tegang/sound.ts --bundle --platform=node --format=esm --outfile=out/kaca_tegang/sound.mjs && node out/kaca_tegang/sound.mjs
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { rattle } from "../../kit/toon/quake";
import { cuesOf, shakesOf, type Cue } from "./cues";
import { END, START, T } from "./film";

const { CUES: OWN, BEDS: SOFT } = cuesOf(T, START, END);
/** the user wants the effects quieter than in the other shorts (--even 1, 5 dB under the usual 6) and the music a little louder. Every shake of the camera has its thump and its rattle */
const CUES = [...OWN.map((c) => ({ ...c, db: c.db + 2 })), ...rattle(shakesOf(OWN))] as Cue[], BEDS = SOFT.map((b) => ({ ...b, db: b.db + 6 }));
const out = process.cwd() + "/out/kaca_tegang", lib = out + "/sfx", file = (s: string) => `${lib}/${s.replace("/", "_")}.wav`, ear = process.env.EARSHOT || "earshot";
/** the music under it all (not in the repository, like the voice); without the file the mix has none */
const MUSIK = "shorts/kaca_tegang/voice/musik.mp3";
mkdirSync(lib, { recursive: true });
const failed = new Set<string>();
for (const s of new Set([...CUES, ...BEDS].map((c) => c.s))) if (!existsSync(file(s))) try { execFileSync(ear, ["make", "--sound", s, "--lufs", "-18", "-o", file(s)], { stdio: "pipe" }); } catch { failed.add(s); }
if (failed.size) { console.error("no such sound:", [...failed].join(", ")); process.exit(1); }
const beds = BEDS.map((b, i) => {
  const f = `${lib}/bed_${i}.wav`, d = b.b - b.a, up = b.up ?? 0.5, down = b.down ?? 0.5;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-stream_loop", "-1", "-i", file(b.s), "-af", `asetrate=${Math.round(48000 * (b.rate ?? 1))},aresample=48000,atrim=0:${d},afade=t=in:d=${up},afade=t=out:st=${d - down}:d=${down}`, "-t", String(d), "-ar", "48000", f]);
  return { t: b.a, db: b.db, bed: true, file: f };
});
if (START.length !== 19) throw new Error("the places have changed: look at the beds again");
writeFileSync(out + "/cues.json", JSON.stringify([...beds, ...CUES.map(({ s, ...c }) => ({ ...c, file: file(s) }))], null, 1));
// the voice, brought up a little (it was recorded softly), with silence after its last word up to the end of the film
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "shorts/kaca_tegang/voice/voice_id.mp3", "-af", "volume=4dB,alimiter=limit=0.85:level=disabled,apad", "-t", String(END), "-c:a", "pcm_s24le", out + "/voice.wav"]);
// the music gets as loud at its start as at its end
if (existsSync(MUSIK)) execFileSync("ffmpeg", ["-v", "error", "-y", "-i", MUSIK, "-af", `dynaudnorm=f=1000:g=9:p=0.5:m=5:r=0.12,atrim=0:${END},afade=t=out:st=${END - 1.4}:d=1.4`, "-ar", "48000", out + "/musik.wav"]);
console.log(execFileSync("python3", ["audio/sound.py", "--voice", out + "/voice.wav", "--cues", out + "/cues.json", "--out", out + "/mix.wav", "--even", "1", ...(existsSync(MUSIK) ? ["--music", out + "/musik.wav", "--music-lu", "4", "--duck-db", "6"] : [])], { encoding: "utf8" }));
