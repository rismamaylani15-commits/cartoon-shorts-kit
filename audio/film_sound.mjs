// The sound of a toon film: node audio/film_sound.mjs examples/cannonballs [silent.mp4 [out.mp4]]
// Reads SOUND from the film (kit/toon/player.ts: Sound), so every effect sits on the second of the movement it belongs to. earshot makes the foley, the
// blows and the ambience, sfx-tool makes the small soft taps ("sfx:knock_01"), mixes everything and checks the mix. Nothing is recorded or downloaded.
//   earshot                    MIT, github.com/Leonxlnx/earshot        EARSHOT=<path of the command> when it is not on the PATH
//                              (pip install git+https://github.com/Leonxlnx/earshot; "earshot" on PyPI is another program)
//   sfx-tool                   MIT, github.com/OpenRootdev/sfx-tool    SFX_TOOL=<path of bin/sfx-tool.js>
// Writes out/sound/<film>/mix.wav, plan.json and report.json; with a video it also puts the sound under it.
import { execFileSync, execFile } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { build } from "esbuild";

const [dir, video, target] = process.argv.slice(2);
if (!dir) throw new Error("usage: node audio/film_sound.mjs examples/<film> [silent.mp4 [out.mp4]]");
const name = basename(resolve(dir)),
  out = resolve("out/sound", name),
  lib = resolve("out/sound/lib"),
  pack = resolve("out/sound/sfx"),
  earshot = process.env.EARSHOT || "earshot",
  sfx = process.env.SFX_TOOL ? [process.execPath, process.env.SFX_TOOL] : ["sfx-tool"],
  tool = (...a) => execFileSync(sfx[0], [...sfx.slice(1), ...a], { encoding: "utf8" });
mkdirSync(out, { recursive: true });
mkdirSync(lib, { recursive: true });
await build({ entryPoints: [`${dir}/film.ts`], bundle: true, platform: "node", format: "esm", outfile: `${out}/film.mjs`, logLevel: "error" });
const { SOUND, SHOTS, FRAMES, film } = await import(pathToFileURL(`${out}/film.mjs`).href),
  { starts, joins } = film,
  length = FRAMES / 30;
if (!SOUND) throw new Error(`${dir}/film.ts does not export SOUND`);
if (!existsSync(pack)) tool("init", pack);

const SWEEP = "whoosh/long", // the flight into the next place: it builds and passes as the opening does
  SOFT = "highshelf=f=5500:g=-4,alimiter=limit=0.35:attack=1:release=60:level=false", // no hiss, and no blow so sharp that it pushes the rest of the mix down
  file = (id) => `${lib}/${id.replace("/", "_")}.wav`,
  ids = [...new Set([...SOUND.beds.map((b) => b[1]), ...SOUND.cues.map((c) => c[2]), SWEEP])].filter((s) => !s.startsWith("sfx:") && !existsSync(file(s)));
for (let i = 0; i < ids.length; i += 3)
  await Promise.all(
    ids.slice(i, i + 3).map(async (s) => {
      const run = promisify(execFile),
        raw = `${file(s)}.24.wav`;
      await run(earshot, ["make", "--sound", s, "--lufs", "-18", "-o", raw]);
      await run("ffmpeg", ["-v", "error", "-y", "-i", raw, "-af", SOFT, "-c:a", "pcm_s16le", file(s)]); // 16 bit: sfx-tool reads earshot's 24 bit as noise
      rmSync(raw);
    }),
  );

const late = SOUND.cues.filter(([s, t]) => t < 0 || t > SHOTS[s].len);
if (late.length) throw new Error(`outside their shot: ${JSON.stringify(late)}`);
const src = (s) => (s.startsWith("sfx:") ? { sound: s.slice(4) } : { file: file(s) }),
  plan = {
    fps: 30,
    duration: length,
    sfx: pack,
    tracks: [
      ...SOUND.beds.map(([s, id, gain, from = 0], i) => {
        const fly = joins[s] ?? 0,
          at = Math.max(0, starts[s] + from - (from ? 0 : (joins[s - 1] ?? 0) * 0.5)), // heard through the opening before the camera is through
          end = starts[s] + SHOTS[s].len;
        return {
          name: `bed_${i}`,
          role: "ambience",
          gain,
          clips: [{ ...src(id), at, length: end - at, fadeIn: from || s ? 0.7 : 0.02, fadeOut: Math.max(0.3, fly * 0.6) }],
        };
      }),
      {
        name: "flights",
        role: "sfx",
        clips: joins.flatMap((fly, i) => (fly ? [{ file: file(SWEEP), at: starts[i + 1] - Math.min(1.35, fly), gain: -2, fadeIn: 0.1 }] : [])),
      },
      {
        name: "effects",
        role: "foley",
        reverb: { mix: 0.08, size: 0.35 },
        clips: SOUND.cues.map(([s, t, id, gain, pan = 0, semitones = 0]) => ({ ...src(id), at: starts[s] + t, gain, pan, semitones, fadeIn: 0.004 })),
      },
    ],
    master: {
      lufs: -16,
      ceiling: -1.5,
      automation: { gain: [[0, -60], [0.012, 0], [length - 0.6, 0, "smooth"], [length, -80]] },
    },
  };
writeFileSync(`${out}/plan.json`, JSON.stringify(plan, null, 1));
console.log(tool("mix", `${out}/plan.json`, "-o", `${out}/mix.wav`, "--report", `${out}/report.json`));
try {
  console.log(tool("check", `${out}/mix.wav`));
} catch (e) {
  console.log(e.stdout); // sfx-tool check exits 1 on a sharp jump: a blow is one on purpose, an edge is not
}
if (video) {
  const to = target ?? `out/${name}.mp4`;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", video, "-i", `${out}/mix.wav`, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", to]);
  console.log(to);
}
