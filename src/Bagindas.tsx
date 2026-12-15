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
  {start:0,end:6.5,indent:0,pre:true,tokens:[{t:'pub async fn ',c:IMP},{t:'aku_pasti_tahu',c:FN},{t:"<'hati",c:KW},{t:'>() {',c:PUN}]},
  {start:0,end:6.5,indent:1,pre:true,tokens:[{t:'// status: setia -> selalu',c:COM}]},
  {start:0,end:6.5,indent:1,pre:true,tokens:[{t:'let',c:KW},{t:' kita',c:VAR},{t:' = ',c:PUN},{t:'"selamanya"',c:STR},{t:';',c:PUN}]},
  {start:6.58,end:10.82,indent:1, tokens:[{t:'aku',c:VAR,at:6.58,dur:1.20},{t:'.tak_akan',c:FN,at:7.94,dur:0.90},{t:'.menduakan',c:FN,at:9.00,dur:0.85},{t:'(',c:PUN,at:9.82,dur:0.05},{t:'cintamu',c:STR,at:9.90,dur:0.85},{t:');',c:PUN,at:10.90,dur:0.10}]},
  {start:10.82,end:13.86,indent:1, tokens:[{t:'selama',c:KW,at:10.82,dur:0.55},{t:' kau',c:VAR,at:11.38,dur:0.40},{t:'.tak_duakan',c:FN,at:11.78,dur:0.90},{t:'(',c:PUN,at:12.86,dur:0.05},{t:'aku',c:VAR,at:12.94,dur:0.80},{t:');',c:PUN,at:13.94,dur:0.10}]},
  {start:13.86,end:18.22,indent:1, tokens:[{t:'aku',c:VAR,at:13.86,dur:1.40},{t:'.tak_akan',c:FN,at:15.40,dur:0.65},{t:'.meninggalkan',c:FN,at:16.40,dur:0.95},{t:'(',c:PUN,at:17.32,dur:0.05},{t:'dirimu',c:STR,at:17.40,dur:0.75},{t:');',c:PUN,at:18.40,dur:0.10}]},
  {start:18.22,end:22.02,indent:1, tokens:[{t:'selama',c:KW,at:18.22,dur:0.50},{t:' kau',c:VAR,at:18.76,dur:0.40},{t:'.setia',c:FN,at:19.16,dur:0.90},{t:'(',c:PUN,at:20.02,dur:0.05},{t:'untukku',c:STR,at:20.10,dur:1.20},{t:');',c:PUN,at:21.10,dur:0.10}]},
  {start:22.02,end:25.68,indent:1, tokens:[{t:'aku',c:VAR,at:22.02,dur:0.80},{t:'_pun',c:VAR,at:22.88,dur:0.30},{t:'.juga',c:VAR,at:23.16,dur:0.65},{t:'.kan_setia',c:FN,at:23.88,dur:0.85},{t:'(',c:PUN,at:24.74,dur:0.05},{t:'untukmu',c:STR,at:24.82,dur:0.80},{t:');',c:PUN,at:25.82,dur:0.10}]},
  {start:25.68,end:30.86,indent:1, tokens:[{t:'selama',c:KW,at:25.68,dur:0.90},{t:' hatimu',c:VAR,at:26.62,dur:0.65},{t:' == ',c:PUN,at:27.22,dur:0.05},{t:'untukku',c:STR,at:27.30,dur:1.40},{t:';',c:PUN,at:28.30,dur:0.10}]},
  {start:30.86,end:38.50,indent:1,squiggle:'hatimu', tokens:[{t:'aku',c:VAR,at:30.86,dur:1.20},{t:'.pasti_tahu',c:FN,at:32.20,dur:1.50},{t:'(',c:PUN,at:34.74,dur:0.05},{t:'isi',c:VAR,at:34.82,dur:1.15},{t:'.di_',c:VAR,at:36.06,dur:0.35},{t:'hatimu',c:STR,at:36.44,dur:1.50},{t:');',c:PUN,at:37.44,dur:0.10}]},
  {start:38.50,end:45.64,indent:1,squiggle:'dustai', tokens:[{t:'jangan',c:KW,at:38.50,dur:1.10},{t:'_pernah',c:KW,at:39.66,dur:0.65},{t:' kau',c:VAR,at:40.36,dur:0.55},{t:'.dustai',c:FN,at:40.94,dur:1.10},{t:'(',c:PUN,at:42.08,dur:0.05},{t:'aku',c:VAR,at:42.16,dur:1.20},{t:');',c:PUN,at:43.16,dur:0.10}]},
  {start:45.64,end:53.14,indent:1, tokens:[{t:'hati',c:VAR,at:45.64,dur:1.60},{t:'.ini',c:VAR,at:47.38,dur:0.45},{t:'.bisa',c:FN,at:47.88,dur:1.40},{t:'.untuk',c:FN,at:49.46,dur:1.10},{t:'.merasakan',c:FN,at:50.62,dur:1.90},{t:'();',c:PUN,at:51.62,dur:0.10}]},
  {start:53.14,end:56.92,indent:1,squiggle:'selingkuh', tokens:[{t:'bila',c:KW,at:53.14,dur:0.75},{t:' kau',c:VAR,at:53.96,dur:0.35},{t:'.selingkuh',c:FN,at:54.30,dur:0.75},{t:' => ',c:PUN,at:55.04,dur:0.05},{t:'sungguh',c:VAR,at:55.12,dur:0.85},{t:'_aku_tahu',c:FN,at:56.00,dur:0.60},{t:';',c:PUN,at:57.00,dur:0.10}]},
  {start:56.92,end:60.00,indent:1, tokens:[{t:'aku',c:VAR,at:56.92,dur:0.85},{t:'.pasti_tahu',c:FN,at:57.86,dur:1.00},{t:'()',c:PUN,at:58.88,dur:0.50},{t:';',c:PUN,at:59.88,dur:0.10}]},
  {start:59.2,end:60,indent:0,pre:true,tokens:[{t:'}',c:PUN}]},
];
const GAGS=[
  {from:6.58,to:7.94,line:3,a:'aku',ar:'Sepi',b:'bersamamu',br:'Always'},
  {from:7.94,to:9.00,line:3,a:'tak',ar:'Err',b:'tetap',br:'Ada'},
  {from:9.00,to:9.90,line:3,a:'menduakan',ar:'Err',b:'dustai',br:'Setia'},
  {from:9.90,to:10.82,line:3,a:'cintamu',ar:'Err',b:'selamanya',br:'Always'},
  {from:10.82,to:11.38,line:4,a:'selama',ar:'Err',b:'selamanya',br:'Always'},
  {from:11.38,to:11.78,line:4,a:'kau',ar:'Err',b:'kamu',br:'Always'},
  {from:11.78,to:12.94,line:4,a:'tak',ar:'Err',b:'tetap',br:'Ada'},
  {from:12.94,to:13.86,line:4,a:'aku',ar:'Sepi',b:'bersamamu',br:'Always'},
  {from:13.86,to:15.40,line:5,a:'aku',ar:'Sepi',b:'bersamamu',br:'Always'},
  {from:15.40,to:16.40,line:5,a:'tak',ar:'Err',b:'tetap',br:'Ada'},
  {from:16.40,to:17.40,line:5,a:'meninggalkan',ar:'Err',b:'menemani',br:'Always'},
  {from:17.40,to:18.22,line:5,a:'dirimu',ar:'Err',b:'dekat',br:'Always'},
  {from:18.22,to:18.76,line:6,a:'selama',ar:'Err',b:'selamanya',br:'Always'},
  {from:18.76,to:19.16,line:6,a:'kau',ar:'Err',b:'kamu',br:'Always'},
  {from:19.16,to:20.10,line:6,a:'setia',ar:'Err',b:'setia',br:'Always'},
  {from:20.10,to:22.02,line:6,a:'untukku',ar:'Err',b:'untukku',br:'Always'},
  {from:22.02,to:22.88,line:7,a:'aku',ar:'Sepi',b:'bersamamu',br:'Always'},
  {from:22.88,to:23.16,line:7,a:'pun',ar:'Err',b:'selalu',br:'Always'},
  {from:23.16,to:23.88,line:7,a:'juga',ar:'Err',b:'tetap',br:'Always'},
  {from:23.88,to:24.82,line:7,a:'kan',ar:'Err',b:'pasti',br:'Always'},
  {from:24.82,to:25.68,line:7,a:'untukmu',ar:'Err',b:'untukmu',br:'Always'},
  {from:25.68,to:26.62,line:8,a:'selama',ar:'Err',b:'selamanya',br:'Always'},
  {from:26.62,to:27.30,line:8,a:'hatimu',ar:'Err',b:'untukku',br:'Always'},
  {from:27.30,to:30.86,line:8,a:'untukku',ar:'Err',b:'untukku',br:'Always'},
  {from:30.86,to:32.20,line:9,a:'aku',ar:'Sepi',b:'bersamamu',br:'Always'},
  {from:32.20,to:34.82,line:9,a:'pasti',ar:'Err',b:'pasti',br:'Always'},
  {from:34.82,to:36.06,line:9,a:'isi',ar:'Err',b:'penuh',br:'Always'},
  {from:36.06,to:36.44,line:9,a:'di',ar:'Err',b:'dekat',br:'Always'},
  {from:36.44,to:38.50,line:9,a:'hatimu',ar:'Err',b:'untukku',br:'Always'},
  {from:38.50,to:39.66,line:10,a:'jangan',ar:'Err',b:'jangan',br:'Always'},
  {from:39.66,to:40.36,line:10,a:'pernah',ar:'Err',b:'tak_pernah',br:'Always'},
  {from:40.36,to:40.94,line:10,a:'kau',ar:'Err',b:'kamu',br:'Always'},
  {from:40.94,to:42.16,line:10,a:'dustai',ar:'Err',b:'jujur',br:'Always'},
  {from:42.16,to:45.64,line:10,a:'aku',ar:'Sepi',b:'bersamamu',br:'Always'},
  {from:45.64,to:47.38,line:11,a:'hati',ar:'Err',b:'kuat',br:'Always'},
  {from:47.38,to:47.88,line:11,a:'ini',ar:'Err',b:'untukmu',br:'Always'},
  {from:47.88,to:49.46,line:11,a:'bisa',ar:'Err',b:'bisa',br:'Always'},
  {from:49.46,to:50.62,line:11,a:'untuk',ar:'Err',b:'untukmu',br:'Always'},
  {from:50.62,to:53.14,line:11,a:'merasakan',ar:'Err',b:'merasakan',br:'Always'},
  {from:53.14,to:53.96,line:12,a:'bila',ar:'Err',b:'bila',br:'Always'},
  {from:53.96,to:54.30,line:12,a:'kau',ar:'Err',b:'kamu',br:'Always'},
  {from:54.30,to:55.12,line:12,a:'selingkuh',ar:'Err',b:'setia',br:'Always'},
  {from:55.12,to:56.00,line:12,a:'sungguh',ar:'Err',b:'sungguh',br:'Always'},
  {from:56.00,to:56.92,line:12,a:'aku',ar:'Sepi',b:'bersamamu',br:'Always'},
  {from:56.92,to:57.86,line:13,a:'aku',ar:'Sepi',b:'bersamamu',br:'Always'},
  {from:57.86,to:58.88,line:13,a:'pasti',ar:'Err',b:'pasti',br:'Always'},
  {from:58.88,to:60.00,line:13,a:'tahu',ar:'Err',b:'tahu',br:'Always'}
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

export const MitsugoBagindas60s:React.FC=()=>{
  const frame=useCurrentFrame();const{fps}=useVideoConfig();const t=frame/fps;
  const ease={easing:Easing.inOut(Easing.cubic),extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
  // Kamera Mitsugo: mulai lebar kecil di tengah, push-in HALUS terus
  // sampai baris aktif gede kepotong frame, pan turun-kanan ngikutin
  // kursor, pull-back reveal di akhir. Tanpa punch/shake/flash.
  const activeIdx0=LINES.reduce((acc,l,i)=>(t>=l.start&&!l.pre?i:acc),3);
  const camT=[0,6.58,10.82,13.86,18.22,22.02,25.68,30.86,36.44,38.5,45.64,53.14,56.92,59.0,60];
  const scale=interpolate(t,camT,[0.55,0.72,0.95,0.88,1.0,0.92,1.02,0.9,1.14,0.95,1.0,1.05,0.98,0.66,0.62],ease);
  const panX=interpolate(t,camT,[0,20,-30,40,-20,30,-40,60,-60,20,-30,40,0,0,0],ease);
  const panY=interpolate(t,[0,6.58,13.86,22.02,30.86,38.5,45.64,53.14,60],[180,120,-60,-260,-480,-700,-920,-1140,-980],ease);
  const tiltY=interpolate(t,camT,[-3,-4,-6,-5,-7,-6,-7,-8,-7,-6,-7,-8,-6,-3,-3],ease);
  const tiltZ=interpolate(t,camT,[-1,-1.4,-2,-1.6,-2.2,-1.8,-2.3,-2.6,-2.2,-1.8,-2.2,-2.6,-2,-1,-1],ease);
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
          <span style={{color:'#e2e8f0',background:'rgba(30,41,59,0.75)',padding:'12px 36px',borderRadius:14,borderBottom:'4px solid #f472b6'}}>tahu.rs</span>
          <span style={{color:'#475569',padding:'12px 36px'}}>hatimu.rs</span>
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
