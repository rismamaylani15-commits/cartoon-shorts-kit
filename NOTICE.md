# Notice and credits

## Where this kit comes from
This kit started from **Claude Animated Shorts** (`claude-animated-shorts`, skill folder `cartoon-3d-short`) by **Mr omi**,
the free MIT-licensed skill from the video "How to Make Viral Animated Shorts Using Claude (Full Workflow)".
The first version of this kit was built from it, and the overall idea (three.js inside Remotion, 2D characters in a 3D world,
a skill that walks Claude through the pipeline) is his. Thank you, Mr omi.

His licence is included unchanged in [`LICENSE-mr-omi`](LICENSE-mr-omi) (MIT, Copyright (c) 2026 Mr omi).
Everything written for this kit since then is under our own MIT licence in [`LICENSE`](LICENSE)
(Copyright (c) 2026 the cartoon-shorts-kit authors).

What changed since that starting point: the character system (`kit/character/`: skeleton with IK and planted feet,
clothes on a cylinder, face shade that follows the light, staged face changes), the painted set toolkit (`kit/`),
the pirate ship example, the checkers and the audio tools were written from scratch afterwards.
The audio tools in `audio/` are our own and are not derived from his sound code.

## Third-party assets (not included: downloaded by `scripts/fetch_assets.mjs`)
All from **Poly Haven** (https://polyhaven.com), licence **CC0** (public domain, no attribution required; credited anyway).
The script downloads them from Poly Haven's own file server, `https://dl.polyhaven.org/file/ph-assets/`, and from nowhere else:

| Asset | Poly Haven page | Saved as |
|---|---|---|
| Montserrat (caption font, variable weight; SIL Open Font Licence 1.1, Copyright 2011 The Montserrat Project Authors) | https://github.com/google/fonts/tree/main/ofl/montserrat | `public/fonts/Montserrat.ttf` |
| Libre Franklin (caption font of the toon look, variable weight; SIL Open Font Licence 1.1, The Libre Franklin Project Authors) | https://github.com/google/fonts/tree/main/ofl/librefranklin | `public/fonts/LibreFranklin.ttf` |
| Rye (painted signs; SIL Open Font Licence 1.1, Nicole Fally) | https://github.com/google/fonts/tree/main/ofl/rye | `public/fonts/Rye.ttf` |
| Cinzel (painted signs; SIL Open Font Licence 1.1, The Cinzel Project Authors) | https://github.com/google/fonts/tree/main/ofl/cinzel | `public/fonts/Cinzel.ttf` |
| Rough Linen (texture: diffuse, normal GL, roughness, 1k) | https://polyhaven.com/a/rough_linen | `public/tex/rough_linen_{col,nor,rough}_1k.jpg` |
| Kloppenheim 06 (Pure Sky) (HDRI, 2k) | https://polyhaven.com/a/kloppenheim_06_puresky | `public/sky/kloppenheim_06_puresky_2k.hdr` |
| Rogland Moonlit Night (HDRI, 2k) | https://polyhaven.com/a/rogland_moonlit_night | `public/sky/rogland_moonlit_night_2k.hdr` |
| Spruit Sunrise (HDRI, 2k) | https://polyhaven.com/a/spruit_sunrise | `public/sky/spruit_sunrise_2k.hdr` |
| Ballroom (HDRI, 1k; reduced by `tools/hdri/build.py` and included) | https://polyhaven.com/a/ballroom | `public/hdri/ballroom.jpg`, `public/hdri/index.json` |
| Castle Zavelstein Cellar (HDRI, 1k; reduced by `tools/hdri/build.py` and included) | https://polyhaven.com/a/castle_zavelstein_cellar | `public/hdri/castle_zavelstein_cellar.jpg`, `public/hdri/index.json` |
| Fireplace (HDRI, 1k; reduced by `tools/hdri/build.py` and included) | https://polyhaven.com/a/fireplace | `public/hdri/fireplace.jpg`, `public/hdri/index.json` |
| Kloofendal 43d Clear (Pure Sky) (HDRI, 1k; reduced by `tools/hdri/build.py` and included) | https://polyhaven.com/a/kloofendal_43d_clear_puresky | `public/hdri/kloofendal_43d_clear_puresky.jpg`, `public/hdri/index.json` |
| Dikhololo Night (HDRI, 1k; reduced by `tools/hdri/build.py` and included) | https://polyhaven.com/a/dikhololo_night | `public/hdri/dikhololo_night.jpg`, `public/hdri/index.json` |
| Belfast Sunset (Pure Sky) (HDRI, 1k; reduced by `tools/hdri/build.py` and included) | https://polyhaven.com/a/belfast_sunset_puresky | `public/hdri/belfast_sunset_puresky.jpg`, `public/hdri/index.json` |
| Small Empty Room 1 (HDRI, 1k; reduced by `tools/hdri/build.py` and included) | https://polyhaven.com/a/small_empty_room_1 | `public/hdri/small_empty_room_1.jpg`, `public/hdri/index.json` |

## Assets made for this kit (included, MIT like the code)
- `public/mat/`: painted materials exported from our own node graphs (`tools/materials/`) with **Material Maker** (MIT, Rodolphe Suescun and contributors, https://github.com/RodZill4/material-maker).
- `public/props/`: things modelled by us in **Sculta** (`tools/props/*.sculta`, tool GPL-3.0-or-later, https://github.com/wrong-nebula/sculta). Only our sources and the exported meshes are here, none of its code.
- `public/plants/`: plants grown with **ProcThreeTree** (`threejs-tree-gen`, MIT, SamG-Coder, https://github.com/SamG-Coder/ProcThreeTree).
- `public/city/`, `public/vehicles/`: meshes generated with **threejs-worldgen** (`threejs-city`, `threejs-props`, `threejs-vehicles`, Apache-2.0, https://github.com/AskAlice/threejs-worldgen), changed by us: windows, doors, shop fronts and road markings as geometry, our own colours.
- `public/krakatau/bumi.webp`: painted by us (`shorts/krakatau/bumi.py`) over the outline of the land from **Natural Earth** (public domain), taken from `world-atlas` 2.0.2 (ISC, Michael Bostock, https://github.com/topojson/world-atlas).
- `public/animals/`: moving skins baked with **procedural-animals** (MIT, https://github.com/rismamaylani15-commits/threejs-procedural-animals).
- `kit/toon/grass.ts`: the blade, tufts, presets, thinning and wind of `threejs-grass` (part of **threejs-worldgen**, Apache-2.0), rewritten by us for the WebGL toon shader. The licence is in [`LICENSE-threejs-worldgen`](LICENSE-threejs-worldgen).

## Sound tools (not included)
- **earshot** (MIT, Copyright (c) 2026 Leon Lin, https://github.com/Leonxlnx/earshot) and **sfx-tool** (MIT, Copyright (c) 2026 sfx-tool contributors, https://github.com/OpenRootdev/sfx-tool) make the sounds of
  `audio/film_sound.mjs` on your computer.

## Software the kit uses (installed by `npm install`, not included)
- **Remotion** (https://www.remotion.dev): has its **own licence**. It is free for individuals and small companies; larger
  companies need a paid company licence. Read https://www.remotion.dev/license before you use it commercially.
- **three.js** (MIT), **React** and **React DOM** (MIT), **@react-three/fiber** (MIT), **TypeScript** (Apache-2.0), **esbuild** (MIT).
- Python tools use **numpy** and **scipy** (BSD), **Pillow** (MIT-CMU), optionally **soundfile** (BSD) and **faster-whisper** (MIT),
  and the **ffmpeg** command line (LGPL/GPL, installed by you).

## Downloaded automatically by the software above (not included)
- **Chrome Headless Shell**: on the first render Remotion downloads it once (about 125 MB on Windows) from Google's official
  Chrome for Testing server (`storage.googleapis.com/chrome-for-testing-public`) into `node_modules/.remotion/`.
  Chromium licence (BSD-style); the licence file comes inside the download (`LICENSE.headless_shell`).
- **Whisper speech model** (only if you use `audio/voice_prep.py` without your own word timings): faster-whisper downloads
  it on first use from Hugging Face (Systran's faster-whisper conversions of OpenAI Whisper, MIT).

## Optional font (not included)
- `references/sound_and_subtitles.md` suggests **Montserrat ExtraBold** for subtitles (SIL Open Font Licence, Google Fonts).
  The example does not need it: it uses the system fonts Arial Black / Arial.

## The images in the kit
`docs/toon_still.jpg` shows frames of the toon examples, rendered by the kit itself (MIT).
`docs/example_still.jpg` is frame 120 of the example, rendered by the kit itself (MIT, like the code). Its sky is the
Poly Haven HDRI above (CC0).

## What is NOT in the kit
- No voices, no recorded sound effects and no music: bring your own (your voice or a voice tool you have the rights to use; a CC0 sound library).
- No frames, images or audio from any other channel. The toon look and the people in `kit/drawn/cast.ts` were measured on and drawn after reference videos;
  for a published short, change them into your own (a hat, a colour and two layers make a new person).
