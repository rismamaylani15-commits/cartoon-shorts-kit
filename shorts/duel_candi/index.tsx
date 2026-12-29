// Duel Candi: `npx remotion studio shorts/duel_candi/index.tsx`. No voice, so no captions.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm } from "../../kit/toon/ToonFilm";
import * as film from "./film";
const Film: React.FC = () => <ToonFilm film={film} />;
registerRoot(() => <Composition id="DuelCandi" component={Film} width={film.WIDTH} height={film.HEIGHT} fps={film.FPS} durationInFrames={film.FRAMES} />);
