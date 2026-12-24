// Air mancur: `npx remotion studio shorts/air_mancur/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC = () => <ToonFilm film={film} />;
registerRoot(() => <Composition id="AirMancurNoCaptions" component={Film} width={film.WIDTH} height={film.HEIGHT} fps={film.FPS} durationInFrames={film.FRAMES} />);
