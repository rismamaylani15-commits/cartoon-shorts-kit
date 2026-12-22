// Tetes kaca: `npx remotion studio shorts/tetes_kaca/index.tsx`
// The picture is rendered once, without words (TetesKacaNoCaptions); the words are a clear layer of their own (TetesKacaWords), laid over it by ffmpeg,
// so another language is a new layer and not a new render. TetesKaca shows both together.
import React, { useEffect, useState } from "react";
import { Composition, cancelRender, continueRender, delayRender, registerRoot, staticFile } from "remotion";
import { ToonCaptions, ToonFilm } from "../../kit/toon/ToonFilm";
import * as film from "./film";

const Film: React.FC<{ captions: boolean }> = ({ captions }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : undefined} />;
const Words: React.FC = () => {
  const [wait] = useState(() => delayRender("caption font"));
  useEffect(() => {
    new FontFace("ToonCaption", `url(${staticFile("fonts/LibreFranklin.ttf")})`, { weight: "100 900" })
      .load()
      .then((f) => {
        document.fonts.add(f);
        continueRender(wait);
      })
      .catch(cancelRender);
  }, [wait]);
  return <ToonCaptions captions={film.CAPTIONS} />;
};
const size = { width: film.WIDTH, height: film.HEIGHT, fps: film.FPS, durationInFrames: film.FRAMES };
registerRoot(() => (
  <>
    <Composition id="TetesKaca" component={Film} {...size} defaultProps={{ captions: true }} />
    <Composition id="TetesKacaNoCaptions" component={Film} {...size} defaultProps={{ captions: false }} />
    <Composition id="TetesKacaWords" component={Words} {...size} />
  </>
));
