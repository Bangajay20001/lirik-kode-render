import React from 'react';
import {Composition} from 'remotion';
import {RindamanPerlahan} from './Rindaman';
import {ComboPerlahan8s} from './Combo';
import {SinematikPerlahan8s} from './Sinematik';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="RindamanPerlahan"
      component={RindamanPerlahan}
      durationInFrames={1572}
      fps={60}
      width={1080}
      height={1920}
    />
    <Composition
      id="ComboPerlahan8s"
      component={ComboPerlahan8s}
      durationInFrames={480}
      fps={60}
      width={1080}
      height={1920}
    />
    <Composition
      id="SinematikPerlahan8s"
      component={SinematikPerlahan8s}
      durationInFrames={480}
      fps={60}
      width={1080}
      height={1920}
    />
  </>
);
