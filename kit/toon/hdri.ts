// KIT · HDRI, the default of the toon look. The light of a real place on the painted world: photographs of the whole sphere from Poly Haven (CC0), baked by tools/hdri/build.py to public/hdri. The looks of look.ts name one, toonFilm loads them all; a set with
// another light names its own:   export const HALL: Look = { ...ROOM, hdri: "ballroom" };      // `hdriK` = how much of it; another place: npm run hdri <name>
// Every toon material then takes its soft light from it (each side of a thing gets what that side of the place gives), and metal, glazed china and glass mirror it. The picture turns by itself until its brightest
// light (a window, the sun, a hearth) stands where the look's `sun` is, so light, shadows and reflections agree. A look with `hdri: undefined` is only painted, and so is a whole film with toonFilm(sets, shots, { hdri: false }).
import * as THREE from "three";
import { setEnv, type V3 } from "./look";

type Baked = { sh: V3[]; key: V3 };
export const loadHdri = async (url: (p: string) => string, names?: string[]) => {
  const res = await fetch(url("hdri/index.json"));
  if (!res.ok) throw new Error("public/hdri is missing: npm run hdri");
  const index = (await res.json()) as Record<string, Baked>;
  await Promise.all((names ?? Object.keys(index)).map(async (n) => {
    if (!index[n]) throw new Error(`no HDRI "${n}" in public/hdri`);
    const map = await new THREE.TextureLoader().loadAsync(url(`hdri/${n}.jpg`));
    map.wrapS = THREE.RepeatWrapping; map.minFilter = THREE.LinearMipmapLinearFilter; map.generateMipmaps = true;
    setEnv(n, { map, ...index[n] });
  }));
};
