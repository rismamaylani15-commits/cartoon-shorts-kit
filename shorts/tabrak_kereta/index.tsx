// Tabrak kereta: `npx remotion studio shorts/tabrak_kereta/index.tsx` (so far the set stills; the captions come with the film)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC = () => <ToonFilm film={film} />;
registerRoot(() => <Composition id="TabrakKeretaNoCaptions" component={Film} width={film.WIDTH} height={film.HEIGHT} fps={film.FPS} durationInFrames={film.FRAMES} />);
