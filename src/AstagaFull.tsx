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
  {indent:0,pre:true,tokens:[{t:'use ',c:KW},{t:'hati',c:VAR},{t:'::{',c:PUN},{t:'Mingse',c:PINK},{t:'}',c:PUN}]},
  {indent:1,pre:true,tokens:[{t:'// by Jay',c:COM}]},
  {indent:0,pre:true,tokens:[{t:'async fn ',c:KW},{t:'astaga_bercanda',c:FN},{t:'() {',c:PUN}]},
  {indent:1,pre:true,tokens:[{t:'let ',c:KW},{t:'serius',c:VAR},{t:' = ',c:PUN},{t:'false',c:STR},{t:';',c:PUN}]},
  {indent:1,squiggle:'hatimu',tokens:[{t:'aku',c:KW,at:1.50,dur:0.32},{t:'_mau',c:FN,at:1.85,dur:0.36},{t:'_aku',c:TEAL,at:2.24,dur:0.55},{t:'_yang',c:VAR,at:2.84,dur:0.48},{t:'_jadi',c:PINK,at:3.36,dur:0.79},{t:'_selalu',c:STR,at:4.22,dur:0.79},{t:'_ada',c:KW,at:5.08,dur:0.26},{t:'_di',c:FN,at:5.36,dur:0.24},{t:'_hatimu',c:PINK,at:5.62,dur:0.79},{t:'();',c:PUN,at:6.46,dur:0.25}]},
  {indent:1,squiggle:'aku',tokens:[{t:'karena',c:FN,at:6.48,dur:0.40},{t:'_yang',c:TEAL,at:6.92,dur:0.53},{t:'_yang',c:VAR,at:7.50,dur:0.59},{t:'_paham',c:PINK,at:8.14,dur:0.46},{t:'_kamu',c:STR,at:8.64,dur:0.31},{t:'_cuma',c:KW,at:8.98,dur:0.48},{t:'_aku',c:PINK,at:9.50,dur:0.61},{t:'();',c:PUN,at:10.16,dur:0.25}]},
  {indent:1,squiggle:'bimbang',tokens:[{t:'jangan',c:TEAL,at:10.16,dur:0.40},{t:'_bimbang',c:PINK,at:10.60,dur:0.85},{t:'_karena',c:PINK,at:11.92,dur:0.33},{t:'_aku',c:STR,at:12.28,dur:0.40},{t:'_cuma',c:KW,at:12.72,dur:0.42},{t:'_satu',c:FN,at:13.18,dur:0.57},{t:'();',c:PUN,at:13.80,dur:0.25}]},
  {indent:1,squiggle:'hatimu',tokens:[{t:'coba',c:VAR,at:13.80,dur:0.50},{t:'_tanya',c:PINK,at:14.34,dur:0.40},{t:'_hatimu',c:PINK,at:14.78,dur:0.85},{t:'();',c:PUN,at:15.68,dur:0.25}]},
  {indent:1,squiggle:'gitu',tokens:[{t:'semua-mua',c:PINK,at:15.96,dur:0.85},{t:'_yang',c:STR,at:17.50,dur:0.39},{t:'_aku',c:KW,at:17.92,dur:0.63},{t:'_mau',c:FN,at:18.60,dur:0.74},{t:'_ada',c:TEAL,at:19.40,dur:0.46},{t:'_padamu',c:VAR,at:19.90,dur:0.85},{t:'_kok',c:PINK,at:21.20,dur:0.29},{t:'_bisa',c:STR,at:21.52,dur:0.63},{t:'_gitu',c:PINK,at:22.20,dur:0.63},{t:'();',c:PUN,at:22.88,dur:0.25}]},
  {indent:1,squiggle:'segitiga',tokens:[{t:'a-aduh',c:STR,at:22.88,dur:0.70},{t:'_pusing',c:KW,at:23.64,dur:0.35},{t:'_kepala',c:FN,at:24.02,dur:0.85},{t:'_ci-cinta',c:TEAL,at:24.94,dur:0.70},{t:'_segitiga',c:PINK,at:25.70,dur:0.85},{t:'();',c:PUN,at:26.60,dur:0.25}]},
  {indent:1,squiggle:'kedua',tokens:[{t:'ku',c:KW,at:26.88,dur:0.31},{t:'_mau-mau',c:FN,at:27.22,dur:0.72},{t:'_aja',c:TEAL,at:28.00,dur:0.50},{t:'_jadi',c:VAR,at:28.54,dur:0.48},{t:'_yang',c:PINK,at:29.06,dur:0.28},{t:'_kedua',c:PINK,at:29.36,dur:0.85},{t:'();',c:PUN,at:30.26,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'eh',c:FN,at:30.60,dur:0.77},{t:'_astaga',c:TEAL,at:31.44,dur:0.85},{t:'_bercanda',c:PINK,at:32.54,dur:0.85},{t:'();',c:PUN,at:33.44,dur:0.25}]},
  {indent:1,squiggle:'pertama',tokens:[{t:'aku',c:TEAL,at:34.84,dur:0.17},{t:'_tunggu',c:VAR,at:35.02,dur:0.85},{t:'_aja',c:PINK,at:35.96,dur:0.42},{t:'_jadi',c:STR,at:36.42,dur:0.42},{t:'_yang',c:KW,at:36.88,dur:0.26},{t:'_pertama',c:PINK,at:37.16,dur:0.85},{t:'();',c:PUN,at:38.06,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'astaga',c:VAR,at:38.92,dur:0.85},{t:'_bercanda',c:PINK,at:40.02,dur:0.85},{t:'();',c:PUN,at:40.92,dur:0.25}]},
  {indent:1,squiggle:'putus',tokens:[{t:'kalau',c:PINK,at:42.16,dur:0.28},{t:'_kau',c:STR,at:42.46,dur:0.22},{t:'_serius',c:KW,at:42.70,dur:0.85},{t:'_coba',c:FN,at:43.62,dur:0.55},{t:'_sekarang',c:TEAL,at:44.22,dur:0.53},{t:'_putus',c:PINK,at:44.80,dur:0.81},{t:'_eh',c:PINK,at:45.68,dur:0.75},{t:'();',c:PUN,at:46.48,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'aku',c:STR,at:46.50,dur:0.77},{t:'_serius',c:KW,at:47.34,dur:0.77},{t:'_eh',c:FN,at:48.18,dur:0.33},{t:'_tapi',c:TEAL,at:48.54,dur:0.31},{t:'_bercanda',c:PINK,at:48.88,dur:0.85},{t:'();',c:PUN,at:49.78,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'a-a-aku',c:KW,at:50.25,dur:0.31},{t:'_serius',c:FN,at:50.59,dur:0.85},{t:'_eh',c:TEAL,at:51.71,dur:0.39},{t:'_tapi',c:VAR,at:52.13,dur:0.35},{t:'_bercanda',c:PINK,at:52.51,dur:0.85},{t:'();',c:PUN,at:53.41,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'aku',c:FN,at:54.00,dur:0.77},{t:'_serius',c:TEAL,at:54.84,dur:0.77},{t:'_eh',c:VAR,at:55.68,dur:0.33},{t:'_tapi',c:PINK,at:56.04,dur:0.31},{t:'_bercanda',c:PINK,at:56.38,dur:0.48},{t:'();',c:PUN,at:56.91,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'a-a-aku',c:TEAL,at:56.90,dur:0.31},{t:'_serius',c:VAR,at:57.24,dur:0.85},{t:'_eh',c:PINK,at:58.36,dur:0.39},{t:'_tapi',c:STR,at:58.78,dur:0.35},{t:'_bercanda',c:PINK,at:59.16,dur:0.85},{t:'();',c:PUN,at:60.06,dur:0.25}]},
  {indent:1,squiggle:'tergila-gila',tokens:[{t:'dengan',c:VAR,at:61.14,dur:0.77},{t:'_caramu',c:PINK,at:61.98,dur:0.77},{t:'_kau',c:STR,at:62.82,dur:0.33},{t:'_buat',c:KW,at:63.18,dur:0.33},{t:'_aku',c:FN,at:63.54,dur:0.35},{t:'_tergila-gila',c:PINK,at:63.92,dur:0.85},{t:'();',c:PUN,at:64.82,dur:0.25}]},
  {indent:1,squiggle:'suka',tokens:[{t:'memang',c:PINK,at:65.32,dur:0.18},{t:'_caramu',c:STR,at:65.52,dur:0.85},{t:'_cara-cara',c:KW,at:66.52,dur:0.85},{t:'_buat',c:FN,at:67.44,dur:0.35},{t:'_aku',c:TEAL,at:67.82,dur:0.46},{t:'_suka',c:PINK,at:68.32,dur:0.50},{t:'();',c:PUN,at:68.87,dur:0.25}]},
  {indent:1,squiggle:'bersaing',tokens:[{t:'pusing',c:STR,at:68.86,dur:0.33},{t:'_tujuh',c:KW,at:69.22,dur:0.48},{t:'_keliling',c:FN,at:69.74,dur:0.61},{t:'_ya',c:TEAL,at:70.40,dur:0.29},{t:'_aku',c:VAR,at:70.72,dur:0.31},{t:'_harus',c:PINK,at:71.06,dur:0.42},{t:'_bersaing',c:PINK,at:71.52,dur:0.70},{t:'();',c:PUN,at:72.27,dur:0.25}]},
  {indent:1,squiggle:'bertanding',tokens:[{t:'tuk',c:KW,at:72.28,dur:0.31},{t:'_dapatkan',c:FN,at:72.62,dur:0.85},{t:'_kamu',c:TEAL,at:73.58,dur:0.42},{t:'_ku',c:VAR,at:74.04,dur:0.31},{t:'_siap',c:PINK,at:74.38,dur:0.48},{t:'_bertanding',c:PINK,at:74.90,dur:0.72},{t:'();',c:PUN,at:75.67,dur:0.25}]},
  {indent:1,squiggle:'saing',tokens:[{t:'muka',c:FN,at:75.68,dur:0.61},{t:'_enggak',c:TEAL,at:76.34,dur:0.24},{t:'_kalah',c:VAR,at:76.60,dur:0.39},{t:'_saing',c:PINK,at:77.02,dur:0.28},{t:'();',c:PUN,at:77.35,dur:0.25}]},
  {indent:1,squiggle:'winning',tokens:[{t:'untuk',c:TEAL,at:77.32,dur:0.61},{t:'_humor',c:VAR,at:77.98,dur:0.29},{t:'_aku',c:PINK,at:78.30,dur:0.17},{t:'_winning',c:PINK,at:78.48,dur:0.85},{t:'();',c:PUN,at:79.38,dur:0.25}]},
  {indent:1,squiggle:'sering',tokens:[{t:'buat',c:VAR,at:79.56,dur:0.29},{t:'_kamu',c:PINK,at:79.88,dur:0.20},{t:'_senyum',c:STR,at:80.10,dur:0.22},{t:'_sering',c:PINK,at:80.34,dur:0.85},{t:'();',c:PUN,at:81.24,dur:0.25}]},
  {indent:1,squiggle:'penting',tokens:[{t:'tahu',c:PINK,at:81.46,dur:0.22},{t:'_kamu',c:STR,at:81.70,dur:0.20},{t:'_paling',c:KW,at:81.92,dur:0.22},{t:'_penting',c:PINK,at:82.16,dur:0.85},{t:'();',c:PUN,at:83.06,dur:0.25}]},
  {indent:1,squiggle:'saja',tokens:[{t:'kalau',c:STR,at:83.18,dur:0.33},{t:'_bisa',c:KW,at:83.54,dur:0.39},{t:'_sekarang',c:FN,at:83.96,dur:0.63},{t:'_saja',c:PINK,at:84.64,dur:0.59},{t:'();',c:PUN,at:85.28,dur:0.25}]},
  {indent:1,squiggle:'suka',tokens:[{t:'ku',c:KW,at:85.28,dur:0.12},{t:'_tahu',c:FN,at:85.38,dur:0.22},{t:'_semua',c:TEAL,at:85.62,dur:0.44},{t:'_yang',c:VAR,at:86.10,dur:0.20},{t:'_kau',c:PINK,at:86.32,dur:0.22},{t:'_suka',c:PINK,at:86.56,dur:0.52},{t:'();',c:PUN,at:87.13,dur:0.25}]},
  {indent:1,squiggle:'dengannya',tokens:[{t:'untuk',c:FN,at:87.12,dur:0.15},{t:'_apa',c:TEAL,at:87.28,dur:0.39},{t:'_terus',c:VAR,at:87.70,dur:0.48},{t:'_dengannya',c:PINK,at:88.22,dur:0.85},{t:'();',c:PUN,at:89.12,dur:0.25}]},
  {indent:1,squiggle:'gitu',tokens:[{t:'karena',c:TEAL,at:89.24,dur:0.52},{t:'_semua-mua',c:VAR,at:89.80,dur:0.85},{t:'_yang',c:PINK,at:91.28,dur:0.39},{t:'_aku',c:STR,at:91.70,dur:0.68},{t:'_mau',c:KW,at:92.44,dur:0.70},{t:'_ada',c:FN,at:93.20,dur:0.50},{t:'_padamu',c:TEAL,at:93.74,dur:0.85},{t:'_kok',c:VAR,at:95.10,dur:0.20},{t:'_bisa',c:PINK,at:95.32,dur:0.48},{t:'_gitu',c:PINK,at:95.84,dur:0.77},{t:'();',c:PUN,at:96.66,dur:0.25}]},
  {indent:1,squiggle:'segitiga',tokens:[{t:'a-aduh',c:VAR,at:96.68,dur:0.68},{t:'_pusing',c:PINK,at:97.42,dur:0.42},{t:'_kepala',c:STR,at:97.88,dur:0.85},{t:'_ci-cinta',c:KW,at:98.94,dur:0.57},{t:'_segitiga',c:PINK,at:99.56,dur:0.85},{t:'();',c:PUN,at:100.46,dur:0.25}]},
  {indent:1,squiggle:'kedua',tokens:[{t:'ku',c:PINK,at:100.74,dur:0.24},{t:'_mau-mau',c:STR,at:101.00,dur:0.81},{t:'_aja',c:KW,at:101.88,dur:0.46},{t:'_jadi',c:FN,at:102.38,dur:0.50},{t:'_yang',c:TEAL,at:102.92,dur:0.28},{t:'_kedua',c:PINK,at:103.22,dur:0.85},{t:'();',c:PUN,at:104.12,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'eh',c:STR,at:104.50,dur:0.75},{t:'_astaga',c:KW,at:105.32,dur:0.85},{t:'_bercanda',c:PINK,at:106.44,dur:0.85},{t:'();',c:PUN,at:107.34,dur:0.25}]},
  {indent:1,squiggle:'pertama',tokens:[{t:'aku',c:KW,at:108.66,dur:0.22},{t:'_tunggu',c:FN,at:108.90,dur:0.59},{t:'_aja',c:TEAL,at:109.54,dur:0.66},{t:'_jadi',c:VAR,at:110.26,dur:0.44},{t:'_yang',c:PINK,at:110.74,dur:0.29},{t:'_pertama',c:PINK,at:111.06,dur:0.85},{t:'();',c:PUN,at:111.96,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'astaga',c:FN,at:112.80,dur:0.85},{t:'_bercanda',c:PINK,at:113.92,dur:0.85},{t:'();',c:PUN,at:114.82,dur:0.25}]},
  {indent:1,squiggle:'putus',tokens:[{t:'kalau',c:TEAL,at:116.04,dur:0.26},{t:'_kau',c:VAR,at:116.32,dur:0.26},{t:'_serius',c:PINK,at:116.60,dur:0.85},{t:'_coba',c:STR,at:117.58,dur:0.50},{t:'_sekarang',c:KW,at:118.12,dur:0.55},{t:'_putus',c:PINK,at:118.72,dur:0.83},{t:'_eh',c:TEAL,at:119.62,dur:0.66},{t:'();',c:PUN,at:120.33,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'aku',c:VAR,at:120.34,dur:0.77},{t:'_serius',c:PINK,at:121.18,dur:0.77},{t:'_eh',c:STR,at:122.02,dur:0.33},{t:'_tapi',c:KW,at:122.38,dur:0.31},{t:'_bercanda',c:PINK,at:122.72,dur:0.85},{t:'();',c:PUN,at:123.62,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'a-a-aku',c:PINK,at:123.90,dur:0.31},{t:'_serius',c:STR,at:124.24,dur:0.85},{t:'_eh',c:KW,at:125.36,dur:0.39},{t:'_tapi',c:FN,at:125.78,dur:0.35},{t:'_bercanda',c:PINK,at:126.16,dur:0.85},{t:'();',c:PUN,at:127.06,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'aku',c:STR,at:127.60,dur:0.77},{t:'_serius',c:KW,at:128.44,dur:0.77},{t:'_eh',c:FN,at:129.28,dur:0.33},{t:'_tapi',c:TEAL,at:129.64,dur:0.31},{t:'_bercanda',c:PINK,at:129.98,dur:0.85},{t:'();',c:PUN,at:130.88,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'a-a-aku',c:KW,at:131.10,dur:0.31},{t:'_serius',c:FN,at:131.44,dur:0.85},{t:'_eh',c:TEAL,at:132.56,dur:0.39},{t:'_tapi',c:VAR,at:132.98,dur:0.35},{t:'_bercanda',c:PINK,at:133.36,dur:0.85},{t:'();',c:PUN,at:134.26,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'aku',c:FN,at:135.25,dur:0.77},{t:'_serius',c:TEAL,at:136.09,dur:0.77},{t:'_eh',c:VAR,at:136.93,dur:0.33},{t:'_tapi',c:PINK,at:137.29,dur:0.31},{t:'_bercanda',c:PINK,at:137.63,dur:0.85},{t:'();',c:PUN,at:138.53,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'a-a-aku',c:TEAL,at:138.90,dur:0.31},{t:'_serius',c:VAR,at:139.24,dur:0.85},{t:'_eh',c:PINK,at:140.36,dur:0.39},{t:'_tapi',c:STR,at:140.78,dur:0.35},{t:'_bercanda',c:PINK,at:141.16,dur:0.85},{t:'();',c:PUN,at:142.06,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'aku',c:VAR,at:142.60,dur:0.77},{t:'_serius',c:PINK,at:143.44,dur:0.77},{t:'_eh',c:STR,at:144.28,dur:0.33},{t:'_tapi',c:KW,at:144.64,dur:0.31},{t:'_bercanda',c:PINK,at:144.98,dur:0.57},{t:'();',c:PUN,at:145.60,dur:0.25}]},
  {indent:1,squiggle:'bercanda',tokens:[{t:'a-a-aku',c:PINK,at:145.60,dur:0.31},{t:'_serius',c:STR,at:145.94,dur:0.85},{t:'_eh',c:KW,at:147.06,dur:0.39},{t:'_tapi',c:FN,at:147.48,dur:0.35},{t:'_bercanda',c:PINK,at:147.86,dur:0.85},{t:'();',c:PUN,at:148.76,dur:0.25}]},
  {indent:0,tokens:[{t:'}',c:PUN,at:149.00,dur:0.10}]},
];
const BEATS:number[]=[-0.732, -0.27, 0.192, 0.654, 1.116, 1.578, 2.04, 2.502, 2.964, 3.426, 3.888, 4.35, 4.812, 5.274, 5.736, 6.198, 6.66, 7.122, 7.584, 8.046, 8.508, 8.97, 9.432, 9.894, 10.356, 10.818, 11.28, 11.742, 12.204, 12.666, 13.128, 13.59, 14.052, 14.514, 14.976, 15.438, 15.9, 16.362, 16.824, 17.286, 17.748, 18.21, 18.672, 19.134, 19.596, 20.058, 20.52, 20.982, 21.444, 21.906, 22.368, 22.83, 23.292, 23.754, 24.216, 24.678, 25.14, 25.602, 26.064, 26.526, 26.988, 27.45, 27.912, 28.374, 28.836, 29.298, 29.76, 30.222, 30.684, 31.146, 31.608, 32.07, 32.532, 32.994, 33.456, 33.918, 34.38, 34.842, 35.304, 35.766, 36.228, 36.69, 37.152, 37.614, 38.076, 38.538, 39.0, 39.462, 39.924, 40.386, 40.848, 41.31, 41.772, 42.234, 42.696, 43.158, 43.62, 44.082, 44.544, 45.006, 45.468, 45.93, 46.392, 46.854, 47.316, 47.778, 48.24, 48.702, 49.164, 49.626, 50.088, 50.55, 51.012, 51.474, 51.936, 52.398, 52.86, 53.322, 53.784, 54.246, 54.708, 55.17, 55.632, 56.094, 56.556, 57.018, 57.48, 57.942, 58.404, 58.866, 59.328, 59.79, 60.252, 60.714, 61.176, 61.638, 62.1, 62.562, 63.024, 63.486, 63.948, 64.41, 64.872, 65.334, 65.796, 66.258, 66.72, 67.182, 67.644, 68.106, 68.568, 69.03, 69.492, 69.954, 70.416, 70.878, 71.34, 71.802, 72.264, 72.726, 73.188, 73.65, 74.112, 74.574, 75.036, 75.498, 75.96, 76.422, 76.884, 77.346, 77.808, 78.27, 78.732, 79.194, 79.656, 80.118, 80.58, 81.042, 81.504, 81.966, 82.428, 82.89, 83.352, 83.814, 84.276, 84.738, 85.2, 85.662, 86.124, 86.586, 87.048, 87.51, 87.972, 88.434, 88.896, 89.358, 89.82, 90.282, 90.744, 91.206, 91.668, 92.13, 92.592, 93.054, 93.516, 93.978, 94.44, 94.902, 95.364, 95.826, 96.288, 96.75, 97.212, 97.674, 98.136, 98.598, 99.06, 99.522, 99.984, 100.446, 100.908, 101.37, 101.832, 102.294, 102.756, 103.218, 103.68, 104.142, 104.604, 105.066, 105.528, 105.99, 106.452, 106.914, 107.376, 107.838, 108.3, 108.762, 109.224, 109.686, 110.148, 110.61, 111.072, 111.534, 111.996, 112.458, 112.92, 113.382, 113.844, 114.306, 114.768, 115.23, 115.692, 116.154, 116.616, 117.078, 117.54, 118.002, 118.464, 118.926, 119.388, 119.85, 120.312, 120.774, 121.236, 121.698, 122.16, 122.622, 123.084, 123.546, 124.008, 124.47, 124.932, 125.394, 125.856, 126.318, 126.78, 127.242, 127.704, 128.166, 128.628, 129.09, 129.552, 130.014, 130.476, 130.938, 131.4, 131.862, 132.324, 132.786, 133.248, 133.71, 134.172, 134.634, 135.096, 135.558, 136.02, 136.482, 136.944, 137.406, 137.868, 138.33, 138.792, 139.254, 139.716, 140.178, 140.64, 141.102, 141.564, 142.026, 142.488, 142.95, 143.412, 143.874, 144.336, 144.798, 145.26, 145.722, 146.184, 146.646, 147.108, 147.57, 148.032, 148.494, 148.956, 149.418, 149.88];
const lineStart=(l:Line)=>l.pre?-1:(l.tokens.find(tok=>tok.at!==undefined)?.at??0);
const ALT:Record<string,string>={"aku":'kau',"mau":'enggan',"yang":'dan',"jadi":'bukan',"selalu":'tak-pernah',"ada":'hilang',"di":'dari',"hatimu":'hatiku',"karena":'padahal',"paham":'asing',"kamu":'aku',"cuma":'banyak',"jangan":'silakan',"bimbang":'yakin',"satu":'dua',"coba":'jangan',"tanya":'abaikan',"semua-mua":'sebagian',"padamu":'padaku',"kok":'memang',"bisa":'mustahil',"gitu":'begini',"a-aduh":'santai',"pusing":'santai',"kepala":'hati',"ci-cinta":'benci',"segitiga":'lurus',"ku":'kau',"mau-mau":'enggan',"aja":'jangan',"kedua":'pertama',"eh":'oh',"astaga":'biasa',"bercanda":'seriusan',"tunggu":'pergi',"pertama":'kedua',"kalau":'meski',"kau":'aku',"serius":'bercanda',"sekarang":'nanti',"putus":'balikan',"tapi":'dan',"a-a-aku":'kau',"dengan":'tanpa',"caramu":'caraku',"buat":'gagal',"tergila-gila":'biasa-aja',"memang":'ternyata',"cara-cara":'gaya',"suka":'benci',"tujuh":'satu',"keliling":'diam',"ya":'tidak',"harus":'enggan',"bersaing":'menyerah',"tuk":'gagal',"dapatkan":'kehilangan',"siap":'enggan',"bertanding":'menyerah',"muka":'gaya',"enggak":'memang',"kalah":'menang',"saing":'biasa',"untuk":'tanpa',"humor":'serius',"winning":'losing',"senyum":'cemberut',"sering":'jarang',"tahu":'lupa',"paling":'kurang',"penting":'biasa',"saja":'nanti',"semua":'sebagian',"apa":'siapa',"terus":'berhenti',"dengannya":'denganku'};
const typedOf=(line:Line,t:number)=>line.tokens.map(tok=>{
  if(line.pre||tok.at===undefined)return tok.t.length;
  const p=(t-tok.at)/Math.max(0.05,tok.dur??0.4);
  return p<0?0:Math.max(1,Math.min(tok.t.length,Math.floor(p*tok.t.length+0.001)));
});
// V6: aksen jauh lebih berani, 2 warna per bagian, tilt lebih ekstrem,
// jangkar kursor & tinggi baris aktif ikut bergeser per bagian.
const SECTIONS=[
  {from:0.00, accent:'#ff2e88',accent2:'#22d3ee',tiltY:-8, tiltZ:-2.4,rotX:8, anchorX:600,anchorY:760,heart:'rgba(255,46,136,'},
  {from:22.88, accent:'#a855f7',accent2:'#ff2e88',tiltY:-10,tiltZ:-2.8,rotX:9, anchorX:640,anchorY:820,heart:'rgba(168,85,247,'},
  {from:46.50, accent:'#22d3ee',accent2:'#a855f7',tiltY:-7,tiltZ:-2.0,rotX:7, anchorX:600,anchorY:780,heart:'rgba(34,211,238,'},
  {from:61.14, accent:'#facc15',accent2:'#ff2e88',tiltY:-9,tiltZ:-2.6,rotX:9, anchorX:620,anchorY:800,heart:'rgba(250,204,21,'},
  {from:96.68, accent:'#ff2e88',accent2:'#22d3ee',tiltY:-8,tiltZ:-2.2,rotX:8, anchorX:600,anchorY:780,heart:'rgba(255,46,136,'},
  {from:120.34, accent:'#a855f7',accent2:'#facc15',tiltY:-10,tiltZ:-2.6,rotX:9, anchorX:640,anchorY:820,heart:'rgba(168,85,247,'},
];
const hexRgb=(h:string)=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
const mix=(a:string,b:string,p:number)=>{const A=hexRgb(a),B=hexRgb(b);return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*p)).join(',')})`;};
const lerp=(a:number,b:number,p:number)=>a+(b-a)*p;

export const AstagaFull:React.FC=()=>{
  const frame=useCurrentFrame();const{fps}=useVideoConfig();const t=frame/fps; // Astaga Bercanda full 149.79s sama durasi referensi TikTok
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
  const beatFloat=(t-(0.192-90))/0.462, beatIdx=Math.floor(beatFloat), bt=(beatFloat-beatIdx)*0.462;
  const tier=((beatIdx%8)+8)%8===0?'A':(((beatIdx%2)+2)%2===0?'B':'C');
  const jjPeak=tier==='A'?1.30:tier==='B'?1.13:1.025;
  const jjAttack=bt<0.033?0.55+0.45*Math.min(1,bt/0.033):Math.exp(-(bt-0.033)/(tier==='A'?0.13:0.10));
  const jjZoom=1+(jjPeak-1)*jjAttack;
  const jjHit=Math.exp(-bt/0.07);
  const jjFlash=tier==='A'?0.16*jjHit:tier==='B'?0.07*jjHit:0.02*jjHit;
  const punch=jjZoom; // JJ menggantikan punch lama, kamera sinematik tetap di baseScale
  const rgbSplit=(tier==='A'?13:tier==='B'?6:0)*jjHit;
  const endPull=t>149.00?lerp(1,0.90,smooth(Math.min(1,(t-149.00)/0.6))):1;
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
          <span style={{color:'#e2e8f0'}}>▣ mingse.rs</span>
          <span style={{color:'#475569'}}>▣ akbar.rs</span>
        </div>
        <div style={{fontSize:25,color:'#64748b',marginBottom:34,transform:'translateZ(45px)'}}>cerminretak › src › astaga.rs › async fn astaga_bercanda()</div>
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
                  const popWord=(tok.t.includes('astaga')||tok.t.includes('bercanda')||tok.t.includes('segitiga'))?0.32:(tok.t.includes('hatimu')||tok.t.includes('kedua')||tok.t.includes('pertama')||tok.t.includes('putus'))?0.16:0;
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
        <span style={{color:'rgba(61,255,142,0.65)'}}>$</span>{' bun run astaga-bercanda.ts'}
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
      {[{tb:31.44,ox:540,oy:740,n:26,power:420},{tb:46.50,ox:560,oy:720,n:30,power:460},{tb:105.32,ox:580,oy:750,n:30,power:480},{tb:135.25,ox:540,oy:740,n:34,power:500}].map((burstCfg,bi)=>{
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
