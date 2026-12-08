import React from "react";
import { Composition } from "remotion";
import { Melaza } from "./videos/melaza/Melaza";
import { TOTAL, FPS } from "./videos/melaza/story";
// Registra cada short nuevo aquí, con su propio id.
export const Root: React.FC = () => (
  <>
    <Composition id="Melaza" component={Melaza} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
  </>
);
