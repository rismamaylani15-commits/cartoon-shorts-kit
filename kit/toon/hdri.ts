// KIT · HDRI. The light of a real place on the painted world: photographs of the whole sphere from Poly Haven (CC0), baked by tools/hdri/build.py to public/hdri. A look names one:
//   export const HALL: Look = { ...ROOM, hdri: "ballroom" };      await loadHdri(url, ["ballroom"]);      // after film.init
// Every toon material then takes its soft light from it (each side of a thing gets what that side of the place gives), and metal, glazed china and glass mirror it. The picture turns by itself until its brightest
// light (a window, the sun, a hearth) stands where the look's `sun` is, so light, shadows and reflections agree. A look without `hdri` is painted as before.
import * as THREE from "three";
import { setEnv, type V3 } from "./look";

type Baked = { sh: V3[]; key: V3 };
export const loadHdri = async (url: (p: string) => string, names: string[]) => {
  const res = await fetch(url("hdri/index.json"));
  if (!res.ok) throw new Error("public/hdri is missing: npm run hdri");
  const index = (await res.json()) as Record<string, Baked>;
  await Promise.all(names.map(async (n) => {
    if (!index[n]) throw new Error(`no HDRI "${n}" in public/hdri`);
    const map = await new THREE.TextureLoader().loadAsync(url(`hdri/${n}.jpg`));
    map.wrapS = THREE.RepeatWrapping; map.minFilter = THREE.LinearMipmapLinearFilter; map.generateMipmaps = true;
    setEnv(n, { map, ...index[n] });
  }));
};
