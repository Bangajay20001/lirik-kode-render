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
  {indent:0,pre:true,tokens:[{t:'use ',c:KW},{t:'istri',c:VAR},{t:'::{',c:PUN},{t:'Sule',c:PINK},{t:'}',c:PUN}]},
  {indent:1,pre:true,tokens:[{t:'// by Jay',c:COM}]},
  {indent:0,pre:true,tokens:[{t:'async fn ',c:KW},{t:'susis',c:FN},{t:'() {',c:PUN}]},
  {indent:1,pre:true,tokens:[{t:'let ',c:KW},{t:'takut',c:VAR},{t:' = ',c:PUN},{t:'true',c:STR},{t:';',c:PUN}]},
  {indent:1,squiggle:'do',tokens:[{t:'what',c:KW,at:1.58,dur:0.85},{t:'_am',c:FN,at:2.98,dur:0.66},{t:'_i',c:TEAL,at:3.70,dur:0.31},{t:'_going',c:VAR,at:4.04,dur:0.53},{t:'_to',c:PINK,at:4.62,dur:0.46},{t:'_do',c:PINK,at:5.12,dur:0.85},{t:'();',c:PUN,at:6.02,dur:0.25}]},
  {indent:1,squiggle:'anything',tokens:[{t:'but',c:FN,at:7.12,dur:0.15},{t:'_i',c:TEAL,at:7.28,dur:0.29},{t:'_cant',c:VAR,at:7.60,dur:0.85},{t:'_do',c:PINK,at:9.38,dur:0.37},{t:'_anything',c:PINK,at:9.78,dur:0.85},{t:'();',c:PUN,at:10.68,dur:0.25}]},
  {indent:1,squiggle:'intro',tokens:[{t:'intro',c:PINK,at:14.00,dur:0.85},{t:'_musik',c:VAR,at:15.20,dur:0.85},{t:'_dulu',c:PINK,at:16.40,dur:0.85},{t:'_ya',c:STR,at:17.60,dur:0.85},{t:'();',c:PUN,at:18.50,dur:0.25}]},
  {indent:1,squiggle:'takut',tokens:[{t:'suami',c:VAR,at:21.00,dur:0.85},{t:'_udah',c:PINK,at:22.40,dur:0.85},{t:'_deg-degan',c:STR,at:23.80,dur:0.85},{t:'_duluan',c:KW,at:25.20,dur:0.85},{t:'();',c:PUN,at:26.10,dur:0.25}]},
  {indent:1,squiggle:'istri',tokens:[{t:'istri',c:PINK,at:28.50,dur:0.85},{t:'_belum',c:STR,at:29.90,dur:0.85},{t:'_ngomong',c:KW,at:31.30,dur:0.85},{t:'_apa-apa',c:FN,at:32.70,dur:0.85},{t:'();',c:PUN,at:33.60,dur:0.25}]},
  {indent:1,squiggle:'takut',tokens:[{t:'tak',c:STR,at:36.12,dur:0.85},{t:'_punya',c:KW,at:37.20,dur:0.20},{t:'_taring',c:FN,at:37.42,dur:0.64},{t:'_tak',c:TEAL,at:38.12,dur:0.35},{t:'_punya',c:VAR,at:38.50,dur:0.22},{t:'_cakar',c:PINK,at:38.74,dur:0.50},{t:'_loh',c:STR,at:39.28,dur:0.40},{t:'_kok',c:KW,at:39.72,dur:0.59},{t:'_takut',c:PINK,at:40.36,dur:0.85},{t:'();',c:PUN,at:41.26,dur:0.25}]},
  {indent:1,squiggle:'takut',tokens:[{t:'cantik',c:KW,at:42.24,dur:0.40},{t:'_dan',c:FN,at:42.68,dur:0.13},{t:'_anggun',c:TEAL,at:42.82,dur:0.55},{t:'_lemah',c:VAR,at:43.42,dur:0.57},{t:'_gemulai',c:PINK,at:44.04,dur:0.55},{t:'_loh',c:STR,at:44.64,dur:0.46},{t:'_kok',c:KW,at:45.14,dur:0.50},{t:'_takut',c:PINK,at:45.68,dur:0.85},{t:'();',c:PUN,at:46.58,dur:0.25}]},
  {indent:1,squiggle:'takut',tokens:[{t:'kalo',c:FN,at:47.38,dur:0.55},{t:'_nyerocos',c:TEAL,at:47.98,dur:0.81},{t:'_kalo',c:VAR,at:48.86,dur:0.37},{t:'_ngedumel',c:PINK,at:49.26,dur:0.85},{t:'_aku',c:STR,at:50.20,dur:0.40},{t:'_takut',c:PINK,at:50.64,dur:0.85},{t:'();',c:PUN,at:51.54,dur:0.25}]},
  {indent:1,squiggle:'takut',tokens:[{t:'kalo',c:TEAL,at:52.74,dur:0.53},{t:'_cemberut',c:VAR,at:53.32,dur:0.83},{t:'_diam',c:PINK,at:54.22,dur:0.37},{t:'_membisu',c:STR,at:54.62,dur:0.59},{t:'_juga',c:KW,at:55.26,dur:0.83},{t:'_takut',c:PINK,at:56.16,dur:0.85},{t:'();',c:PUN,at:57.06,dur:0.25}]},
  {indent:1,squiggle:'istri',tokens:[{t:'susis',c:VAR,at:57.38,dur:0.85},{t:'_wo',c:PINK,at:59.86,dur:0.33},{t:'_wo',c:STR,at:60.22,dur:0.44},{t:'_wo',c:KW,at:60.70,dur:0.31},{t:'_susis',c:FN,at:61.04,dur:0.85},{t:'_suami',c:TEAL,at:63.34,dur:0.85},{t:'_sieun',c:VAR,at:65.28,dur:0.70},{t:'_istri',c:PINK,at:66.04,dur:0.85},{t:'();',c:PUN,at:66.94,dur:0.25}]},
  {indent:1,squiggle:'istri',tokens:[{t:'susis',c:PINK,at:69.08,dur:0.85},{t:'_wo',c:STR,at:70.48,dur:0.55},{t:'_wo',c:KW,at:71.08,dur:0.26},{t:'_wo',c:FN,at:71.36,dur:0.28},{t:'_susis',c:TEAL,at:71.66,dur:0.85},{t:'_suami',c:VAR,at:74.02,dur:0.85},{t:'_takut',c:PINK,at:75.94,dur:0.85},{t:'_istri',c:PINK,at:76.86,dur:0.85},{t:'();',c:PUN,at:77.76,dur:0.25}]},
  {indent:1,squiggle:'do',tokens:[{t:'what',c:STR,at:78.60,dur:0.85},{t:'_am',c:KW,at:80.30,dur:0.63},{t:'_i',c:FN,at:80.98,dur:0.40},{t:'_going',c:TEAL,at:81.42,dur:0.50},{t:'_to',c:VAR,at:81.96,dur:0.50},{t:'_do',c:PINK,at:82.50,dur:0.85},{t:'();',c:PUN,at:83.40,dur:0.25}]},
  {indent:1,squiggle:'anything',tokens:[{t:'but',c:KW,at:84.64,dur:0.12},{t:'_i',c:FN,at:84.66,dur:0.44},{t:'_cant',c:TEAL,at:85.14,dur:0.85},{t:'_do',c:VAR,at:86.64,dur:0.42},{t:'_anything',c:PINK,at:87.10,dur:0.85},{t:'();',c:PUN,at:88.00,dur:0.25}]},
  {indent:1,squiggle:'do',tokens:[{t:'what',c:FN,at:89.64,dur:0.85},{t:'_am',c:TEAL,at:90.96,dur:0.61},{t:'_i',c:VAR,at:91.62,dur:0.33},{t:'_going',c:PINK,at:91.98,dur:0.55},{t:'_to',c:STR,at:92.58,dur:0.57},{t:'_do',c:PINK,at:93.20,dur:0.85},{t:'();',c:PUN,at:94.10,dur:0.25}]},
  {indent:1,squiggle:'anything',tokens:[{t:'but',c:TEAL,at:95.18,dur:0.17},{t:'_i',c:VAR,at:95.36,dur:0.40},{t:'_cant',c:PINK,at:95.80,dur:0.52},{t:'_i',c:STR,at:96.36,dur:0.12},{t:'_cant',c:KW,at:96.40,dur:0.83},{t:'_do',c:FN,at:97.30,dur:0.37},{t:'_anything',c:PINK,at:97.70,dur:0.85},{t:'();',c:PUN,at:98.60,dur:0.25}]},
  {indent:1,squiggle:'salah',tokens:[{t:'pilih',c:VAR,at:99.62,dur:0.85},{t:'_mengalah',c:PINK,at:101.02,dur:0.85},{t:'_takut',c:STR,at:102.26,dur:0.85},{t:'_kena',c:KW,at:103.34,dur:0.66},{t:'_salah',c:PINK,at:104.06,dur:0.85},{t:'();',c:PUN,at:104.96,dur:0.25}]},
  {indent:1,squiggle:'tingkah',tokens:[{t:'apalagi',c:PINK,at:105.68,dur:0.85},{t:'_salah',c:STR,at:106.76,dur:0.74},{t:'_jadi',c:KW,at:107.56,dur:0.85},{t:'_salah',c:FN,at:108.52,dur:0.85},{t:'_tingkah',c:PINK,at:109.46,dur:0.64},{t:'();',c:PUN,at:110.15,dur:0.25}]},
  {indent:1,squiggle:'saja',tokens:[{t:'picingkan',c:STR,at:110.16,dur:0.85},{t:'_mata',c:KW,at:112.18,dur:0.68},{t:'_cari',c:FN,at:112.92,dur:0.85},{t:'_aman',c:TEAL,at:114.00,dur:0.64},{t:'_saja',c:PINK,at:114.70,dur:0.85},{t:'();',c:PUN,at:115.60,dur:0.25}]},
  {indent:1,squiggle:'panjang',tokens:[{t:'kalo',c:KW,at:116.00,dur:0.85},{t:'_membangkang',c:FN,at:116.96,dur:0.85},{t:'_urusan',c:TEAL,at:118.54,dur:0.70},{t:'_bakal',c:VAR,at:119.30,dur:0.75},{t:'_panjang',c:PINK,at:120.12,dur:0.85},{t:'();',c:PUN,at:121.02,dur:0.25}]},
  {indent:1,squiggle:'prikitiw',tokens:[{t:'uye',c:FN,at:121.16,dur:0.85},{t:'_uye',c:TEAL,at:123.40,dur:0.85},{t:'_prikitiw',c:PINK,at:126.70,dur:0.85},{t:'();',c:PUN,at:127.60,dur:0.25}]},
  {indent:1,squiggle:'prikitiw',tokens:[{t:'interlude',c:TEAL,at:131.00,dur:0.85},{t:'_prikitiw',c:PINK,at:132.60,dur:0.85},{t:'_dulu',c:PINK,at:134.20,dur:0.85},{t:'();',c:PUN,at:135.10,dur:0.25}]},
  {indent:1,squiggle:'takut',tokens:[{t:'tarik',c:VAR,at:137.50,dur:0.85},{t:'_napas',c:PINK,at:139.00,dur:0.85},{t:'_masih',c:STR,at:140.50,dur:0.85},{t:'_takut',c:PINK,at:142.00,dur:0.85},{t:'();',c:PUN,at:142.90,dur:0.25}]},
  {indent:1,squiggle:'takut',tokens:[{t:'tak',c:PINK,at:144.36,dur:0.85},{t:'_punya',c:STR,at:145.56,dur:0.85},{t:'_taring',c:KW,at:146.76,dur:0.64},{t:'_tak',c:FN,at:147.46,dur:0.39},{t:'_punya',c:TEAL,at:147.88,dur:0.22},{t:'_cakar',c:VAR,at:148.12,dur:0.48},{t:'_loh',c:PINK,at:148.64,dur:0.39},{t:'_kok',c:STR,at:149.06,dur:0.68},{t:'_takut',c:PINK,at:149.80,dur:0.85},{t:'();',c:PUN,at:150.70,dur:0.25}]},
  {indent:1,squiggle:'takut',tokens:[{t:'cantik',c:STR,at:151.48,dur:0.50},{t:'_dan',c:KW,at:152.02,dur:0.13},{t:'_anggun',c:FN,at:152.16,dur:0.59},{t:'_lemah',c:TEAL,at:152.80,dur:0.48},{t:'_gemulai',c:VAR,at:153.32,dur:0.57},{t:'_loh',c:PINK,at:153.94,dur:0.55},{t:'_kok',c:STR,at:154.54,dur:0.53},{t:'_takut',c:PINK,at:155.12,dur:0.85},{t:'();',c:PUN,at:156.02,dur:0.25}]},
  {indent:1,squiggle:'takut',tokens:[{t:'kalo',c:KW,at:156.58,dur:0.66},{t:'_nyerocos',c:FN,at:157.30,dur:0.83},{t:'_kalo',c:TEAL,at:158.20,dur:0.39},{t:'_ngedumel',c:VAR,at:158.62,dur:0.70},{t:'_aku',c:PINK,at:159.38,dur:0.85},{t:'_takut',c:PINK,at:160.32,dur:0.85},{t:'();',c:PUN,at:161.22,dur:0.25}]},
  {indent:1,squiggle:'takut',tokens:[{t:'kalo',c:FN,at:162.52,dur:0.12},{t:'_cemberut',c:TEAL,at:162.64,dur:0.85},{t:'_diam',c:VAR,at:163.56,dur:0.42},{t:'_membisu',c:PINK,at:164.02,dur:0.55},{t:'_juga',c:STR,at:164.62,dur:0.83},{t:'_takut',c:PINK,at:165.52,dur:0.85},{t:'();',c:PUN,at:166.42,dur:0.25}]},
  {indent:1,squiggle:'istri',tokens:[{t:'susis',c:TEAL,at:167.58,dur:0.85},{t:'_wo',c:VAR,at:169.26,dur:0.22},{t:'_wo',c:PINK,at:169.50,dur:0.53},{t:'_wo',c:STR,at:170.08,dur:0.55},{t:'_susis',c:KW,at:170.68,dur:0.85},{t:'_suami',c:FN,at:172.74,dur:0.85},{t:'_sieun',c:TEAL,at:174.62,dur:0.75},{t:'_istri',c:PINK,at:175.44,dur:0.85},{t:'();',c:PUN,at:176.34,dur:0.25}]},
  {indent:1,squiggle:'istri',tokens:[{t:'susis',c:VAR,at:178.36,dur:0.85},{t:'_wo',c:PINK,at:179.76,dur:0.53},{t:'_wo',c:STR,at:180.34,dur:0.31},{t:'_wo',c:KW,at:180.68,dur:0.29},{t:'_susis',c:FN,at:181.00,dur:0.85},{t:'_suami',c:TEAL,at:183.18,dur:0.85},{t:'_takut',c:VAR,at:185.30,dur:0.83},{t:'_istri',c:PINK,at:186.20,dur:0.85},{t:'();',c:PUN,at:187.10,dur:0.25}]},
  {indent:1,squiggle:'do',tokens:[{t:'what',c:PINK,at:187.92,dur:0.85},{t:'_am',c:STR,at:189.70,dur:0.55},{t:'_i',c:KW,at:190.30,dur:0.42},{t:'_going',c:FN,at:190.76,dur:0.52},{t:'_to',c:TEAL,at:191.32,dur:0.52},{t:'_do',c:PINK,at:191.88,dur:0.85},{t:'();',c:PUN,at:192.78,dur:0.25}]},
  {indent:1,squiggle:'anything',tokens:[{t:'but',c:STR,at:193.92,dur:0.12},{t:'_i',c:KW,at:194.00,dur:0.39},{t:'_cant',c:FN,at:194.42,dur:0.85},{t:'_do',c:TEAL,at:195.96,dur:0.46},{t:'_anything',c:PINK,at:196.46,dur:0.85},{t:'();',c:PUN,at:197.36,dur:0.25}]},
  {indent:1,squiggle:'do',tokens:[{t:'what',c:KW,at:198.86,dur:0.85},{t:'_am',c:FN,at:200.36,dur:0.55},{t:'_i',c:TEAL,at:200.96,dur:0.39},{t:'_going',c:VAR,at:201.38,dur:0.53},{t:'_to',c:PINK,at:201.96,dur:0.59},{t:'_do',c:PINK,at:202.60,dur:0.85},{t:'();',c:PUN,at:203.50,dur:0.25}]},
  {indent:1,squiggle:'anything',tokens:[{t:'but',c:FN,at:204.46,dur:0.15},{t:'_i',c:TEAL,at:204.62,dur:0.48},{t:'_cant',c:VAR,at:205.14,dur:0.46},{t:'_i',c:PINK,at:205.64,dur:0.12},{t:'_cant',c:STR,at:205.70,dur:0.85},{t:'_do',c:KW,at:206.74,dur:0.37},{t:'_anything',c:PINK,at:207.14,dur:0.85},{t:'();',c:PUN,at:208.04,dur:0.25}]},
  {indent:1,squiggle:'salah',tokens:[{t:'pilih',c:TEAL,at:208.98,dur:0.85},{t:'_mengalah',c:VAR,at:210.34,dur:0.85},{t:'_takut',c:PINK,at:211.66,dur:0.85},{t:'_kena',c:STR,at:212.72,dur:0.63},{t:'_salah',c:PINK,at:213.40,dur:0.85},{t:'();',c:PUN,at:214.30,dur:0.25}]},
  {indent:1,squiggle:'tingkah',tokens:[{t:'apalagi',c:VAR,at:214.74,dur:0.85},{t:'_salah',c:PINK,at:216.10,dur:0.83},{t:'_jadi',c:STR,at:217.00,dur:0.75},{t:'_salah',c:KW,at:217.82,dur:0.85},{t:'_tingkah',c:PINK,at:218.82,dur:0.63},{t:'();',c:PUN,at:219.50,dur:0.25}]},
  {indent:1,squiggle:'saja',tokens:[{t:'picingkan',c:PINK,at:219.50,dur:0.85},{t:'_mata',c:STR,at:221.54,dur:0.74},{t:'_cari',c:KW,at:222.34,dur:0.85},{t:'_aman',c:FN,at:223.34,dur:0.66},{t:'_saja',c:PINK,at:224.06,dur:0.85},{t:'();',c:PUN,at:224.96,dur:0.25}]},
  {indent:1,squiggle:'panjang',tokens:[{t:'kalo',c:STR,at:225.34,dur:0.85},{t:'_membangkang',c:KW,at:226.28,dur:0.85},{t:'_urusan',c:FN,at:227.90,dur:0.64},{t:'_bakal',c:TEAL,at:228.60,dur:0.77},{t:'_panjang',c:PINK,at:229.44,dur:0.85},{t:'();',c:PUN,at:230.34,dur:0.25}]},
  {indent:1,squiggle:'do',tokens:[{t:'what',c:KW,at:231.00,dur:0.85},{t:'_am',c:FN,at:232.28,dur:0.64},{t:'_i',c:TEAL,at:232.98,dur:0.37},{t:'_going',c:VAR,at:233.38,dur:0.52},{t:'_to',c:PINK,at:233.94,dur:0.64},{t:'_do',c:PINK,at:234.64,dur:0.85},{t:'();',c:PUN,at:235.54,dur:0.25}]},
  {indent:1,squiggle:'anything',tokens:[{t:'but',c:FN,at:236.64,dur:0.12},{t:'_i',c:TEAL,at:236.70,dur:0.35},{t:'_cant',c:VAR,at:237.08,dur:0.85},{t:'_do',c:PINK,at:238.60,dur:0.59},{t:'_anything',c:PINK,at:239.24,dur:0.85},{t:'();',c:PUN,at:240.14,dur:0.25}]},
  {indent:1,squiggle:'do',tokens:[{t:'what',c:TEAL,at:241.26,dur:0.85},{t:'_am',c:VAR,at:242.90,dur:0.63},{t:'_i',c:PINK,at:243.58,dur:0.37},{t:'_going',c:STR,at:243.98,dur:0.61},{t:'_to',c:KW,at:244.64,dur:0.48},{t:'_do',c:PINK,at:245.16,dur:0.85},{t:'();',c:PUN,at:246.06,dur:0.25}]},
  {indent:1,squiggle:'anything',tokens:[{t:'but',c:VAR,at:247.32,dur:0.12},{t:'_i',c:PINK,at:247.42,dur:0.37},{t:'_cant',c:STR,at:247.82,dur:0.44},{t:'_i',c:KW,at:248.30,dur:0.12},{t:'_cant',c:FN,at:248.42,dur:0.85},{t:'_do',c:TEAL,at:249.48,dur:0.31},{t:'_anything',c:PINK,at:249.82,dur:0.85},{t:'();',c:PUN,at:250.72,dur:0.25}]},
  {indent:1,squiggle:'salah',tokens:[{t:'pilih',c:PINK,at:252.26,dur:0.74},{t:'_mengalah',c:STR,at:253.06,dur:0.85},{t:'_takut',c:KW,at:254.36,dur:0.83},{t:'_kena',c:FN,at:255.26,dur:0.74},{t:'_salah',c:PINK,at:256.06,dur:0.85},{t:'();',c:PUN,at:256.96,dur:0.25}]},
  {indent:1,squiggle:'tingkah',tokens:[{t:'apalagi',c:STR,at:257.38,dur:0.85},{t:'_salah',c:KW,at:258.78,dur:0.74},{t:'_jadi',c:FN,at:259.58,dur:0.85},{t:'_salah',c:TEAL,at:260.50,dur:0.85},{t:'_tingkah',c:PINK,at:261.44,dur:0.85},{t:'();',c:PUN,at:262.34,dur:0.25}]},
  {indent:1,squiggle:'do',tokens:[{t:'what',c:KW,at:262.46,dur:0.85},{t:'_am',c:FN,at:264.34,dur:0.59},{t:'_i',c:TEAL,at:264.98,dur:0.46},{t:'_going',c:VAR,at:265.48,dur:0.50},{t:'_to',c:PINK,at:266.02,dur:0.48},{t:'_do',c:PINK,at:266.54,dur:0.85},{t:'();',c:PUN,at:267.44,dur:0.25}]},
  {indent:1,squiggle:'anything',tokens:[{t:'but',c:FN,at:268.60,dur:0.12},{t:'_i',c:TEAL,at:268.70,dur:0.44},{t:'_cant',c:VAR,at:269.18,dur:0.85},{t:'_do',c:PINK,at:270.80,dur:0.33},{t:'_anything',c:PINK,at:271.16,dur:0.85},{t:'();',c:PUN,at:272.06,dur:0.25}]},
  {indent:1,squiggle:'istri',tokens:[{t:'outro',c:TEAL,at:275.00,dur:0.85},{t:'_suami',c:VAR,at:276.60,dur:0.85},{t:'_takut',c:PINK,at:278.20,dur:0.85},{t:'_istri',c:PINK,at:279.80,dur:0.85},{t:'();',c:PUN,at:280.70,dur:0.25}]},
  {indent:1,squiggle:'anything',tokens:[{t:'what',c:VAR,at:283.00,dur:0.85},{t:'_am',c:PINK,at:284.20,dur:0.74},{t:'_i',c:STR,at:285.00,dur:0.74},{t:'_going',c:KW,at:285.80,dur:0.85},{t:'_to',c:FN,at:286.80,dur:0.74},{t:'_do',c:TEAL,at:287.60,dur:0.85},{t:'();',c:PUN,at:288.50,dur:0.25}]},
  {indent:0,tokens:[{t:'}',c:PUN,at:291.20,dur:0.10}]},
];
const BEATS:number[]=[-0.85, -0.35, 0.15, 0.65, 1.15, 1.65, 2.15, 2.65, 3.15, 3.65, 4.15, 4.65, 5.15, 5.65, 6.15, 6.65, 7.15, 7.65, 8.15, 8.65, 9.15, 9.65, 10.15, 10.65, 11.15, 11.65, 12.15, 12.65, 13.15, 13.65, 14.15, 14.65, 15.15, 15.65, 16.15, 16.65, 17.15, 17.65, 18.15, 18.65, 19.15, 19.65, 20.15, 20.65, 21.15, 21.65, 22.15, 22.65, 23.15, 23.65, 24.15, 24.65, 25.15, 25.65, 26.15, 26.65, 27.15, 27.65, 28.15, 28.65, 29.15, 29.65, 30.15, 30.65, 31.15, 31.65, 32.15, 32.65, 33.15, 33.65, 34.15, 34.65, 35.15, 35.65, 36.15, 36.65, 37.15, 37.65, 38.15, 38.65, 39.15, 39.65, 40.15, 40.65, 41.15, 41.65, 42.15, 42.65, 43.15, 43.65, 44.15, 44.65, 45.15, 45.65, 46.15, 46.65, 47.15, 47.65, 48.15, 48.65, 49.15, 49.65, 50.15, 50.65, 51.15, 51.65, 52.15, 52.65, 53.15, 53.65, 54.15, 54.65, 55.15, 55.65, 56.15, 56.65, 57.15, 57.65, 58.15, 58.65, 59.15, 59.65, 60.15, 60.65, 61.15, 61.65, 62.15, 62.65, 63.15, 63.65, 64.15, 64.65, 65.15, 65.65, 66.15, 66.65, 67.15, 67.65, 68.15, 68.65, 69.15, 69.65, 70.15, 70.65, 71.15, 71.65, 72.15, 72.65, 73.15, 73.65, 74.15, 74.65, 75.15, 75.65, 76.15, 76.65, 77.15, 77.65, 78.15, 78.65, 79.15, 79.65, 80.15, 80.65, 81.15, 81.65, 82.15, 82.65, 83.15, 83.65, 84.15, 84.65, 85.15, 85.65, 86.15, 86.65, 87.15, 87.65, 88.15, 88.65, 89.15, 89.65, 90.15, 90.65, 91.15, 91.65, 92.15, 92.65, 93.15, 93.65, 94.15, 94.65, 95.15, 95.65, 96.15, 96.65, 97.15, 97.65, 98.15, 98.65, 99.15, 99.65, 100.15, 100.65, 101.15, 101.65, 102.15, 102.65, 103.15, 103.65, 104.15, 104.65, 105.15, 105.65, 106.15, 106.65, 107.15, 107.65, 108.15, 108.65, 109.15, 109.65, 110.15, 110.65, 111.15, 111.65, 112.15, 112.65, 113.15, 113.65, 114.15, 114.65, 115.15, 115.65, 116.15, 116.65, 117.15, 117.65, 118.15, 118.65, 119.15, 119.65, 120.15, 120.65, 121.15, 121.65, 122.15, 122.65, 123.15, 123.65, 124.15, 124.65, 125.15, 125.65, 126.15, 126.65, 127.15, 127.65, 128.15, 128.65, 129.15, 129.65, 130.15, 130.65, 131.15, 131.65, 132.15, 132.65, 133.15, 133.65, 134.15, 134.65, 135.15, 135.65, 136.15, 136.65, 137.15, 137.65, 138.15, 138.65, 139.15, 139.65, 140.15, 140.65, 141.15, 141.65, 142.15, 142.65, 143.15, 143.65, 144.15, 144.65, 145.15, 145.65, 146.15, 146.65, 147.15, 147.65, 148.15, 148.65, 149.15, 149.65, 150.15, 150.65, 151.15, 151.65, 152.15, 152.65, 153.15, 153.65, 154.15, 154.65, 155.15, 155.65, 156.15, 156.65, 157.15, 157.65, 158.15, 158.65, 159.15, 159.65, 160.15, 160.65, 161.15, 161.65, 162.15, 162.65, 163.15, 163.65, 164.15, 164.65, 165.15, 165.65, 166.15, 166.65, 167.15, 167.65, 168.15, 168.65, 169.15, 169.65, 170.15, 170.65, 171.15, 171.65, 172.15, 172.65, 173.15, 173.65, 174.15, 174.65, 175.15, 175.65, 176.15, 176.65, 177.15, 177.65, 178.15, 178.65, 179.15, 179.65, 180.15, 180.65, 181.15, 181.65, 182.15, 182.65, 183.15, 183.65, 184.15, 184.65, 185.15, 185.65, 186.15, 186.65, 187.15, 187.65, 188.15, 188.65, 189.15, 189.65, 190.15, 190.65, 191.15, 191.65, 192.15, 192.65, 193.15, 193.65, 194.15, 194.65, 195.15, 195.65, 196.15, 196.65, 197.15, 197.65, 198.15, 198.65, 199.15, 199.65, 200.15, 200.65, 201.15, 201.65, 202.15, 202.65, 203.15, 203.65, 204.15, 204.65, 205.15, 205.65, 206.15, 206.65, 207.15, 207.65, 208.15, 208.65, 209.15, 209.65, 210.15, 210.65, 211.15, 211.65, 212.15, 212.65, 213.15, 213.65, 214.15, 214.65, 215.15, 215.65, 216.15, 216.65, 217.15, 217.65, 218.15, 218.65, 219.15, 219.65, 220.15, 220.65, 221.15, 221.65, 222.15, 222.65, 223.15, 223.65, 224.15, 224.65, 225.15, 225.65, 226.15, 226.65, 227.15, 227.65, 228.15, 228.65, 229.15, 229.65, 230.15, 230.65, 231.15, 231.65, 232.15, 232.65, 233.15, 233.65, 234.15, 234.65, 235.15, 235.65, 236.15, 236.65, 237.15, 237.65, 238.15, 238.65, 239.15, 239.65, 240.15, 240.65, 241.15, 241.65, 242.15, 242.65, 243.15, 243.65, 244.15, 244.65, 245.15, 245.65, 246.15, 246.65, 247.15, 247.65, 248.15, 248.65, 249.15, 249.65, 250.15, 250.65, 251.15, 251.65, 252.15, 252.65, 253.15, 253.65, 254.15, 254.65, 255.15, 255.65, 256.15, 256.65, 257.15, 257.65, 258.15, 258.65, 259.15, 259.65, 260.15, 260.65, 261.15, 261.65, 262.15, 262.65, 263.15, 263.65, 264.15, 264.65, 265.15, 265.65, 266.15, 266.65, 267.15, 267.65, 268.15, 268.65, 269.15, 269.65, 270.15, 270.65, 271.15, 271.65, 272.15, 272.65, 273.15, 273.65, 274.15, 274.65, 275.15, 275.65, 276.15, 276.65, 277.15, 277.65, 278.15, 278.65, 279.15, 279.65, 280.15, 280.65, 281.15, 281.65, 282.15, 282.65, 283.15, 283.65, 284.15, 284.65, 285.15, 285.65, 286.15, 286.65, 287.15, 287.65, 288.15, 288.65, 289.15, 289.65, 290.15, 290.65, 291.15, 291.65, 292.15];
const lineStart=(l:Line)=>l.pre?-1:(l.tokens.find(tok=>tok.at!==undefined)?.at??0);
const ALT:Record<string,string>={"what":'why',"am":'was',"i":'you',"going":'staying',"to":'from',"do":'diam',"but":'and',"cant":'can',"anything":'everything',"tak":'punya',"punya":'hilang',"taring":'senyum',"cakar":'bunga',"loh":'memang',"kok":'pasti',"takut":'berani',"cantik":'biasa',"dan":'atau',"anggun":'kaku',"lemah":'kuat',"gemulai":'galak',"kalo":'meski',"nyerocos":'diam',"ngedumel":'senyum',"aku":'kau',"cemberut":'tersenyum',"diam":'bicara',"membisu":'berisik',"juga":'tidak',"susis":'berani',"wo":'ha',"suami":'istri',"sieun":'berani',"istri":'suami',"pilih":'tolak',"mengalah":'melawan',"kena":'bebas',"salah":'benar',"apalagi":'kecuali',"jadi":'bukan',"tingkah":'santai',"picingkan":'buka',"mata":'telinga',"cari":'hindari',"aman":'bahaya',"saja":'nanti',"membangkang":'menurut',"urusan":'masalah',"bakal":'tidak',"panjang":'pendek',"uye":'diam',"prikitiw":'serius',"intro":'outro',"musik":'hening',"dulu":'nanti',"ya":'tidak',"udah":'belum',"deg-degan":'santai',"duluan":'belakangan',"belum":'sudah',"ngomong":'diam',"apa-apa":'semuanya',"interlude":'hening',"tarik":'tahan',"napas":'emosi',"masih":'sudah',"outro":'intro'};
const typedOf=(line:Line,t:number)=>line.tokens.map(tok=>{
  if(line.pre||tok.at===undefined)return tok.t.length;
  const p=(t-tok.at)/Math.max(0.05,tok.dur??0.4);
  return p<0?0:Math.max(1,Math.min(tok.t.length,Math.floor(p*tok.t.length+0.001)));
});
// V6: aksen jauh lebih berani, 2 warna per bagian, tilt lebih ekstrem,
// jangkar kursor & tinggi baris aktif ikut bergeser per bagian.
const SECTIONS=[
  {from:0.00, accent:'#ff2e88',accent2:'#22d3ee',tiltY:-8, tiltZ:-2.4,rotX:8, anchorX:600,anchorY:760,heart:'rgba(255,46,136,'},
  {from:57.38, accent:'#a855f7',accent2:'#ff2e88',tiltY:-10,tiltZ:-2.8,rotX:9, anchorX:640,anchorY:820,heart:'rgba(168,85,247,'},
  {from:99.62, accent:'#22d3ee',accent2:'#a855f7',tiltY:-7,tiltZ:-2.0,rotX:7, anchorX:600,anchorY:780,heart:'rgba(34,211,238,'},
  {from:144.36, accent:'#facc15',accent2:'#ff2e88',tiltY:-9,tiltZ:-2.6,rotX:9, anchorX:620,anchorY:800,heart:'rgba(250,204,21,'},
  {from:187.92, accent:'#ff2e88',accent2:'#22d3ee',tiltY:-8,tiltZ:-2.2,rotX:8, anchorX:600,anchorY:780,heart:'rgba(255,46,136,'},
  {from:231.00, accent:'#a855f7',accent2:'#facc15',tiltY:-10,tiltZ:-2.6,rotX:9, anchorX:640,anchorY:820,heart:'rgba(168,85,247,'},
];
const hexRgb=(h:string)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a:string,b:string,p:number)=>{const A=hexRgb(a),B=hexRgb(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*p)).join(',')})`;};
const lerp=(a:number,b:number,p:number)=>a+(b-a)*p;

export const Susis:React.FC=()=>{
  const frame=useCurrentFrame();const{fps}=useVideoConfig();const t=frame/fps; // Susis Sule full 292.07s sama durasi referensi TikTok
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
  const beatFloat=(t-(0.15-90))/0.5, beatIdx=Math.floor(beatFloat), bt=(beatFloat-beatIdx)*0.5;
  const tier=((beatIdx%8)+8)%8===0?'A':(((beatIdx%2)+2)%2===0?'B':'C');
  const jjPeak=tier==='A'?1.30:tier==='B'?1.13:1.025;
  const jjAttack=bt<0.033?0.55+0.45*Math.min(1,bt/0.033):Math.exp(-(bt-0.033)/(tier==='A'?0.13:0.10));
  const jjZoom=1+(jjPeak-1)*jjAttack;
  const jjHit=Math.exp(-bt/0.07);
  const jjFlash=tier==='A'?0.16*jjHit:tier==='B'?0.07*jjHit:0.02*jjHit;
  const punch=jjZoom; // JJ menggantikan punch lama, kamera sinematik tetap di baseScale
  const rgbSplit=(tier==='A'?13:tier==='B'?6:0)*jjHit;
  const endPull=t>291.20?lerp(1,0.90,smooth(Math.min(1,(t-291.20)/0.6))):1;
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
  const winStart=Math.max(0,Math.min(activeIdx-5,LINES.length-13)); const focusLineY=((prevIdx-winStart)+(activeIdx-prevIdx)*moveE)*LH;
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
          <span style={{color:'#e2e8f0'}}>▣ sule.rs</span>
          <span style={{color:'#475569'}}>▣ susis.rs</span>
        </div>
        <div style={{fontSize:25,color:'#64748b',marginBottom:34,transform:'translateZ(45px)'}}>cerminretak › src › susis.rs › async fn susis()</div>
        <div style={{position:'relative',fontSize:FS,fontWeight:600}}>
          {LINES.slice(winStart,winStart+13).map((line,wi)=>{const i=winStart+wi;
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
                  const popWord=(tok.t.includes('susis')||tok.t.includes('takut')||tok.t.includes('istri'))?0.32:(tok.t.includes('salah')||tok.t.includes('panjang')||tok.t.includes('anything')||tok.t.includes('prikitiw'))?0.16:0;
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
          <div style={{position:'absolute',left:70+cursorX-190,top:(activeIdx-winStart)*LH-120,width:430,height:330,
            borderRadius:'50%',pointerEvents:'none',
            background:`radial-gradient(ellipse at center, ${accent} 0%, transparent 65%)`,
            opacity:0.13+0.12*downPulse+0.10*transP,filter:'blur(16px)',
            transform:`scale(${1+0.35*downPulse})`}}/>
          {/* pantulan di bawah baris aktif, lebih berasa */}
          <div style={{position:'absolute',left:70+active.indent*44,top:((activeIdx-winStart)+1)*LH+58,
            fontSize:FS,fontWeight:600,whiteSpace:'pre',color:'rgba(226,232,240,0.7)',
            transform:'scaleY(-1)',transformOrigin:'top',filter:'blur(2.5px)',opacity:0.52,
            height:58,overflow:'hidden',textShadow:`0 0 34px ${accent}88`,
            WebkitMaskImage:'linear-gradient(to top, rgba(0,0,0,0.9), transparent)',
            maskImage:'linear-gradient(to top, rgba(0,0,0,0.9), transparent)'}}>{activeText}</div>
          <div style={{position:'absolute',left:-160,right:-420,top:((activeIdx-winStart)+1)*LH+52,height:3,
            background:`linear-gradient(90deg, transparent, ${accent}, transparent)`,
            boxShadow:`0 0 26px ${accent}, 0 0 70px ${accent}88`,opacity:0.5+0.4*jjHit,
            transform:'translateZ(-40px)',pointerEvents:'none'}}/>
          {gagAlt&&gagStyle!==2&&(
            <div style={{position:'absolute',left:Math.min(1240,Math.max(60,cursorX-190)),top:((activeIdx-winStart)+1)*LH+88,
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
        <span style={{color:'rgba(61,255,142,0.65)'}}>$</span>{' bun run susis.ts'}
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
      {[{tb:57.38,ox:540,oy:740,n:30,power:460},{tb:121.16,ox:560,oy:720,n:30,power:480},{tb:167.58,ox:580,oy:750,n:32,power:480},{tb:262.46,ox:540,oy:740,n:34,power:500}].map((burstCfg,bi)=>{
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
