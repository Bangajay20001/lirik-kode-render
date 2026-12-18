import React from 'react';
import {Composition} from 'remotion';
import {RindamanPerlahan} from './Rindaman';
import {ComboPerlahan8s} from './Combo';
import {SinematikPerlahan8s} from './Sinematik';
import {SinematikSunset18s} from './Sunset';
import {MahakaryaSunset18s} from './Mahakarya';
import {Mahakarya2Sunset18s} from './Mahakarya2';
import {MitsugoSunset18s} from './Mitsugo';
import {MitsugoBagindas60s} from './Bagindas';
import {KeduaFull} from './KeduaFull';
import {BuildABitch} from './BuildABitch';
import {Stecu} from './Stecu';
import {BoomClap} from './BoomClap';
import {Tersimpan} from './Tersimpan';
import {AstagaFull} from './AstagaFull';
import {Susis} from './Susis';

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
    <Composition
      id="MahakaryaSunset18s"
      component={MahakaryaSunset18s}
      durationInFrames={1080}
      fps={60}
      width={1080}
      height={1920}
    />
    <Composition
      id="Mahakarya2Sunset18s"
      component={Mahakarya2Sunset18s}
      durationInFrames={1080}
      fps={60}
      width={1080}
      height={1920}
    />
    <Composition
      id="MitsugoSunset18s"
      component={MitsugoSunset18s}
      durationInFrames={480}
      fps={60}
      width={1080}
      height={1920}
    />
    <Composition
      id="MitsugoBagindas60s"
      component={MitsugoBagindas60s}
      durationInFrames={3600}
      fps={60}
      width={1080}
      height={1920}
    />
    <Composition
      id="KeduaFull60"
      component={KeduaFull}
      durationInFrames={2828}
      fps={60}
      width={1080}
      height={1920}
    />
    <Composition
      id="SinematikSunset18s"
      component={SinematikSunset18s}
      durationInFrames={1080}
      fps={60}
      width={1080}
      height={1920}
    />
    <Composition id="BuildABitchFull60" component={BuildABitch} durationInFrames={7266} fps={60} width={1080} height={1920} />
    <Composition id="StecuPreview30" component={Stecu} durationInFrames={1690} fps={30} width={1080} height={1920} />
    <Composition id="StecuFull60" component={Stecu} durationInFrames={3380} fps={60} width={1080} height={1920} />
      <Composition id="BoomClapPreview30" component={BoomClap} durationInFrames={975} fps={30} width={1080} height={1920} />
    <Composition id="BoomClapFull60" component={BoomClap} durationInFrames={1950} fps={60} width={1080} height={1920} />
    <Composition id="TersimpanPreview30" component={Tersimpan} durationInFrames={1980} fps={30} width={1080} height={1920} />
    <Composition id="TersimpanFull60" component={Tersimpan} durationInFrames={3960} fps={60} width={1080} height={1920} />
    <Composition id="AstagaFullPreview30" component={AstagaFull} durationInFrames={4494} fps={30} width={1080} height={1920} />
    <Composition id="AstagaFull60" component={AstagaFull} durationInFrames={8987} fps={60} width={1080} height={1920} />
    <Composition id="SusisPreview30" component={Susis} durationInFrames={8763} fps={30} width={1080} height={1920} />
    <Composition id="Susis60" component={Susis} durationInFrames={17525} fps={60} width={1080} height={1920} />
  </>
);
