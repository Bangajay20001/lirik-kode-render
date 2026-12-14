import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// Gaya @0xrindaman: bidang kode miring melayang di hitam polos, tanpa chrome VS Code.
// Opening lebar (tab + imports) -> push-in sinematik pelan -> crop ekstrem.
// Teks glow, baris aktif highlight + kursor berwarna, baris lama dim+blur.
// Lirik = string dalam kode semantik, red squiggle di kata emosional. Tanpa JJ.

type Tok = {t: string; c: string};
type Line = {
  start: number; // detik, awal frasa vokal
  end: number;
  indent: number;
  tokens: Tok[];
  squiggle?: string; // substring yang digarisbawahi merah
  pre?: boolean; // sudah tertulis sejak awal
};

const KW = '#5eead4'; // keyword mint/cyan
const STR = '#fde68a'; // string kuning hangat
const VAR = '#fb923c'; // variabel oranye
const FN = '#7dd3fc';
const PUN = '#94a3b8';
const COM = '#64748b';
const IMP = '#c084fc';

const LINES: Line[] = [
  {start: 0, end: 0.4, indent: 0, pre: true, tokens: [
    {t: 'import', c: IMP}, {t: ' { hati, kenangan } ', c: PUN},
    {t: 'from', c: IMP}, {t: ' "./perasaan"', c: STR}, {t: ';', c: PUN}]},
  {start: 0, end: 0.4, indent: 0, pre: true, tokens: [
    {t: 'const', c: KW}, {t: ' regret', c: VAR}, {t: ': ', c: PUN},
    {t: 'number', c: FN}, {t: ' = ', c: PUN}, {t: '100', c: VAR}, {t: ';', c: PUN}]},
  {start: 0.45, end: 4.05, indent: 0, tokens: [
    {t: 'const', c: KW}, {t: ' perlahan', c: VAR}, {t: ' = ', c: PUN},
    {t: '"engkaupun"', c: STR}, {t: ';', c: PUN}]},
  {start: 4.28, end: 8.65, indent: 0, tokens: [
    {t: 'hati', c: VAR}, {t: '.', c: PUN}, {t: 'menjauh', c: FN},
    {t: '(', c: PUN}, {t: '"dari diriku"', c: STR}, {t: ');', c: PUN}]},
  {start: 8.9, end: 13.85, indent: 0, tokens: [
    {t: 'kenangan', c: VAR}, {t: '.', c: PUN}, {t: 'melupakan', c: FN},
    {t: '(', c: PUN}, {t: '"semua yang tlah terjadi"', c: STR}, {t: ');', c: PUN}]},
  {start: 14.5, end: 21.05, indent: 0, tokens: [
    {t: 'if', c: KW}, {t: ' (harus) ', c: PUN}, {t: 'meninggalkan', c: FN},
    {t: '(', c: PUN}, {t: '"diriku"', c: STR}, {t: ');', c: PUN}]},
  {start: 21.3, end: 23.45, indent: 2, squiggle: 'untuknya', tokens: [
    {t: 'const', c: KW}, {t: ' untuknya', c: VAR}, {t: ' = ', c: PUN},
    {t: 'true', c: KW}, {t: '; ', c: PUN}, {t: '// bukan untukku', c: COM}]},
  {start: 23.65, end: 26.05, indent: 0, squiggle: 'dengannya', tokens: [
    {t: 'throw new', c: KW}, {t: ' Error', c: FN}, {t: '(', c: PUN},
    {t: '"tak rela kau dengannya"', c: STR}, {t: ');', c: PUN}]},
];

const plain = (l: Line) => l.tokens.map((x) => x.t).join('');

const TypedLine: React.FC<{line: Line; t: number; active: boolean; done: boolean}> = ({line, t, active, done}) => {
  const full = plain(line);
  const chars = line.pre
    ? full.length
    : Math.max(0, Math.min(full.length, Math.floor(((t - line.start) / Math.max(0.1, line.end - line.start)) * full.length)));
  if (!line.pre && t < line.start) return <div style={{height: 74}} />;
  let remaining = chars;
  const cursorColor = '#f472b6';
  const blink = Math.floor(t * 1.6) % 2 === 0;
  return (
    <div
      style={{
        height: 74,
        display: 'flex',
        alignItems: 'center',
        paddingLeft: 28 + line.indent * 22,
        paddingRight: 20,
        whiteSpace: 'pre',
        background: active ? 'rgba(30,58,138,0.45)' : 'transparent',
        borderLeft: active ? '4px solid rgba(96,165,250,0.8)' : '4px solid transparent',
        opacity: done && !active ? 0.38 : 1,
        filter: done && !active ? 'blur(1.6px)' : 'none',
      }}
    >
      <span style={{color: '#334155', width: 56, textAlign: 'right', marginRight: 26, fontSize: 30}}>
        {LINES.indexOf(line) + 1}
      </span>
      {line.tokens.map((tok, i) => {
        if (remaining <= 0) return null;
        const show = tok.t.slice(0, remaining);
        remaining -= tok.t.length;
        const sq = line.squiggle && show.includes(line.squiggle);
        if (!sq) {
          return (
            <span key={i} style={{color: tok.c, textShadow: `0 0 18px ${tok.c}66, 0 0 42px ${tok.c}33`}}>
              {show}
            </span>
          );
        }
        const idx = show.indexOf(line.squiggle as string);
        const before = show.slice(0, idx);
        const mid = show.slice(idx, idx + (line.squiggle as string).length);
        const after = show.slice(idx + (line.squiggle as string).length);
        const st: React.CSSProperties = {color: tok.c, textShadow: `0 0 18px ${tok.c}66`};
        return (
          <span key={i} style={st}>
            {before}
            <span style={{textDecoration: 'underline wavy #ef4444 3px', textUnderlineOffset: 8}}>{mid}</span>
            {after}
          </span>
        );
      })}
      {active && (
        <span
          style={{
            display: 'inline-block',
            width: 26,
            height: 52,
            marginLeft: 4,
            background: cursorColor,
            opacity: blink ? 0.95 : 0.15,
            boxShadow: `0 0 24px ${cursorColor}`,
          }}
        />
      )}
    </div>
  );
};

export const RindamanPerlahan: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // Kamera: lebar -> push-in sinematik pelan -> crop ekstrem, drift diagonal.
  const scale = interpolate(t, [0, 2.2, 14, 26.2], [0.52, 0.72, 1.42, 1.62], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const panX = interpolate(t, [0, 26.2], [30, -90], {extrapolateRight: 'clamp'});
  const panY = interpolate(t, [0, 8, 16, 26.2], [60, 10, -70, -150], {extrapolateRight: 'clamp'});
  const tiltZ = interpolate(t, [0, 26.2], [-3.2, -1.4], {extrapolateRight: 'clamp'});
  const fadeIn = interpolate(t, [0, 0.5], [0, 1], {extrapolateRight: 'clamp'});

  const activeIdx = LINES.reduce((acc, l, i) => (t >= l.start && !l.pre ? i : acc), 2);

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #0b1020 0%, #000000 68%)', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 1480,
          marginLeft: -740,
          marginTop: -420,
          opacity: fadeIn,
          transform: `perspective(1600px) translate(${panX}px, ${panY}px) scale(${scale}) rotateX(7deg) rotateY(-9deg) rotateZ(${tiltZ}deg)`,
          fontFamily: "'DejaVu Sans Mono', 'JetBrains Mono', monospace",
          fontSize: 46,
          fontWeight: 600,
          letterSpacing: 0.5,
        }}
      >
        {/* tab file, tanpa chrome jendela */}
        <div style={{display: 'flex', gap: 14, marginBottom: 34, fontSize: 32}}>
          <span style={{color: '#e2e8f0', background: 'rgba(30,41,59,0.75)', padding: '10px 26px', borderRadius: '14px 14px 0 0', borderBottom: '3px solid #f472b6', textShadow: '0 0 16px rgba(226,232,240,0.5)'}}>
            perlahan.ts
          </span>
          <span style={{color: '#475569', padding: '10px 26px'}}>kekasih.ts</span>
        </div>
        {LINES.map((line, i) => (
          <TypedLine key={i} line={line} t={t} active={i === activeIdx && t < 26.1} done={t >= line.end} />
        ))}
      </div>
      {/* vignette */}
      <AbsoluteFill style={{boxShadow: 'inset 0 0 340px 120px rgba(0,0,0,0.9)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
