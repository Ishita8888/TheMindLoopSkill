// UNDER THE HOOD Ep 01: How does ChatGPT know what to say next?
// v3: composition matched to brand/references 01 + 02 (caption is the only text layer, larger-than-life objects,
// Instagram feed/full-screen safe band). Layout rules: build/LAYOUT.md.
// Generates compositions/s01..s16 + captions.html and index.html.
// Main part = voiceover length 64.522 s, snapped up to 1936 frames (64.533 s).
// Word timings: build/words.json (forced alignment of the script against the recording; chunk list in build/align_words.cjs,
// build/forced_words.txt from Windows' speech recognizer, converted by build/forced_to_words.cjs).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'compositions');
const FPS = 30;
const MAIN_FRAMES = 1936;
const r3 = (x) => Math.round(x * 1000) / 1000;

// ---------- word timings ----------
const WORDS = JSON.parse(fs.readFileSync(path.join(__dirname, 'words.json'), 'utf8'));
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9’'-]/g, '');
const at = (word, n = 1, from = 0) => { const hits = WORDS.filter((x) => norm(x.w) === word && x.a >= from); if (!hits[n - 1]) throw new Error('no word ' + word + ' #' + n + ' after ' + from); return hits[n - 1].a; };

const CUTS = [0, 99, 212, 284, 432, 611, 730, 850, 936, 1080, 1325, 1385, 1512, 1585, 1738, 1875, MAIN_FRAMES];
const NAMES = ['s01-everyday', 's02-mystery', 's03-tokens', 's04-token-kinds', 's05-training', 's06-patterns', 's07-example', 's08-context',
  's09-continuations', 's10-scores', 's11-select', 's12-join', 's13-updated', 's14-loop', 's15-response', 's16-close'];
const START = (i) => r3(CUTS[i] / FPS), DUR = (i) => r3((CUTS[i + 1] - CUTS[i]) / FPS);
const L = (i, t) => r3(t - START(i));

// ---------- layout (build/LAYOUT.md) ----------
const AX = 540, SX = 72, SW = 936;           // stage x 72 – 1008
const FINE = 1392;
const TAG_B = 392; // series tag bottom (compositions/header.html: top 344, 48 tall)
const CAP_Y = 1464; // captions: bottom band, above the full-screen Reels caption/buttons overlay
const MDL = { x: SX, y: 560, w: SW, h: 112 };
const MG = { x: SX + SW - 24 - 288, y: MDL.y + 8, w: 288, h: 96, cell: 24 }; // mini parameter grid (12 x 4)
const BG = { x: AX - 432, y: 1128, cell: 72 };                                 // big parameter grid 864 x 288
const R1 = 720, R2 = R1 + 144, R3 = R2 + 144;   // chip rows, 120 tall, 24 apart
const CH = 120;
const CY = R3 + CH + 48;                        // 1176
const COL = [72, 392, 712], COL_W = 296;
const TRK = CY + CH + 16;                       // 1312
const CW = (n) => Math.round(n * 45.6 + 56);    // JetBrains Mono 700 76 chip width
// Camera offsets (px, applied to a .cam wrapper per shot) so that every shot's settled content block sits centred in
// TAG_B..CAP_Y, i.e. equal space above and below. Content extents in unshifted stage coordinates:
//   chat window 600–1400; worked example without candidates 560–984; with candidates + tracks 560–1324;
//   loop shot (3 rows + options + steps) 560–1384; close card 846–1154 (already centred for offset -72).
const MIDY = (TAG_B + CAP_Y) / 2; // 928
const ctr = (top, bot) => Math.round(MIDY - (top + bot) / 2);
const OFF_CHAT = ctr(600, 1400), OFF_EX = ctr(560, 984), OFF_CAND = ctr(560, 1324), OFF_LOOP = ctr(560, 1384);
const CAM = { // [from, to]: a smooth camera glide at the start of the shot when they differ
  's02-mystery': [OFF_CHAT, OFF_CHAT], 's05-training': [ctr(600, 1416), ctr(600, 1416)], 's06-patterns': [ctr(600, 1416), ctr(600, 1416)],
  's07-example': [OFF_EX, OFF_EX], 's08-context': [OFF_EX, OFF_EX], 's09-continuations': [OFF_EX, OFF_CAND], 's10-scores': [OFF_CAND, OFF_CAND],
  's11-select': [OFF_CAND, OFF_CAND], 's12-join': [OFF_CAND, OFF_EX], 's13-updated': [OFF_EX, OFF_EX], 's14-loop': [OFF_EX, OFF_LOOP],
  's15-response': [OFF_LOOP, OFF_CHAT], 's16-close': [OFF_CHAT, OFF_CHAT],
};

const FONTS = `
    @font-face { font-family: 'Outfit'; font-weight: 100 900; src: url('assets/fonts/Outfit-Variable.woff2') format('woff2'); }
    @font-face { font-family: 'Inter'; font-weight: 400; src: url('assets/fonts/Inter-400.woff2') format('woff2'); }
    @font-face { font-family: 'Inter'; font-weight: 700; src: url('assets/fonts/Inter-700.woff2') format('woff2'); }
    @font-face { font-family: 'JetBrains Mono'; font-weight: 400; src: url('assets/fonts/JetBrainsMono-400.woff2') format('woff2'); }
    @font-face { font-family: 'JetBrains Mono'; font-weight: 700; src: url('assets/fonts/JetBrainsMono-700.woff2') format('woff2'); }`;

const BASE = `
    .cam { position: absolute; inset: 0; }
    .scn { position: absolute; inset: 0; overflow: hidden; color: #F4F1EA; font-family: 'Inter', sans-serif; }
    .bg { position: absolute; inset: 0; background: radial-gradient(1100px 900px at 50% 52%, rgba(30,36,48,.55) 0%, rgba(10,12,16,0) 70%), #0A0C10; }
    .grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(244,241,234,.03) 1px, transparent 1px), linear-gradient(90deg, rgba(244,241,234,.03) 1px, transparent 1px); background-size: 60px 60px; background-position: 0 0; -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 22%, #000 70%, transparent 92%); mask-image: linear-gradient(to bottom, transparent 0%, #000 22%, #000 70%, transparent 92%); }
    .fine { position: absolute; left: ${SX}px; width: ${SW}px; top: ${FINE}px; text-align: center; font: 400 28px/34px 'Inter', sans-serif; color: rgba(142,151,168,.8); white-space: nowrap; }
    .panel { position: absolute; background: #12161D; border: 2px solid #252C39; border-radius: 28px; box-shadow: 0 30px 80px rgba(0,0,0,.55); }
    .cm { position: absolute; width: 40px; height: 40px; border-color: #FFB23E; border-style: solid; border-width: 0; filter: drop-shadow(0 0 8px rgba(255,178,62,.55)); }
    .cm.tl { left: 0; top: 0; border-left-width: 6px; border-top-width: 6px; }
    .cm.tr { right: 0; top: 0; border-right-width: 6px; border-top-width: 6px; }
    .cm.bl { left: 0; bottom: 0; border-left-width: 6px; border-bottom-width: 6px; }
    .cm.br { right: 0; bottom: 0; border-right-width: 6px; border-bottom-width: 6px; }
    .lock { position: absolute; }
    .tk { position: absolute; height: ${CH}px; border-radius: 22px; background: #161B24; border: 2px solid #2A3140; font: 700 76px/116px 'JetBrains Mono', monospace; color: #F4F1EA; text-align: center; white-space: nowrap; }
    .tk.sel { border-color: #38E1D3; box-shadow: 0 0 32px rgba(56,225,211,.3); }
    .slot { position: absolute; height: ${CH}px; border-radius: 22px; border: 3px dashed #38E1D3; background: rgba(56,225,211,.06); font: 700 76px/108px 'JetBrains Mono', monospace; color: #38E1D3; text-align: center; }
    .cand { position: absolute; width: ${COL_W}px; height: ${CH}px; border-radius: 22px; background: #161B24; border: 2px solid #2A3140; font: 700 76px/116px 'JetBrains Mono', monospace; color: #F4F1EA; text-align: center; }
    .trk { position: absolute; width: ${COL_W}px; height: 12px; border-radius: 6px; background: #252C39; overflow: hidden; }
    .trk i { position: absolute; left: 0; top: 0; width: ${COL_W}px; height: 12px; border-radius: 6px; background: #8E97A8; transform-origin: 0 50%; }
    .mdl { position: absolute; left: ${MDL.x}px; top: ${MDL.y}px; width: ${MDL.w}px; height: ${MDL.h}px; border-radius: 24px; }
    .mdl .lab { position: absolute; left: 32px; top: 0; height: ${MDL.h}px; display: flex; align-items: center; gap: 16px; font: 700 34px/40px 'Inter', sans-serif; color: #F4F1EA; white-space: nowrap; }
    .mdl .lab i { width: 14px; height: 14px; border-radius: 50%; background: #38E1D3; box-shadow: 0 0 12px rgba(56,225,211,.8); }
    .mdl .lab span { font-weight: 400; color: #8E97A8; }
    .pgrid { position: absolute; transform-origin: 0 0; }
    .cell { position: absolute; }
    .cell i { position: absolute; left: 0; top: 0; width: 100%; height: 100%; border-radius: 3px; background: rgba(244,241,234,.5); }
    .cyan .cell i.pt { background: #38E1D3; box-shadow: 0 0 10px rgba(56,225,211,.5); }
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
    .acts { position: absolute; left: 40px; display: flex; gap: 30px; }
    .acts svg { width: 34px; height: 34px; }
    .rep .rw { opacity: 0; }`;

const JS_HELP = `
    const IN = (tl, sel, t, o = {}) => tl.fromTo(sel, { opacity: 0, y: o.y ?? 16, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: o.d ?? 0.32, ease: 'power3.out', stagger: o.s ?? 0.06 }, t);
    const OUTF = (tl, sel, t, d = 0.25) => tl.to(sel, { opacity: 0, duration: d, ease: 'power2.in' }, t);
    const Q = (s) => document.querySelector(s);`;

const camJS = (id) => { const c = CAM[id]; if (!c) return ''; return c[0] === c[1] ? `gsap.set('#${id}-cam', { y: ${c[0]} });` : `tl.fromTo('#${id}-cam', { y: ${c[0]} }, { y: ${c[1]}, duration: 0.7, ease: 'power2.inOut' }, 0);`; };
function comp(id, dur, css, html, js, fade = true) {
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
    ${camJS(id)}
${js}
    window.__timelines['${id}'] = tl;
    })();
  </script>
</template>
`;
}

const corners = '<i class="cm tl"></i><i class="cm tr"></i><i class="cm bl"></i><i class="cm br"></i>';
const lockAround = (p, x, y, w, h, pad = 14) => `<div class="lock" id="${p}-lock" style="left:${x - pad}px;top:${y - pad}px;width:${w + 2 * pad}px;height:${h + 2 * pad}px">${corners}</div>`;
const hash = (i, s) => { const x = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453; return x - Math.floor(x); };

// ---------- parameter grid: 12 x 4 ----------
const GC = 12, GR = 4, NCELL = GC * GR;
const isPat = (c, r) => [0, 1].includes(((c - 2 * r) % 6 + 6) % 6);
const settled = Array.from({ length: NCELL }, (_, i) => r3(0.3 + 0.7 * hash(i, 1)));
const jit = (k, amp = 1) => Array.from({ length: NCELL }, (_, i) => r3(Math.min(1, Math.max(0.15, settled[i] + (hash(i, k) - 0.5) * 1.2 * amp))));
function gridHTML(id, cell, style = '', cyan = false) {
  const bw = cell / 4, bh = cell * 0.78;
  let h = '';
  for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) {
    const i = r * GC + c;
    h += `<div class="cell" style="left:${r3(c * cell + (cell - bw) / 2)}px;top:${r3(r * cell + (cell - bh) / 2)}px;width:${r3(bw)}px;height:${r3(bh)}px"><i id="${id}-b${i}" class="${isPat(c, r) ? 'pt' : ''}"></i></div>`;
  }
  return `<div class="pgrid${cyan ? ' cyan' : ''}" id="${id}" style="width:${GC * cell}px;height:${GR * cell}px;${style}" data-layout-ignore>${h}</div>`;
}
const BARS = (id) => `Array.from({ length: ${NCELL} }, (_, i) => Q('#${id}-b' + i))`;
const barsTo = (id, vals, t, d = 0.3, ease = 'power2.out') => `tl.to(${BARS(id)}, { scaleY: (i) => ${JSON.stringify(vals)}[i], duration: ${d}, ease: '${ease}' }, ${r3(t)});`;
const barsSet = (id, vals) => `gsap.set(${BARS(id)}, { scaleY: (i) => ${JSON.stringify(vals)}[i] });`;
const model = (p) => `<div class="mdl panel" id="${p}-mdl" data-layout-ignore><div class="lab"><i></i>Trained model <span>· parameters fixed</span></div>${gridHTML(p + '-mg', MG.cell, `left:${MG.x - MDL.x - 2}px;top:${MG.y - MDL.y - 2}px`, true)}</div>`;
const modelJS = (p) => barsSet(p + '-mg', settled);
const MGC = { x: MG.x + MG.w / 2, y: MG.y + MG.h / 2 };
const pulse = (p, t) => `tl.to('#${p}-mdl', { borderColor: '#38E1D3', boxShadow: '0 0 40px rgba(56,225,211,.35)', duration: 0.08, ease: 'power2.out' }, ${r3(t)});
    tl.to('#${p}-mdl', { borderColor: '#252C39', boxShadow: '0 30px 80px rgba(0,0,0,.55)', duration: 0.42, ease: 'power2.out' }, ${r3(t + 0.08)});
    ${barsTo(p + '-mg', jit(40 + Math.round(t * 10), 0.5), t, 0.15)}
    ${barsTo(p + '-mg', settled, t + 0.15, 0.35)}`;

// ---------- worked-example sentence (rows left-aligned, block centred on the widest row) ----------
const X0 = AX - Math.round((CW(2) + CW(3) * 3 + 72) / 2); // block centred on the full second row (ON THE MAT + slot)
const rowX = (ws) => { let x = X0; return ws.map((n) => { const v = x; x += CW(n) + 24; return v; }); };
const [xT1, xCat, xSat] = rowX([3, 3, 3]);
const [xOn, xT2, xMat, xCom] = rowX([2, 3, 3, 1]);
const [xWat, xT3, xEnd] = rowX([8, 3, 1]);
const TOK = {
  the1: ['THE', xT1, R1, CW(3)], cat: ['CAT', xCat, R1, CW(3)], sat: ['SAT', xSat, R1, CW(3)],
  on: ['ON', xOn, R2, CW(2)], the2: ['THE', xT2, R2, CW(3)], mat: ['MAT', xMat, R2, CW(3)], comma: [',', xCom, R2, CW(1)],
  watch: ['WATCHING', xWat, R3, CW(8)], the3: ['THE', xT3, R3, CW(3)],
};
const SLOT = { a: [xMat, R2, CW(3)], b: [xCom, R2, CW(3)], c: [xCom, R2, CW(1)], d: [xWat, R3, CW(8)], e: [xT3, R3, CW(3)], f: [xEnd, R3, CW(1)] };
const chip = (p, k, extra = '', style = '') => { const [t, x, y, w] = TOK[k]; return `<div class="tk${extra}" id="${p}-${k}" style="left:${x}px;top:${y}px;width:${w}px;${style}">${t}</div>`; };
const slot = (p, k) => { const [x, y, w] = SLOT[k]; return `<div class="slot" id="${p}-sl${k}" style="left:${x}px;top:${y}px;width:${w}px">…</div>`; };
const BASE5 = ['the1', 'cat', 'sat', 'on', 'the2'];
const ALL6 = [...BASE5, 'mat'];
const CAND = [['mat', 'MAT', 0.64], ['sofa', 'SOFA', 0.82], ['floor', 'FLOOR', 0.38]];
const cands = (p, skip = []) => CAND.map(([k, t], i) => skip.includes(k) ? '' : `<div class="cand" id="${p}-c${k}" style="left:${COL[i]}px;top:${CY}px">${t}</div>`).join('');
const tracks = (p) => CAND.map(([k], i) => `<div class="trk" id="${p}-t${k}" style="left:${COL[i]}px;top:${TRK}px"><i id="${p}-f${k}"></i></div>`).join('');

// ---------- chat window (shots 02 and 15) ----------
const WIN = { y: 600, h: 800 };
const SV = (d, w = 2.2, c = '#A0A0A0') => `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = {
  chev: SV('<path d="M6 9l6 6 6-6"/>', 2.4),
  edit: SV('<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>', 2, '#ECECEC'),
  plus: SV('<path d="M12 4v16M4 12h16"/>', 2, '#FFFFFF'),
  menu: SV('<path d="M4 8h16M4 16h10"/>', 2.2, '#FFFFFF'),
  newc: SV('<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/>', 2, '#FFFFFF'),
  mic: SV('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', 2, '#FFFFFF'),
  up: SV('<path d="M12 19V5M6 11l6-6 6 6"/>', 2.6, '#111111'),
  copy: SV('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
  up1: SV('<path d="M7 10v10H4V10h3z"/><path d="M7 10l4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.3l-1.3 7A2 2 0 0 1 16.7 20H7"/>'),
  dn1: SV('<path d="M7 14V4H4v10h3z"/><path d="M7 14l4 7a2 2 0 0 0 3-2l-1-4h5a2 2 0 0 0 2-2.3l-1.3-7A2 2 0 0 0 16.7 4H7"/>'),
  redo: SV('<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/>'),
};
// chat window in the ChatGPT style: model name bar, rounded user bubble, plain reply, composer. No logo.
const VBARS = [[18, 14], [29, 30], [40, 40], [51, 26], [62, 16]].map(([x, h]) => `<i style="left:${x - 2}px;height:${h}px;margin-top:${-h / 2}px"></i>`).join('');
const winHTML = (p, inner) => `<div class="win" id="${p}-win" style="top:${WIN.y}px;height:${WIN.h}px"><div class="bar"><div class="cb" style="left:24px">${ICON.menu}</div><div class="cb" style="right:24px">${ICON.newc}</div></div>${inner}<div class="inp"><div class="pl">${ICON.plus}</div><div class="ph">Ask ChatGPT</div><div class="mic">${ICON.mic}</div><div class="vb">${VBARS}</div></div></div>`;
const actsHTML = (id, top) => `<div class="acts" id="${id}" style="top:${top}px">${ICON.copy}${ICON.up1}${ICON.dn1}${ICON.redo}</div>`;

const S = {};

// ================= S01 Everyday familiarity: the title lockup sits on the stage =================
S[0] = comp(NAMES[0], DUR(0), `
    #s01-glow { position: absolute; left: 0; right: 0; top: 560px; height: 880px; background: radial-gradient(600px 420px at 50% 55%, rgba(56,225,211,.07), rgba(56,225,211,0) 70%); }`,
`      <div id="s01-glow"></div>`,
`    tl.fromTo('#s01-glow', { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out' }, 0.2);
    tl.to('#s01-glow', { opacity: 0, duration: 0.3, ease: 'power2.in' }, 2.9);`, false);

// ================= S02 The mystery: a real-looking chat =================
const T3Y = Math.round(MIDY - 172 / 2); // token chips + ids block centred
const Q2Y = 140, REP_Y = Q2Y + 100 + 48;
const REPLY = 'The sky looks blue because air scatters blue sunlight more than red.';
S[1] = comp(NAMES[1], DUR(1), ``,
`      ${winHTML('s02', `<div class="rep" id="s02-r" style="top:${REP_Y}px">${REPLY.split(' ').map((w) => `<span class="rw">${w}</span>`).join(' ')}</div>${actsHTML('s02-ac', REP_Y + 3 * 62 + 28)}`)}
      ${lockAround('s02', SX + 20, WIN.y + REP_Y - 14, SW - 40, 3 * 62 + 28, 0)}
      <div class="ub" id="s02-q" style="right:${1080 - (SX + SW - 34)}px;top:${WIN.y + Q2Y}px">Why is the sky blue?</div>`,
`    gsap.set('#s02-lock', { opacity: 0 });
    tl.fromTo('#s02-win', { opacity: 0, y: 60, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'expo.out' }, 0);
    tl.fromTo('#s02-q', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35, ease: 'expo.out' }, 0.25);
    tl.to('#s02-r .rw', { opacity: 1, duration: 0.05, stagger: 0.09 }, 0.75);
    tl.fromTo('#s02-ac', { opacity: 0 }, { opacity: 1, duration: 0.25 }, 1.95);
    tl.fromTo('#s02-lock', { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.4)' }, ${r3(L(1, at('answer')) - 0.05)});
    tl.to(['#s02-r', '#s02-lock', '#s02-ac'], { opacity: 0, duration: 0.3, ease: 'power2.in' }, 3.0);
    tl.to('#s02-win', { opacity: 0, duration: 0.35, ease: 'power2.in' }, 3.15);
    tl.to('#s02-q', { y: ${T3Y + 10 - (WIN.y + Q2Y + OFF_CHAT)}, x: ${-(SX + SW - 34 - AX)}, xPercent: 50, duration: 0.6, ease: 'power2.inOut' }, 3.0);`, false);

// ================= S03 Tokenization =================
const TF = 56, TCW = (n) => Math.round(n * 33.6 + 48); // JetBrains Mono 700 56
const T3 = [['Why', 3, '10445'], ['is', 2, '382'], ['the', 3, '279'], ['sky', 3, '13180'], ['blue', 4, '6437'], ['?', 1, '30']];
const T3W = T3.map(([, n]) => TCW(n));
const T3G = 12;
let x3 = AX - (T3W.reduce((a, b) => a + b, 0) + T3G * 5) / 2; const X3 = T3W.map((w) => { const x = x3; x3 += w + T3G; return x; });

S[2] = comp(NAMES[2], DUR(2), `
    #s03-q { position: absolute; left: ${AX}px; top: ${T3Y + 10}px; transform: translateX(-50%); border-radius: 40px; background: #2F2F2F; font: 400 42px/56px 'Inter', sans-serif; color: #FFFFFF; padding: 22px 34px; white-space: nowrap; }
    .t3 { position: absolute; top: ${T3Y}px; height: 120px; border-radius: 22px; background: #161B24; border: 2px solid #2A3140; font: 700 ${TF}px/116px 'JetBrains Mono', monospace; color: #F4F1EA; text-align: center; white-space: nowrap; }
    .id3 { position: absolute; top: ${T3Y + 120 + 20}px; text-align: center; font: 400 28px/32px 'JetBrains Mono', monospace; color: #38E1D3; }
    .cut { position: absolute; top: ${T3Y - 30}px; width: 4px; height: 180px; margin-left: -2px; background: #FFB23E; box-shadow: 0 0 14px rgba(255,178,62,.8); transform-origin: 50% 0; }`,
`      ${T3.map(([t], i) => `<div class="t3" id="s03-t${i}" style="left:${X3[i]}px;width:${T3W[i]}px">${t}</div>`).join('')}
      ${T3.map(([, , id], i) => `<div class="id3" id="s03-i${i}" style="left:${X3[i]}px;width:${T3W[i]}px">${id}</div>`).join('')}
      ${X3.slice(1).map((x, i) => `<div class="cut" id="s03-k${i}" style="left:${x - T3G / 2}px"></div>`).join('')}
      <div id="s03-q">Why is the sky blue?</div>`,
`    gsap.set(['.t3', '.id3'], { opacity: 0 });
    tl.to('#s03-q', { opacity: 0, duration: 0.25, ease: 'power2.in' }, 0.25);
    ${X3.slice(1).map((_, i) => `tl.fromTo('#s03-k${i}', { scaleY: 0, opacity: 1 }, { scaleY: 1, duration: 0.12, ease: 'power3.out' }, ${r3(0.1 + i * 0.08)});`).join('\n    ')}
    tl.to('.cut', { opacity: 0, duration: 0.2, ease: 'power2.in' }, 0.75);
    tl.fromTo('.t3', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(1.6)', stagger: 0.05 }, 0.35);
    IN(tl, '.id3', ${r3(L(2, at('tokens')))}, { s: 0.05 });`, false);

// ================= S04 Token kinds: three full-width rows =================
const K4 = [0, 240, 480].map((d) => Math.round(MIDY - 336) + d), K4H = 192, KF = 64, KCW = (n) => Math.round(n * 38.4 + 52);
const KROWS = [
  { chips: [['sky', 1]], label: 'Whole word', sub: '“sky”', t: at('whole') },
  { chips: [['learn', 0], ['ing', 1]], label: 'Part of a word', sub: '“learning”', t: at('parts') },
  { chips: [['blue', 0], ['?', 1]], label: 'Punctuation', sub: '“blue?”', t: at('punctuation') },
];
S[3] = comp(NAMES[3], DUR(3), `
    .kr { position: absolute; left: ${SX}px; width: ${SW}px; height: ${K4H}px; }
    .kc { position: absolute; top: ${(K4H - 112) / 2}px; height: 112px; border-radius: 20px; background: #1A202A; border: 2px solid #2A3140; font: 700 ${KF}px/108px 'JetBrains Mono', monospace; color: rgba(244,241,234,.45); text-align: center; }
    .kc.on { color: #F4F1EA; border-color: #38E1D3; box-shadow: 0 0 26px rgba(56,225,211,.3); }
    .kl { position: absolute; right: 40px; top: 52px; text-align: right; font: 700 44px/52px 'Inter', sans-serif; color: #F4F1EA; white-space: nowrap; }
    .kl span { display: block; font: 400 32px/40px 'Inter', sans-serif; color: #8E97A8; margin-top: 4px; }`,
`      ${KROWS.map((r, i) => { let x = 40; return `<div class="kr panel" id="s04-r${i}" style="top:${K4[i]}px">${r.chips.map(([t, on]) => { const w = KCW(t.length); const h = `<div class="kc${on ? ' on' : ''}" style="left:${x}px;width:${w}px">${t}</div>`; x += w + 10; return h; }).join('')}<div class="kl">${r.label}<span>${r.sub}</span></div></div>`; }).join('\n      ')}`,
`    ${KROWS.map((r, i) => `tl.fromTo('#s04-r${i}', { opacity: 0, x: 80, filter: 'blur(8px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.45, ease: 'expo.out' }, ${r3(Math.max(0.15, L(3, r.t) - 0.1))});`).join('\n    ')}
    OUTF(tl, ['.kr'], 4.7, 0.22);`, true);

// ================= S05 Training =================
const P5 = { y: 600, h: 448 };
const ROWS = [['once upon a', 'time', null], ['the sky is', 'blue', 'green'], ['two plus two is', 'four', null], ['thank you very', 'much', 'many'], ['the cat drank', 'milk', null], ['see you', 'soon', null], ['happy', 'birthday', null]];
const ROW_H = 64, ROW_STEP = 80;
S[4] = comp(NAMES[4], DUR(4), `
    #s05-pan { left: ${SX}px; top: ${P5.y}px; width: ${SW}px; height: ${P5.h}px; overflow: hidden; }
    #s05-rows { position: absolute; left: 0; top: 0; width: ${SW}px; height: 760px; }
    .row { position: absolute; left: 0; width: ${SW}px; height: ${ROW_H}px; }
    .row .cx { position: absolute; left: 40px; top: 0; font: 400 40px/${ROW_H}px 'JetBrains Mono', monospace; color: rgba(244,241,234,.85); white-space: nowrap; }
    .row .gs { position: absolute; right: 40px; top: 2px; width: 260px; height: 60px; border-radius: 16px; border: 2px dashed #5E6676; font: 700 38px/56px 'JetBrains Mono', monospace; text-align: center; color: #F4F1EA; }
    .row .gs span { position: absolute; left: 0; right: 0; top: 0; }
    .row .gs .wr { color: #8E97A8; text-decoration: line-through; text-decoration-thickness: 3px; }
    .row .gs .ok { color: #38E1D3; }
    #s05-pl { position: absolute; left: ${SX}px; width: ${SW}px; top: ${BG.y - 48}px; text-align: center; font: 700 30px/36px 'Inter', sans-serif; color: #8E97A8; }`,
`      <div class="panel" id="s05-pan"><div id="s05-rows" data-layout-allow-overflow>
        ${ROWS.map(([c, a, w], i) => `<div class="row" id="s05-r${i}" style="top:${28 + i * ROW_STEP}px"><div class="cx">${c} …</div><div class="gs" id="s05-g${i}">${w ? `<span class="wr" id="s05-w${i}">${w}</span>` : ''}<span class="ok" id="s05-o${i}">${a}</span></div></div>`).join('')}
      </div></div>
      <div id="s05-pl">Model parameters</div>
      ${gridHTML('s05-g', BG.cell, `left:${BG.x}px;top:${BG.y}px`)}`,
`    ${barsSet('s05-g', jit(2))}
    gsap.set('.row', { opacity: 0 });
    tl.fromTo('#s05-pan', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.4, ease: 'expo.out' }, 0.1);
    IN(tl, ['#s05-pl', '#s05-g'], 0.3);
    ${ROWS.map(([, , w], i) => {
      const t = i < 4 ? 0.45 + i * 1.12 : 4.95 + (i - 4) * 0.3;
      const fast = i >= 4;
      let s = `tl.fromTo('#s05-r${i}', { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.3, ease: 'expo.out' }, ${r3(t)});`;
      if (w) {
        s += `\n    gsap.set('#s05-o${i}', { opacity: 0 });
    tl.fromTo('#s05-w${i}', { opacity: 0 }, { opacity: 1, duration: 0.2 }, ${r3(t + 0.3)});
    tl.to('#s05-w${i}', { opacity: 0, y: -16, duration: 0.2, ease: 'power2.in' }, ${r3(t + 0.75)});
    tl.fromTo('#s05-o${i}', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.25, ease: 'expo.out' }, ${r3(t + 0.85)});
    ${barsTo('s05-g', jit(10 + i), t + 0.8, 0.3)}`;
      } else {
        s += `\n    tl.fromTo('#s05-o${i}', { opacity: 0 }, { opacity: 1, duration: ${fast ? 0.15 : 0.2} }, ${r3(t + (fast ? 0.1 : 0.3))});`;
        if (!fast) s += `\n    ${barsTo('s05-g', jit(10 + i, 0.6), t + 0.5, 0.3)}`;
      }
      s += `\n    tl.to('#s05-g${i}', { borderColor: '#38E1D3', borderStyle: 'solid', duration: 0.15 }, ${r3(t + (w ? 0.85 : fast ? 0.1 : 0.35))});`;
      return s;
    }).join('\n    ')}
    tl.to('#s05-rows', { y: ${-2 * ROW_STEP}, duration: 0.8, ease: 'power2.inOut' }, 4.75);
    ${barsTo('s05-g', jit(20, 0.8), 5.0, 0.25)}
    ${barsTo('s05-g', jit(21, 0.7), 5.4, 0.25)}`, true);

// ================= S06 Learned patterns =================
const G6Y = Math.round(MIDY - 204) - CAM['s06-patterns'][0]; // grid 288 + 72 + note 48 = 408 tall, centred
const D67 = OFF_EX - CAM['s06-patterns'][0];
S[5] = comp(NAMES[5], DUR(5), `
    #s06-mf { top: ${MDL.y + D67}px; }
    #s06-pan { left: ${SX}px; top: ${P5.y}px; width: ${SW}px; height: ${P5.h}px; }
    #s06-pl { position: absolute; left: ${SX}px; width: ${SW}px; top: ${BG.y - 48}px; text-align: center; font: 700 30px/36px 'Inter', sans-serif; color: #8E97A8; }
    #s06-n { position: absolute; left: ${SX}px; width: ${SW}px; top: ${G6Y + 288 + 72}px; display: flex; justify-content: center; align-items: center; gap: 20px; font: 400 40px/48px 'Inter', sans-serif; color: #F4F1EA; white-space: nowrap; }
    #s06-n i { width: 6px; height: 44px; border-radius: 3px; background: #38E1D3; box-shadow: 0 0 14px rgba(56,225,211,.6); }`,
`      <div class="panel" id="s06-pan"></div>
      <div id="s06-pl">Model parameters</div>
      <div class="mdl panel" id="s06-mf"><div class="lab"><i></i>Trained model <span>· parameters fixed</span></div></div>
      ${gridHTML('s06-g', BG.cell, `left:${BG.x}px;top:${BG.y}px`)}
      <div id="s06-n"><i></i><span>Training happens before you chat</span></div>`,
`    ${barsSet('s06-g', jit(21, 0.7))}
    gsap.set(['#s06-mf', '#s06-n'], { opacity: 0 });
    tl.fromTo('#s06-pan', { opacity: 1 }, { opacity: 0, y: -80, duration: 0.45, ease: 'power2.in' }, 0.05);
    OUTF(tl, '#s06-pl', 0.05, 0.25);
    tl.to('#s06-g', { y: ${G6Y - BG.y}, duration: 0.9, ease: 'power2.inOut' }, 0.2);
    ${barsTo('s06-g', jit(30, 0.6), 0.5, 0.3)}
    ${barsTo('s06-g', jit(31, 0.3), 0.9, 0.35)}
    ${barsTo('s06-g', settled, 1.3, 0.5, 'power3.out')}
    tl.to(${BARS('s06-g')}.filter((e) => e.classList.contains('pt')), { backgroundColor: '#38E1D3', boxShadow: '0 0 10px rgba(56,225,211,.5)', duration: 0.25, ease: 'power2.out', stagger: 0.025 }, ${r3(Math.max(0.5, L(5, at('patterns')) - 1.2))});
    tl.fromTo('#s06-n', { opacity: 0, y: 16, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.32, ease: 'power3.out' }, 1.6);
    OUTF(tl, '#s06-n', 3.1, 0.2);
    tl.to('#s06-g', { x: ${MG.x - BG.x}, y: ${MG.y + D67 - BG.y}, scale: ${r3(MG.cell / BG.cell)}, duration: 0.6, ease: 'power2.inOut' }, 3.2);
    tl.fromTo('#s06-mf', { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' }, 3.5);`, true);

// ================= S07 The worked example =================
const T07 = ['the', 'cat', 'sat', 'on', 'the'].map((w, i) => at(w, 1, i === 4 ? at('on', 1, 26) : 26));
S[6] = comp(NAMES[6], DUR(6), ``,
`      ${BASE5.map((k) => chip('s07', k)).join('')}
      ${slot('s07', 'a')}
      ${model('s07')}`,
`    ${modelJS('s07')}
    ${BASE5.map((k, i) => `tl.fromTo('#s07-${k}', { opacity: 0, y: 20, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.25, ease: 'power3.out' }, ${r3(L(6, T07[i]) - 0.04)});`).join('\n    ')}
    tl.fromTo('#s07-sla', { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'expo.out' }, ${r3(L(6, T07[4]) + 0.4)});`, false);

// ================= S08 Context =================
S[7] = comp(NAMES[7], DUR(7), `
    #s08-br { position: absolute; left: ${X0 - 20}px; top: ${R1 - 20}px; width: ${xCom + CW(3) - X0 + 40}px; height: ${R2 + CH - R1 + 40}px; border: 3px solid #38E1D3; border-radius: 34px; box-shadow: 0 0 30px rgba(56,225,211,.25), inset 0 0 30px rgba(56,225,211,.08); }
    #s08-lnk { position: absolute; left: ${MGC.x - 2}px; top: ${MDL.y + MDL.h}px; width: 4px; height: ${R1 - 20 - MDL.y - MDL.h}px; background: #38E1D3; box-shadow: 0 0 12px rgba(56,225,211,.8); transform-origin: 50% 100%; }`,
`      ${BASE5.map((k) => chip('s08', k)).join('')}
      ${slot('s08', 'a')}
      <div id="s08-br" data-layout-allow-overlap></div>
      <div id="s08-lnk"></div>
      ${model('s08')}`,
`    ${modelJS('s08')}
    ${BASE5.map((k, i) => `tl.to('#s08-${k}', { borderColor: '#38E1D3', duration: 0.18, ease: 'power2.out' }, ${r3(0.45 + i * 0.16)});`).join('\n    ')}
    tl.fromTo('#s08-br', { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out' }, ${r3(L(7, at('context', 1, 28)) - 0.1)});
    tl.to(${JSON.stringify(BASE5.map((k) => '#s08-' + k))}, { borderColor: '#2A3140', duration: 0.4, ease: 'power2.out' }, 1.8);
    tl.fromTo('#s08-lnk', { scaleY: 0, opacity: 1 }, { scaleY: 1, duration: 0.25, ease: 'power2.inOut' }, 2.15);
    ${pulse('s08', 2.35)}
    tl.to(['#s08-lnk', '#s08-br'], { opacity: 0, duration: 0.2 }, 2.6);`, false);

// ================= S09 Possible continuations =================
const T09 = [at('mat', 1, 33), at('sofa'), at('floor')];
S[8] = comp(NAMES[8], DUR(8), ``,
`      ${BASE5.map((k) => chip('s09', k)).join('')}
      ${slot('s09', 'a')}
      ${cands('s09')}
      ${model('s09')}`,
`    ${modelJS('s09')}
    ${pulse('s09', 0.9)}
    ${T09.map((t, i) => `tl.fromTo('#s09-c${CAND[i][0]}', { opacity: 0, y: 60, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.4, ease: 'expo.out' }, ${r3(L(8, t) - 0.06)});`).join('\n    ')}`, false);

// ================= S10 Scores and selection =================
const PTR_Y = CY - 40;
const HOPS = [[1, 3.05], [2, 3.3], [0, 3.6], [1, 3.95], [2, 4.35], [0, L(9, at('one', 1, 40.5)) - 0.05]];
const SEL10 = r3(L(9, at('one', 1, 40.5)) + 0.1);
S[9] = comp(NAMES[9], DUR(9), `
    #s10-ptr { position: absolute; left: 0; top: ${PTR_Y}px; width: 0; height: 0; border-left: 18px solid transparent; border-right: 18px solid transparent; border-top: 26px solid #FFB23E; filter: drop-shadow(0 0 8px rgba(255,178,62,.6)); }`,
`      ${BASE5.map((k) => chip('s10', k)).join('')}
      ${slot('s10', 'a')}
      ${cands('s10')}
      ${tracks('s10')}
      <div id="s10-ptr"></div>
      ${lockAround('s10', COL[0], CY, COL_W, CH)}
      ${model('s10')}`,
`    ${modelJS('s10')}
    gsap.set(['#s10-ptr', '#s10-lock'], { opacity: 0 });
    ${pulse('s10', L(9, at('scores')) - 0.1)}
    tl.fromTo('.trk', { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' }, 0.45);
    ${CAND.map(([k, , v], i) => `tl.fromTo('#s10-f${k}', { scaleX: 0 }, { scaleX: ${v}, duration: 1.0, ease: 'power1.out' }, ${r3(L(9, at('scores')) + i * 0.12)});`).join('\n    ')}
    tl.to('#s10-fsofa', { backgroundColor: '#F4F1EA', duration: 0.3 }, 1.7);
    tl.fromTo('#s10-ptr', { opacity: 0, x: ${COL[1] + COL_W / 2 - 18} }, { opacity: 1, duration: 0.15 }, 2.95);
    ${HOPS.map(([c, t]) => `tl.to('#s10-ptr', { x: ${COL[c] + COL_W / 2 - 18}, duration: 0.14, ease: 'power3.out' }, ${r3(t)});`).join('\n    ')}
    tl.to('#s10-cmat', { borderColor: '#38E1D3', boxShadow: '0 0 32px rgba(56,225,211,.3)', duration: 0.2 }, ${SEL10});
    tl.to('#s10-fmat', { backgroundColor: '#38E1D3', duration: 0.2 }, ${SEL10});
    tl.fromTo('#s10-lock', { opacity: 0, scale: 1.12 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.4)' }, ${SEL10});
    tl.to('#s10-ptr', { opacity: 0, duration: 0.3 }, ${r3(SEL10 + 0.9)});`, false);

// ================= S11 Select MAT =================
const SLA_CX = xMat + CW(3) / 2;
const CARD_UP = (R2 + CH + 12) - CY;
S[10] = comp(NAMES[10], DUR(10), ``,
`      ${BASE5.map((k) => chip('s11', k)).join('')}
      ${slot('s11', 'a')}
      ${cands('s11', ['mat'])}
      ${tracks('s11')}
      ${lockAround('s11', COL[0], CY, COL_W, CH)}
      <div class="cand" id="s11-cmat" style="left:${COL[0]}px;top:${CY}px;border-color:#38E1D3;box-shadow:0 0 32px rgba(56,225,211,.3)">MAT</div>
      ${chip('s11', 'mat', ' sel')}
      ${model('s11')}`,
`    ${modelJS('s11')}
    ${CAND.map(([k, , v]) => `gsap.set('#s11-f${k}', { scaleX: ${v}${k === 'sofa' ? ", backgroundColor: '#F4F1EA'" : k === 'mat' ? ", backgroundColor: '#38E1D3'" : ''} });`).join('\n    ')}
    gsap.set('#s11-mat', { opacity: 0, y: ${CY + CARD_UP - R2} });
    tl.to(['#s11-csofa', '#s11-cfloor'], { opacity: 0.25, duration: 0.3, ease: 'power2.out' }, 0.25);
    tl.to('.trk', { opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.3);
    tl.to('#s11-lock', { opacity: 0, duration: 0.2 }, 0.35);
    tl.to('#s11-cmat', { x: ${SLA_CX - (COL[0] + COL_W / 2)}, duration: 0.45, ease: 'power2.inOut' }, 0.45);
    tl.to('#s11-cmat', { y: ${CARD_UP}, duration: 0.3, ease: 'power2.inOut' }, 0.85);
    tl.to('#s11-cmat', { opacity: 0, duration: 0.15 }, 1.12);
    tl.to('#s11-mat', { opacity: 1, duration: 0.15 }, 1.12);
    tl.to('#s11-mat', { y: 0, duration: 0.45, ease: 'power2.inOut' }, 1.2);
    tl.to('#s11-sla', { opacity: 0, duration: 0.15 }, 1.55);`, false);

// ================= S12 Join =================
const T12 = ['the', 'cat', 'sat', 'on', 'the', 'mat'].map((w, i) => at(w, 1, i === 4 ? at('on', 1, 48.3) : i === 5 ? 49.4 : 48.3));
S[11] = comp(NAMES[11], DUR(11), ``,
`      ${BASE5.map((k) => chip('s12', k)).join('')}
      ${chip('s12', 'mat', ' sel')}
      ${slot('s12', 'b')}
      ${cands('s12', ['mat'])}
      ${model('s12')}`,
`    ${modelJS('s12')}
    gsap.set('#s12-slb', { opacity: 0 });
    gsap.set(['#s12-csofa', '#s12-cfloor'], { opacity: 0.25 });
    tl.to(['#s12-csofa', '#s12-cfloor'], { opacity: 0, y: 40, duration: 0.3, ease: 'power2.in' }, 0.05);
    tl.to('#s12-mat', { borderColor: '#2A3140', boxShadow: '0 0 0px rgba(56,225,211,0)', duration: 0.6, ease: 'power2.out' }, 0.5);
    tl.fromTo('#s12-slb', { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'expo.out' }, 1.0);
    ${ALL6.map((k, i) => `tl.fromTo('#s12-${k}', { color: '#FFB23E' }, { color: '#F4F1EA', duration: 0.35, ease: 'power2.out' }, ${r3(L(11, T12[i]))});`).join('\n    ')}`, false);

// ================= S13 Updated context =================
const GH = { w: 640, h: 72 };
const GH_CY = R3 + CH / 2;
S[12] = comp(NAMES[12], DUR(12), `
    #s13-gh { position: absolute; left: ${AX - GH.w / 2}px; top: ${GH_CY - GH.h / 2}px; width: ${GH.w}px; height: ${GH.h}px; border-radius: 36px; background: rgba(56,225,211,.12); border: 2px solid #38E1D3; font: 700 34px/68px 'JetBrains Mono', monospace; color: #F4F1EA; text-align: center; white-space: nowrap; }`,
`      ${ALL6.map((k) => chip('s13', k, k === 'mat' ? ' sel' : '')).join('')}
      ${slot('s13', 'b')}
      <div id="s13-gh">THE CAT SAT ON THE MAT</div>
      ${model('s13')}`,
`    ${modelJS('s13')}
    gsap.set('#s13-gh', { opacity: 0 });
    tl.to('#s13-mat', { borderColor: '#2A3140', boxShadow: '0 0 0px rgba(56,225,211,0)', duration: 0.4, ease: 'power2.out' }, 0.2);
    ${ALL6.map((k, i) => `tl.to('#s13-${k}', { borderColor: '#38E1D3', duration: 0.12, ease: 'power2.out' }, ${r3(0.6 + i * 0.1)}); tl.to('#s13-${k}', { borderColor: '#2A3140', duration: 0.2, ease: 'power2.out' }, ${r3(0.72 + i * 0.1)});`).join('\n    ')}
    tl.fromTo('#s13-gh', { opacity: 0, scale: 1.1 }, { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out' }, 1.15);
    tl.to('#s13-gh', { x: ${MGC.x - AX}, y: ${MGC.y - GH_CY}, scale: 0.4, duration: 0.45, ease: 'power2.in' }, 1.35);
    tl.to('#s13-gh', { opacity: 0, duration: 0.1 }, 1.78);
    ${pulse('s13', 1.8)}`, false);

// ================= S14 The loop =================
const MF = 56;
const CYC = [
  { t: L(13, at('predicts')) - 0.05, opts: ['AND', '.', ','], sel: 2, tok: 'comma', from: 'c', to: 'd' },
  { t: L(13, at('then', 1, 54)) - 0.05, opts: ['WATCHING', 'PURRING', 'AND'], sel: 0, tok: 'watch', from: 'd', to: 'e' },
  { t: L(13, at('using')) + 0.05, opts: ['A', 'ITS', 'THE'], sel: 2, tok: 'the3', from: 'e', to: 'f' },
];
S[13] = comp(NAMES[13], DUR(13), `
    .mc { position: absolute; width: ${COL_W}px; height: ${CH}px; border-radius: 22px; background: #161B24; border: 2px solid #2A3140; font: 700 ${MF}px/116px 'JetBrains Mono', monospace; color: #F4F1EA; text-align: center; white-space: nowrap; }
    #s14-steps { position: absolute; left: ${SX}px; width: ${SW}px; top: ${CY + CH + 40}px; height: 48px; display: flex; justify-content: center; align-items: center; gap: 22px; font: 700 40px/48px 'Inter', sans-serif; color: rgba(244,241,234,.35); white-space: nowrap; }
    #s14-steps .ar { color: #5E6676; font-weight: 400; }`,
`      ${ALL6.map((k) => chip('s14', k)).join('')}
      ${CYC.map((c) => chip('s14', c.tok)).join('')}
      ${['b', 'c', 'd', 'e', 'f'].map((k) => slot('s14', k)).join('')}
      ${CYC.map((c, n) => c.opts.map((o, i) => `<div class="mc" id="s14-m${n}${i}" style="left:${COL[i]}px;top:${CY}px">${o}</div>`).join('')).join('')}
      <div id="s14-steps"><span id="s14-p">Predict</span><span class="ar">→</span><span id="s14-s">Select</span><span class="ar">→</span><span id="s14-a">Add</span></div>
      ${model('s14')}`,
`    ${modelJS('s14')}
    gsap.set([${CYC.map((c) => `'#s14-${c.tok}'`).join(',')}, '#s14-slc', '#s14-sld', '#s14-sle', '#s14-slf', '.mc'], { opacity: 0 });
    tl.fromTo('#s14-steps', { opacity: 0, y: 16, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.3, ease: 'power3.out' }, 0.05);
    ${CYC.map((c, n) => {
      const [, tx, ty, tw] = TOK[c.tok];
      const cx = COL[c.sel] + COL_W / 2, cy = CY + CH / 2;
      const dx = r3(cx - (tx + tw / 2)), dy = r3(cy - (ty + CH / 2));
      const T = r3(c.t);
      return `// cycle ${n + 1}: predict -> select -> add
    ${n === 0 ? `tl.to('#s14-slb', { opacity: 0, duration: 0.1 }, ${T}); tl.to('#s14-slc', { opacity: 1, duration: 0.1 }, ${T});` : ''}
    tl.to('#s14-p', { color: '#38E1D3', duration: 0.12 }, ${T}); tl.to('#s14-p', { color: 'rgba(244,241,234,.35)', duration: 0.25 }, ${r3(T + 0.45)});
    ${pulse('s14', T)}
    tl.fromTo([${[0, 1, 2].map((i) => `'#s14-m${n}${i}'`).join(',')}], { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.32, ease: 'expo.out', stagger: 0.05 }, ${r3(T + 0.08)});
    tl.to('#s14-s', { color: '#38E1D3', duration: 0.12 }, ${r3(T + 0.45)}); tl.to('#s14-s', { color: 'rgba(244,241,234,.35)', duration: 0.25 }, ${r3(T + 0.75)});
    tl.to('#s14-m${n}${c.sel}', { borderColor: '#38E1D3', boxShadow: '0 0 26px rgba(56,225,211,.3)', duration: 0.12 }, ${r3(T + 0.45)});
    tl.to([${[0, 1, 2].filter((i) => i !== c.sel).map((i) => `'#s14-m${n}${i}'`).join(',')}], { opacity: 0, duration: 0.25, ease: 'power2.in' }, ${r3(T + 0.6)});
    tl.to('#s14-m${n}${c.sel}', { opacity: 0, duration: 0.06 }, ${r3(T + 0.6)});
    tl.fromTo('#s14-${c.tok}', { opacity: 0, x: ${dx}, y: ${dy}, scale: ${r3(MF / 76)}, borderColor: '#38E1D3' }, { opacity: 1, duration: 0.06 }, ${r3(T + 0.6)});
    tl.to('#s14-${c.tok}', { x: 0, duration: 0.3, ease: 'power2.inOut' }, ${r3(T + 0.66)});
    tl.to('#s14-${c.tok}', { y: 0, scale: 1, duration: 0.36, ease: 'power2.inOut' }, ${r3(T + 0.66)});
    tl.to('#s14-sl${c.from}', { opacity: 0, duration: 0.1 }, ${r3(T + 0.9)});
    tl.to('#s14-a', { color: '#38E1D3', duration: 0.12 }, ${r3(T + 0.9)}); tl.to('#s14-a', { color: 'rgba(244,241,234,.35)', duration: 0.25 }, ${r3(T + 1.15)});
    tl.to('#s14-${c.tok}', { borderColor: '#2A3140', duration: 0.4 }, ${r3(T + 1.05)});
    tl.fromTo('#s14-sl${c.to}', { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.25, ease: 'expo.out' }, ${r3(T + 1.05)});`;
    }).join('\n    ')}
    tl.to(['#s14-p', '#s14-s', '#s14-a'], { color: '#38E1D3', duration: 0.3, stagger: 0.12 }, ${r3(Math.min(DUR(13) - 0.6, 4.0))});`, false);

// ================= S15 Complete response: back in the chat window =================
const OLD = 'The cat sat on the mat, watching the';
const NEW = ['afternoon', 'sunlight', 'move', 'across', 'the', 'room.'];
const RESP_HTML = (p, shown) => `<div class="ub" id="${p}-q" style="top:${Q2Y}px">Write a line about a cat.</div><div class="rep" id="${p}-r" style="top:${REP_Y}px;font-size:50px;line-height:72px">${OLD.split(' ').map((w) => `<span class="ow">${w}</span>`).join(' ')} ${NEW.map((w, i) => `<span class="nw" id="${p}-n${i}"${shown ? '' : ''}>${w}</span>`).join(' ')}<span class="cur" id="${p}-cur"></span></div>`;
const RESP_CSS = (p) => `
    #${p}-r .nw { display: inline-block; border-bottom: 4px solid transparent; }
    #${p}-r .cur { display: inline-block; width: 26px; height: 26px; margin-left: 10px; vertical-align: 2px; background: #FFFFFF; border-radius: 50%; }`;
S[14] = comp(NAMES[14], DUR(14), RESP_CSS('s15'),
`      ${ALL6.map((k) => chip('s15', k)).join('')}
      ${CYC.map((c) => chip('s15', c.tok)).join('')}
      ${slot('s15', 'f')}
      ${model('s15')}
      ${winHTML('s15', RESP_HTML('s15', false))}`,
`    ${modelJS('s15')}
    gsap.set(['#s15-win', '#s15-r .nw'], { opacity: 0 });
    tl.to(['.tk', '.slot', '#s15-mdl'], { opacity: 0, y: -30, filter: 'blur(8px)', duration: 0.4, ease: 'power2.in', stagger: 0.02 }, 0.1);
    tl.fromTo('#s15-win', { opacity: 0, y: 60, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'expo.out' }, 0.4);
    ${NEW.map((_, i) => `tl.fromTo('#s15-n${i}', { opacity: 0, borderBottomColor: '#38E1D3' }, { opacity: 1, duration: 0.12, ease: 'power2.out' }, ${r3(1.0 + i * 0.24)});
    tl.to('#s15-n${i}', { borderBottomColor: 'rgba(56,225,211,0)', duration: 0.5 }, ${r3(1.2 + i * 0.24)});`).join('\n    ')}
    tl.fromTo('#s15-cur', { opacity: 1 }, { opacity: 0, duration: 0.3, ease: 'none' }, ${r3(1.0 + NEW.length * 0.24 + 0.4)});`, false);

// ================= S16 "That's the loop under the hood": the Predict → Select → Add loop as a ring =================
// No logo here (the platform end clip carries the brand). A ring draws in on "loop"; a cyan dot runs once round it,
// lighting each step as it passes; when it reaches Add, the next token drops into the centre slot.
// Block (top pill to bottom pills) centred between the series tag and the captions, after the shot's camera offset.
const R16 = 250, PW16 = 236, PH16 = 76;
const CY16 = Math.round(MIDY - OFF_CHAT + (R16 + PH16 / 2 - (R16 / 2 + PH16 / 2)) / 2);
const NODE16 = [['p', 'Predict', 0], ['s', 'Select', 120], ['a', 'Add', 240]].map(([k, t, deg]) => {
  const r = (deg * Math.PI) / 180; return { k, t, deg, x: Math.round(AX + R16 * Math.sin(r)), y: Math.round(CY16 - R16 * Math.cos(r)) };
});
const CHEV16 = [60, 180, 300].map((deg) => { const r = (deg * Math.PI) / 180; return `<path d="M-9 -12 L5 0 L-9 12" transform="translate(${r3(AX + R16 * Math.sin(r))} ${r3(CY16 - R16 * Math.cos(r))}) rotate(${deg})"/>`; }).join('');
const T0 = 0.78, LAP = 1.2; // dot leaves Predict at T0 and is back after LAP seconds
S[15] = comp(NAMES[15], DUR(15), RESP_CSS('s16') + `
    #s16-r .nw { opacity: 1; }
    #s16-svg { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; overflow: visible; }
    #s16-ring { fill: none; stroke: rgba(56,225,211,.55); stroke-width: 4; stroke-dasharray: ${r3(2 * Math.PI * R16)}; }
    #s16-chev { fill: none; stroke: #38E1D3; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
    .s16n { position: absolute; width: ${PW16}px; height: ${PH16}px; border-radius: 38px; background: #12161D; border: 2px solid rgba(244,241,234,.16); display: flex; align-items: center; justify-content: center; font: 700 36px/44px 'Inter', sans-serif; color: rgba(244,241,234,.6); }
    #s16-slot { position: absolute; left: ${AX - 120}px; top: ${CY16 - 60}px; width: 240px; height: 120px; border-radius: 18px; border: 3px dashed rgba(56,225,211,.7); background: rgba(56,225,211,.05); }
    #s16-tok { position: absolute; left: ${AX - 120}px; top: ${CY16 - 60}px; width: 240px; height: 120px; border-radius: 18px; background: #151A22; border: 2px solid #38E1D3; box-shadow: 0 0 30px rgba(56,225,211,.35); display: flex; align-items: center; justify-content: center; font: 700 76px/1 'JetBrains Mono', monospace; color: #F4F1EA; }
    #s16-orb { position: absolute; left: ${AX}px; top: ${CY16}px; width: 0; height: 0; }
    #s16-orb i { position: absolute; left: -16px; top: ${-R16 - 16}px; width: 32px; height: 32px; border-radius: 50%; background: #38E1D3; box-shadow: 0 0 24px 6px rgba(56,225,211,.7); }`,
`      ${winHTML('s16', RESP_HTML('s16', true))}
      <svg id="s16-svg" viewBox="0 0 1080 1920"><circle id="s16-ring" cx="${AX}" cy="${CY16}" r="${R16}" transform="rotate(-90 ${AX} ${CY16})"/><g id="s16-chev">${CHEV16}</g></svg>
      <div id="s16-tok">MAT</div>
      <div id="s16-orb"><i></i></div>
${NODE16.map((n) => `      <div class="s16n" id="s16-${n.k}" style="left:${n.x - PW16 / 2}px;top:${n.y - PH16 / 2}px">${n.t}</div>`).join('\n')}`,
`    gsap.set(['#s16-cur', '#s16-tok', '#s16-orb', '#s16-chev', '.s16n'], { opacity: 0 });
    gsap.set('#s16-ring', { strokeDashoffset: ${r3(2 * Math.PI * R16)} });
    tl.to('#s16-win', { opacity: 0, scale: 0.94, duration: 0.35, ease: 'power2.in' }, 0.05);
    tl.to('#s16-ring', { strokeDashoffset: 0, duration: 0.5, ease: 'power2.inOut' }, 0.3);
    tl.to('#s16-chev', { opacity: 1, duration: 0.2 }, 0.65);
${NODE16.map((n, i) => `    tl.fromTo('#s16-${n.k}', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(1.6)' }, ${r3(0.4 + i * 0.08)});`).join('\n')}
    tl.fromTo('#s16-tok', { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'power3.out' }, 0.45);
    tl.to('#s16-orb', { opacity: 1, duration: 0.1 }, ${T0 - 0.08});
    tl.fromTo('#s16-orb', { rotation: 0 }, { rotation: 360, duration: ${LAP}, ease: 'none' }, ${T0});
${NODE16.map((n, i) => { const t = r3(T0 + (LAP * n.deg) / 360 - 0.04); return `    tl.to('#s16-${n.k}', { borderColor: '#38E1D3', color: '#38E1D3', boxShadow: '0 0 26px rgba(56,225,211,.45)', duration: 0.12 }, ${t});` + (i < 2 ? `\n    tl.to('#s16-${n.k}', { borderColor: 'rgba(244,241,234,.16)', color: 'rgba(244,241,234,.6)', boxShadow: '0 0 0 rgba(56,225,211,0)', duration: 0.3 }, ${r3(t + 0.32)});` : ''); }).join('\n')}
    tl.to('#s16-tok', { scale: 1.08, duration: 0.12, ease: 'power2.out', yoyo: true, repeat: 1 }, ${r3(T0 + LAP * 2 / 3)});`, false);

// ================= Captions (reference grammar): the spoken word appears bold Ember with an underline bar; =================
// earlier words fall back to regular grey; words not yet spoken are not shown. Phrases up to 4 words / 22 characters,
// broken at punctuation and at the narrator's pauses, split evenly.
const PH = [];
const clauses = []; let cl = [];
WORDS.forEach((w, i) => { const prev = WORDS[i - 1]; if (cl.length && (/[,.?:—”]$/.test(prev.w) || w.c !== prev.c)) { clauses.push(cl); cl = []; } cl.push(w); });
if (cl.length) clauses.push(cl);
const chars = (ws) => ws.reduce((n, x) => n + x.w.length, 0) + ws.length - 1;
clauses.forEach((ws) => {
  for (let k = 1; k <= ws.length; k++) {
    let best = null;
    const rec = (start, left, acc) => {
      if (left === 1) { const p = ws.slice(start); if (p.length <= 4 && chars(p) <= 22) { const parts = [...acc, p]; const sc = Math.max(...parts.map(chars)) - Math.min(...parts.map(chars)); if (!best || sc < best.sc) best = { parts, sc }; } return; }
      for (let e = start + 1; e <= ws.length - left + 1; e++) { const p = ws.slice(start, e); if (p.length <= 4 && chars(p) <= 22) rec(e, left - 1, [...acc, p]); }
    };
    rec(0, k, []);
    if (best) { PH.push(...best.parts); return; }
  }
});
const TOTAL = r3(MAIN_FRAMES / FPS);
const phStart = (pi) => (pi === 0 ? 0 : r3(Math.max(PH[pi][0].a - 0.1, PH[pi - 1][PH[pi - 1].length - 1].b)));
const phEnd = (pi) => (pi === PH.length - 1 ? TOTAL : r3(Math.min(PH[pi][PH[pi].length - 1].b + 0.45, phStart(pi + 1))));
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const CAPS = `<template>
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

// ================= write =================
NAMES.forEach((n, i) => fs.writeFileSync(path.join(OUT, n + '.html'), S[i]));
fs.writeFileSync(path.join(OUT, 'captions.html'), CAPS);
const hosts = NAMES.map((n, i) => `      <div id="${n.slice(0, 3)}" class="clip" data-composition-id="${n}" data-composition-src="compositions/${n}.html" data-start="${START(i)}" data-duration="${DUR(i)}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>`).join('\n');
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
    <!-- THE MIND LOOP · UNDER THE HOOD · EPISODE 01 (How does ChatGPT know what to say next?)
         Main part only: ${TOTAL} s (${MAIN_FRAMES} frames) = voiceover length (64.522 s, snapped up to a frame).
         Generated by build/make_scenes.cjs (edit that, then re-run it); layout in build/LAYOUT.md.
         The platform end scenes are joined with ffmpeg (build/finish.sh); sound is mixed by build/audio/make_audio.sh. -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="${TOTAL}" data-width="1080" data-height="1920" data-fps="30">
${hosts}
      <div id="title-lockup" class="clip" data-composition-id="title-lockup" data-composition-src="compositions/title-lockup.html" data-start="0" data-duration="${START(1)}" data-track-index="2" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index: 15" data-variable-values='{"series":"Under the Hood","episode":"Episode 01","title":"How does ChatGPT know what to say next?","emphasis":"NEXT"}'></div>
      <div id="hd-header" class="clip" data-composition-id="hd-header" data-composition-src="compositions/header.html" data-start="0" data-duration="${TOTAL}" data-track-index="3" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index: 20" data-variable-values='{"series":"Under the Hood","episode":"Episode 01"}'></div>
      <div id="captions" class="clip" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${TOTAL}" data-track-index="4" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index: 30"></div>
      <div id="guides" class="clip" data-hidden="true" data-composition-id="guides" data-composition-src="compositions/guides.html" data-start="0" data-duration="${TOTAL}" data-track-index="5" data-track-kind="graphics" data-width="1080" data-height="1920" style="z-index: 99"></div>
    </div>
    <script>
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = gsap.timeline({ paused: true });
    </script>
  </body>
</html>
`;
fs.writeFileSync(path.join(ROOT, 'index.html'), index);
console.log('wrote', NAMES.length, 'shots +', PH.length, 'caption phrases; total', TOTAL, 's');
console.log('sentence x:', JSON.stringify({ X0, xMat, xCom, rowEnd2: xCom + CW(1), rowEnd3: xEnd + CW(1), X3 }));
