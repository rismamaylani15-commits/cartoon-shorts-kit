// Big city example: `npx remotion studio examples/big_city/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC = () => <ToonFilm film={film} />;
registerRoot(() => <Composition id="BigCity" component={Film} width={film.WIDTH} height={film.HEIGHT} fps={film.FPS} durationInFrames={film.FRAMES} />);
