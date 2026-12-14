// Word-by-word karaoke subtitles (v4). Reads per-word times measured from the VO (words_raw.txt)
// and writes karaoke.ass: phrases of up to 4 words, the spoken word turns Ember yellow and pops larger.
const fs = require('fs');
const path = require('path');
const raw = fs.readFileSync(path.join(__dirname, 'words_raw.txt'), 'utf8').replace(/^﻿/, '').trim().split(/\r?\n/);
let W = raw.map((l) => { const [seg, a, b, t] = l.split('|'); return { seg, a: +a, b: +b, t }; });

// display spellings (wording unchanged; only casing, apostrophes, numerals, punctuation)
const merged = [];
for (let i = 0; i < W.length; i++) {
  if (W[i].t === 'twenty' && W[i + 1] && W[i + 1].t === 'twenty' && W[i + 2] && W[i + 2].t === 'five') {
    merged.push({ seg: W[i].seg, a: W[i].a, b: W[i + 2].b, t: '2025' }); i += 2; continue;
  }
  merged.push(W[i]);
}
W = merged;
const fix = { dont: "don't" };
W.forEach((w) => { if (fix[w.t]) w.t = fix[w.t]; });
// sentence-final punctuation by segment
const endP = { s00: '.', s01: '?', s02: '.', s03: '?', s04: '.', s05: '.', s06: '.', s07: '.', s08: '.', s09: ',', s10: '.', s11: ',', s12: ',', s13: '.', s14: ',', s15: '.' };
const lastIdx = {};
W.forEach((w, i) => { lastIdx[w.seg] = i; });
Object.entries(lastIdx).forEach(([seg, i]) => { W[i].t += endP[seg] || ''; });
// capitalise sentence starts
let cap = true;
W.forEach((w) => { if (cap) w.t = w.t[0].toUpperCase() + w.t.slice(1); cap = /[.?]$/.test(w.t); });

// group into phrases: break on punctuation, pauses > 0.28 s, 4 words or 24 chars
const P = [];
let cur = [];
W.forEach((w, i) => {
  const prev = W[i - 1];
  const len = cur.reduce((n, x) => n + x.t.length + 1, 0) + w.t.length;
  const closes = prev && /[.?,]$/.test(w.t) && cur.length < 5 && len <= 30 && w.a - prev.b <= 0.28;
  if (cur.length && (/[.?,]$/.test(prev.t) || w.a - prev.b > 0.28 || (!closes && (cur.length >= 4 || len > 24)))) { P.push(cur); cur = []; }
  cur.push(w);
});
if (cur.length) P.push(cur);
// avoid one-word orphans after a long phrase when the next phrase can take it
const ts = (t) => { const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = (t % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${s}`; };

const EMBER = '&H003EB2FF&';
const ev = [];
const startOf = (pi) => pi ? Math.max(P[pi][0].a - 0.12, P[pi - 1][P[pi - 1].length - 1].b) : Math.max(0, P[0][0].a);
P.forEach((ph, pi) => {
  const next = P[pi + 1];
  const end = Math.min(ph[ph.length - 1].b + 0.35, next ? startOf(pi + 1) : 99);
  ph.forEach((w, wi) => {
    const a = wi === 0 ? startOf(pi) : w.a;
    const b = wi < ph.length - 1 ? ph[wi + 1].a : end;
    const intro = wi === 0 ? '{\\fad(110,0)\\move(540,1648,540,1630,0,140)}' : '{\\pos(540,1630)}';
    const outro = wi === ph.length - 1 ? '{\\fad(0,100)}' : '';
    const text = ph.map((x, xi) => {
      if (xi === wi) return `{\\c${EMBER}\\3c${EMBER}\\3a&HFF&\\bord12\\blur9\\shad0\\fscx100\\fscy100\\t(0,90,\\fscx126\\fscy126\\3a&H90&)\\t(90,220,\\fscx116\\fscy116\\3a&HB8&)}${x.t}{\\r}`;
      if (xi < wi) return `{\\alpha&H00&}${x.t}`;
      return `{\\alpha&H30&}${x.t}{\\alpha&H00&}`;
    }).join(' ');
    ev.push(`Dialogue: 0,${ts(a)},${ts(b)},K,,0,0,0,,${intro}${outro}${text}`);
  });
});

const ass = `[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: K,Inter,58,&H00EAF1F4,&H00EAF1F4,&H00100C0A,&H900A0C10,-1,0,0,0,100,100,0,0,1,6,4,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
${ev.join('\n')}
`;
fs.writeFileSync(path.join(__dirname, 'karaoke.ass'), ass);
console.log(P.map((ph) => `${ph[0].a.toFixed(2)}  ${ph.map((x) => x.t).join(' ')}`).join('\n'));
