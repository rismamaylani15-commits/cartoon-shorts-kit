// Suara Krakatau: `npx remotion studio shorts/krakatau/index.tsx` (the pictures of the places, until the film is made)
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC = () => <ToonFilm film={film} />;
registerRoot(() => <Composition id="KrakatauNoCaptions" component={Film} width={film.WIDTH} height={film.HEIGHT} fps={film.FPS} durationInFrames={film.FRAMES} />);
