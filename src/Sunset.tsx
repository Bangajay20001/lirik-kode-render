import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// Sunset di Tanah Anarki (SID) reff 18s, gaya sinematik breathing zoom +
// JJ zoom mematikan. TIMING PER KATA v2 (2026-12-15, Ajayy: ketikan+JJ
// gak sinkron): onset kata dari Whisper medium word-timestamps, diverifikasi
// + dikoreksi pakai envelope energi band vokal 300-3400Hz. Klip audio mulai
// 44.8s lagu penuh; semua waktu di bawah relatif klip. Onset vokal (rel):
// desing .32 peluru .95 tak 1.85 bertuan 2.20(hold) | hari 5.20 hari 5.85
// yang 6.45 tak 6.80 benderang 7.10(hold) | setiap 10.20 detik 11.00
// nyawa 11.70 ini 12.35 | kupertahankan 13.85 untukmu 15.70.

type Tok = {t: string; c: string; at?: number; dur?: number};
type Line = {
  start: number;
  end: number;
  indent: number;
  tokens: Tok[];
  squiggle?: string;
  pre?: boolean;
};

const KW = '#5eead4';
const STR = '#fde68a';
const VAR = '#fb923c';
const FN = '#7dd3fc';
const PUN = '#94a3b8';
const IMP = '#c084fc';

const LINES: Line[] = [
  {start: 0, end: 0.4, indent: 0, pre: true, tokens: [
    {t: 'import', c: IMP}, {t: ' { nyawa, rindu } ', c: PUN},
    {t: 'from', c: IMP}, {t: ' "./tanah-anarki"', c: STR}, {t: ';', c: PUN}]},
  {start: 0, end: 0.4, indent: 0, pre: true, tokens: [
    {t: 'const', c: KW}, {t: ' status', c: VAR}, {t: ' = ', c: PUN},
    {t: '"bertahan"', c: STR}, {t: ';', c: PUN}]},
  // desing(peluru.tak_bertuan); — kata landing di onset vokal
  {start: 0.32, end: 4.4, indent: 0, squiggle: 'tak_bertuan', tokens: [
    {t: 'desing', c: FN, at: 0.32, dur: 0.55}, {t: '(', c: PUN, at: 0.9, dur: 0.05},
    {t: 'peluru', c: VAR, at: 0.95, dur: 0.8}, {t: '.', c: PUN, at: 1.8, dur: 0.05},
    {t: 'tak', c: VAR, at: 1.85, dur: 0.3}, {t: '_bertuan', c: VAR, at: 2.2, dur: 0.75},
    {t: ');', c: PUN, at: 3.05, dur: 0.1}]},
  // hari_hari.yang.tak_benderang();
  {start: 5.2, end: 9.3, indent: 0, tokens: [
    {t: 'hari', c: VAR, at: 5.2, dur: 0.55}, {t: '_hari', c: VAR, at: 5.85, dur: 0.5},
    {t: '.yang', c: VAR, at: 6.45, dur: 0.3}, {t: '.tak', c: VAR, at: 6.8, dur: 0.25},
    {t: '_benderang', c: FN, at: 7.1, dur: 0.85}, {t: '();', c: PUN, at: 8.05, dur: 0.1}]},
  // setiap_detik(nyawa.ini)
  {start: 10.2, end: 13.6, indent: 0, tokens: [
    {t: 'setiap', c: FN, at: 10.2, dur: 0.7}, {t: '_detik', c: FN, at: 11.0, dur: 0.6},
    {t: '(', c: PUN, at: 11.65, dur: 0.05}, {t: 'nyawa', c: VAR, at: 11.7, dur: 0.55},
    {t: '.ini', c: VAR, at: 12.35, dur: 0.55}, {t: ')', c: PUN, at: 13.0, dur: 0.08}]},
  // .kupertahankan(untukmu);
  {start: 13.85, end: 17.8, indent: 1, squiggle: 'untukmu', tokens: [
    {t: '.kupertahankan', c: FN, at: 13.85, dur: 1.45}, {t: '(', c: PUN, at: 15.4, dur: 0.06},
    {t: 'untukmu', c: STR, at: 15.7, dur: 0.8}, {t: ');', c: PUN, at: 16.6, dur: 0.1}]},
];

const plain = (l: Line) => l.tokens.map((x) => x.t).join('');

// JJ zoom mematikan: slam di frame beat, puncak +4 frame @60fps, decay cepat.
const PHRASE = [0.32, 5.2, 10.2, 13.85]; // Tier A 1.52x di onset kata pertama frasa
const TIER_B = [0.95, 2.2, 6.8, 7.1, 11.0, 12.35, 15.7]; // 1.18x di onset kata kunci
const zoomEnv = (t: number, times: number[], decay: number) => {
  const atk = 4 / 60;
  let v = 0;
  for (const b of times) {
    const dt = t - b;
    if (dt >= 0 && dt < atk) {
      const s = dt / atk;
      v = Math.max(v, 0.55 + 0.45 * (s * s * (3 - 2 * s)));
    } else if (dt >= atk && dt < 0.9) {
      v = Math.max(v, Math.exp(-(dt - atk) * decay));
    }
  }
  return v;
};
const hitEnv = (t: number, times: number[], decay: number) => {
  let v = 0;
  for (const b of times) {
    const dt = t - b;
    if (dt >= 0 && dt < 0.5) v = Math.max(v, Math.exp(-dt * decay));
  }
  return v;
};

const TypedLine: React.FC<{line: Line; idx: number; t: number; active: boolean; done: boolean}> = ({line, idx, t, active, done}) => {
  if (!line.pre && t < line.start) return <div style={{height: 74}} />;
  // ketikan per token: tiap kata muncul mulai onset vokalnya
  const tokChars = line.tokens.map((tok) => {
    if (line.pre || tok.at === undefined) return tok.t.length;
    const p = (t - tok.at) / Math.max(0.05, tok.dur ?? 0.4);
    return Math.max(0, Math.min(tok.t.length, Math.floor(p * tok.t.length + 0.001)));
  });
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
        background: active ? 'rgba(30,58,138,0.5)' : 'transparent',
        borderLeft: active ? '4px solid rgba(96,165,250,0.9)' : '4px solid transparent',
        opacity: done && !active ? 0.38 : 1,
        filter: done && !active ? 'blur(1.6px)' : 'none',
      }}
    >
      <span style={{color: '#334155', width: 56, textAlign: 'right', marginRight: 26, fontSize: 30}}>
        {idx + 1}
      </span>
      {line.tokens.map((tok, i) => {
        if (tokChars[i] <= 0) return null;
        const show = tok.t.slice(0, tokChars[i]);
        const sq = line.squiggle && show.includes(line.squiggle);
        if (!sq) {
          return (
            <span key={i} style={{color: tok.c, textShadow: `0 0 18px ${tok.c}66, 0 0 42px ${tok.c}33`}}>
              {show}
            </span>
          );
        }
        const at = show.indexOf(line.squiggle as string);
        const before = show.slice(0, at);
        const mid = show.slice(at, at + (line.squiggle as string).length);
        const after = show.slice(at + (line.squiggle as string).length);
        return (
          <span key={i} style={{color: tok.c, textShadow: `0 0 18px ${tok.c}66`}}>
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

export const SinematikSunset18s: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // Kamera combo: opening lebar (seluruh jendela VS Code kelihatan) 0-1,4 dtk,
  // push-in sinematik 1,4-3,2 dtk ke crop dekat, lalu JJ zoom mematikan
  // menumpuk di atasnya tiap beat.
  // Kamera SINEMATIK breathing zoom (trik @salz689/@cryfor984): makro nempel
  // kata yang lagi diketik ngikutin kursor, pull-back reveal mundur di akhir
  // frasa ngasih liat konteks kode, lalu punch JJ di frasa berikutnya.
  // Gerak terus-menerus, bukan opening lebar statis.
  const camT = [0, 0.32, 2.2, 3.6, 4.6, 5.2, 7.1, 8.6, 9.7, 10.2, 12.35, 13.4, 13.85, 15.7, 16.9, 18];
  const camScale = interpolate(t, camT, [0.78, 0.95, 1.18, 1.2, 0.84, 0.96, 1.18, 1.2, 0.84, 0.96, 1.18, 1.2, 0.92, 1.16, 1.12, 0.88], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // pan ngikutin kursor: frasa 1 baris atas bergerak ke kanan, pull-back
  // balik tengah, frasa 2 baris bawah bergerak ke kanan lagi.
  const panX = interpolate(t, camT, [60, 200, 60, -90, 10, 190, 40, -80, 10, 190, 40, -70, 180, 20, -80, 0], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const panY = interpolate(t, camT, [50, -40, -90, -100, 20, -110, -160, -170, 0, -180, -230, -240, -260, -310, -320, -120], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // tilt sinematik berubah halus ngikutin napas kamera
  const tiltY = interpolate(t, camT, [-4, -6, -9, -10, -4, -6, -9, -10, -4, -6, -9, -10, -6, -10, -9, -4], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const punchA = zoomEnv(t, PHRASE, 5.2);
  const punchB = zoomEnv(t, TIER_B, 6.5);
  const jjZoom = 1 + 0.52 * punchA + 0.18 * punchB;
  const hit = hitEnv(t, PHRASE, 16);
  const shake = hit * 16;
  const shakeX = Math.sin(frame * 2.7) * shake;
  const shakeY = Math.cos(frame * 3.4) * shake * 0.7;
  const flash = hit * 0.22;
  const fadeIn = interpolate(t, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'});

  const activeIdx = LINES.reduce((acc, l, i) => (t >= l.start && !l.pre ? i : acc), 2);

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #0b1020 0%, #000000 70%)', overflow: 'hidden'}}>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 1560,
          marginLeft: -780,
          marginTop: -620,
          opacity: fadeIn,
          transform: `perspective(1700px) translate(${panX + shakeX}px, ${panY + shakeY}px) scale(${camScale * jjZoom}) rotateX(5deg) rotateY(${tiltY}deg) rotateZ(-1.6deg)`,
          fontFamily: "'DejaVu Sans Mono', 'JetBrains Mono', monospace",
        }}
      >
        {/* Frame VS Code curved-OLED: bezel + layar melengkung + refleksi */}
        <div
          style={{
            borderRadius: 38,
            border: '3px solid rgba(148,163,184,0.35)',
            background: 'linear-gradient(160deg, #0d1526 0%, #05080f 55%, #0a1120 100%)',
            boxShadow: '0 0 90px rgba(59,130,246,0.28), 0 40px 120px rgba(0,0,0,0.85), inset 0 0 140px rgba(0,0,0,0.75)',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {/* title bar */}
          <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '20px 30px', background: 'rgba(15,23,42,0.9)', borderBottom: '2px solid rgba(51,65,85,0.7)'}}>
            <span style={{width: 22, height: 22, borderRadius: '50%', background: '#f87171', boxShadow: '0 0 14px #f8717188'}} />
            <span style={{width: 22, height: 22, borderRadius: '50%', background: '#fbbf24', boxShadow: '0 0 14px #fbbf2488'}} />
            <span style={{width: 22, height: 22, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 14px #34d39988'}} />
            <span style={{marginLeft: 26, color: '#94a3b8', fontSize: 30}}>cermin-retak — Visual Studio Code</span>
          </div>
          {/* tab bar */}
          <div style={{display: 'flex', gap: 6, padding: '16px 30px 0 96px', fontSize: 34}}>
            <span style={{color: '#e2e8f0', background: 'rgba(30,41,59,0.85)', padding: '12px 30px', borderRadius: '14px 14px 0 0', borderBottom: '3px solid #f472b6', textShadow: '0 0 16px rgba(226,232,240,0.5)'}}>
              sunset.ts
            </span>
            <span style={{color: '#475569', padding: '12px 30px'}}>anarki.ts</span>
          </div>
          <div style={{display: 'flex'}}>
            {/* activity bar */}
            <div style={{width: 72, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44, paddingTop: 44, color: '#475569', fontSize: 40, borderRight: '2px solid rgba(51,65,85,0.5)'}}>
              <span style={{color: '#e2e8f0'}}>{'▦'}</span>
              <span>{'⌕'}</span>
              <span>{'⑂'}</span>
              <span>{'▷'}</span>
              <span>{'⚙'}</span>
            </div>
            {/* editor */}
            <div style={{flex: 1, padding: '38px 10px 70px 6px', fontSize: 46, fontWeight: 600, letterSpacing: 0.5}}>
              {LINES.map((line, i) => (
                <TypedLine key={i} line={line} idx={i} t={t} active={i === activeIdx} done={t >= line.end} />
              ))}
            </div>
          </div>
          {/* terminal panel */}
          <div style={{padding: '22px 30px 30px 96px', borderTop: '2px solid rgba(51,65,85,0.7)', fontSize: 30, color: '#64748b'}}>
            <div style={{color: '#94a3b8', letterSpacing: 3, marginBottom: 14}}>TERMINAL</div>
            <div><span style={{color: '#34d399'}}>cermin@retak</span><span style={{color: '#475569'}}>:~/tanah-anarki$</span> <span style={{color: '#cbd5e1'}}>npm run sunset</span></div>
            <div style={{color: '#f87171', marginTop: 10}}>error: peluru.tak_bertuan is not a function</div>
          </div>
          {/* status bar */}
          <div style={{display: 'flex', gap: 38, padding: '14px 30px', background: 'linear-gradient(90deg, #1d4ed8, #2563eb)', color: '#dbeafe', fontSize: 27}}>
            <span>main*</span>
            <span>Ln {activeIdx + 1}, Col 1</span>
            <span>TypeScript</span>
            <span>UTF-8</span>
          </div>
          {/* refleksi layar melengkung */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background:
                'linear-gradient(115deg, rgba(255,255,255,0.10) 0%, rgba(255,255,255,0.02) 32%, transparent 55%), radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.5) 100%)',
            }}
          />
        </div>
      </div>
      {/* flash JJ di beat frasa */}
      <AbsoluteFill style={{background: '#ffffff', opacity: flash, pointerEvents: 'none'}} />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 340px 120px rgba(0,0,0,0.9)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
