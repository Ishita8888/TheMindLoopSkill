// The Mind Loop house style as code (brand/house_style.md). Shared by every episode; holds NO episode content.
// An episode's build/make_scenes.cjs requires this file and only writes its own shots:
//
//   const H = require('./house.cjs');
//   const words = H.loadWords(__dirname);                         // build/words.json from forced alignment
//   const S = [];                                                  // one comp() per storyboard shot
//   S[0] = H.comp('s01-intro', dur, css, html, js, { cam: H.centre(top, bottom) });
//   H.writeEpisode({ root, shots: [{ name, start, dur, html: S[i] }], total, words,
//                    series: 'Under the Hood', episode: 'Episode 02', title: '...', emphasis: 'WORD' });
//
// Coordinates are 1080 x 1920 stage pixels. Times are seconds (snap them to frames with H.snap).
const fs = require('fs'), path = require('path');

// ---------- canvas, bands, spacing ----------
const W = 1080, HGT = 1920, FPS = 30;
const AX = 540, SX = 72, SW = 936;          // stage column x 72 – 1008
const TAG_TOP = 344, TAG_B = 392;            // series tag band
const CAP_Y = 1464;                          // caption band top
const MIDY = (TAG_B + CAP_Y) / 2;            // 928: centre of the content band
const r3 = (x) => Math.round(x * 1000) / 1000;
const snap = (t) => r3(Math.round(t * FPS) / FPS);
// Camera offset that centres a content block [top, bottom] (unshifted stage y, everything visible incl. glows)
// between the series tag and the captions. Give comp() { cam: [from, to] } to glide between two offsets.
const centre = (top, bottom) => Math.round(MIDY - (top + bottom) / 2);

// ---------- fonts and base CSS ----------
const FONTS = `
    @font-face { font-family: 'Outfit'; font-weight: 100 900; src: url('assets/fonts/Outfit-Variable.woff2') format('woff2'); }
    @font-face { font-family: 'Inter'; font-weight: 400; src: url('assets/fonts/Inter-400.woff2') format('woff2'); }
    @font-face { font-family: 'Inter'; font-weight: 700; src: url('assets/fonts/Inter-700.woff2') format('woff2'); }
    @font-face { font-family: 'JetBrains Mono'; font-weight: 400; src: url('assets/fonts/JetBrainsMono-400.woff2') format('woff2'); }
    @font-face { font-family: 'JetBrains Mono'; font-weight: 700; src: url('assets/fonts/JetBrainsMono-700.woff2') format('woff2'); }`;

const CHIP_H = 120;
const chipW = (n) => Math.round(n * 45.6 + 56); // JetBrains Mono 700 76: n characters

const BASE = `
    .cam { position: absolute; inset: 0; }
    .scn { position: absolute; inset: 0; overflow: hidden; color: #F4F1EA; font-family: 'Inter', sans-serif; }
    .bg { position: absolute; inset: 0; background: radial-gradient(1100px 900px at 50% 52%, rgba(30,36,48,.55) 0%, rgba(10,12,16,0) 70%), #0A0C10; }
    .grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(244,241,234,.03) 1px, transparent 1px), linear-gradient(90deg, rgba(244,241,234,.03) 1px, transparent 1px); background-size: 60px 60px; background-position: 0 0; -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 22%, #000 70%, transparent 92%); mask-image: linear-gradient(to bottom, transparent 0%, #000 22%, #000 70%, transparent 92%); }
    .panel { position: absolute; background: #12161D; border: 2px solid #252C39; border-radius: 28px; box-shadow: 0 30px 80px rgba(0,0,0,.55); }
    .cm { position: absolute; width: 40px; height: 40px; border-color: #FFB23E; border-style: solid; border-width: 0; filter: drop-shadow(0 0 8px rgba(255,178,62,.55)); }
    .cm.tl { left: 0; top: 0; border-left-width: 6px; border-top-width: 6px; }
    .cm.tr { right: 0; top: 0; border-right-width: 6px; border-top-width: 6px; }
    .cm.bl { left: 0; bottom: 0; border-left-width: 6px; border-bottom-width: 6px; }
    .cm.br { right: 0; bottom: 0; border-right-width: 6px; border-bottom-width: 6px; }
    .lock { position: absolute; }
    .tk { position: absolute; height: ${CHIP_H}px; border-radius: 22px; background: #161B24; border: 2px solid #2A3140; font: 700 76px/116px 'JetBrains Mono', monospace; color: #F4F1EA; text-align: center; white-space: nowrap; }
    .tk.sel { border-color: #38E1D3; box-shadow: 0 0 32px rgba(56,225,211,.3); }
    .slot { position: absolute; height: ${CHIP_H}px; border-radius: 22px; border: 3px dashed #38E1D3; background: rgba(56,225,211,.06); font: 700 76px/108px 'JetBrains Mono', monospace; color: #38E1D3; text-align: center; }
    .note { position: absolute; left: ${SX}px; width: ${SW}px; display: flex; justify-content: center; align-items: center; gap: 20px; font: 400 40px/48px 'Inter', sans-serif; color: #F4F1EA; white-space: nowrap; }
    .note i { width: 6px; height: 44px; border-radius: 3px; background: #38E1D3; box-shadow: 0 0 14px rgba(56,225,211,.6); }
    .win { position: absolute; left: ${SX}px; width: ${SW}px; border-radius: 44px; background: #000000; border: 2px solid #262626; box-shadow: 0 40px 100px rgba(0,0,0,.6); overflow: hidden; }
    .win .bar { position: absolute; left: 0; top: 0; right: 0; height: 124px; }
    .win .bar .cb { position: absolute; top: 24px; width: 84px; height: 84px; border-radius: 50%; background: #2A2A2A; }
    .win .bar .cb svg { position: absolute; left: 21px; top: 21px; width: 42px; height: 42px; }
    .win .inp { position: absolute; left: 24px; right: 24px; bottom: 24px; height: 104px; border-radius: 52px; background: #2F2F2F; border: 2px solid #3A3A3A; }
    .win .inp .pl { position: absolute; left: 30px; top: 30px; width: 40px; height: 40px; }
    .win .inp .ph { position: absolute; left: 100px; top: 0; font: 400 38px/100px 'Inter', sans-serif; color: #9B9B9B; }
    .win .inp .mic { position: absolute; right: 124px; top: 28px; width: 44px; height: 44px; }
    .win .inp .vb { position: absolute; right: 12px; top: 10px; width: 80px; height: 80px; border-radius: 50%; background: #3D83F7; }
    .win .inp .vb i { position: absolute; top: 50%; width: 5px; border-radius: 3px; background: #FFFFFF; }
    .ub { position: absolute; right: 32px; border-radius: 40px; background: #2F2F2F; font: 400 42px/56px 'Inter', sans-serif; color: #FFFFFF; padding: 22px 34px; white-space: nowrap; }
    .rep { position: absolute; left: 40px; right: 56px; font: 400 42px/62px 'Inter', sans-serif; color: #FFFFFF; }
    .rep .rw { opacity: 0; }
    .acts { position: absolute; left: 40px; display: flex; gap: 30px; }
    .acts svg { width: 34px; height: 34px; }
    .cur { display: inline-block; width: 26px; height: 26px; margin-left: 10px; vertical-align: 2px; background: #FFFFFF; border-radius: 50%; }`;

// GSAP helpers available inside every shot's script: IN (blur-in entrance), OUTF (fade out), Q (querySelector).
const JS_HELP = `
    const IN = (tl, sel, t, o = {}) => tl.fromTo(sel, { opacity: 0, y: o.y ?? 16, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: o.d ?? 0.32, ease: 'power3.out', stagger: o.s ?? 0.06 }, t);
    const OUTF = (tl, sel, t, d = 0.25) => tl.to(sel, { opacity: 0, duration: d, ease: 'power2.in' }, t);
    const Q = (s) => document.querySelector(s);`;

// ---------- one shot = one composition ----------
// opts.fade (default true): 0.2 s fade-in of the whole shot. opts.cam: [fromY, toY] camera offset (see centre()).
function comp(id, dur, css, html, js, opts = {}) {
  const fade = opts.fade !== false, cam = opts.cam;
  const camJS = !cam ? '' : cam[0] === cam[1] ? `gsap.set('#${id}-cam', { y: ${cam[0]} });` : `tl.fromTo('#${id}-cam', { y: ${cam[0]} }, { y: ${cam[1]}, duration: 0.7, ease: 'power2.inOut' }, 0);`;
  return `<template>
  <style>${FONTS}${BASE}${css}
  </style>
  <div id="${id}-root" data-composition-id="${id}" data-width="1080" data-height="1920" data-duration="${dur}">
    <div class="scn" id="${id}-scn"><div class="bg"></div><div class="grid"></div>
      <div class="cam" id="${id}-cam">
${html}
      </div>
    </div>
  </div>
  <script>
    (function () {${JS_HELP}
    const tl = gsap.timeline({ paused: true });
    ${fade ? `tl.fromTo('#${id}-scn', { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.out' }, 0);` : ''}
    ${camJS}
${js}
    window.__timelines['${id}'] = tl;
    })();
  </script>
</template>
`;
}

// ---------- components ----------
const corners = '<i class="cm tl"></i><i class="cm tr"></i><i class="cm bl"></i><i class="cm br"></i>';
// Ember lock brackets around a box (the one thing being pointed at)
const lockAround = (id, x, y, w, h, pad = 14) => `<div class="lock" id="${id}" style="left:${x - pad}px;top:${y - pad}px;width:${w + 2 * pad}px;height:${h + 2 * pad}px">${corners}</div>`;
// Short storyboard label with a cyan bar (only when the storyboard asks for one)
const noteHTML = (id, top, text) => `<div class="note" id="${id}" style="top:${top}px"><i></i>${text}</div>`;
// Deterministic pseudo-random in [0,1) (no Math.random in compositions)
const hash = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };

// Chat window, dark mobile-app look (house_style §8). No logos. inner = the conversation markup:
//   userMsg(id, top, text) right-aligned pill; reply(id, top, text) plain text, words as .rw spans for word-by-word reveal;
//   actions(id, top) copy / like / dislike / retry icons under a finished reply.
const SV = (d, w = 2.2, c = '#A0A0A0') => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = {
  plus: SV('<path d="M12 4v16M4 12h16"/>', 2, '#FFFFFF'),
  menu: SV('<path d="M4 8h16M4 16h10"/>', 2.2, '#FFFFFF'),
  newc: SV('<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/>', 2, '#FFFFFF'),
  mic: SV('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', 2, '#FFFFFF'),
  copy: SV('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  up1: SV('<path d="M7 10v10H4V10h3z"/><path d="M7 10l4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.3l-1.3 7A2 2 0 0 1 16.7 20H7"/>'),
  dn1: SV('<path d="M7 14V4H4v10h3z"/><path d="M7 14l4 7a2 2 0 0 0 3-2l-1-4h5a2 2 0 0 0 2-2.3l-1.3-7A2 2 0 0 0 16.7 4H7"/>'),
  redo: SV('<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>'),
};
const VBARS = [[18, 14], [29, 30], [40, 40], [51, 26], [62, 16]].map(([x, h]) => `<i style="left:${x - 2}px;height:${h}px;margin-top:${-h / 2}px"></i>`).join('');
const chatWindow = (id, top, height, inner, placeholder = 'Ask ChatGPT') => `<div class="win" id="${id}" style="top:${top}px;height:${height}px"><div class="bar"><div class="cb" style="left:24px">${ICON.menu}</div><div class="cb" style="right:24px">${ICON.newc}</div></div>${inner}<div class="inp"><div class="pl">${ICON.plus}</div><div class="ph">${placeholder}</div><div class="mic">${ICON.mic}</div><div class="vb">${VBARS}</div></div></div>`;
const userMsg = (id, top, text) => `<div class="ub" id="${id}" style="top:${top}px">${text}</div>`;
const reply = (id, top, text) => `<div class="rep" id="${id}" style="top:${top}px">${text.split(' ').map((w) => `<span class="rw">${w}</span>`).join(' ')}</div>`;
const actions = (id, top) => `<div class="acts" id="${id}" style="top:${top}px">${ICON.copy}${ICON.up1}${ICON.dn1}${ICON.redo}</div>`;

// ---------- captions (house_style §5) ----------
const loadWords = (buildDir) => JSON.parse(fs.readFileSync(path.join(buildDir, 'words.json'), 'utf8'));
// Phrases of 1–4 words / ≤ 22 characters, broken at punctuation and at voiceover chunk changes, split evenly.
function phrases(WORDS) {
  const PH = [], clauses = []; let cl = [];
  WORDS.forEach((w, i) => { const prev = WORDS[i - 1]; if (cl.length && (/[,.?:—”!;]$/.test(prev.w) || w.c !== prev.c)) { clauses.push(cl); cl = []; } cl.push(w); });
  if (cl.length) clauses.push(cl);
  const chars = (ws) => ws.reduce((n, x) => n + x.w.length, 0) + ws.length - 1;
  clauses.forEach((ws) => {
    let lone = null; // fallback when a lone word can't be avoided
    for (let k = 1; k <= ws.length; k++) {
      let best = null;
      const rec = (start, left, acc) => {
        if (left === 1) { const p = ws.slice(start); if (p.length <= 4 && chars(p) <= 22) { const parts = [...acc, p]; const sc = Math.max(...parts.map(chars)) - Math.min(...parts.map(chars)) + (ws.length > 1 ? 100 * parts.filter((q) => q.length === 1).length : 0); /* no lone words */ if (!best || sc < best.sc) best = { parts, sc }; } return; }
        for (let e = start + 1; e <= ws.length - left + 1; e++) { const p = ws.slice(start, e); if (p.length <= 4 && chars(p) <= 22) rec(e, left - 1, [...acc, p]); }
      };
      rec(0, k, []);
      if (best && best.sc < 100) { PH.push(...best.parts); return; }
      if (best && (!lone || best.sc < lone.sc)) lone = best;
    }
    if (lone) { PH.push(...lone.parts); return; }
    PH.push(ws); // a single over-long word: show it alone
  });
  return PH;
}
function captionsHTML(WORDS, TOTAL) {
  const PH = phrases(WORDS);
  const phStart = (pi) => (pi === 0 ? 0 : r3(Math.max(PH[pi][0].a - 0.1, PH[pi - 1][PH[pi - 1].length - 1].b)));
  const phEnd = (pi) => (pi === PH.length - 1 ? TOTAL : r3(Math.min(PH[pi][PH[pi].length - 1].b + 0.45, phStart(pi + 1))));
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const html = `<template>
  <style>${FONTS}
    #cap-root { position: absolute; inset: 0; pointer-events: none; }
    .cg { position: absolute; left: ${SX}px; width: ${SW}px; top: ${CAP_Y}px; text-align: center; font: 400 66px/80px 'Outfit', sans-serif; letter-spacing: -.005em; }
    .cw { position: relative; display: inline-block; margin: 0 6px; color: rgba(244,241,234,.5); opacity: 0; text-shadow: 0 2px 10px rgba(0,0,0,.6); }
    .cw t { position: relative; z-index: 1; }
    .cw u { position: absolute; left: -10px; right: -10px; top: 4px; bottom: 0; border: 3px solid #FFB23E; background: rgba(255,178,62,.12); text-decoration: none; transform: scaleX(0); transform-origin: 0 50%; }
    .cw s { position: absolute; width: 18px; height: 18px; border-radius: 50%; background: #FFB23E; border: 3px solid #0A0C10; text-decoration: none; transform: scale(0); }
    .cw s.a { left: -20px; top: -6px; } .cw s.b { right: -20px; bottom: -10px; }
  </style>
  <div id="cap-root" data-composition-id="captions" data-width="1080" data-height="1920" data-duration="${TOTAL}">
${PH.map((ph, pi) => `    <div class="cg" id="cp${pi}">${ph.map((w, wi) => `<span class="cw" id="cp${pi}w${wi}"><u id="cp${pi}u${wi}"></u><t>${esc(w.w)}</t><s class="a" id="cp${pi}h${wi}"></s><s class="b" id="cp${pi}k${wi}"></s></span>`).join(' ')}</div>`).join('\n')}
  </div>
  <script>
    (function () {
    const tl = gsap.timeline({ paused: true });
${PH.map((ph, pi) => {
  const a = phStart(pi), b = phEnd(pi);
  const lines = [];
  ph.forEach((w, wi) => {
    const on = r3(Math.max(w.a - 0.04, a)), last = wi === ph.length - 1;
    const off = r3(last ? b - 0.1 : Math.max(ph[wi + 1].a - 0.04, on + 0.2));
    const hk = `['#cp${pi}h${wi}', '#cp${pi}k${wi}']`;
    lines.push(`    tl.fromTo('#cp${pi}w${wi}', { opacity: 0, y: 12, filter: 'blur(8px)', color: '#FFFFFF', fontWeight: 700 }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.14, ease: 'power3.out' }, ${on});`);
    lines.push(`    tl.fromTo('#cp${pi}u${wi}', { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.14, ease: 'power3.out' }, ${on});`);
    lines.push(`    tl.fromTo(${hk}, { scale: 0, opacity: 1 }, { scale: 1, duration: 0.12, ease: 'back.out(2.5)' }, ${r3(on + 0.06)});`);
    if (!last) {
      lines.push(`    tl.to('#cp${pi}w${wi}', { color: 'rgba(244,241,234,.5)', fontWeight: 400, duration: 0.1, ease: 'power2.out' }, ${off});`);
      lines.push(`    tl.to(['#cp${pi}u${wi}', '#cp${pi}h${wi}', '#cp${pi}k${wi}'], { opacity: 0, duration: 0.08, ease: 'power2.in' }, ${off});`);
    }
  });
  if (pi < PH.length - 1) lines.push(`    tl.to('#cp${pi}', { opacity: 0, duration: 0.08, ease: 'power2.in' }, ${r3(b - 0.08)});`);
  return lines.join('\n');
}).join('\n')}
    window.__timelines['captions'] = tl;
    })();
  </script>
</template>
`;
  return { html, count: PH.length };
}

// ---------- write compositions + index.html ----------
// shots: [{ name, start, dur, html }] back to back from 0. total = main length (= voiceover, snapped to a frame).
// The opening title shows over the first shot; the series tag runs from 0 (it fades in at 3.0 s) to the end.
function writeEpisode({ root, shots, total, words, series, episode, title, emphasis, note = '' }) {
  const out = path.join(root, 'compositions');
  shots.forEach((s) => fs.writeFileSync(path.join(out, s.name + '.html'), s.html));
  const caps = captionsHTML(words, total);
  fs.writeFileSync(path.join(out, 'captions.html'), caps.html);
  const vv = (o) => JSON.stringify(o).replace(/'/g, '&#39;');
  const hosts = shots.map((s) => `      <div id="${s.name.slice(0, 3)}" class="clip" data-composition-id="${s.name}" data-composition-src="compositions/${s.name}.html" data-start="${s.start}" data-duration="${s.dur}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>`).join('\n');
  const guides = fs.existsSync(path.join(out, 'guides.html')) ? `\n      <div id="guides" class="clip" data-hidden="true" data-composition-id="guides" data-composition-src="compositions/guides.html" data-start="0" data-duration="${total}" data-track-index="5" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index: 99"></div>` : '';
  const index = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: #0A0C10; }
      #root { position: relative; width: 100%; height: 100%; background: #0A0C10; }
    </style>
  </head>
  <body>
    <!-- THE MIND LOOP · ${series} · ${episode}${note ? ` (${note})` : ''}
         Main part only: ${total} s = voiceover length, snapped to a frame. Generated by build/make_scenes.cjs with brand/house_kit/build/house.cjs.
         Platform end scenes are joined with ffmpeg (build/finish.sh); sound is mixed by build/audio/make_audio.sh. -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="${total}" data-width="1080" data-height="1920" data-fps="30">
${hosts}
      <div id="title-lockup" class="clip" data-composition-id="title-lockup" data-composition-src="compositions/title-lockup.html" data-start="0" data-duration="${shots[0].dur}" data-track-index="2" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index: 15" data-variable-values='${vv({ series, episode, title, emphasis })}'></div>
      <div id="hd-header" class="clip" data-composition-id="hd-header" data-composition-src="compositions/header.html" data-start="0" data-duration="${total}" data-track-index="3" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index: 20" data-variable-values='${vv({ series, episode })}'></div>
      <div id="captions" class="clip" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${total}" data-track-index="4" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index: 30"></div>${guides}
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
  fs.writeFileSync(path.join(root, 'index.html'), index);
  return { phrases: caps.count };
}

module.exports = {
  W, HGT, FPS, AX, SX, SW, TAG_TOP, TAG_B, CAP_Y, MIDY, CHIP_H, r3, snap, centre, chipW, hash,
  FONTS, BASE, JS_HELP, comp, corners, lockAround, noteHTML, ICON, SV, chatWindow, userMsg, reply, actions,
  loadWords, phrases, captionsHTML, writeEpisode,
};
