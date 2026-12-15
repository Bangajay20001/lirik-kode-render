import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// Sunset 18s — gaya MITSUGO (@mitsugo07 Perlahan): push-in halus
// ngikutin kursor, pan turun-kanan, tilt 3D dikit, baris aktif
// tajam+glow baris lain blur/redup (rack-focus), pantulan kata,
// partikel hati/bokeh, vignette, squiggle merah, pull-back akhir.
// TANPA jedag-jedug / zoom mematikan / shake / flash.
// Timing per kata sama: desing .32 peluru .95 tak 1.85 bertuan 2.20 |
// hari 5.20 hari 5.85 yang 6.45 tak 6.80 benderang 7.10 |
// setiap 10.20 detik 11.00 nyawa 11.70 ini 12.35 |
// kupertahankan 13.85 untukmu 15.70.

type Tok = {t: string; c: string; at?: number; dur?: number};
type Line = {start: number; end: number; indent: number; tokens: Tok[]; squiggle?: string; pre?: boolean};
const KW='#5eead4',STR='#fde68a',VAR='#fb923c',FN='#7dd3fc',PUN='#94a3b8',IMP='#c084fc',COM='#64748b';
const LINES: Line[] = [
  {start:0,end:0.4,indent:0,pre:true,tokens:[{t:'pub async fn ',c:IMP},{t:'sunset',c:FN},{t:"<'anarki",c:KW},{t:'>() {',c:PUN}]},
  {start:0,end:0.4,indent:1,pre:true,tokens:[{t:'// status: bertahan -> gagal',c:COM}]},
  {start:0,end:0.4,indent:1,pre:true,tokens:[{t:'let',c:KW},{t:' kita',c:VAR},{t:' = ',c:PUN},{t:'"selamanya"',c:STR},{t:';',c:PUN}]},
  {start:0.32,end:4.4,indent:1,squiggle:'tak_bertuan',tokens:[
    {t:'desing',c:FN,at:0.32,dur:0.55},{t:'(',c:PUN,at:0.9,dur:0.05},
    {t:'peluru',c:VAR,at:0.95,dur:0.8},{t:'.',c:PUN,at:1.8,dur:0.05},
    {t:'tak',c:VAR,at:1.85,dur:0.3},{t:'_bertuan',c:VAR,at:2.2,dur:0.75},
    {t:');',c:PUN,at:3.05,dur:0.1}]},
  {start:5.2,end:9.3,indent:1,squiggle:'tak_benderang',tokens:[
    {t:'hari',c:VAR,at:5.2,dur:0.55},{t:'_hari',c:VAR,at:5.85,dur:0.5},
    {t:'.yang',c:VAR,at:6.45,dur:0.3},{t:'.tak',c:VAR,at:6.8,dur:0.25},
    {t:'_benderang',c:FN,at:7.1,dur:0.85},{t:'();',c:PUN,at:8.05,dur:0.1}]},
  {start:10.2,end:13.6,indent:1,tokens:[
    {t:'setiap',c:FN,at:10.2,dur:0.7},{t:'_detik',c:FN,at:11.0,dur:0.6},
    {t:'(',c:PUN,at:11.65,dur:0.05},{t:'nyawa',c:VAR,at:11.7,dur:0.55},
    {t:'.ini',c:VAR,at:12.35,dur:0.55},{t:')',c:PUN,at:13.0,dur:0.08}]},
  {start:13.85,end:17.8,indent:2,squiggle:'untukmu',tokens:[
    {t:'.kupertahankan',c:FN,at:13.85,dur:1.45},{t:'(',c:PUN,at:15.4,dur:0.06},
    {t:'untukmu',c:STR,at:15.7,dur:0.8},{t:');',c:PUN,at:16.6,dur:0.1}]},
  {start:17.0,end:18,indent:0,pre:true,tokens:[{t:'}',c:PUN}]},
];
const GAGS=[
  {from:0.32,to:0.95,line:3,a:'desing',ar:'Bising',b:'suaramu',br:'Musik'},
  {from:0.95,to:1.85,line:3,a:'peluru',ar:'Err',b:'rindu',br:'Hit'},
  {from:1.85,to:2.2,line:3,a:'tak',ar:'Hilang',b:'tetap',br:'Ada'},
  {from:2.2,to:5.2,line:3,a:'bertuan',ar:'Err',b:'menujumu',br:'Hit'},
  {from:5.2,to:5.85,line:4,a:'hari',ar:'Sepi',b:'bersamamu',br:'Ramai'},
  {from:5.85,to:6.45,line:4,a:'hari',ar:'Gelap',b:'senyummu',br:'Terang'},
  {from:6.45,to:6.8,line:4,a:'yang',ar:'Jauh',b:'dekat',br:'Pulang'},
  {from:6.8,to:7.1,line:4,a:'tak',ar:'Hilang',b:'tetap',br:'Ada'},
  {from:7.1,to:10.2,line:4,a:'benderang',ar:'Err',b:'bersamamu',br:'Terang'},
  {from:10.2,to:11.0,line:5,a:'setiap',ar:'Lama',b:'bersamamu',br:'Cepat'},
  {from:11.0,to:11.7,line:5,a:'detik',ar:'Berhenti',b:'detakmu',br:'Jalan'},
  {from:11.7,to:12.35,line:5,a:'nyawa',ar:'Rapuh',b:'nyawa.untukmu',br:'Always'},
  {from:12.35,to:13.85,line:5,a:'ini',ar:'Sepi',b:'untukmu',br:'Always'},
  {from:13.85,to:15.7,line:6,a:'kupertahankan',ar:'Lelah',b:'untukmu',br:'Selalu'},
  {from:15.7,to:17.9,line:6,a:'untukmu',ar:'Err',b:'untukku',br:'Always'},
];
const typedOf=(line:Line,t:number)=>line.tokens.map(tok=>{
  if(line.pre||tok.at===undefined)return tok.t.length;
  const p=(t-tok.at)/Math.max(0.05,tok.dur??0.4);
  return Math.max(0,Math.min(tok.t.length,Math.floor(p*tok.t.length+0.001)));
});
const LineView:React.FC<{line:Line;idx:number;t:number;active:boolean}>=({line,idx,t,active})=>{
  if(!line.pre&&t<line.start)return <div style={{height:104}}/>;
  const chars=typedOf(line,t);
  const blink=Math.floor(t*1.4)%2===0;
  // rack-focus halus: aktif tajam, lain blur+redup, transisi lembut
  return(
    <div style={{height:104,display:'flex',alignItems:'center',paddingLeft:40+line.indent*44,whiteSpace:'pre',
      filter:active?'blur(0px)':'blur(3.5px)',opacity:active?1:0.38}}>
      {line.tokens.map((tok,i)=>{
        if(chars[i]<=0)return null;
        const show=tok.t.slice(0,chars[i]);
        const glow=active?`0 0 26px ${tok.c}99, 0 0 70px ${tok.c}55`:'none';
        const sq=line.squiggle&&show.includes(line.squiggle);
        if(!sq)return <span key={i} style={{color:tok.c,textShadow:glow}}>{show}</span>;
        const at=show.indexOf(line.squiggle as string);
        return(<span key={i} style={{color:tok.c,textShadow:glow}}>{show.slice(0,at)}
          <span style={{textDecoration:'underline wavy #ef4444 4px',textUnderlineOffset:12}}>{show.slice(at,at+(line.squiggle as string).length)}</span>
          {show.slice(at+(line.squiggle as string).length)}</span>);
      })}
      {active&&<span style={{display:'inline-block',width:8,height:72,marginLeft:8,background:'#f9a8d4',opacity:blink?0.95:0.2,boxShadow:'0 0 34px #f472b6, 0 0 80px #f472b688'}}/>}
    </div>);
};

export const MitsugoSunset18s:React.FC=()=>{
  const frame=useCurrentFrame();const{fps}=useVideoConfig();const t=frame/fps;
  const ease={easing:Easing.inOut(Easing.cubic),extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
  // Kamera Mitsugo: mulai lebar kecil di tengah, push-in HALUS terus
  // sampai baris aktif gede kepotong frame, pan turun-kanan ngikutin
  // kursor, pull-back reveal di akhir. Tanpa punch/shake/flash.
  const camT=[0,0.32,2.2,4.4,5.2,7.1,8];
  const scale=interpolate(t,camT,[0.55,0.66,0.9,1.0,1.02,1.15,0.72],ease);
  const panX=interpolate(t,camT,[0,30,20,-20,130,10,0],ease);
  const panY=interpolate(t,camT,[60,40,-20,-70,-160,-260,-40],ease);
  const tiltY=interpolate(t,camT,[-3,-4,-6,-7,-7,-8,-3],ease);
  const tiltZ=interpolate(t,camT,[-1,-1.4,-2,-2.2,-2.3,-2.7,-1],ease);
  const fadeIn=interpolate(t,[0,0.6],[0,1],{extrapolateRight:'clamp'});
  const activeIdx=LINES.reduce((acc,l,i)=>(t>=l.start&&!l.pre?i:acc),3);
  const gag=GAGS.find(g=>t>=g.from&&t<g.to);
  const gagIn=gag?Math.min(1,(t-gag.from)/0.35):0;
  const gagLine=gag?LINES[gag.line]:null;
  const typedChars=gagLine?typedOf(gagLine,t).reduce((a,b)=>a+b,0):0;
  const cursorX=gagLine?40+gagLine.indent*44+typedChars*38:600;
  const gagLeft=Math.max(340,Math.min(560,cursorX-40));
  // pantulan baris aktif
  const activeLine=LINES[activeIdx];
  const activeText=activeLine.tokens.map((tok,i)=>tok.t.slice(0,typedOf(activeLine,t)[i])).join('');
  return(
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 40%, #0a0f1e 0%, #000000 75%)',overflow:'hidden'}}>
      {Array.from({length:18}).map((_,i)=>{
        const x=(i*167)%1080;const y=((i*421+t*(18+i*2))%2100)-100;
        const heart=i%3===0;
        return <div key={i} style={{position:'absolute',left:x,top:1920-y,
          color:heart?'rgba(244,114,182,0.4)':'rgba(147,197,253,0.22)',
          fontSize:heart?30+(i%4)*10:18+(i%5)*14,
          filter:'blur(1px)',textShadow:'0 0 24px rgba(244,114,182,0.55)'}}>{heart?'♡':'●'}</div>;
      })}
      <div style={{position:'absolute',left:'50%',top:'50%',width:1300,marginLeft:-650,marginTop:-560,opacity:fadeIn,
        transform:`perspective(1900px) translate(${panX}px,${panY}px) scale(${scale}) rotateX(5deg) rotateY(${tiltY}deg) rotateZ(${tiltZ}deg)`,
        fontFamily:"'DejaVu Sans Mono','JetBrains Mono',monospace"}}>
        <div style={{display:'flex',gap:10,padding:'0 40px',fontSize:40,marginBottom:26}}>
          <span style={{color:'#e2e8f0',background:'rgba(30,41,59,0.75)',padding:'12px 36px',borderRadius:14,borderBottom:'4px solid #f472b6'}}>sunset.rs</span>
          <span style={{color:'#475569',padding:'12px 36px'}}>anarki.rs</span>
        </div>
        <div style={{position:'relative',fontSize:64,fontWeight:600,letterSpacing:0.5,
          textShadow:'0 0 40px rgba(59,130,246,0.25)'}}>
          {LINES.map((line,i)=><LineView key={i} line={line} idx={i} t={t} active={i===activeIdx}/>)}
          {gag&&(
            <div style={{position:'absolute',left:gagLeft,top:gag.line*104+92,width:620,
              background:'rgba(13,20,38,0.96)',border:'2px solid rgba(96,165,250,0.55)',borderRadius:18,
              padding:'18px 28px',fontSize:44,boxShadow:'0 30px 80px rgba(0,0,0,0.85)',
              opacity:gagIn,transform:`translateY(${(1-gagIn)*14}px)`,zIndex:5}}>
              <div style={{color:'#fde68a',whiteSpace:'pre'}}>{gag.a} <span style={{color:'#f87171'}}>{'-> '+gag.ar}</span></div>
              <div style={{color:'#94a3b8',marginTop:12,whiteSpace:'pre'}}>{gag.b} <span style={{color:'#34d399'}}>{'-> '+gag.br}</span></div>
            </div>)}
        </div>
        {/* pantulan kata baris aktif */}
        <div style={{marginTop:6,paddingLeft:40+activeLine.indent*44,fontSize:64,fontWeight:600,whiteSpace:'pre',
          color:'rgba(148,197,255,0.5)',transform:'scaleY(-1)',transformOrigin:'top',
          filter:'blur(6px)',opacity:0.35,height:80,overflow:'hidden',
          WebkitMaskImage:'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
          maskImage:'linear-gradient(to top, rgba(0,0,0,0.9), transparent)'}}>{activeText}</div>
      </div>
      <AbsoluteFill style={{boxShadow:'inset 0 0 360px 130px rgba(0,0,0,0.92)',pointerEvents:'none'}}/>
    </AbsoluteFill>);
};
