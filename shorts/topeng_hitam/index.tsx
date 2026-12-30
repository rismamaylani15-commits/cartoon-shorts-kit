// Topeng Hitam: `npx remotion studio shorts/topeng_hitam/index.tsx`. 60 pictures a second: the film is a function of time, so half frames of its 30 are pictures too.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToonFilm } from "../../kit/toon/ToonFilm";
import * as film from "./film";
const Film: React.FC<{ captions?: boolean }> = ({ captions = true }) => <ToonFilm film={film} captions={captions ? film.CAPTIONS : []} />;
const C = (p: { id: string; captions: boolean }) => <Composition id={p.id} component={Film} defaultProps={{ captions: p.captions }} width={film.WIDTH} height={film.HEIGHT} fps={60} durationInFrames={film.FRAMES * 2} />;
registerRoot(() => <><C id="TopengHitam" captions /><C id="TopengHitamNoCaptions" captions={false} /></>);
