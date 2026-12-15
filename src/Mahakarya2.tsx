import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// Sunset di Tanah Anarki 18s — gaya MAHAKARYA (VS Code curved-OLED lega,
// terminal lebar, kode gede ngisi frame) + trik pull-back reveal sinematik:
// makro nempel kata -> mundur akhir frasa -> punch zoom mematikan frasa
// berikutnya. Timing per kata sama persis tes sinematik v3 (onset vokal
// terverifikasi envelope): desing .32 peluru .95 tak 1.85 bertuan 2.20 |
// hari 5.20 hari 5.85 yang 6.45 tak 6.80 benderang 7.10 | setiap 10.20
// detik 11.00 nyawa 11.70 ini 12.35 | kupertahankan 13.85 untukmu 15.70.

type Tok = {t: string; c: string; at?: number; dur?: number};
type Line = {start: number; end: number; indent: number; tokens: Tok[]; squiggle?: string; pre?: boolean};

const KW = '#5eead4';
const STR = '#fde68a';
const VAR = '#fb923c';
const FN = '#7dd3fc';
const PUN = '#94a3b8';
const IMP = '#c084fc';
const COM = '#64748b';

const LINES: Line[] = [
  {start: 0, end: 0.4, indent: 0, pre: true, tokens: [
    {t: 'pub async fn ', c: IMP}, {t: 'sunset', c: FN},
    {t: "<'anarki", c: KW}, {t: '>() {', c: PUN}]},
  {start: 0, end: 0.4, indent: 1, pre: true, tokens: [
    {t: '// superman is dead, versi anarki', c: COM}]},
  {start: 0, end: 0.4, indent: 1, pre: true, tokens: [
    {t: 'import', c: IMP}, {t: ' { nyawa, rindu } ', c: PUN},
    {t: 'from', c: IMP}, {t: ' "./tanah-anarki"', c: STR}, {t: ';', c: PUN}]},
  {start: 0, end: 0.4, indent: 1, pre: true, tokens: [
    {t: 'const', c: KW}, {t: ' status', c: VAR}, {t: ' = ', c: PUN},
    {t: '"bertahan"', c: STR}, {t: ';', c: PUN}]},
  {start: 0.32, end: 4.4, indent: 1, squiggle: 'tak_bertuan', tokens: [
    {t: 'desing', c: FN, at: 0.32, dur: 0.55}, {t: '(', c: PUN, at: 0.9, dur: 0.05},
    {t: 'peluru', c: VAR, at: 0.95, dur: 0.8}, {t: '.', c: PUN, at: 1.8, dur: 0.05},
    {t: 'tak', c: VAR, at: 1.85, dur: 0.3}, {t: '_bertuan', c: VAR, at: 2.2, dur: 0.75},
    {t: ');', c: PUN, at: 3.05, dur: 0.1}]},
  {start: 5.2, end: 9.3, indent: 1, tokens: [
    {t: 'hari', c: VAR, at: 5.2, dur: 0.55}, {t: '_hari', c: VAR, at: 5.85, dur: 0.5},
    {t: '.yang', c: VAR, at: 6.45, dur: 0.3}, {t: '.tak', c: VAR, at: 6.8, dur: 0.25},
    {t: '_benderang', c: FN, at: 7.1, dur: 0.85}, {t: '();', c: PUN, at: 8.05, dur: 0.1}]},
  {start: 10.2, end: 13.6, indent: 1, tokens: [
    {t: 'setiap', c: FN, at: 10.2, dur: 0.7}, {t: '_detik', c: FN, at: 11.0, dur: 0.6},
    {t: '(', c: PUN, at: 11.65, dur: 0.05}, {t: 'nyawa', c: VAR, at: 11.7, dur: 0.55},
    {t: '.ini', c: VAR, at: 12.35, dur: 0.55}, {t: ')', c: PUN, at: 13.0, dur: 0.08}]},
  {start: 13.85, end: 17.8, indent: 2, squiggle: 'untukmu', tokens: [
    {t: '.kupertahankan', c: FN, at: 13.85, dur: 1.45}, {t: '(', c: PUN, at: 15.4, dur: 0.06},
    {t: 'untukmu', c: STR, at: 15.7, dur: 0.8}, {t: ');', c: PUN, at: 16.6, dur: 0.1}]},
  {start: 17.0, end: 18, indent: 0, pre: true, tokens: [{t: '}', c: PUN}]},
];

const PHRASE = [0.32, 5.2, 10.2, 13.85];
const TIER_B = [0.95, 2.2, 6.8, 7.1, 11.0, 12.35, 15.7];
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
  if (!line.pre && t < line.start) return <div style={{height: 96}} />;
  const tokChars = line.tokens.map((tok) => {
    if (line.pre || tok.at === undefined) return tok.t.length;
    const p = (t - tok.at) / Math.max(0.05, tok.dur ?? 0.4);
    return Math.max(0, Math.min(tok.t.length, Math.floor(p * tok.t.length + 0.001)));
  });
  const blink = Math.floor(t * 1.6) % 2 === 0;
  return (
    <div style={{
      height: 96, display: 'flex', alignItems: 'center',
      paddingLeft: 34 + line.indent * 30, paddingRight: 24, whiteSpace: 'pre',
      background: active ? 'linear-gradient(90deg, rgba(30,58,138,0.65), rgba(30,58,138,0.25))' : 'transparent',
      borderLeft: active ? '5px solid rgba(96,165,250,0.95)' : '5px solid transparent',
      opacity: done && !active ? 0.45 : 1,
    }}>
      <span style={{color: '#334155', width: 64, textAlign: 'right', marginRight: 34, fontSize: 36}}>{idx + 1}</span>
      {line.tokens.map((tok, i) => {
        if (tokChars[i] <= 0) return null;
        const show = tok.t.slice(0, tokChars[i]);
        const sq = line.squiggle && show.includes(line.squiggle);
        if (!sq) return <span key={i} style={{color: tok.c, textShadow: `0 0 22px ${tok.c}88, 0 0 54px ${tok.c}44`}}>{show}</span>;
        const at = show.indexOf(line.squiggle as string);
        return (
          <span key={i} style={{color: tok.c, textShadow: `0 0 22px ${tok.c}88`}}>
            {show.slice(0, at)}
            <span style={{textDecoration: 'underline wavy #ef4444 4px', textUnderlineOffset: 10}}>{show.slice(at, at + (line.squiggle as string).length)}</span>
            {show.slice(at + (line.squiggle as string).length)}
          </span>
        );
      })}
      {active && <span style={{display: 'inline-block', width: 30, height: 64, marginLeft: 5, background: '#f472b6', opacity: blink ? 0.95 : 0.15, boxShadow: '0 0 30px #f472b6'}} />}
    </div>
  );
};

export const Mahakarya2Sunset18s: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // Kamera mahakarya + pull-back: makro nempel kata (scale ~1.2, jendela
  // ngisi frame), mundur reveal konteks+terminal lega di akhir frasa
  // (scale ~0.64), punch JJ di onset frasa berikutnya.
  const camT = [0, 0.32, 2.2, 3.6, 4.7, 5.2, 7.1, 8.6, 9.7, 10.2, 12.35, 13.3, 13.85, 15.7, 16.9, 18];
  const ease = {easing: Easing.inOut(Easing.cubic), extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
  const camScale = interpolate(t, camT, [0.7, 0.92, 1.2, 1.22, 0.64, 0.92, 1.2, 1.22, 0.64, 0.92, 1.2, 1.1, 0.98, 1.18, 1.12, 0.66], ease);
  const panX = interpolate(t, camT, [40, 300, 60, -160, 0, 300, 40, -160, 0, 300, 40, -80, 280, -40, -160, 0], ease);
  const panY = interpolate(t, camT, [90, 200, 140, 90, 0, 40, -20, -60, 0, -90, -160, -180, -210, -270, -300, -40], ease);
  const tiltY = interpolate(t, camT, [-5, -8, -12, -13, -5, -8, -12, -13, -5, -8, -12, -10, -8, -12, -11, -5], ease);

  const punchA = zoomEnv(t, PHRASE, 5.2);
  const punchB = zoomEnv(t, TIER_B, 6.5);
  const jjZoom = 1 + 0.52 * punchA + 0.18 * punchB;
  const hit = hitEnv(t, PHRASE, 16);
  const shakeX = Math.sin(frame * 2.7) * hit * 18;
  const shakeY = Math.cos(frame * 3.4) * hit * 12;
  const fadeIn = interpolate(t, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'});
  const activeIdx = LINES.reduce((acc, l, i) => (t >= l.start && !l.pre ? i : acc), 4);
  // Autocomplete gag NEMPEL TERUS selama ketikan (perintah Ajayy
  // 2026-12-15: di semua lirik, bukan cuma akhir frasa). Popup tampil
  // kontinu dari onset frasa pertama sampai akhir, tanpa jeda
  // antarfrasa, dan posisinya mengikuti kursor ketikan.
  // SINKRON PER KATA (Ajayy 2026-12-15: gag sama lirik gak sinkron):
  // popup ganti persis di onset tiap kata, kata atas popup = kata yang
  // lagi diketik/dinyanyikan saat itu juga.
  const GAGS = [
    {from: 0.32, to: 0.95, line: 4, a: 'desing', ar: 'Bising', b: 'suaramu', br: 'Musik'},
    {from: 0.95, to: 1.85, line: 4, a: 'peluru', ar: 'Err', b: 'rindu', br: 'Hit'},
    {from: 1.85, to: 2.2, line: 4, a: 'tak', ar: 'Hilang', b: 'tetap', br: 'Ada'},
    {from: 2.2, to: 5.2, line: 4, a: 'bertuan', ar: 'Err', b: 'menujumu', br: 'Hit'},
    {from: 5.2, to: 5.85, line: 5, a: 'hari', ar: 'Sepi', b: 'bersamamu', br: 'Ramai'},
    {from: 5.85, to: 6.45, line: 5, a: 'hari', ar: 'Gelap', b: 'senyummu', br: 'Terang'},
    {from: 6.45, to: 6.8, line: 5, a: 'yang', ar: 'Jauh', b: 'dekat', br: 'Pulang'},
    {from: 6.8, to: 7.1, line: 5, a: 'tak', ar: 'Hilang', b: 'tetap', br: 'Ada'},
    {from: 7.1, to: 10.2, line: 5, a: 'benderang', ar: 'Err', b: 'bersamamu', br: 'Terang'},
    {from: 10.2, to: 11.0, line: 6, a: 'setiap', ar: 'Lama', b: 'bersamamu', br: 'Cepat'},
    {from: 11.0, to: 11.7, line: 6, a: 'detik', ar: 'Berhenti', b: 'detakmu', br: 'Jalan'},
    {from: 11.7, to: 12.35, line: 6, a: 'nyawa', ar: 'Rapuh', b: 'nyawa.untukmu', br: 'Always'},
    {from: 12.35, to: 13.85, line: 6, a: 'ini', ar: 'Sepi', b: 'untukmu', br: 'Always'},
    {from: 13.85, to: 15.7, line: 7, a: 'kupertahankan', ar: 'Lelah', b: 'untukmu', br: 'Selalu'},
    {from: 15.7, to: 17.9, line: 7, a: 'untukmu', ar: 'Err', b: 'untukku', br: 'Always'},
  ];
  const gag = GAGS.find((g) => t >= g.from && t < g.to);
  const gagIn = gag ? Math.min(1, (t - gag.from) / 0.18) : 0;
  // Posisi kursor baris aktif: hitung karakter yang sudah diketik.
  const gagLine = gag ? LINES[gag.line] : null;
  const typedChars = gagLine
    ? gagLine.tokens.reduce((sum, tok) => {
        if (tok.at === undefined) return sum + tok.t.length;
        const p = (t - tok.at) / Math.max(0.05, tok.dur ?? 0.4);
        return sum + Math.max(0, Math.min(tok.t.length, Math.floor(p * tok.t.length + 0.001)));
      }, 0)
    : 0;
  // x teks mulai: sidebar 88 + padding editor 8 + padding baris
  // (34 + indent*30) + nomor baris 64 + margin 34. Lebar karakter
  // mono font 58 ≈ 35px. Popup di-clamp biar tetap di dalam jendela.
  const cursorX = gagLine ? 228 + gagLine.indent * 30 + typedChars * 35 : 700;
  const gagLeft = Math.max(260, Math.min(700, cursorX - 60));

  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #0b1020 0%, #000000 72%)', overflow: 'hidden'}}>
      {/* partikel hati mahakarya */}
      {Array.from({length: 14}).map((_, i) => {
        const x = (i * 173) % 1080;
        const y = ((i * 389 + t * (26 + i * 3)) % 2100) - 120;
        return <div key={i} style={{position: 'absolute', left: x, top: 1920 - y, color: 'rgba(244,114,182,0.35)', fontSize: 26 + (i % 4) * 8, textShadow: '0 0 16px rgba(244,114,182,0.6)'}}>{'♡'}</div>;
      })}
      <div style={{
        position: 'absolute', left: '50%', top: '50%', width: 1760, marginLeft: -880, marginTop: -640,
        opacity: fadeIn,
        transform: `perspective(1800px) translate(${panX + shakeX}px, ${panY + shakeY}px) scale(${camScale * jjZoom}) rotateX(6deg) rotateY(${tiltY}deg) rotateZ(-1.8deg)`,
        fontFamily: "'DejaVu Sans Mono', 'JetBrains Mono', monospace",
      }}>
        <div style={{
          borderRadius: 44, border: '3px solid rgba(148,163,184,0.4)',
          background: 'linear-gradient(160deg, #0d1526 0%, #05080f 55%, #0a1120 100%)',
          boxShadow: '0 0 110px rgba(59,130,246,0.32), 0 50px 140px rgba(0,0,0,0.9), inset 0 0 170px rgba(0,0,0,0.75)',
          overflow: 'hidden', position: 'relative',
        }}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '26px 36px', background: 'rgba(15,23,42,0.92)', borderBottom: '2px solid rgba(51,65,85,0.7)'}}>
            <span style={{width: 26, height: 26, borderRadius: '50%', background: '#f87171', boxShadow: '0 0 16px #f8717188'}} />
            <span style={{width: 26, height: 26, borderRadius: '50%', background: '#fbbf24', boxShadow: '0 0 16px #fbbf2488'}} />
            <span style={{width: 26, height: 26, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 16px #34d39988'}} />
            <span style={{marginLeft: 30, color: '#94a3b8', fontSize: 36}}>cermin-retak — Visual Studio Code</span>
          </div>
          <div style={{display: 'flex', gap: 8, padding: '20px 36px 0 120px', fontSize: 42}}>
            <span style={{color: '#e2e8f0', background: 'rgba(30,41,59,0.9)', padding: '14px 38px', borderRadius: '16px 16px 0 0', borderBottom: '4px solid #f472b6'}}>sunset.rs</span>
            <span style={{color: '#475569', padding: '14px 38px'}}>anarki.rs</span>
          </div>
          <div style={{display: 'flex', position: 'relative'}}>
            <div style={{width: 88, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56, paddingTop: 54, color: '#475569', fontSize: 48, borderRight: '2px solid rgba(51,65,85,0.5)'}}>
              <span style={{color: '#e2e8f0'}}>{'▦'}</span><span>{'⌕'}</span><span>{'⑂'}</span><span>{'▷'}</span><span>{'⚙'}</span>
            </div>
            <div style={{flex: 1, padding: '44px 12px 84px 8px', fontSize: 58, fontWeight: 600, letterSpacing: 0.5}}>
              {LINES.map((line, i) => (
                <TypedLine key={i} line={line} idx={i} t={t} active={i === activeIdx} done={t >= line.end} />
              ))}
            </div>
            {gag && (
              <div style={{position: 'absolute', left: gagLeft, top: 44 + gag.line * 96 + 78, width: 680, background: 'rgba(15,23,42,0.97)', border: '2px solid rgba(96,165,250,0.65)', borderRadius: 18, padding: '18px 28px', fontSize: 42, boxShadow: '0 30px 80px rgba(0,0,0,0.85)', opacity: gagIn, transform: `translateY(${(1 - gagIn) * 18}px) scale(${0.96 + gagIn * 0.04})`, transformOrigin: 'top left', zIndex: 5}}>
                <div style={{color: '#fde68a', whiteSpace: 'pre'}}>{gag.a} <span style={{color: '#f87171'}}>{'-> ' + gag.ar}</span></div>
                <div style={{color: '#94a3b8', marginTop: 12, whiteSpace: 'pre'}}>{gag.b} <span style={{color: '#34d399'}}>{'-> ' + gag.br}</span></div>
              </div>
            )}
          </div>
          <div style={{display: 'flex', gap: 46, padding: '18px 36px', background: 'linear-gradient(90deg, #1d4ed8, #2563eb)', color: '#dbeafe', fontSize: 33}}>
            <span>main*</span><span>Ln {activeIdx + 1}, Col 1</span><span>Rust</span><span>UTF-8</span>
          </div>
          <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'linear-gradient(115deg, rgba(255,255,255,0.11) 0%, rgba(255,255,255,0.02) 32%, transparent 55%), radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.5) 100%)'}} />
        </div>
      </div>
      <AbsoluteFill style={{background: '#ffffff', opacity: hit * 0.22, pointerEvents: 'none'}} />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 340px 120px rgba(0,0,0,0.9)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
