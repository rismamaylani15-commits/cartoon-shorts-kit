// Tetes kaca: `npx remotion studio shorts/tetes_kaca/index.tsx`
// The picture is rendered once, without words (TetesKacaNoCaptions); the words are a clear layer of their own (TetesKacaWords), laid over it by ffmpeg,
// so another language is a new layer and not a new render. TetesKaca shows both together.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm, ToonWords } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />;
const size = { width: film.WIDTH, height: film.HEIGHT, fps: film.FPS, durationInFrames: film.FRAMES };
registerRoot(() => (
  <>
    <Composition id="TetesKaca" component={Film} {...size} defaultProps={{ captions: true }} />
    <Composition id="TetesKacaNoCaptions" component={Film} {...size} defaultProps={{ captions: false }} />
    <Composition id="TetesKacaWords" component={ToonWords} {...size} defaultProps={{ captions: film.CAPTIONS }} />
  </>
));
