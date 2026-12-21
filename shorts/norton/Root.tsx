// Norton · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { NortonSet, NortonFilm } from "./Norton";
import { FPS, FRAMES, WIDTH, HEIGHT } from "./layout";

export const Root: React.FC = () => (
  <>
    {/* stop 3: the set from the stills of layout.ts (props: still = street | wharf | bulletin | bay, hour, bridge) */}
    <Composition id="NortonSet" component={NortonSet} durationInFrames={1} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ still: "street" as const, hour: "afternoon" as const, bridge: false }} />
    {/* the film: 30 fps for tests, 60 fps for delivery (the performance is sampled at half frames) */}
    <Composition id="Norton" component={NortonFilm} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true }} />
    <Composition id="Norton60" component={NortonFilm} durationInFrames={FRAMES * 2} fps={FPS * 2} width={WIDTH} height={HEIGHT} defaultProps={{ captions: true }} />
    <Composition id="NortonNoCaptions" component={NortonFilm} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ captions: false }} />
  </>
);
