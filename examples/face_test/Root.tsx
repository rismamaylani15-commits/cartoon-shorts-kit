import React from "react";
import { Composition } from "remotion";
import { FaceTest } from "./FaceTest";
import { FPS, FRAMES, WIDTH, HEIGHT } from "./timeline";

export const Root: React.FC = () => (
  <>
    <Composition id="FaceTest" component={FaceTest} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{}} />
  </>
);
