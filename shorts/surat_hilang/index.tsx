// Surat Hilang: `npx remotion studio shorts/surat_hilang/index.tsx`
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm, ToonWords } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />,
  size = { width: film.WIDTH, height: film.HEIGHT, fps: film.FPS, durationInFrames: film.FRAMES };
registerRoot(() => (
  <>
    <Composition id="SuratHilang" component={Film} {...size} defaultProps={{ captions: true }} />
    <Composition id="SuratHilangNoCaptions" component={Film} {...size} defaultProps={{ captions: false }} />
    <Composition id="SuratHilangWords" component={ToonWords} {...size} defaultProps={{ captions: film.CAPTIONS }} />
  </>
));
