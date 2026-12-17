import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';

// V7 CINEMATIC / CINEMATOGRAPHY (koreksi Ajayy: yang dihidupkan lagi
// cinematic & cinematography-nya, bukan partikel/warna).
// Bahasa kamera: SHOT DESIGN per frasa bergantian —
//  0 DOLLY-IN: establish lebar -> push pelan ke close-up kata kunci
//  1 ARC KIRI: kamera melengkung mengelilingi baris (tiltY - -> +), parallax
//  2 TRACKING: pan mendatar ngikutin ketikan, lead-room di depan kursor
//  3 PULL-BACK REVEAL: mulai dekat, mundur pelan nunjukin baris utuh
// Gerakan pakai easing sinematik + inersia (tanpa goyang sinus amatir),
// komposisi rule-of-thirds (baris aktif ~38-45% frame, bergeser per shot),
// rack-focus antar baris, depth-of-field dangkal (blur bertingkat kuat),
// parallax 3 lapis (wash latar lambat / kode / bokeh foreground defocus),
// key-light bermotif dari sisi kursor + falloff + halation + film grain halus.
// Partikel/warna DITURUNKAN drastis: hati sedikit & samar, sparkle dibuang,
// denyut beat nyaris hilang (napas kamera saja). Layout panjang mendatar,
// ketikan natural, timing onset vokal TIDAK diubah.

type Tok = {t: string; c: string; at?: number; dur?: number};
type Line = {indent: number; tokens: Tok[]; squiggle?: string; pre?: boolean};
const KW='#c792ea',STR='#ffcb6b',VAR='#f78c6c',FN='#82aaff',TEAL='#7fdbca',PUN='#89ddff',COM='#546e7a',PINK='#f07178';
const LINES: Line[] = [
  {indent:0,pre:true,tokens:[{t:'use ',c:KW},{t:'hati',c:VAR},{t:'::{',c:PUN},{t:'Charli',c:PINK},{t:'}',c:PUN}]},
  {indent:1,pre:true,tokens:[{t:'// by Jay',c:COM}]},
  {indent:0,pre:true,tokens:[{t:'async fn ',c:KW},{t:'boom_clap',c:FN},{t:'() {',c:PUN}]},
  {indent:1,pre:true,tokens:[{t:'let ',c:KW},{t:'beat',c:VAR},{t:' = ',c:PUN},{t:'\"on\"',c:STR},{t:';',c:PUN}]},
  {indent:1,squiggle:'drug',tokens:[{t:'first',c:KW,at:0.52,dur:0.55},{t:'_kiss',c:FN,at:1.16,dur:0.37},{t:'_just',c:TEAL,at:1.56,dur:0.35},{t:'_like',c:VAR,at:1.94,dur:0.37},{t:'_a',c:PINK,at:2.34,dur:0.33},{t:'_drug',c:PINK,at:2.70,dur:0.55},{t:'();',c:PUN,at:3.30,dur:0.30}]},
  {indent:1,squiggle:'influence',tokens:[{t:'under',c:FN,at:3.78,dur:0.35},{t:'_your',c:TEAL,at:4.16,dur:0.48},{t:'_influence',c:PINK,at:4.68,dur:0.55},{t:'();',c:PUN,at:5.28,dur:0.30}]},
  {indent:1,squiggle:'veins',tokens:[{t:'you',c:TEAL,at:6.04,dur:0.15},{t:'_take',c:VAR,at:6.20,dur:0.10},{t:'_me',c:PINK,at:6.28,dur:0.35},{t:'_away',c:STR,at:6.66,dur:0.11},{t:'_youre',c:KW,at:6.78,dur:0.24},{t:'_the',c:FN,at:7.04,dur:0.18},{t:'_magic',c:TEAL,at:7.24,dur:0.42},{t:'_in',c:VAR,at:7.70,dur:0.46},{t:'_my',c:PINK,at:8.20,dur:0.33},{t:'_veins',c:PINK,at:8.56,dur:0.55},{t:'();',c:PUN,at:9.16,dur:0.30}]},
  {indent:1,squiggle:'love',tokens:[{t:'this',c:VAR,at:9.28,dur:0.37},{t:'_must',c:PINK,at:9.68,dur:0.29},{t:'_be',c:STR,at:10.00,dur:0.35},{t:'_love',c:PINK,at:10.38,dur:0.55},{t:'();',c:PUN,at:10.98,dur:0.30}]},
  {indent:1,squiggle:'heart',tokens:[{t:'boom',c:PINK,at:11.16,dur:0.55},{t:'_clap',c:STR,at:11.76,dur:0.37},{t:'_the',c:KW,at:12.16,dur:0.11},{t:'_sound',c:FN,at:12.28,dur:0.18},{t:'_of',c:TEAL,at:12.48,dur:0.20},{t:'_my',c:VAR,at:12.70,dur:0.37},{t:'_heart',c:PINK,at:13.10,dur:0.48},{t:'();',c:PUN,at:13.63,dur:0.30}]},
  {indent:1,squiggle:'on',tokens:[{t:'the',c:STR,at:13.62,dur:0.11},{t:'_beat',c:KW,at:13.74,dur:0.18},{t:'_goes',c:FN,at:13.94,dur:0.46},{t:'_on',c:PINK,at:14.44,dur:0.24},{t:'_and',c:VAR,at:14.70,dur:0.20},{t:'_on',c:PINK,at:14.92,dur:0.24},{t:'_and',c:STR,at:15.18,dur:0.15},{t:'_on',c:PINK,at:15.34,dur:0.17},{t:'_and',c:FN,at:15.52,dur:0.17},{t:'_on',c:PINK,at:15.70,dur:0.28},{t:'();',c:PUN,at:16.03,dur:0.30}]},
  {indent:1,squiggle:'good',tokens:[{t:'boom',c:KW,at:16.00,dur:0.55},{t:'_clap',c:FN,at:16.90,dur:0.42},{t:'_you',c:TEAL,at:17.36,dur:0.13},{t:'_make',c:VAR,at:17.50,dur:0.13},{t:'_me',c:PINK,at:17.64,dur:0.29},{t:'_feel',c:STR,at:17.96,dur:0.22},{t:'_good',c:PINK,at:18.20,dur:0.55},{t:'();',c:PUN,at:18.80,dur:0.30}]},
  {indent:1,squiggle:'now',tokens:[{t:'come',c:FN,at:18.86,dur:0.10},{t:'_on',c:TEAL,at:18.90,dur:0.24},{t:'_to',c:VAR,at:19.16,dur:0.22},{t:'_me',c:PINK,at:19.40,dur:0.35},{t:'_come',c:STR,at:19.78,dur:0.35},{t:'_on',c:KW,at:20.16,dur:0.35},{t:'_to',c:FN,at:20.54,dur:0.18},{t:'_me',c:TEAL,at:20.74,dur:0.42},{t:'_now',c:PINK,at:21.20,dur:0.40},{t:'();',c:PUN,at:21.65,dur:0.30}]},
  {indent:1,squiggle:'heart',tokens:[{t:'boom',c:TEAL,at:21.64,dur:0.48},{t:'_clap',c:VAR,at:22.16,dur:0.39},{t:'_the',c:PINK,at:22.58,dur:0.11},{t:'_sound',c:STR,at:22.70,dur:0.20},{t:'_of',c:KW,at:22.92,dur:0.18},{t:'_my',c:FN,at:23.12,dur:0.33},{t:'_heart',c:PINK,at:23.48,dur:0.55},{t:'();',c:PUN,at:24.08,dur:0.30}]},
  {indent:1,squiggle:'on',tokens:[{t:'the',c:VAR,at:24.08,dur:0.10},{t:'_beat',c:PINK,at:24.10,dur:0.26},{t:'_goes',c:STR,at:24.38,dur:0.44},{t:'_on',c:PINK,at:24.86,dur:0.24},{t:'_and',c:FN,at:25.12,dur:0.22},{t:'_on',c:PINK,at:25.36,dur:0.24},{t:'_and',c:VAR,at:25.62,dur:0.13},{t:'_on',c:PINK,at:25.76,dur:0.31},{t:'_and',c:STR,at:26.10,dur:0.10},{t:'_on',c:PINK,at:26.14,dur:0.55},{t:'();',c:PUN,at:26.74,dur:0.30}]},
  {indent:1,squiggle:'good',tokens:[{t:'boom',c:PINK,at:26.78,dur:0.48},{t:'_clap',c:STR,at:27.30,dur:0.42},{t:'_you',c:KW,at:27.76,dur:0.15},{t:'_make',c:FN,at:27.92,dur:0.20},{t:'_me',c:TEAL,at:28.14,dur:0.20},{t:'_feel',c:VAR,at:28.36,dur:0.26},{t:'_good',c:PINK,at:28.64,dur:0.29},{t:'();',c:PUN,at:28.98,dur:0.30}]},
  {indent:1,squiggle:'now',tokens:[{t:'come',c:STR,at:28.96,dur:0.31},{t:'_on',c:KW,at:29.30,dur:0.29},{t:'_to',c:FN,at:29.62,dur:0.26},{t:'_me',c:TEAL,at:29.90,dur:0.37},{t:'_come',c:VAR,at:30.30,dur:0.31},{t:'_on',c:PINK,at:30.64,dur:0.31},{t:'_to',c:STR,at:30.98,dur:0.18},{t:'_me',c:KW,at:31.18,dur:0.40},{t:'_now',c:PINK,at:31.62,dur:0.55},{t:'();',c:PUN,at:32.22,dur:0.30}]},
  {indent:0,tokens:[{t:'}',c:PUN,at:32.20,dur:0.10}]},
];
const BEATS:number[]=[-0.928, -0.269, 0.39, 1.049, 1.708, 2.367, 3.026, 3.685, 4.344, 5.003, 5.662, 6.321, 6.98, 7.639, 8.298, 8.957, 9.616, 10.275, 10.934, 11.593, 12.252, 12.911, 13.57, 14.229, 14.888, 15.547, 16.206, 16.865, 17.524, 18.183, 18.842, 19.501, 20.16, 20.819, 21.478, 22.137, 22.796, 23.455, 24.114, 24.773, 25.432, 26.091, 26.75, 27.409, 28.068, 28.727, 29.386, 30.045, 30.704, 31.363, 32.022, 32.681];
const lineStart=(l:Line)=>l.pre?-1:(l.tokens.find(tok=>tok.at!==undefined)?.at??0);
const ALT:Record<string,string>={"first":'last',"kiss":'hug',"just":'only',"like":'hate',"a":'the',"drug":'cure',"under":'over',"your":'my',"influence":'control',"you":'me',"take":'leave',"me":'you',"away":'home',"youre":'im',"the":'a',"magic":'logic',"in":'out',"my":'your',"veins":'heart',"this":'that',"must":'cant',"be":'not',"love":'hate',"boom":'bam',"clap":'snap',"sound":'silence',"of":'in',"heart":'head',"beat":'pause',"goes":'stops',"on":'off',"and":'or',"make":'break',"feel":'look',"good":'bad',"come":'go',"to":'from',"now":'later'};
const typedOf=(line:Line,t:number)=>line.tokens.map(tok=>{
  if(line.pre||tok.at===undefined)return tok.t.length;
  const p=(t-tok.at)/Math.max(0.05,tok.dur??0.4);
  return p<0?0:Math.max(1,Math.min(tok.t.length,Math.floor(p*tok.t.length+0.001)));
});
// V6: aksen jauh lebih berani, 2 warna per bagian, tilt lebih ekstrem,
// jangkar kursor & tinggi baris aktif ikut bergeser per bagian.
const SECTIONS=[
  {from:0.00, accent:'#ff2e88',accent2:'#22d3ee',tiltY:-8, tiltZ:-2.4,rotX:8, anchorX:600,anchorY:760,heart:'rgba(255,46,136,'},
  {from:11.16, accent:'#facc15',accent2:'#ff2e88',tiltY:-10,tiltZ:-2.8,rotX:9, anchorX:640,anchorY:820,heart:'rgba(250,204,21,'},
  {from:16.00, accent:'#22d3ee',accent2:'#a855f7',tiltY:-7,tiltZ:-2.0,rotX:7, anchorX:600,anchorY:780,heart:'rgba(34,211,238,'},
  {from:21.64, accent:'#a855f7',accent2:'#ff2e88',tiltY:-9,tiltZ:-2.6,rotX:9, anchorX:620,anchorY:800,heart:'rgba(168,85,247,'},
  {from:26.78, accent:'#ff2e88',accent2:'#facc15',tiltY:-10,tiltZ:-2.8,rotX:9, anchorX:640,anchorY:820,heart:'rgba(255,46,136,'},
];
const hexRgb=(h:string)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a:string,b:string,p:number)=>{const A=hexRgb(a),B=hexRgb(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*p)).join(',')})`;};
const lerp=(a:number,b:number,p:number)=>a+(b-a)*p;

export const BoomClap:React.FC=()=>{
  const frame=useCurrentFrame();const{fps}=useVideoConfig();const t=frame/fps; // Boom Clap preview 32.50s segmen 24.40-56.90
  const ease={easing:Easing.inOut(Easing.cubic),extrapolateLeft:'clamp' as const,extrapolateRight:'clamp' as const};
  const LH=92, FS=58, CW=35.0;
  let activeIdx=3;
  LINES.forEach((l,i)=>{if(!l.pre&&t>=lineStart(l))activeIdx=i;});
  const active=LINES[activeIdx];
  const aStart=active.pre?0:lineStart(active);
  const sinceActive=Math.max(0,t-aStart);
  // seksi + transisi aksen lebih cepat & berasa (0.9 dtk)
  let secI=0; SECTIONS.forEach((s,i)=>{if(t>=s.from)secI=i;});
  const sec=SECTIONS[secI], prevSec=SECTIONS[Math.max(0,secI-1)];
  const secP=secI===0?1:Math.min(1,(t-sec.from)/0.9);
  const secE=secP*secP*(3-2*secP);
  const accent=mix(prevSec.accent,sec.accent,secE);
  const accent2=mix(prevSec.accent2,sec.accent2,secE);
  // ===== SHOT DESIGN per frasa =====
  const nextLine=LINES[activeIdx+1];
  const phraseEnd=nextLine&&!nextLine.pre?lineStart(nextLine):aStart+3.2;
  const phraseDur=Math.max(1.2,phraseEnd-aStart);
  const pp=Math.min(1,Math.max(0,sinceActive/phraseDur)); // progres frasa 0..1
  const bez=(x1:number,y1:number,x2:number,y2:number)=>(x:number)=>{x=Math.min(1,Math.max(0,x));let lo=0,hi=1,u=x;for(let i=0;i<24;i++){u=(lo+hi)/2;const bx=3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u;if(bx<x)lo=u;else hi=u;}return 3*(1-u)*(1-u)*u*y1+3*(1-u)*u*u*y2+u*u*u;};
  const smooth=bez(0.22,0.9,0.24,1); // graph easing cubic-bezier ala Alight Motion
  const whipEase=bez(0.12,0.85,0.18,1.06); // whip: cepat masuk, overshoot tipis
  const shot=active.pre?0:activeIdx%4;
  // kurva skala per shot: establish -> gerak utama -> settle (tahan di akhir frasa)
  const shotScale=(a:number,b:number,c:number)=> pp<0.72? lerp(a,b,smooth(pp/0.72)) : lerp(b,c,smooth((pp-0.72)/0.28));
  let baseScale=0.9, arcFrom=0, arcTo=0, shotAnchorY=820, leadX=640;
  if(shot===0){baseScale=shotScale(0.68,1.44,1.31);arcFrom=-14;arcTo=-3;shotAnchorY=730;leadX=600;}        // DOLLY-IN
  else if(shot===1){baseScale=shotScale(0.90,1.35,1.23);arcFrom=-19;arcTo=11;shotAnchorY=880;leadX=700;}   // ARC
  else if(shot===2){baseScale=shotScale(1.24,1.50,1.38);arcFrom=10;arcTo=-10;shotAnchorY=810;leadX=720;}    // TRACKING
  else {baseScale=shotScale(1.52,1.06,0.88);arcFrom=12;arcTo=1;shotAnchorY=690;leadX=580;}                  // PULL-BACK REVEAL
  if(active.pre){baseScale=interpolate(t,[0,0.32],[0.56,0.72],ease);}
  // transisi antar shot dihaluskan 0.6 dtk pertama frasa (kamera tidak "lompat")
  const shotBlend=smooth(Math.min(1,sinceActive/0.6));
  const tiltY=lerp(arcFrom,arcTo,smooth(pp))* (active.pre?0.6:1);
  const tiltZ=lerp(arcFrom,arcTo,smooth(pp))*-0.25; // dutch sangat tipis mengikuti arc
  const rotX=8+3.8*Math.sin(smooth(pp)*Math.PI);  // low-angle naik di tengah shot, turun saat settle
  const anchorX=leadX;
  const anchorY=shotAnchorY;
  let beatPulse=0,downPulse=0,beatPhase=0;
  BEATS.forEach((b,i)=>{const d=(t-b)/0.11;const p=Math.exp(-d*d);beatPulse=Math.max(beatPulse,p);if(i%4===1)downPulse=Math.max(downPulse,p);});
  for(let i=0;i<BEATS.length-1;i++){if(t>=BEATS[i]&&t<BEATS[i+1])beatPhase=(t-BEATS[i])/(BEATS[i+1]-BEATS[i]);}
  // napas kamera: sangat tipis, periode panjang (bukan denyut beat JJ)
  const breath=1+0.006*Math.sin(2*Math.PI*t/3.4);
  let beatPulsePre=0,downPulsePre=0;
  BEATS.forEach((b,i)=>{const d=(t-b)/0.09;const pp2=Math.exp(-d*d);beatPulsePre=Math.max(beatPulsePre,pp2);if(i%4===0)downPulsePre=Math.max(downPulsePre,pp2);});
  // JJ tier: A tiap 8 beat zoom ekstrem, B beat genap, C micro; puncak +2 frame
  const beatFloat=(t-(0.390-90))/0.659, beatIdx=Math.floor(beatFloat), bt=(beatFloat-beatIdx)*0.659;
  const tier=((beatIdx%8)+8)%8===0?'A':(((beatIdx%2)+2)%2===0?'B':'C');
  const jjPeak=tier==='A'?1.30:tier==='B'?1.13:1.025;
  const jjAttack=bt<0.033?0.55+0.45*Math.min(1,bt/0.033):Math.exp(-(bt-0.033)/(tier==='A'?0.13:0.10));
  const jjZoom=1+(jjPeak-1)*jjAttack;
  const jjHit=Math.exp(-bt/0.07);
  const jjFlash=tier==='A'?0.16*jjHit:tier==='B'?0.07*jjHit:0.02*jjHit;
  const punch=jjZoom; // JJ menggantikan punch lama, kamera sinematik tetap di baseScale
  const rgbSplit=(tier==='A'?13:tier==='B'?6:0)*jjHit;
  const endPull=t>31.90?lerp(1,0.88,smooth(Math.min(1,(t-31.90)/0.6))):1;
  const scale=baseScale*breath*punch*endPull;
  const shakeX=(tier==='A'?18:tier==='B'?9:0)*jjHit*Math.sin(t*95);
  const shakeY=(tier==='A'?12:tier==='B'?6:0)*jjHit*Math.cos(t*83);
  const shakeR=downPulsePre*0.22*Math.sin(t*89);
  const transP=active.pre?0:Math.max(0,1-sinceActive/0.6);
  const rollDir=activeIdx%2===0?1:-1;
  const camRoll=rollDir*4.2*Math.sin(transP*Math.PI); // BUMBU: camera roll ringan antar frasa
  const rampScale=1+0.14*Math.sin(transP*Math.PI); // BUMBU: speed ramp scale antar frasa
  const prevIdx=Math.max(0,activeIdx-1);
  const moveP=active.pre?1:Math.min(1,sinceActive/0.27);
  const moveE=whipEase(moveP);
  const focusLineY=(prevIdx+(activeIdx-prevIdx)*moveE)*LH;
  const ty=anchorY-(focusLineY+98)*scale;
  const typedChars=typedOf(active,t).reduce((a,b)=>a+b,0);
  const cursorFloat=active.tokens.reduce((sum,tok)=>{
    if(active.pre||tok.at===undefined)return sum+tok.t.length;
    const p=Math.min(1,Math.max(0,(t-tok.at)/Math.max(0.05,tok.dur??0.4)));
    return sum+p*tok.t.length;
  },0);
  const txFollow=Math.min(70,anchorX-(70+active.indent*44+cursorFloat*CW)*scale);
  const prevLine=LINES[prevIdx];
  const prevLen=prevLine.tokens.reduce((a,tok)=>a+tok.t.length,0);
  const txPrev=Math.min(70,anchorX-(70+prevLine.indent*44+prevLen*CW)*scale);
  const tx=active.pre?70:txPrev+(txFollow-txPrev)*moveE;
  // parallax: latar bergerak 0.35x kamera, foreground 1.6x (depth nyata)
  const parBgX=tx*0.35, parFgX=tx*1.6;
  // rack-focus: baris aktif mulai sedikit soft lalu tajam; baris lama makin blur
  const focusPull=active.pre?0:(1-smooth(Math.min(1,sinceActive/0.55)))*4.8;
  const fadeIn=interpolate(t,[0,0.7],[0,1],{extrapolateRight:'clamp'});
  let curTok:Tok|undefined; active.tokens.forEach(tok=>{if(tok.at!==undefined&&t>=tok.at)curTok=tok;});
  const curWord=(curTok?.t??'').replace(/[^a-z_]/g,'').replace(/^_+/,'');
  const gagAlt=ALT[curWord];
  const gagStyle=activeIdx%2;
  const gagIn=curTok?Math.min(1,Math.max(0,(t-((curTok.at??0)+(curTok.dur??0.4)*0.55))/0.18)):0;
  const gagPop=1+0.14*Math.sin(Math.min(1,gagIn)*Math.PI); // pop halus, bukan flash
  const cursorX=(active.indent*44+typedChars*CW);
  const activeText=active.tokens.map((tok,i)=>tok.t.slice(0,typedOf(active,t)[i])).join('');
  const burst=1+0.9*transP; // partikel/glow meledak halus di awal frasa
  return(
    <AbsoluteFill style={{background:'#000000',overflow:'hidden'}}>
      {/* wash warna latar 2 lapis, denyut beat + transisi seksi */}
      <div style={{position:'absolute',left:-420,top:-320,width:1500,height:1100,borderRadius:'50%',
        background:`radial-gradient(ellipse at center, ${accent} 0%, transparent 62%)`,
        opacity:0.13+0.04*downPulse+0.05*transP,transform:`translateX(${parBgX*0.4}px)`,filter:'blur(30px)'}}/>
      <div style={{position:'absolute',right:-460,bottom:-420,width:1500,height:1200,borderRadius:'50%',
        background:`radial-gradient(ellipse at center, ${accent2} 0%, transparent 62%)`,
        opacity:0.10+0.03*beatPulse,transform:`translateX(${-parBgX*0.3}px)`,filter:'blur(34px)'}}/>
      {/* bokeh besar samar melayang */}
      {Array.from({length:10}).map((_,i)=>{
        const x=((i*271+Math.sin(t*0.22+i*1.3)*70)%1180)-50;
        const y=1980-(((i*449+t*(16+(i%4)*7))%2180)-80);
        const s=34+(i%5)*26;
        return <div key={'b'+i} style={{position:'absolute',left:x,top:y,width:s,height:s,borderRadius:'50%',
          background:i%2?accent:accent2,opacity:(0.05+0.05*Math.sin(t*0.9+i*2.1))*burst,filter:'blur(14px)'}}/>;
      })}
      {/* partikel hati: lebih banyak, lebih besar, lebih cepat, berkelip */}
      {Array.from({length:16}).map((_,i)=>{
        const speed=(14+(i%6)*5)*burst;
        const x=((i*173+Math.sin(t*0.55+i)*36)%1120)-20;
        const y=1960-(((i*397+t*speed)%2120)-70);
        const tw=0.55+0.40*Math.sin(t*1.9+i*1.7);
        const filled=i%4===0;
        return <div key={i} style={{position:'absolute',left:x,top:y,
          color:`${sec.heart}${Math.min(0.95,Math.max(0.10,tw*burst))})`,
          fontSize:(13+(i%5)*5),
          transform:`rotate(${Math.sin(t*0.8+i)*18}deg)`,
          textShadow:`0 0 14px ${accent}66`}}>{filled?'♥':'♡'}</div>;
      })}
      {/* radial glow utama di belakang baris aktif, berdenyut beat */}
      <div style={{position:'absolute',left:-300,top:anchorY-470,width:1680,height:940,borderRadius:'50%',
        background:`radial-gradient(ellipse at center, ${accent} 0%, ${accent2}55 42%, transparent 68%)`,
        opacity:0.22+0.10*downPulse+0.10*transP,filter:'blur(12px)',
        transform:`translateX(${parBgX*0.5}px) scale(${1+0.03*downPulse})`}}/>
      <div style={{position:'absolute',left:0,top:0,width:2150,opacity:fadeIn,transformOrigin:'0 0',
        transform:`perspective(1050px) translate(${tx+shakeX}px,${ty+shakeY}px) scale(${scale*rampScale}) rotateX(${rotX+3}deg) rotateY(${tiltY*1.25}deg) rotateZ(${tiltZ+shakeR+camRoll}deg)`,transformStyle:'preserve-3d',filter:`blur(${(transP*6.2+downPulsePre*1.0).toFixed(2)}px) drop-shadow(${rgbSplit.toFixed(1)}px 0 rgba(255,0,92,0.55)) drop-shadow(${(-rgbSplit).toFixed(1)}px 0 rgba(0,229,255,0.55))`,
        fontFamily:"'DejaVu Sans Mono','JetBrains Mono',monospace"}}>
        <div style={{display:'flex',gap:26,alignItems:'center',fontSize:29,marginBottom:10,filter:'blur(0.4px)',opacity:0.95,transform:'translateZ(85px)'}}>
          <span style={{color:'#cbd5e1',borderBottom:`3px solid ${accent}`,paddingBottom:5,
            textShadow:`0 0 14px ${accent}`}}>▣ jay.rs ●</span>
          <span style={{color:'#e2e8f0'}}>▣ charli.rs</span>
          <span style={{color:'#475569'}}>▣ xcx.rs</span>
        </div>
        <div style={{fontSize:25,color:'#64748b',marginBottom:34,transform:'translateZ(45px)'}}>cerminretak › src › boom.rs › async fn boom_clap()</div>
        <div style={{position:'relative',fontSize:FS,fontWeight:600}}>
          {LINES.map((line,i)=>{
            const started=line.pre||t>=lineStart(line);
            if(!started)return <div key={i} style={{height:LH}}/>;
            const dist=Math.abs(i-activeIdx);
            const isActive=i===activeIdx;
            const blur=isActive?focusPull:dist===1?3.4+focusPull*0.4:dist===2?8:15;
            const op=isActive?1:dist===1?0.60:dist===2?0.32:0.14;
            const chars=typedOf(line,t);
            const blink=Math.floor(t*1.5)%2===0;
            const slide=isActive?(1-moveE)*175:0;
            const rise=isActive?(1-moveE)*42:0;
            return(
              <div key={i} style={{height:LH,display:'flex',alignItems:'center',whiteSpace:'pre',
                paddingLeft:70+line.indent*44,position:'relative',
                filter:`blur(${blur}px)`,opacity:op,
                transform:`translate(${slide}px,${rise}px)`}}>
                <span style={{position:'absolute',left:8,width:56,textAlign:'right',fontSize:30,
                  color:isActive?accent:'#334155',fontWeight:400,
                  textShadow:isActive?`0 0 16px ${accent}`:'none'}}>{String(i+1).padStart(2,'0')}</span>
                {isActive&&<div style={{position:'absolute',left:-280,right:-460,top:4,bottom:4,overflow:'hidden',
                  background:`linear-gradient(90deg, ${accent}38, rgba(15,23,42,0.72) 34%, ${accent2}2e)`,
                  borderLeft:`6px solid ${accent}`,
                  boxShadow:`inset 0 0 90px ${accent}33, 0 0 50px ${accent}33`}}>
                </div>}
                <span style={{position:'relative',display:'flex',alignItems:'center'}}>
                {line.tokens.map((tok,j)=>{
                  if(chars[j]<=0)return null;
                  const show=tok.t.slice(0,chars[j]);
                  const glow=isActive?`0 0 18px ${tok.c}, 0 0 52px ${tok.c}66, 0 0 110px ${accent}40`:'none'; // BUMBU bloom lebih tebal
                  const sq=line.squiggle&&show.includes(line.squiggle);
                  const popWord=(tok.t.includes('boom')||tok.t.includes('clap'))?0.32:(tok.t.includes('heart')||tok.t.includes('love')||tok.t.includes('good')||tok.t.includes('magic'))?0.16:0;
                  const popAt=(tok.at??0)+0.20;
                  const popScale=isActive&&popWord?1+popWord*Math.exp(-Math.pow((t-popAt)/0.17,2)):1;
                  const popStyle:React.CSSProperties={display:'inline-block',transform:`scale(${popScale.toFixed(3)})`,transformOrigin:'left center'};
                  if(!sq)return <span key={j} style={{color:tok.c,textShadow:glow,...popStyle}}>{show}</span>;
                  const at=show.indexOf(line.squiggle as string);
                  return(<span key={j} style={{color:tok.c,textShadow:glow,...popStyle}}>{show.slice(0,at)}
                    <span style={{textDecoration:'underline wavy #ef4444 4px',textUnderlineOffset:14}}>{show.slice(at,at+(line.squiggle as string).length)}</span>
                    {show.slice(at+(line.squiggle as string).length)}</span>);
                })}
                {isActive&&<span style={{display:'inline-block',width:9,height:70,marginLeft:10,
                  background:'#ffffff',opacity:blink?1:0.3,
                  boxShadow:`0 0 34px #ffffff, 0 0 ${90+70*downPulse}px ${accent}, 0 0 170px ${accent2}`}}/>}
                {isActive&&gagAlt&&gagStyle===2&&(
                  <span style={{color:'#94a3b8',opacity:0.9*gagIn,fontStyle:'italic',
                    textShadow:`0 0 22px ${accent}88`}}>{' // '+gagAlt+' -> Always'}</span>)}
                </span>
              </div>);
          })}
          {/* flare di posisi kursor, mekar di downbeat */}
          <div style={{position:'absolute',left:70+cursorX-190,top:activeIdx*LH-120,width:430,height:330,
            borderRadius:'50%',pointerEvents:'none',
            background:`radial-gradient(ellipse at center, ${accent} 0%, transparent 65%)`,
            opacity:0.13+0.12*downPulse+0.10*transP,filter:'blur(16px)',
            transform:`scale(${1+0.35*downPulse})`}}/>
          {/* pantulan di bawah baris aktif, lebih berasa */}
          <div style={{position:'absolute',left:70+active.indent*44,top:(activeIdx+1)*LH+58,
            fontSize:FS,fontWeight:600,whiteSpace:'pre',color:'rgba(226,232,240,0.7)',
            transform:'scaleY(-1)',transformOrigin:'top',filter:'blur(2.5px)',opacity:0.52,
            height:58,overflow:'hidden',textShadow:`0 0 34px ${accent}88`,
            WebkitMaskImage:'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
            maskImage:'linear-gradient(to top, rgba(0,0,0,0.9), transparent)'}}>{activeText}</div>
          <div style={{position:'absolute',left:-160,right:-420,top:(activeIdx+1)*LH+52,height:3,
            background:`linear-gradient(90deg, transparent, ${accent}, transparent)`,
            boxShadow:`0 0 26px ${accent}, 0 0 70px ${accent}88`,opacity:0.5+0.4*jjHit,
            transform:'translateZ(-40px)',pointerEvents:'none'}}/>
          {gagAlt&&gagStyle!==2&&(
            <div style={{position:'absolute',left:Math.min(1240,Math.max(60,cursorX-190)),top:(activeIdx+1)*LH+88,
              background:'rgba(10,16,30,0.95)',border:`2px solid ${accent}`,borderRadius:14,
              padding:'13px 22px',fontSize:35,lineHeight:1.45,
              boxShadow:`0 24px 60px rgba(0,0,0,0.85), 0 0 ${44+40*beatPulse}px ${accent}88`,
              opacity:gagIn,transform:`translateZ(130px) translateY(${(1-gagIn)*14}px) scale(${gagPop})`,
              transformOrigin:'left top',zIndex:5,whiteSpace:'pre'}}>
              <div style={{color:'#ffcb6b'}}>{curWord} <span style={{color:'#f87171'}}>{'-> Err'}</span></div>
              {gagStyle===0&&<div style={{color:'#cbd5e1'}}>{gagAlt} <span style={{color:'#34d399'}}>{'-> Always'}</span></div>}
            </div>)}
        </div>
      </div>

      {Array.from({length:42}).map((_,i)=>{
        const x=(i*397)%1080, y=(i*613)%1920;
        return <div key={'st'+i} style={{position:'absolute',left:x+parBgX*0.15,top:y,width:3,height:3,borderRadius:'50%',
          background:'#dbeafe',opacity:0.10+0.14*Math.abs(Math.sin(t*0.7+i*1.9)),
          boxShadow:'0 0 8px #93c5fd',pointerEvents:'none'}}/>;
      })}
      <div style={{position:'absolute',left:44,bottom:52,fontFamily:"'DejaVu Sans Mono',monospace",
        fontSize:24,color:'rgba(148,163,184,0.55)',whiteSpace:'pre',pointerEvents:'none',
        transform:`translateX(${parBgX*0.25}px)`,textShadow:'0 0 18px rgba(0,0,0,0.9)'}}>
        <span style={{color:'rgba(61,255,142,0.65)'}}>$</span>{' bun run boom-clap.ts'}
      </div>
      {/* FOREGROUND defocus: bokeh besar sangat blur di tepi frame, parallax 1.6x
          -> kedalaman ruang nyata, kamera terasa di dalam adegan */}
      {Array.from({length:7}).map((_,i)=>{
        const x=((i*389+parFgX*(0.6+(i%3)*0.35))%1500)-260;
        const y=i%2? -140+(i*97)%260 : 1560+(i*131)%300;
        const sz=190+(i%4)*90;
        return <div key={'fg'+i} style={{position:'absolute',left:x,top:y,width:sz,height:sz,borderRadius:'50%',
          background:i%2?accent:accent2,opacity:0.13,filter:'blur(46px)',pointerEvents:'none'}}/>;
      })}

      {/* ===== BUMBU MEWAH ===== */}
      {/* 1. Neon party lighting pink-ungu bernapas ngikutin beat */}
      <div style={{position:'absolute',left:-380,top:-260,width:1440,height:1050,borderRadius:'50%',
        background:'radial-gradient(ellipse at center, #00e5a0 0%, transparent 62%)',
        opacity:0.07+0.06*downPulse+0.03*beatPulse,filter:'blur(36px)',pointerEvents:'none',
        transform:`scale(${1+0.05*downPulse})`}}/>
      <div style={{position:'absolute',right:-420,bottom:-340,width:1440,height:1150,borderRadius:'50%',
        background:'radial-gradient(ellipse at center, #ff7a18 0%, transparent 62%)',
        opacity:0.06+0.05*beatPulse+0.02*downPulse,filter:'blur(40px)',pointerEvents:'none',
        transform:`scale(${1+0.05*beatPulse})`}}/>
      {/* tepi frame neon: glow inset pink/ungu bergantian intensitas beat */}
      <AbsoluteFill style={{pointerEvents:'none',
        boxShadow:`inset 0 0 ${70+50*downPulse}px rgba(0,229,160,${0.08+0.09*downPulse}), inset 0 0 ${130+70*beatPulse}px rgba(255,122,24,${0.06+0.07*beatPulse})`}}/>
      {/* 3b. Light leak sinematik: pita diagonal halus menyapu pelan */}
      <div style={{position:'absolute',top:-420,left:-620+((t*230)%2200),width:520,height:2800,pointerEvents:'none',
        background:'linear-gradient(90deg, transparent, rgba(255,120,190,0.06), rgba(255,210,140,0.05), transparent)',
        transform:'rotate(18deg)',filter:'blur(26px)',opacity:0.55+0.45*downPulse}}/>
      {/* 2. Confetti + sparkle: ledakan kecil di crazy (2.92), besar di apateu (6.98) */}
      {[{tb:11.16,ox:540,oy:740,n:26,power:440},{tb:21.64,ox:560,oy:720,n:30,power:470},{tb:26.78,ox:580,oy:750,n:36,power:500}].map((burstCfg,bi)=>{
        const dt=t-burstCfg.tb;
        if(dt<0||dt>1.25)return null;
        const cols=['#ff2e88','#a855f7','#fbbf24','#22d3ee','#ffffff','#fb7185'];
        return <React.Fragment key={'conf'+bi}>
          {Array.from({length:burstCfg.n}).map((_,i)=>{
            const hash=(n:number)=>{const v=Math.sin(n*127.1+bi*311.7)*43758.5453;return v-Math.floor(v);};
            const seed=hash(i+1), seed2=hash(i+101), seed3=hash(i+201), seed4=hash(i+301);
            const ang=seed*Math.PI*2;
            const spd=burstCfg.power*(0.12+Math.pow(seed2,1.6)*1.25);
            const drag=(1-Math.exp(-2.6*dt))/2.6;
            const x=burstCfg.ox+(seed3-0.5)*300+Math.cos(ang)*spd*drag;
            const y=burstCfg.oy+(seed4-0.5)*170+Math.sin(ang)*spd*drag*0.72+520*dt*dt;
            const w=5+(i%4)*3, h=8+(i%3)*4;
            const op=Math.max(0,1-dt/1.25);
            return <div key={i} style={{position:'absolute',left:x,top:y,width:w,height:h,
              background:cols[i%cols.length],opacity:op,borderRadius:i%5===0?'50%':2,
              transform:`rotate(${(seed*720+dt*540*(seed2>0.5?1:-1)).toFixed(1)}deg)`,
              boxShadow:`0 0 10px ${cols[i%cols.length]}88`,pointerEvents:'none'}}/>;
          })}
          {Array.from({length:10}).map((_,i)=>{
            const hash=(n:number)=>{const v=Math.sin(n*269.5+bi*183.3)*28001.8384;return v-Math.floor(v);};
            const seed=hash(i+1), seed2=hash(i+77), seed3=hash(i+177);
            const ang=seed*Math.PI*2;
            const dist=(40+Math.pow(seed2,1.5)*520)*Math.min(1,dt*2.4);
            const x=burstCfg.ox+(seed3-0.5)*340+Math.cos(ang)*dist;
            const y=burstCfg.oy+(hash(i+277)-0.5)*200+Math.sin(ang)*dist*0.7+180*dt*dt;
            const tw=Math.max(0,1-dt/1.1)*(0.5+0.5*Math.sin(t*22+i*2.4));
            return <div key={'sp'+i} style={{position:'absolute',left:x,top:y,pointerEvents:'none',
              color:'#fff7d6',fontSize:16+(i%4)*9,opacity:tw,
              textShadow:'0 0 16px #fbbf24, 0 0 34px #ff2e88'}}>✦</div>;
          })}
        </React.Fragment>;
      })}
      <AbsoluteFill style={{background:'#ffffff',opacity:jjFlash,pointerEvents:'none'}}/>
      {/* vignette sinematik tetap (tidak berdenyut) */}
      <AbsoluteFill style={{boxShadow:'inset 0 0 340px 140px rgba(0,0,0,0.94)',pointerEvents:'none'}}/>
      {/* letterbox gradient halus atas-bawah: rasa layar lebar di vertikal */}
      <div style={{position:'absolute',left:0,right:0,top:0,height:230,pointerEvents:'none',
        background:'linear-gradient(to bottom, rgba(0,0,0,0.88), transparent)'}}/>
      <div style={{position:'absolute',left:0,right:0,bottom:0,height:330,pointerEvents:'none',
        background:'linear-gradient(to top, rgba(0,0,0,0.92), transparent)'}}/>
      {/* film grain halus deterministik per frame */}
      {Array.from({length:160}).map((_,i)=>{
        const seed=(i*2654435761+frame*40503)%4294967296;
        const x=seed%1080, y=(seed>>8)%1920;
        return <div key={'g'+i} style={{position:'absolute',left:x,top:y,width:2,height:2,
          background:'#ffffff',opacity:0.05,pointerEvents:'none'}}/>;
      })}
    </AbsoluteFill>);
};
