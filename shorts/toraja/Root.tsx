// Toraja · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { TorajaSet, TorajaFilm } from "./Toraja";
import { FPS, FRAMES, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* stop 3: the set from the stills of layout.ts (props: still = village | cliff | forest | dusk, hour) */}
    <Composition id="TorajaSet" component={TorajaSet} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ still: "village" as const, hour: "afternoon" as const }} />
    {/* the film: 30 fps for tests, 60 fps for delivery (the performance is sampled at half frames) */}
    <Composition id="Toraja" component={TorajaFilm} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, sound: false }} />
    <Composition id="Toraja60" component={TorajaFilm} durationInFrames={FRAMES * 2} fps={FPS * 2} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true, sound: true }} />
    <Composition id="TorajaNoCaptions" component={TorajaFilm} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false, sound: false }} />
  </>
);
