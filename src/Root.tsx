import React from 'react';
import {Composition} from 'remotion';
import {RindamanPerlahan} from './Rindaman';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="RindamanPerlahan"
    component={RindamanPerlahan}
    durationInFrames={1572}
    fps={60}
    width={1080}
    height={1920}
  />
);
